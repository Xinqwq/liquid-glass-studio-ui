/**
 * 音频试听工作台通用强同步控制器（零业务耦合 · 支持单曲、A/B 对照与多变体连放）
 *
 * 解决四大高频试听痛点：
 * 1. 快速连点不同条目或多变体自动连放时，标题变了但听到上一条残留声音（通过 data-token 令牌围栏隔离一切异步媒体事件与连放定时器）；
 * 2. 切筛选分类/批次/翻页或点到「无音频条目」时，旧声音和旧波形继续挂在顶栏误导判断（统一调用 stopPlayback 立即停播并清空源与波形）；
 * 3. 点击播放偶发 AbortError 导致第一次点不出声（去掉 el.src 赋值后的冗余 el.load()，并对当前活跃令牌的瞬态 AbortError 在 canplay 自动重试一次）；
 * 4. 批次/版本胶囊按字典序 .sort() 排乱真实新旧顺序（内置 sortBatchesNewestFirst 动态按真实时间戳倒序排列并自动标记最新项）。
 */
import { useCallback, useRef, useState } from 'react';
import { prefetchWaveformPeaks } from './WaveformPlayer';

export type AuditionVariant = {
  variantId: string;
  src: string;
  fileName?: string;
  durationSec?: number | null;
};

export type AuditionTrack = {
  itemId: string;
  title: string;
  subtitle?: string;
  loopAllowed?: boolean;
  loopOffsetSec?: number;
  variants: AuditionVariant[];
};

export type NowPlayingState = {
  itemId: string;
  title: string;
  subtitle: string;
  src: string;
  loopAllowed: boolean;
  loopOffsetSec: number;
  variantIdx: number;
  variantTotal: number;
};

export type BatchTimeRecord = {
  id: string;
  startedAtUtc?: string | number | null;
  updatedAtUtc?: string | number | null;
  firstIndex?: number;
};

export type RankedBatch<T extends BatchTimeRecord> = T & {
  isLatest: boolean;
};

function toEpochMs(v: string | number | null | undefined): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim()) {
    const ms = Date.parse(v);
    return Number.isFinite(ms) ? ms : null;
  }
  return null;
}

function utcDayFloor(ms: number): number {
  const d = new Date(ms);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

/**
 * 动态按真实产出/更新时间由新到旧排序批次（零硬编码批次名），自动为榜首打上 `isLatest: true`
 */
export function sortBatchesNewestFirst<T extends BatchTimeRecord>(batches: readonly T[]): RankedBatch<T>[] {
  const copy = [...batches];
  copy.sort((a, b) => {
    const aUpd = toEpochMs(a.updatedAtUtc);
    const bUpd = toEpochMs(b.updatedAtUtc);
    const aHas = aUpd !== null;
    const bHas = bUpd !== null;
    if (aHas !== bHas) return Number(bHas) - Number(aHas);
    if (aUpd !== null && bUpd !== null) {
      const aDay = utcDayFloor(aUpd);
      const bDay = utcDayFloor(bUpd);
      if (aDay !== bDay) return bDay - aDay;
      const aStart = toEpochMs(a.startedAtUtc);
      const bStart = toEpochMs(b.startedAtUtc);
      const aIntra = aStart !== null && utcDayFloor(aStart) < aDay ? aStart : aUpd;
      const bIntra = bStart !== null && utcDayFloor(bStart) < bDay ? bStart : bUpd;
      if (aIntra !== bIntra) return bIntra - aIntra;
      if (aUpd !== bUpd) return bUpd - aUpd;
    }
    const aIdx = a.firstIndex ?? Number.MAX_SAFE_INTEGER;
    const bIdx = b.firstIndex ?? Number.MAX_SAFE_INTEGER;
    if (aIdx !== bIdx) return aIdx - bIdx;
    return a.id.localeCompare(b.id);
  });
  return copy.map((item, idx) => ({ ...item, isLatest: idx === 0 && copy.length > 0 }));
}

function isAbortError(err: unknown): boolean {
  return (
    Boolean(err && typeof err === 'object' && 'name' in err && (err as { name?: string }).name === 'AbortError') ||
    String(err).includes('AbortError')
  );
}

export function useAudioAudition(sequenceGapMs = 280) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioEl, setAudioEl] = useState<HTMLAudioElement | null>(null);
  const bindAudioEl = useCallback((el: HTMLAudioElement | null) => {
    audioRef.current = el;
    setAudioEl(el);
  }, []);

  const playTokenRef = useRef(0);
  const seqTimerRef = useRef<number | null>(null);
  const seqQueueRef = useRef<{ track: AuditionTrack; index: number; token: number } | null>(null);
  const pendingSeekRef = useRef<{ time: number; autoPlay: boolean; token: number } | null>(null);

  const [nowPlaying, setNowPlaying] = useState<NowPlayingState | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loopOn, setLoopOn] = useState(false);
  const [playError, setPlayError] = useState('');

  const clearSeqTimer = useCallback(() => {
    if (seqTimerRef.current !== null) {
      window.clearTimeout(seqTimerRef.current);
      seqTimerRef.current = null;
    }
  }, []);

  /** 切筛选、切分页或点中无音频条目时调用：立刻停掉旧声音、取消连放定时器并清空旧波形 */
  const stopPlayback = useCallback(
    (notice = '') => {
      playTokenRef.current += 1;
      clearSeqTimer();
      seqQueueRef.current = null;
      pendingSeekRef.current = null;
      const el = audioRef.current;
      if (el) {
        el.pause();
        el.removeAttribute('data-src');
        el.removeAttribute('data-token');
        el.removeAttribute('src');
        el.load();
      }
      setIsPlaying(false);
      setIsAudioLoading(false);
      setCurrentTime(0);
      setDuration(0);
      setNowPlaying(null);
      setPlayError(notice);
    },
    [clearSeqTimer],
  );

  const safePlay = useCallback((el: HTMLAudioElement, token: number) => {
    const p = el.play();
    if (!p) return;
    p.catch((err: unknown) => {
      if (playTokenRef.current !== token) return;
      if (isAbortError(err)) {
        const retry = () => {
          if (playTokenRef.current !== token) return;
          el.play().catch((err2: unknown) => {
            if (playTokenRef.current !== token || isAbortError(err2)) return;
            setIsAudioLoading(false);
            setIsPlaying(false);
            setPlayError(`播放失败：${String(err2)}`);
          });
        };
        if (el.readyState >= 2) retry();
        else el.addEventListener('canplay', retry, { once: true });
        return;
      }
      setIsAudioLoading(false);
      setIsPlaying(false);
      setPlayError(`播放失败：${String(err)}`);
    });
  }, []);

  const playVariantInternal = useCallback(
    (track: AuditionTrack, variantIdx: number, playSequence: boolean, seekTo?: number) => {
      const v = track.variants[variantIdx];
      if (!v) {
        stopPlayback(`「${track.title}」暂无可播音频文件，已停止上一条播放。`);
        return;
      }

      // 并行预解码该条目的全部变体声波，连放切换变体时 0ms 瞬出新波形
      for (const cand of track.variants) {
        prefetchWaveformPeaks(cand.src);
      }

      const token = ++playTokenRef.current;
      clearSeqTimer();
      seqQueueRef.current = playSequence && track.variants.length > 1
        ? { track, index: variantIdx, token }
        : null;

      const loopAllowed = Boolean(track.loopAllowed && !playSequence);
      const loopOffsetSec = loopAllowed ? (track.loopOffsetSec ?? 0) : 0;
      if (!loopAllowed) setLoopOn(false);

      const fileTag = v.fileName ? ` · 文件 ${v.fileName}` : '';
      const variantTag =
        track.variants.length > 1
          ? `${v.variantId}（变体 ${variantIdx + 1}/${track.variants.length}）`
          : (track.subtitle ?? v.variantId);

      setPlayError('');
      setNowPlaying({
        itemId: track.itemId,
        title: track.title,
        subtitle: `${variantTag}${fileTag}`,
        src: v.src,
        loopAllowed,
        loopOffsetSec,
        variantIdx,
        variantTotal: track.variants.length,
      });

      const el = audioRef.current;
      if (!el) return;

      if (el.getAttribute('data-src') === v.src) {
        el.setAttribute('data-token', String(token));
        const target = seekTo ?? 0;
        if (el.readyState >= 1 && Number.isFinite(el.duration) && el.duration > 0) {
          const clamped = Math.max(0, Math.min(target, Math.max(0, el.duration - 0.05)));
          el.currentTime = clamped;
          setCurrentTime(clamped);
          pendingSeekRef.current = null;
          safePlay(el, token);
        } else if (seekTo !== undefined) {
          setIsAudioLoading(true);
          pendingSeekRef.current = { time: seekTo, autoPlay: true, token };
        } else {
          safePlay(el, token);
        }
      } else {
        el.pause();
        el.setAttribute('data-token', String(token));
        el.setAttribute('data-src', v.src);
        setIsPlaying(false);
        setIsAudioLoading(true);
        setCurrentTime(seekTo ?? 0);
        setDuration(0);
        // 赋值 el.src 已触发单次加载算法，切勿再调冗余 el.load()
        el.src = v.src;
        if (seekTo !== undefined) {
          pendingSeekRef.current = { time: seekTo, autoPlay: true, token };
        } else {
          pendingSeekRef.current = null;
          safePlay(el, token);
        }
      }
    },
    [clearSeqTimer, safePlay, stopPlayback],
  );

  const isCurrentToken = (el: HTMLAudioElement) =>
    el.getAttribute('data-token') === String(playTokenRef.current);

  /** 直接展开绑定到全局唯一 `<audio {...audioElementProps} />` */
  const audioElementProps = {
    ref: bindAudioEl,
    preload: 'metadata' as const,
    onPlay: (e: { currentTarget: HTMLAudioElement }) => {
      if (!isCurrentToken(e.currentTarget)) return;
      setIsPlaying(true);
    },
    onPlaying: (e: { currentTarget: HTMLAudioElement }) => {
      if (!isCurrentToken(e.currentTarget)) return;
      setIsAudioLoading(false);
      setIsPlaying(true);
    },
    onWaiting: (e: { currentTarget: HTMLAudioElement }) => {
      if (!isCurrentToken(e.currentTarget)) return;
      setIsAudioLoading(true);
    },
    onCanPlay: (e: { currentTarget: HTMLAudioElement }) => {
      if (!isCurrentToken(e.currentTarget)) return;
      setIsAudioLoading(false);
    },
    onPause: (e: { currentTarget: HTMLAudioElement }) => {
      if (!isCurrentToken(e.currentTarget)) return;
      setIsPlaying(false);
      setIsAudioLoading(false);
    },
    onTimeUpdate: (e: { currentTarget: HTMLAudioElement }) => {
      if (!isCurrentToken(e.currentTarget)) return;
      setCurrentTime(e.currentTarget.currentTime);
    },
    onLoadedMetadata: (e: { currentTarget: HTMLAudioElement }) => {
      const el = e.currentTarget;
      if (!isCurrentToken(el)) return;
      setDuration(Number.isFinite(el.duration) ? el.duration : 0);
      if (pendingSeekRef.current) {
        const { time, autoPlay, token } = pendingSeekRef.current;
        pendingSeekRef.current = null;
        if (token === playTokenRef.current) {
          const target = Math.max(0, Math.min(time, Math.max(0, (el.duration || 0) - 0.05)));
          el.currentTime = target;
          setCurrentTime(target);
          if (autoPlay) safePlay(el, token);
        }
      }
    },
    onEnded: (e: { currentTarget: HTMLAudioElement }) => {
      const el = e.currentTarget;
      if (!isCurrentToken(el)) return;
      if (loopOn && nowPlaying?.loopAllowed && nowPlaying.loopOffsetSec > 0.01) {
        el.currentTime = Math.min(nowPlaying.loopOffsetSec, Math.max(0, (el.duration || 0) - 0.05));
        safePlay(el, playTokenRef.current);
        return;
      }
      const queue = seqQueueRef.current;
      if (queue && queue.token === playTokenRef.current && queue.index + 1 < queue.track.variants.length) {
        const expectedToken = playTokenRef.current;
        const nextIdx = queue.index + 1;
        seqTimerRef.current = window.setTimeout(() => {
          if (playTokenRef.current !== expectedToken) return;
          playVariantInternal(queue.track, nextIdx, true);
        }, sequenceGapMs);
        return;
      }
      setIsPlaying(false);
      setIsAudioLoading(false);
    },
    onError: (e: { currentTarget: HTMLAudioElement }) => {
      if (!isCurrentToken(e.currentTarget)) return;
      if (e.currentTarget.error?.code === 1) return; // MEDIA_ERR_ABORTED
      setIsAudioLoading(false);
      setIsPlaying(false);
      setPlayError('音频加载失败或格式不受当前浏览器支持。');
    },
  };

  return {
    audioEl,
    audioElementProps,
    nowPlaying,
    isPlaying,
    isAudioLoading,
    currentTime,
    duration,
    loopOn,
    playError,
    setLoopOn,
    setCurrentTime,
    playTrack: playVariantInternal,
    stopPlayback,
  } as const;
}
