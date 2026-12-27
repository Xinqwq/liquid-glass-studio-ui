/**
 * 图片、插画、多图参考画廊、百级条目 10 个一组分批切换 & 100% 单屏免滚动对比展台模板
 * 1. MediaCard: 径向柔光展台 (--thumb-stage) + 左上毛玻璃格式角标 + 悬停抬升与微放大 + 右下悬浮操作胶囊
 * 2. ReferenceCarousel: Embla 自由惯性横拖轮播 + react-medium-image-zoom 毛玻璃平滑放大灯箱
 * 3. TactileUploadButton: 带忙碌锁定态的高手感图片上传按钮
 * 4. ChunkedGroupSwitcher: 百级场景/图集「每 10 个一组」两级横向弹簧切换器（告别满屏折行与下拉框）
 * 5. SingleScreenViewportStage: 100% 缩放下一屏完整看全 16:9 / 高清大图的锁高布局（把子机位条内联塞进标题行空白区）
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Zoom from 'react-medium-image-zoom';
import 'react-medium-image-zoom/dist/styles.css';
import { ChevronLeft, ChevronRight, ExternalLink, Loader2, Upload } from 'lucide-react';
import { SegmentedRadio } from './SegmentedRadio';

export type GalleryImageItem = {
  id: string;
  url: string;
  title: string;
  badge?: string;
};

export function MediaCard({
  title,
  subtitle,
  thumbnailUrl,
  cornerBadge,
  actionHint = '预览 ↗',
  footerLeft,
  footerRight,
  placeholderText = 'PREVIEW',
  onClick,
}: {
  title: string;
  subtitle?: string;
  thumbnailUrl?: string;
  cornerBadge?: string;
  actionHint?: string;
  footerLeft?: ReactNode;
  footerRight?: ReactNode;
  placeholderText?: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="media-card" onClick={onClick} aria-label={title}>
      <div className="media-card-stage">
        {thumbnailUrl ? (
          <img src={thumbnailUrl} alt={title} loading="lazy" decoding="async" />
        ) : (
          <span className="mesh-placeholder">
            ◇<small>{placeholderText}</small>
          </span>
        )}
        {cornerBadge && <span className="image-corner">{cornerBadge}</span>}
        {actionHint && <span className="preview-hint">{actionHint}</span>}
      </div>
      <div className="media-card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <strong style={{ fontSize: 14.5 }}>{title}</strong>
          {subtitle && <span style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{subtitle}</span>}
        </div>
        {(footerLeft || footerRight) && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, fontSize: 11.5, color: 'var(--text-secondary)' }}>
            <span>{footerLeft}</span>
            <span>{footerRight}</span>
          </div>
        )}
      </div>
    </button>
  );
}

export function ReferenceCarousel({
  images,
  emptyText = '暂未登记配套参考图。',
  hintText = '点击图片可平滑放大，拖动可横向浏览',
}: {
  images: GalleryImageItem[];
  emptyText?: string;
  hintText?: string;
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    dragFree: true,
    containScroll: 'trimSnaps',
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  if (!images.length) {
    return <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>{emptyText}</p>;
  }

  return (
    <div className="ref-carousel">
      <div className="ref-carousel-controls">
        <span className="ref-carousel-hint">{hintText}</span>
        <div className="ref-nav-btns">
          <button
            type="button"
            className="icon-btn"
            disabled={!canPrev}
            onClick={() => emblaApi?.scrollPrev()}
            aria-label="上一组图片"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            className="icon-btn"
            disabled={!canNext}
            onClick={() => emblaApi?.scrollNext()}
            aria-label="下一组图片"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
      <div className="embla-viewport" ref={emblaRef}>
        <div className="embla-container">
          {images.map(item => (
            <div className="embla-slide" key={item.id}>
              <div className="ref-card">
                <Zoom>
                  <img src={item.url} alt={item.title} loading="lazy" decoding="async" />
                </Zoom>
                <div className="ref-card-foot">
                  <span title={item.title}>{item.title}</span>
                  <a href={item.url} target="_blank" rel="noreferrer" title="新窗口打开原图">
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TactileUploadButton({
  label = '上传图片',
  busyLabel = '正在处理…',
  accept = 'image/*',
  multiple = false,
  busy = false,
  onFiles,
}: {
  label?: string;
  busyLabel?: string;
  accept?: string;
  multiple?: boolean;
  busy?: boolean;
  onFiles: (files: FileList) => void;
}) {
  return (
    <label
      className="ghost-btn"
      style={{
        cursor: busy ? 'not-allowed' : 'pointer',
        opacity: busy ? 0.55 : 1,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '7px 12px',
        borderRadius: 'var(--radius-sm)',
      }}
    >
      {busy ? <Loader2 size={14} className="spin-icon" /> : <Upload size={14} />}
      <span>{busy ? busyLabel : label}</span>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={busy}
        style={{ display: 'none' }}
        onChange={e => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.target.value = '';
        }}
      />
    </label>
  );
}

export type ChunkedItem = {
  id: string;
  label: string;
  badge?: string | number;
};

/**
 * 百级条目「10 个一组」两级横向弹簧切换器
 * - 当场景、关卡、分镜或画集达到几十甚至几百项时，平铺会撑爆十来行，用 `<select>` 又藏得太深；
 * - 第一层按 `groupSize`（默认 10）自动切分为 `01–10`、`11–20`… 分组胶囊，第二层仅展开当前组内的 10 个条目。
 */
export function ChunkedGroupSwitcher({
  items,
  value,
  onChange,
  groupSize = 10,
  groupAriaLabel = '选择分组区间',
  itemAriaLabel = '选择组内条目',
}: {
  items: readonly ChunkedItem[];
  value: string;
  onChange: (id: string) => void;
  groupSize?: number;
  groupAriaLabel?: string;
  itemAriaLabel?: string;
}) {
  const chunks = useMemo(() => {
    const out: { key: string; label: string; slice: ChunkedItem[] }[] = [];
    for (let i = 0; i < items.length; i += groupSize) {
      const slice = items.slice(i, i + groupSize);
      const from = String(i + 1).padStart(2, '0');
      const to = String(Math.min(items.length, i + slice.length)).padStart(2, '0');
      out.push({ key: String(i), label: `${from}–${to}`, slice });
    }
    return out;
  }, [items, groupSize]);

  const activeChunkIdx = useMemo(() => {
    const idx = items.findIndex(x => x.id === value);
    return idx >= 0 ? Math.floor(idx / groupSize) : 0;
  }, [items, value, groupSize]);

  const currentChunk = chunks[activeChunkIdx] ?? chunks[0];

  if (!items.length) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {chunks.length > 1 && (
        <SegmentedRadio
          size="sm"
          wrap
          ariaLabel={groupAriaLabel}
          value={currentChunk.key}
          onChange={nextKey => {
            const target = chunks.find(c => c.key === nextKey);
            if (target?.slice[0]) onChange(target.slice[0].id);
          }}
          options={chunks.map(c => ({
            value: c.key,
            label: c.label,
            badge: c.slice.length,
          }))}
        />
      )}
      <SegmentedRadio
        size="sm"
        wrap
        ariaLabel={itemAriaLabel}
        value={value}
        onChange={onChange}
        options={(currentChunk?.slice ?? []).map(item => ({
          value: item.id,
          label: item.label,
          badge: item.badge,
        }))}
      />
    </div>
  );
}

/**
 * 100% 浏览器缩放下一屏完整看全大图的锁高展台（免滚屏看全图方案）
 * - 把子视角/机位切换条 `inlineToolbar` 直接嵌进标题右侧空白区，省掉单独占高的一整行；
 * - 主画框高度锁定在 `calc(100dvh - chromeOffsetPx)`，内部图片 `object-fit: contain`，确保 100% 缩放无需拉垂直滚动条就能看清全图上下边缘。
 */
export function SingleScreenViewportStage({
  title,
  statusBadge,
  inlineToolbar,
  rightActions,
  chromeOffsetPx = 164,
  children,
}: {
  title: ReactNode;
  statusBadge?: ReactNode;
  /** 放入标题行中部空白区的子胶囊条（如 01–07 机位切换），不额外占用纵向高度 */
  inlineToolbar?: ReactNode;
  rightActions?: ReactNode;
  /** 顶栏 + 分组条占用的总像素高度，主图自动填满剩余视口高度 */
  chromeOffsetPx?: number;
  children: ReactNode;
}) {
  return (
    <section className="single-screen-card">
      <header className="single-screen-head">
        <div className="single-screen-title-group">
          <h2>{title}</h2>
          {statusBadge}
        </div>
        {inlineToolbar && <div className="single-screen-inline-bar">{inlineToolbar}</div>}
        {rightActions && <div className="single-screen-actions">{rightActions}</div>}
      </header>
      <div
        className="single-screen-canvas"
        style={{ height: `calc(100dvh - ${chromeOffsetPx}px)` }}
      >
        {children}
      </div>
    </section>
  );
}
