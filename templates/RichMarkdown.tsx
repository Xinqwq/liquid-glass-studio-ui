import { useEffect, useId, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Zoom from 'react-medium-image-zoom';
import 'react-medium-image-zoom/dist/styles.css';
import { codeToHtml, type BundledLanguage } from 'shiki';
import mermaid from 'mermaid';
import { Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { getThemeMeta, type ThemeId } from './themes';

function configureMermaid(themeId: ThemeId) {
  const meta = getThemeMeta(themeId);
  mermaid.initialize({
    startOnLoad: false,
    theme: meta.mode === 'light' ? 'neutral' : 'dark',
    securityLevel: 'strict',
    themeVariables: {
      ...meta.mermaidVars,
      fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
    },
  });
}

function MermaidBlock({ code, themeId }: { code: string; themeId: ThemeId }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [svg, setSvg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    let active = true;
    configureMermaid(themeId);
    mermaid
      .render(`mmd_${uid}_${themeId}_${Date.now()}`, code)
      .then(res => {
        if (active) {
          setSvg(res.svg);
          setErr('');
        }
      })
      .catch(e => {
        if (active) setErr(String(e));
      });
    return () => {
      active = false;
    };
  }, [code, uid, themeId]);

  if (err) {
    return (
      <div className="code-frame">
        <div className="code-frame-head"><span>MERMAID</span></div>
        <pre><code>{code}</code></pre>
      </div>
    );
  }
  if (!svg) return <div className="mermaid-box mermaid-loading">正在绘制流程图…</div>;
  return <div className="mermaid-box" dangerouslySetInnerHTML={{ __html: svg }} />;
}

const langAlias: Record<string, string> = {
  ts: 'typescript', tsx: 'tsx', js: 'javascript', jsx: 'jsx',
  cs: 'csharp', csharp: 'csharp', py: 'python', ps1: 'powershell',
  powershell: 'powershell', sh: 'bash', bash: 'bash', json: 'json',
  md: 'markdown', css: 'css', html: 'html', yaml: 'yaml', yml: 'yaml',
  gd: 'gdscript', gdscript: 'gdscript', sql: 'sql', xml: 'xml',
};

function ShikiCodeBlock({ code, lang, themeId }: { code: string; lang: string; themeId: ThemeId }) {
  const [html, setHtml] = useState('');
  const [copied, setCopied] = useState(false);
  const normalized = langAlias[lang.toLowerCase()] ?? (lang.toLowerCase() || 'text');

  useEffect(() => {
    let active = true;
    if (normalized === 'text') {
      setHtml('');
      return;
    }
    const meta = getThemeMeta(themeId);
    codeToHtml(code, { lang: normalized as BundledLanguage, theme: meta.shikiTheme })
      .then(out => {
        if (active) setHtml(out);
      })
      .catch(() => {
        if (active) setHtml('');
      });
    return () => {
      active = false;
    };
  }, [code, normalized, themeId]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success('已复制代码片段');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error('剪贴板写入失败');
    }
  }

  return (
    <div className="code-frame">
      <div className="code-frame-head">
        <span>{normalized.toUpperCase()}</span>
        <button type="button" className="icon-btn" onClick={copyCode}>
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? '已复制' : '复制'}
        </button>
      </div>
      {html ? (
        <div className="shiki-wrap" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre><code>{code}</code></pre>
      )}
    </div>
  );
}

export type HeadingItem = { level: number; text: string; id: string };

export function extractHeadings(markdown: string): HeadingItem[] {
  const out: HeadingItem[] = [];
  let inFence = false;
  for (const raw of markdown.split('\n')) {
    const t = raw.trim();
    if (t.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(#{2,3})\s+(.+)$/.exec(t);
    if (!m) continue;
    const text = m[2].replace(/[*`[\]]/g, '').trim();
    const id = 'h_' + out.length + '_' + text.slice(0, 24).replace(/\s+/g, '_');
    out.push({ level: m[1].length, text, id });
  }
  return out;
}

export function RichMarkdown({
  content,
  themeId = 'apple',
  resolveAssetUrl = href => href,
}: {
  content: string;
  themeId?: ThemeId;
  resolveAssetUrl?: (href: string) => string;
}) {
  const headings = useMemo(() => extractHeadings(content), [content]);
  let headingCursor = 0;

  return (
    <div className="rich-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          h2: ({ children }) => {
            const h = headings[headingCursor++];
            return <h2 id={h?.id}>{children}</h2>;
          },
          h3: ({ children }) => {
            const h = headings[headingCursor++];
            return <h3 id={h?.id}>{children}</h3>;
          },
          img: ({ src, alt }) => {
            if (!src) return null;
            const resolved = /^https?:\/\//.test(src) ? src : resolveAssetUrl(src);
            return (
              <Zoom>
                <img src={resolved} alt={alt ?? ''} loading="lazy" className="zoomable-doc-img" />
              </Zoom>
            );
          },
          pre: ({ children }) => <>{children}</>,
          code: ({ className, children }) => {
            const match = /language-([^\s]+)/.exec(className || '');
            const text = String(children).replace(/\n$/, '');
            const isBlock = Boolean(match) || text.includes('\n');
            if (!isBlock) return <code>{children}</code>;
            const lang = match?.[1] ?? 'text';
            if (lang.toLowerCase() === 'mermaid') return <MermaidBlock code={text} themeId={themeId} />;
            return <ShikiCodeBlock code={text} lang={lang} themeId={themeId} />;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
