import { useState, useRef, type ReactNode } from 'react';
import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingPortal,
  offset,
  shift,
  size,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useListNavigation,
  useRole,
  type Placement,
} from '@floating-ui/react';
import { Check, ChevronDown } from 'lucide-react';

export type PopoverSelectOption<T extends string> = {
  value: T;
  label: ReactNode;
  /** Compact label shown inside the trigger button (defaults to label) */
  shortLabel?: ReactNode;
  description?: string;
  badge?: string;
  disabled?: boolean;
};

/**
 * Liquid Glass 自定义浮层选择器（次选方案：仅用于顶栏极窄空间或 >8 项收纳菜单）
 * - 首选仍应使用平铺横向弹簧 `SegmentedRadio`（一次点击直达，不藏选项）
 * - 当空间确实放不下平铺胶囊（如移动端顶栏 `🌐 中 ∨` 或收纳菜单）时，必须用本组件渲染主题化毛玻璃浮层，
 *   严禁使用原生 `<select>` / `<option>`（包括 `appearance: none` 或 `opacity: 0` 透明覆盖的 `<select>`，
 *   否则点开会弹出操作系统原生黑白方框列表！）
 */
export function GlassPopoverSelect<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  icon,
  placement = 'bottom-end',
  className = '',
}: {
  options: readonly PopoverSelectOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  icon?: ReactNode;
  placement?: Placement;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const listRef = useRef<Array<HTMLElement | null>>([]);

  const selectedIndex = Math.max(
    0,
    options.findIndex(o => o.value === value),
  );
  const current = options[selectedIndex] ?? options[0];

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(6),
      flip({ padding: 10 }),
      shift({ padding: 10 }),
      size({
        padding: 10,
        apply({ rects, elements, availableHeight }) {
          Object.assign(elements.floating.style, {
            minWidth: `${Math.max(156, Math.round(rects.reference.width))}px`,
            maxHeight: `${Math.max(180, Math.min(360, Math.floor(availableHeight)))}px`,
          });
        },
      }),
    ],
  });

  const click = useClick(context, { event: 'mousedown' });
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: 'listbox' });
  const listNav = useListNavigation(context, {
    listRef,
    activeIndex,
    selectedIndex,
    onNavigate: setActiveIndex,
    loop: true,
  });

  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
    click,
    dismiss,
    role,
    listNav,
  ]);

  return (
    <>
      <button
        ref={refs.setReference}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        className={`glass-select-trigger${open ? ' is-open' : ''}${className ? ' ' + className : ''}`}
        {...getReferenceProps()}
      >
        {icon && <span className="glass-select-icon">{icon}</span>}
        <span className="glass-select-value">{current ? (current.shortLabel ?? current.label) : ''}</span>
        <ChevronDown size={13} className={`glass-select-chevron${open ? ' is-open' : ''}`} />
      </button>

      {open && (
        <FloatingPortal>
          <FloatingFocusManager context={context} modal={false}>
            <div
              ref={refs.setFloating}
              style={floatingStyles}
              className="glass-select-popover"
              {...getFloatingProps()}
            >
              {options.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={opt.value}
                    ref={node => {
                      listRef.current[idx] = node;
                    }}
                    type="button"
                    role="option"
                    tabIndex={isActive ? 0 : -1}
                    aria-selected={isSelected}
                    disabled={opt.disabled}
                    className={`glass-select-option${isSelected ? ' is-selected' : ''}${isActive ? ' is-active' : ''}`}
                    {...getItemProps({
                      onClick() {
                        if (opt.disabled) return;
                        onChange(opt.value);
                        setOpen(false);
                      },
                      onKeyDown(e) {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (opt.disabled) return;
                          onChange(opt.value);
                          setOpen(false);
                        }
                      },
                    })}
                  >
                    <span className="glass-select-opt-main">
                      <span className="glass-select-opt-label">{opt.label}</span>
                      {opt.description && <small className="glass-select-opt-desc">{opt.description}</small>}
                    </span>
                    <span className="glass-select-opt-right">
                      {opt.badge && <span className="glass-select-opt-badge">{opt.badge}</span>}
                      {isSelected && <Check size={14} className="glass-select-check" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </>
  );
}
