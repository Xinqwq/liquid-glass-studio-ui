import { useEffect, type ReactNode } from 'react';
import { Command } from 'cmdk';
import { Palette, Search } from 'lucide-react';
import { THEME_VARIANTS, type ThemeId } from './themes';

export type PaletteEntry = {
  id: string;
  label: string;
  keywords?: string;
  meta?: string;
  icon?: ReactNode;
  onPick: () => void;
};

export type PaletteGroup = {
  heading: string;
  items: PaletteEntry[];
};

export function CommandPalette({
  open,
  onOpenChange,
  groups,
  onSwitchTheme,
  placeholder = '检索页面、模板、草稿、3D 资产或切换配色主题…',
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: PaletteGroup[];
  onSwitchTheme?: (themeId: ThemeId) => void;
  placeholder?: string;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="全局快速检索"
      className="cmdk-dialog"
    >
      <div className="cmdk-input-wrap">
        <Search size={16} className="cmdk-icon" />
        <Command.Input placeholder={placeholder} />
        <kbd className="cmdk-kbd">ESC</kbd>
      </div>
      <Command.List className="cmdk-list">
        <Command.Empty className="cmdk-empty">未找到匹配条目，试试换个关键词。</Command.Empty>

        {groups.map(group =>
          group.items.length > 0 ? (
            <Command.Group key={group.heading} heading={group.heading}>
              {group.items.map(item => (
                <Command.Item
                  key={item.id}
                  value={`${item.label} ${item.keywords ?? ''} ${item.meta ?? ''}`}
                  onSelect={() => {
                    onOpenChange(false);
                    item.onPick();
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.meta && <small>{item.meta}</small>}
                </Command.Item>
              ))}
            </Command.Group>
          ) : null
        )}

        {onSwitchTheme && (
          <Command.Group heading="一键切换配色主题">
            {THEME_VARIANTS.map(t => (
              <Command.Item
                key={t.id}
                value={`theme 主题 配色 ${t.label} ${t.labelEn} ${t.tagline} ${t.swatchAccent}`}
                onSelect={() => {
                  onSwitchTheme(t.id);
                  onOpenChange(false);
                }}
              >
                <Palette size={14} />
                <span>{t.label} · {t.tone?.zh ?? t.labelEn}</span>
                <small>{t.tagline}</small>
              </Command.Item>
            ))}
          </Command.Group>
        )}
      </Command.List>
    </Command.Dialog>
  );
}
