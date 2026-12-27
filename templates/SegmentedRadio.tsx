/**
 * 横向物理弹簧分段单选组件（全站替代原生 <select> 下拉框）
 * - 同时兼容 React 18 与 React 19，仅依赖 @react-spring/web（无需额外安装无头库；若项目已装 @base-ui/react 亦可无缝混用）
 * - 完整支持 WAI-ARIA radiogroup / radio、漫游 tabIndex 与 ←↑→↓ / Home / End 键盘导航
 * - 已修复空字符串 value === ''（「全部」筛选胶囊）测量滑块消失的常见坑
 */
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { animated, useSpring } from '@react-spring/web';

export type SegmentedOption<T extends string> = {
  value: T;
  label: ReactNode;
  sublabel?: string;
  badge?: string | number;
  tone?: 'gold' | 'emerald' | 'amber' | 'crimson' | 'slate';
  disabled?: boolean;
  title?: string;
};

export type SegmentedRadioProps<T extends string> = {
  options: readonly SegmentedOption<T>[];
  value: string;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  wrap?: boolean;
  disabled?: boolean;
  className?: string;
};

export function SegmentedRadio<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  wrap = false,
  disabled = false,
  className = '',
}: SegmentedRadioProps<T>) {
  const groupRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [indicator, setIndicator] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    visible: boolean;
  }>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    visible: false,
  });

  const activeOption = options.find(o => o.value === value);
  const activeTone = activeOption?.tone ?? 'gold';

  useLayoutEffect(() => {
    const measure = () => {
      const container = groupRef.current;
      // 注意：不可写 `if (!value)`，否则 value === ''（「全部」）时滑块会隐藏
      const el = itemRefs.current.get(value);
      if (!container || !el) {
        setIndicator(prev => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      setIndicator({
        left: el.offsetLeft,
        top: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
        visible: true,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (groupRef.current) ro.observe(groupRef.current);
    return () => ro.disconnect();
  }, [value, options]);

  const spring = useSpring({
    left: indicator.left,
    top: indicator.top,
    width: indicator.width,
    height: indicator.height,
    opacity: indicator.visible ? 1 : 0,
    config: { tension: 380, friction: 30, mass: 0.7 },
  });

  const enabledOptions = options.filter(o => !disabled && !o.disabled);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!enabledOptions.length) return;
    const step =
      e.key === 'ArrowLeft' || e.key === 'ArrowUp'
        ? -1
        : e.key === 'ArrowRight' || e.key === 'ArrowDown'
          ? 1
          : 0;
    if (step !== 0) {
      e.preventDefault();
      const curIdx = Math.max(0, enabledOptions.findIndex(o => o.value === value));
      const next = enabledOptions[(curIdx + step + enabledOptions.length) % enabledOptions.length];
      itemRefs.current.get(next.value)?.focus();
      onChange(next.value);
    } else if (e.key === 'Home') {
      e.preventDefault();
      const first = enabledOptions[0];
      itemRefs.current.get(first.value)?.focus();
      onChange(first.value);
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = enabledOptions[enabledOptions.length - 1];
      itemRefs.current.get(last.value)?.focus();
      onChange(last.value);
    }
  };

  const focusableValue = activeOption && !activeOption.disabled
    ? activeOption.value
    : enabledOptions[0]?.value;

  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={`seg-radio seg-radio-${size}${wrap ? ' seg-radio-wrap' : ''}${className ? ' ' + className : ''}`}
    >
      <animated.div
        aria-hidden="true"
        className={`seg-radio-thumb tone-${activeTone}`}
        style={spring}
      />
      {options.map(opt => {
        const checked = opt.value === value;
        const isItemDisabled = disabled || Boolean(opt.disabled);
        const tone = opt.tone ?? 'gold';
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            title={opt.title}
            aria-checked={checked}
            disabled={isItemDisabled}
            data-disabled={isItemDisabled ? '' : undefined}
            tabIndex={!isItemDisabled && opt.value === focusableValue ? 0 : -1}
            ref={node => {
              if (node) itemRefs.current.set(opt.value, node);
              else itemRefs.current.delete(opt.value);
            }}
            onClick={() => {
              if (!isItemDisabled && opt.value !== value) onChange(opt.value);
            }}
            className={`seg-radio-item tone-${tone}${checked ? ' is-checked' : ''}`}
          >
            <span className="seg-radio-label">{opt.label}</span>
            {opt.sublabel && <span className="seg-radio-sub">{opt.sublabel}</span>}
            {opt.badge !== undefined && <span className="seg-radio-badge">{opt.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}
