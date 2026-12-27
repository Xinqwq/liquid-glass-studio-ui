/**
 * 在 index.html 的 <head> 内加入以下 8 行同步脚本，可实现首屏 0 闪烁恢复主题：
 *
 * <html lang="zh-CN" data-theme="apple">
 * <script>
 *   (function () {
 *     try {
 *       var allowed = ['apple', 'celadon', 'ming', 'sage', 'linear', 'obsidian', 'rose', 'rose-pop'];
 *       var t = localStorage.getItem('studio_ui_theme_v2');
 *       if (t && allowed.indexOf(t) !== -1) document.documentElement.dataset.theme = t;
 *     } catch (e) {}
 *   })();
 * </script>
 */
import { useEffect, useState } from 'react';
import { Globe, Palette } from 'lucide-react';
import { toast } from 'sonner';
import { GlassPopoverSelect } from './GlassPopoverSelect';
import { SegmentedRadio } from './SegmentedRadio';
import { Tooltip } from './Tooltip';
import {
  DEFAULT_THEME_STORAGE_KEY,
  getThemeDisplayLabel,
  getThemeMeta,
  isThemeId,
  THEMES,
  PINK_TONES,
  type ThemeId,
  type ThemeLocale,
} from './themes';

export function useStudioTheme(
  storageKey = DEFAULT_THEME_STORAGE_KEY,
  defaultTheme: ThemeId = 'apple'
) {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return isThemeId(saved) ? saved : defaultTheme;
    } catch {
      return defaultTheme;
    }
  });

  const themeMeta = getThemeMeta(themeId);

  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    const metaEl = document.querySelector('meta[name="theme-color"]');
    if (metaEl) metaEl.setAttribute('content', themeMeta.swatchBg);
    try {
      localStorage.setItem(storageKey, themeId);
    } catch {
      // Ignore private-mode storage restrictions
    }
  }, [themeId, themeMeta.swatchBg, storageKey]);

  return { themeId, setThemeId, themeMeta } as const;
}

const PINK_STORAGE_KEY = DEFAULT_THEME_STORAGE_KEY + '_pink';

export function ThemeStrip({
  themeId,
  onChange,
  locale = 'zh',
  compact = false,
  notifyOnSwitch = true,
}: {
  themeId: ThemeId;
  onChange: (next: ThemeId) => void;
  locale?: ThemeLocale;
  compact?: boolean;
  notifyOnSwitch?: boolean;
}) {
  const pink = PINK_TONES.find(t => t.id === themeId);
  const [lastPink, setLastPink] = useState(() => {
    try {
      const saved = localStorage.getItem(PINK_STORAGE_KEY);
      return PINK_TONES.find(t => t.id === saved) ?? PINK_TONES[0];
    } catch {
      return PINK_TONES[0];
    }
  });
  useEffect(() => {
    if (!pink) return;
    setLastPink(pink);
    try { localStorage.setItem(PINK_STORAGE_KEY, pink.id); } catch { /* Session only. */ }
  }, [pink]);
  return (
    <div className="theme-picker">
      <div className="theme-strip" role="radiogroup" aria-label="界面配色主题">
        <Palette size={13} className="theme-strip-icon" />
        {THEMES.map(base => {
          const t = base.id === 'rose' ? pink ?? lastPink : base;
          const active = t.id === themeId;
          const display = getThemeDisplayLabel(t, locale);
          return (
            <Tooltip key={base.id} content={`${display} · ${t.tagline}`}>
              <button
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={display}
                className={`theme-pill${active ? ' is-active' : ''}`}
                onClick={() => {
                  if (active) return;
                  onChange(t.id);
                  if (notifyOnSwitch) {
                    toast.success(display, { description: t.tagline });
                  }
                }}
              >
                <span
                  className="theme-swatch"
                  style={{ background: `linear-gradient(135deg, ${t.swatchBg} 48%, ${t.swatchAccent} 52%)` }}
                />
                {!compact && <span className="theme-pill-text">{display}</span>}
              </button>
            </Tooltip>
          );
        })}
      </div>
      {pink && (
        <div className="pink-switch" role="group" aria-label={getThemeDisplayLabel(pink, locale)}>
          {PINK_TONES.map(t => {
            const label = t.tone![locale];
            return (
              <button key={t.id} type="button" aria-label={label} aria-pressed={t === pink}
                title={label + ' · ' + t.swatchAccent.toUpperCase()}
                onClick={() => { if (t !== pink) onChange(t.id); }}>
                <i aria-hidden="true" style={{ background: t.swatchAccent }} />
                {!compact && label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export type LocalePreference = 'system' | 'zh' | 'ja' | 'en';

const LOCALE_OPTIONS = [
  { value: 'system' as const, short: '自动', full: '跟随系统 (Auto)' },
  { value: 'zh' as const, short: '中', full: '简体中文' },
  { value: 'ja' as const, short: '日', full: '日本語' },
  { value: 'en' as const, short: 'EN', full: 'English' },
];

/**
 * 顶栏语言切换器（彻底替代 `🌐 中 ∨` 原生 `<select>` 下拉框！）
 * - `mode="inline"`（默认推荐）：平铺紧凑弹簧胶囊 `🌐 自动 | 中 | 日 | EN`，一次点击秒切
 * - `mode="popover"`（极窄顶栏空间）：使用主题化毛玻璃浮层 `GlassPopoverSelect`，绝不弹出系统黑白原生下拉框
 */
export function LocaleStrip({
  value,
  onChange,
  mode = 'inline',
}: {
  value: LocalePreference;
  onChange: (next: LocalePreference) => void;
  mode?: 'inline' | 'popover';
}) {
  if (mode === 'popover') {
    return (
      <GlassPopoverSelect
        ariaLabel="界面语言切换"
        icon={<Globe size={13} />}
        value={value}
        onChange={onChange}
        options={LOCALE_OPTIONS.map(o => ({
          value: o.value,
          label: o.full,
          shortLabel: o.short,
        }))}
      />
    );
  }

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <Globe size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
      <SegmentedRadio
        size="sm"
        ariaLabel="界面语言切换"
        value={value}
        onChange={onChange}
        options={LOCALE_OPTIONS.map(o => ({
          value: o.value,
          label: o.short,
          title: o.full,
        }))}
      />
    </div>
  );
}
