import { useCallback, useEffect, useRef, useState } from 'react';
import { getThemeMeta, type ThemeId } from './themes';

const PEAK_BUCKETS = 384;
const LS_CACHE_KEY = 'studio_wf_peaks_v2';
const MAX_LS_ENTRIES = 500;

type PeakEntry = {
  src: string;
  peaks: Float32Array;
  duration: number;
};

type StoredPeakRecord = {
  d: number;
  p: string;
};

type InflightJob = {
  controller: AbortController;
  refs: number;
  promise: Promise<PeakEntry>;
};

const memoryPeakCache = new Map<string, PeakEntry>();
const inflightJobs = new Map<string, InflightJob>();
let lsDictCache: Record<string, StoredPeakRecord> | null = null;
let lsSaveTimer: number | null = null;
let sharedDecodeCtx: AudioContext | null = null;

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function getDecodeAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedDecodeCtx || sharedDecodeCtx.state === 'closed') {
    // 使用原生硬件采样率解码，避开 8000Hz 软件重采样的数秒级卡顿
    sharedDecodeCtx = new Ctor();
  }
  return sharedDecodeCtx;
}

function encodePeaksBase64(peaks: Float32Array): string {
  let bin = '';
  for (let i = 0; i < peaks.length; i++) {
    bin += String.fromCharCode(Math.max(0, Math.min(255, Math.round(peaks[i] * 255))));
  }
  return btoa(bin);
}

function decodePeaksBase64(b64: string): Float32Array {
  const bin = atob(b64);
  const out = new Float32Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i) / 255;
  }
  return out;
}

function getLocalStorageDict(): Record<string, StoredPeakRecord> {
  if (lsDictCache) return lsDictCache;
  try {
    const raw = window.localStorage.getItem(LS_CACHE_KEY);
    lsDictCache = raw ? (JSON.parse(raw) as Record<string, StoredPeakRecord>) : {};
  } catch {
    lsDictCache = {};
  }
  return lsDictCache;
}

function schedulePersistPeaks(url: string, entry: PeakEntry): void {
  if (typeof window === 'undefined') return;
  const dict = getLocalStorageDict();
  delete dict[url];
  dict[url] = {
    d: Math.round(entry.duration * 100) / 100,
    p: encodePeaksBase64(entry.peaks),
  };
  const keys = Object.keys(dict);
  if (keys.length > MAX_LS_ENTRIES) {
    const excess = keys.length - MAX_LS_ENTRIES;
    for (let i = 0; i < excess; i++) delete dict[keys[i]];
  }
  if (lsSaveTimer !== null) window.clearTimeout(lsSaveTimer);
  lsSaveTimer = window.setTimeout(() => {
    lsSaveTimer = null;
    try {
      window.localStorage.setItem(LS_CACHE_KEY, JSON.stringify(dict));
    } catch {
      // Ignore storage quota errors
    }
  }, 400);
}

function getCachedPeaksSync(url: string): PeakEntry | null {
  const mem = memoryPeakCache.get(url);
  if (mem) return mem;
  if (typeof window === 'undefined') return null;
  const rec = getLocalStorageDict()[url];
  if (!rec || !rec.p) return null;
  try {
    const entry: PeakEntry = { src: url, peaks: decodePeaksBase64(rec.p), duration: rec.d || 0 };
    memoryPeakCache.set(url, entry);
    return entry;
  } catch {
    return null;
  }
}

function computeNormalizedPeaks(buffer: AudioBuffer, buckets = PEAK_BUCKETS): Float32Array {
  const len = buffer.length;
  const out = new Float32Array(buckets);
  if (len <= 0) return out;
  const ch0 = buffer.getChannelData(0);
  const ch1 = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : null;
  let globalMax = 0;

  for (let b = 0; b < buckets; b++) {
    const start = Math.floor((b * len) / buckets);
    const end = Math.max(start + 1, Math.min(len, Math.floor(((b + 1) * len) / buckets)));
    const step = Math.max(1, Math.floor((end - start) / 384));
    let maxAbs = 0;
    for (let i = start; i < end; i += step) {
      const v0 = Math.abs(ch0[i]);
      if (v0 > maxAbs) maxAbs = v0;
      if (ch1) {
        const v1 = Math.abs(ch1[i]);
        if (v1 > maxAbs) maxAbs = v1;
      }
    }
    out[b] = maxAbs;
    if (maxAbs > globalMax) globalMax = maxAbs;
  }

  if (globalMax > 0) {
    const inv = 1 / globalMax;
    for (let i = 0; i < buckets; i++) out[i] *= inv;
  }
  return out;
}

function loadWaveformPeaks(url: string, signal?: AbortSignal): Promise<PeakEntry> {
  const cached = getCachedPeaksSync(url);
  if (cached) return Promise.resolve(cached);
  if (signal?.aborted) return Promise.reject(new DOMException('Aborted', 'AbortError'));

  let job = inflightJobs.get(url);
  if (!job) {
    const controller = new AbortController();
    const promise = (async () => {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      if (controller.signal.aborted) throw new DOMException('Aborted', 'AbortError');
      const ctx = getDecodeAudioContext();
      if (!ctx) throw new Error('AudioContext unavailable');
      const decoded = await ctx.decodeAudioData(buf);
      const entry: PeakEntry = {
        src: url,
        peaks: computeNormalizedPeaks(decoded, PEAK_BUCKETS),
        duration: decoded.duration || 0,
      };
      memoryPeakCache.set(url, entry);
      schedulePersistPeaks(url, entry);
      return entry;
    })().finally(() => {
      inflightJobs.delete(url);
    });
    job = { controller, refs: 0, promise };
    inflightJobs.set(url, job);
  }

  job.refs += 1;
  const activeJob = job;

  if (!signal) return activeJob.promise;

  return new Promise<PeakEntry>((resolve, reject) => {
    const onAbort = () => {
      activeJob.refs = Math.max(0, activeJob.refs - 1);
      if (activeJob.refs === 0) {
        activeJob.controller.abort();
        inflightJobs.delete(url);
      }
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
    activeJob.promise.then(
      val => {
        signal.removeEventListener('abort', onAbort);
        resolve(val);
      },
      err => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      },
    );
  });
}

export function prefetchWaveformPeaks(url: string | null | undefined, signal?: AbortSignal): void {
  if (!url || getCachedPeaksSync(url)) return;
  void loadWaveformPeaks(url, signal).catch(() => {});
}

export function WaveformPlayer({
  audioEl,
  src,
  trackLabel,
  isAudioLoading = false,
  currentTime,
  duration,
  loopOffsetSec = 0,
  themeId = 'apple',
  onSeek,
}: {
  audioEl: HTMLAudioElement | null;
  src: string | null;
  trackLabel?: string;
  isAudioLoading?: boolean;
  currentTime: number;
  duration: number;
  loopOffsetSec?: number;
  themeId?: ThemeId;
  onSeek: (time: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrubTimeRef = useRef<number | null>(null);
  const draggingRef = useRef(false);

  const [peakState, setPeakState] = useState<PeakEntry | null>(() =>
    src ? getCachedPeaksSync(src) : null,
  );
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [canvasWidth, setCanvasWidth] = useState(0);

  // 第 0 帧严格锁源：切歌瞬间旧曲波形绝对不会残留一帧
  const resolvedEntry = src
    ? peakState?.src === src
      ? peakState
      : getCachedPeaksSync(src)
    : null;
  const decodeFailed = Boolean(src && failedSrc === src && !resolvedEntry);
  const isDecoding = Boolean(src && !resolvedEntry && !decodeFailed);

  useEffect(() => {
    scrubTimeRef.current = null;
    if (!src) {
      setPeakState(null);
      setFailedSrc(null);
      return;
    }
    const syncHit = getCachedPeaksSync(src);
    if (syncHit) {
      setPeakState(syncHit);
      setFailedSrc(null);
      return;
    }

    const ac = new AbortController();
    loadWaveformPeaks(src, ac.signal)
      .then(entry => {
        if (!ac.signal.aborted) {
          setPeakState(entry);
          setFailedSrc(null);
        }
      })
      .catch(err => {
        if (ac.signal.aborted) return;
        const name = (err as { name?: string } | null)?.name;
        if (name !== 'AbortError') setFailedSrc(src);
      });

    return () => ac.abort();
  }, [src]);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const measure = () => setCanvasWidth(el.clientWidth || 0);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const effectiveDuration = duration > 0 ? duration : (resolvedEntry?.duration ?? 0);

  const drawCanvas = useCallback(
    (timeSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const cssW = canvas.clientWidth;
      const cssH = 52;
      if (cssW <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pxW = Math.round(cssW * dpr);
      const pxH = Math.round(cssH * dpr);
      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      if (!src) return;

      const meta = getThemeMeta(themeId);
      const peaks = resolvedEntry?.peaks ?? null;
      const barW = 2;
      const barGap = 2;
      const step = barW + barGap;
      const barCount = Math.max(16, Math.floor((cssW + barGap) / step));
      const maxBarH = cssH - 6;
      const progress =
        effectiveDuration > 0 ? Math.max(0, Math.min(1, timeSec / effectiveDuration)) : 0;
      const splitX = progress * cssW;

      const traceBars = () => {
        ctx.beginPath();
        const hasRound = typeof ctx.roundRect === 'function';
        for (let i = 0; i < barCount; i++) {
          let amp = 0;
          if (peaks && peaks.length > 0) {
            const p0 = (i / barCount) * peaks.length;
            const p1 = ((i + 1) / barCount) * peaks.length;
            const idx0 = Math.min(peaks.length - 1, Math.floor(p0));
            const idx1 = Math.min(peaks.length, Math.max(idx0 + 1, Math.ceil(p1)));
            for (let k = idx0; k < idx1; k++) {
              if (peaks[k] > amp) amp = peaks[k];
            }
          } else {
            amp = 0.08 + 0.04 * ((i % 3) - 1);
          }
          const h = Math.max(2, Math.round(amp * maxBarH));
          const x = i * step;
          const y = (cssH - h) / 2;
          if (hasRound) ctx.roundRect(x, y, barW, h, 1.5);
          else ctx.rect(x, y, barW, h);
        }
      };

      ctx.save();
      if (!peaks) ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.rect(splitX, 0, Math.max(0, cssW - splitX), cssH);
      ctx.clip();
      traceBars();
      ctx.fillStyle = meta.waveColor;
      ctx.fill();
      ctx.restore();

      if (splitX > 0) {
        ctx.save();
        if (!peaks) ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.rect(0, 0, splitX, cssH);
        ctx.clip();
        traceBars();
        ctx.fillStyle = meta.progressColor;
        ctx.fill();
        ctx.restore();
      }

      if (splitX > 0 || (audioEl && !audioEl.paused)) {
        const cursorX = Math.min(cssW - 2, Math.max(0, splitX - 1));
        ctx.fillStyle = meta.cursorColor;
        ctx.fillRect(cursorX, 2, 2, cssH - 4);
      }
    },
    [src, themeId, resolvedEntry, effectiveDuration, audioEl],
  );

  useEffect(() => {
    drawCanvas(scrubTimeRef.current ?? currentTime);
  }, [currentTime, canvasWidth, drawCanvas]);

  useEffect(() => {
    if (!audioEl || !src) return;
    let rafId: number | null = null;

    const tick = () => {
      if (!audioEl.paused && !draggingRef.current) {
        drawCanvas(audioEl.currentTime);
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(tick);
    };
    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      drawCanvas(scrubTimeRef.current ?? audioEl.currentTime);
    };

    if (!audioEl.paused) startLoop();
    audioEl.addEventListener('play', startLoop);
    audioEl.addEventListener('pause', stopLoop);
    audioEl.addEventListener('ended', stopLoop);
    audioEl.addEventListener('seeked', stopLoop);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      audioEl.removeEventListener('play', startLoop);
      audioEl.removeEventListener('pause', stopLoop);
      audioEl.removeEventListener('ended', stopLoop);
      audioEl.removeEventListener('seeked', stopLoop);
    };
  }, [audioEl, src, drawCanvas]);

  const commitSeekFromClientX = (clientX: number, applyToAudio: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas || !src || effectiveDuration <= 0) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const targetTime = ratio * effectiveDuration;
    scrubTimeRef.current = applyToAudio ? null : targetTime;
    drawCanvas(targetTime);
    if (applyToAudio && audioEl && Number.isFinite(targetTime)) {
      try {
        audioEl.currentTime = targetTime;
      } catch {
        // Ignore if metadata not loaded
      }
    }
    onSeek(targetTime);
  };

  const loopPct =
    effectiveDuration > 0 && loopOffsetSec > 0.05
      ? Math.max(0, Math.min(100, (loopOffsetSec / effectiveDuration) * 100))
      : null;

  return (
    <div className="waveform-wrap">
      <output className="wf-time">{formatTime(currentTime)}</output>
      <div
        className={`wf-stage${src ? '' : ' is-idle'}${isDecoding ? ' is-decoding' : ''}`}
        data-wf-src={src ?? ''}
        data-wf-state={!src ? 'idle' : isDecoding ? 'decoding' : decodeFailed ? 'error' : 'ready'}
      >
        <canvas
          ref={canvasRef}
          className="wf-canvas"
          style={{
            display: 'block',
            width: '100%',
            height: 52,
            cursor: src && effectiveDuration > 0 ? 'pointer' : 'default',
            touchAction: 'none',
          }}
          role="slider"
          tabIndex={src ? 0 : -1}
          aria-label="音频声波进度条"
          aria-valuemin={0}
          aria-valuemax={Math.round(effectiveDuration)}
          aria-valuenow={Math.round(currentTime)}
          onPointerDown={e => {
            if (e.button !== 0 || !src || effectiveDuration <= 0) return;
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            commitSeekFromClientX(e.clientX, true);
          }}
          onPointerMove={e => {
            if (!draggingRef.current) return;
            commitSeekFromClientX(e.clientX, false);
          }}
          onPointerUp={e => {
            if (!draggingRef.current) return;
            draggingRef.current = false;
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            commitSeekFromClientX(e.clientX, true);
          }}
          onPointerCancel={e => {
            if (!draggingRef.current) return;
            draggingRef.current = false;
            scrubTimeRef.current = null;
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            drawCanvas(audioEl?.currentTime ?? currentTime);
          }}
          onKeyDown={e => {
            if (!src || effectiveDuration <= 0) return;
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
              e.preventDefault();
              e.stopPropagation();
              const delta = e.key === 'ArrowRight' ? 5 : -5;
              const next = Math.max(
                0,
                Math.min(effectiveDuration, (audioEl?.currentTime ?? currentTime) + delta),
              );
              if (audioEl) audioEl.currentTime = next;
              onSeek(next);
            }
          }}
        />
        {!src && <div className="wf-placeholder">选择音频条目后自动绘制实时声波</div>}
        {isDecoding && (
          <div className="wf-loading" role="status">
            <span className="wf-loading-pill">
              <i className="wf-pulse-dot" />
              正在解析{trackLabel ? `「${trackLabel}」` : ''}波形…
            </span>
          </div>
        )}
        {!isDecoding && isAudioLoading && src && (
          <div className="wf-loading" role="status">
            <span className="wf-loading-pill">
              <i className="wf-pulse-dot" />
              正在缓冲音频…
            </span>
          </div>
        )}
        {decodeFailed && (
          <div className="wf-loading" role="status">
            <span className="wf-loading-pill is-warn">波形解析失败（仍可直接试听音频）</span>
          </div>
        )}
        {loopPct !== null && (
          <div
            className="wf-loop-marker"
            style={{ left: `${loopPct}%` }}
            title={`循环回跳点：${loopOffsetSec.toFixed(2)}s`}
          >
            <span>循环点 {loopOffsetSec.toFixed(1)}s</span>
          </div>
        )}
      </div>
      <output className="wf-time">{formatTime(effectiveDuration)}</output>
    </div>
  );
}
