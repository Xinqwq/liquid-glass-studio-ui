import { useEffect, useRef } from 'react';
import './feature-motion.css';

const icons = {
  network: 'M8 6a3 3 0 1 1-6 0a3 3 0 1 1 6 0M22 6a3 3 0 1 1-6 0a3 3 0 1 1 6 0M15 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0M8 6h8M7 9l4 6m2 0l4-6',
  compose: 'M4 20l1-5L17 3a2.8 2.8 0 0 1 4 4L9 19zM14 6l4 4m-4 10h7',
  sync: 'M3 10A9 9 0 0 1 19 6l2 2m0-5v5h-5m5 6a9 9 0 0 1-16 4l-2-2m0 5v-5h5',
  reply: 'M4 21l1-5a9 8 0 1 1 4 3zM8 11h.2m3.7 0h.2m3.7 0h.2',
  activity: 'M2 12h5l3-9 4 18 3-9h5',
  tune: 'M3 6h5m5 0h8M3 12h11m5 0h2M3 18h2m5 0h11M8 4v4m6 2v4m-4 2v4',
  lint: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12l3 3 5-6',
  audit: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
  terminal: 'M4 5l7 7-7 7m9 0h8',
};

export type MotionScene = keyof typeof icons;

function Sparks() {
  return <g fill="var(--accent)">
    {[[15, 9, .7], [46, -8, 1], [88, 10, .8], [122, -5, .6], [68, 0, .45]].map(([x,y,k],i) =>
      <g key={i} transform={'translate('+x+' '+y+') scale('+k+')'}>
        <path className="lgm-spark" style={{animationDelay: -i*.32+'s'}} d="M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10" />
      </g>)}
  </g>;
}

function Network() {
  const routes = [
    [80, 23, 'M80 23Q100 23 100 35V70Q100 84 114 84H126', 'M-7 0h14m-7-7V7m-5-12L5 5M5-5L-5 5'],
    [220, 23, 'M220 23Q200 23 200 35V70Q200 84 186 84H174', 'M0-8L7 4H-7Z'],
    [35, 86, 'M35 86H125', 'M0-8L8 0 0 8-8 0Z'],
    [265, 86, 'M265 86H175', 'M-7-3L0-7 7-3 0 1ZM-7 2L0 6 7 2'],
    [80, 149, 'M80 149Q100 149 100 137V102Q100 88 114 88H126', 'M-3-5L-8 0-3 5M3-5L8 0 3 5'],
    [220, 149, 'M220 149Q200 149 200 137V102Q200 88 186 88H174', 'M-7 0C-7-9 7-9 7 0S-7 9-7 0M-3 0h6'],
  ] as const;
  return <>
    <path className="lgm-guide" d="M35 86V63Q35 52 46 52H254Q265 52 265 63V109Q265 120 254 120H46Q35 120 35 109ZM80 23V149M220 23V149" />
    {routes.map(([x, y, d, mark], i) => <g key={i}>
      <path d={d} className="lgm-guide" />
      <path d={d} className="lgm-packet" pathLength="100" style={{animationDelay: -i*.38+'s'}} />
      <circle cx={x} cy={y} r="16" className="lgm-pane" />
      <path d={mark} transform={'translate('+x+' '+y+')'} className="lgm-icon" />
    </g>)}
    <rect className="lgm-pane lgm-shadow" x="113" y="62" width="74" height="48" rx="14" />
    <rect x="118" y="67" width="64" height="38" rx="10" fill="var(--accent-soft)" />
    <text x="150" y="90" textAnchor="middle" className="lgm-bright">{'{ UI }'}</text>
  </>;
}

function Editor({ lint }: { lint: boolean }) {
  return <g className="lgm-hover">
    <rect className="lgm-pane lgm-shadow" x="29" y="28" width="242" height="116" rx="13" />
    <path className="lgm-guide" d="M29 59H271M93 59V144" />
    <text x="43" y="48">v2</text>
    <rect x="65" y="36" width="45" height="16" rx="8" fill="var(--accent-soft)" />
    <text x="87" y="48" className="lgm-bright" textAnchor="middle">{lint?'LINT':'LIVE'}</text>
    <text x="254" y="48" textAnchor="end">index.md</text>
    {[0,1,2,3].map(i => <rect key={i} x="43" y={76+i*13} width={i===1?27:35} height="4" rx="2" className="lgm-bar" />)}
    {[0,1,2,3].map(i => <g key={i} transform={'translate(111 '+(76+i*15)+')'}>
      <rect width={i===3?89:137} height="5" rx="2.5" className="lgm-bar" />
      <rect className="lgm-write" style={{animationDelay: -i*.6+'s'}} x={[60,10,74,24][i]} width={i===1?58:36} height="5" rx="2.5" />
      {lint && i%2===1 && <path className="lgm-wave" style={{animationDelay: i*.65+'s'}} d="M19 9q2-3 4 0t4 0t4 0t4 0t4 0t4 0t4 0t4 0t4 0t4 0" />}
    </g>)}
    <g transform={lint?'translate(112 108)':'translate(114 78)'}><Sparks /></g>
  </g>;
}

function Sync() {
  return <g>
    <rect className="lgm-pane lgm-shadow" x="33" y="19" width="234" height="134" rx="13" />
    <text x="48" y="41">draft → main</text>
    <rect x="188" y="28" width="64" height="19" rx="9" fill="var(--accent-soft)" />
    <text className="lgm-bright" x="220" y="41" textAnchor="middle">MERGED</text>
    <path className="lgm-guide" d="M33 55H267" />
    {['palette.css', 'motion.tsx', 'guide.md'].map((s,i)=>
      <g key={s} transform={'translate(49 '+(77+i*28)+')'}>
        <path className="lgm-guide" d="M0-11H8L12-7V3H0ZM8-11V-7H12" />
        <text x="23">{s}</text>
        <path d="M189-4l4 4 8-9" className="lgm-tick" style={{animationDelay:i*.45+'s'}} />
      </g>)}
  </g>;
}

function Reply() {
  return <>
    <g className="lgm-ask">
      <rect className="lgm-pane lgm-shadow" x="115" y="28" width="153" height="42" rx="21" />
      <text x="191" y="53" textAnchor="middle">Theme preview?</text>
      <circle cx="268" cy="68" r="3" className="lgm-pane" />
    </g>
    <g className="lgm-answer">
      <rect x="33" y="92" width="168" height="46" rx="23" fill="var(--accent)" />
      <circle cx="31" cy="137" r="4" fill="var(--accent)" />
      <g transform="translate(47 116)" className="lgm-stars"><Sparks /></g>
      {[0,1,2].map(i=><circle key={i} className="lgm-dot" style={{animationDelay:i*.13+'s'}} cx={104+i*13} cy="115" r="3.5" />)}
    </g>
  </>;
}

function Table({ audit }: { audit: boolean }) {
  const rows = audit ? [['Layout','9.4'],['Contrast','9.8'],['Keyboard','9.6']] :
    [['01s','Theme applied'],['08s','Viewer ready'],['12s','Preview built'],['19s','File opened']];
  return <>
    <rect className="lgm-pane lgm-shadow" x="30" y="17" width="240" height="138" rx="12" />
    <path className="lgm-guide" d={audit?'M30 50H270M175 17V155':'M30 50H270M85 17V155'} />
    <text x="45" y="38">{audit?'CHECK':'AGO'}</text>
    <text x={audit?191:100} y="38">{audit?'SCORE':'EVENT'}</text>
    <svg x="31" y="51" width="238" height="99" overflow="hidden">
      <g className={audit?'lgm-scan':'lgm-scroll'}>
        {(audit? rows : [...rows,...rows]).map(([a,b],i)=><g key={i} transform={'translate(0 '+i*33+')'}>
          <path className="lgm-guide" d="M0 32H238" />
          <text x="14" y="20">{a}</text><text x={audit?160:69} y="20">{b}</text>
          {audit && <text x="182" y="20">/10</text>}
        </g>)}
      </g>
      {audit && <g className="lgm-stripe"><rect width="238" height="33" fill="var(--accent-soft)" /><path d="M1 3v27" stroke="var(--accent)" strokeWidth="3" /></g>}
    </svg>
  </>;
}

function Tune() {
  return <>
    <rect className="lgm-pane lgm-shadow" x="33" y="23" width="234" height="126" rx="13" />
    {['BLUR','TINT','LIGHT'].map((s,i)=><g key={s} transform={'translate(53 '+(52+i*34)+')'}>
      <text y="4">{s}</text>
      <rect className="lgm-bar" x="65" y="-2" width="128" height="4" rx="2" />
      <g className="lgm-slide" style={{animationDelay: -i*1.5+'s'}}>
        <circle cx="126" r="10" fill="var(--accent-soft)" />
        <circle cx="126" r="5" fill="var(--accent)" />
      </g>
    </g>)}
  </>;
}

function Terminal() {
  return <g className="lgm-shadow">
    <rect x="14" y="24" width="272" height="124" rx="12" fill="#141215" stroke="var(--border-strong)" />
    {[0,1,2].map(i=><circle key={i} cx={33+i*15} cy="42" r="4.5" fill={['#ff777d','#ffd068','#6bddab'][i]} />)}
    <path d="M14 58H286" stroke="#ffffff20" />
    <text x="33" y="81" fill="#cabfc8">studio / preview</text>
    <text x="33" y="105" fill="#fff">$</text>
    <text x="50" y="105" fill="#fff" className="lgm-type" textLength="126" lengthAdjust="spacingAndGlyphs">npm run build</text>
    <text x="33" y="129" fill="#7fe8be" className="lgm-done">✓ 9 scenes ready</text>
    <path d="M181 94v14" stroke="var(--terminal-cursor, #ff99ca)" strokeWidth="2" className="lgm-cursor" />
  </g>;
}

function Illustration({ scene }: { scene: MotionScene }) {
  switch (scene) {
    case 'network': return <Network />;
    case 'compose': case 'lint': return <Editor lint={scene === 'lint'} />;
    case 'sync': return <Sync />;
    case 'reply': return <Reply />;
    case 'activity': case 'audit': return <Table audit={scene === 'audit'} />;
    case 'tune': return <Tune />;
    case 'terminal': return <Terminal />;
  }
}

/** Decorative only. Keep the caption and any real status in accessible HTML. */
export function FeatureMotion({ scene, paused = false }: { scene: MotionScene; paused?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([e]) => svg.toggleAttribute('data-away', !e.isIntersecting));
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);
  return <svg ref={ref} className="lgm" viewBox="0 0 300 172" aria-hidden="true" focusable="false" data-paused={paused}>
    <rect x="73" y="9" width="154" height="154" rx="22" className="lgm-guide" />
    <Illustration scene={scene} />
  </svg>;
}

export function FeatureCard({ scene, title, description, paused = false, index }: {
  scene: MotionScene; title: string; description: string; paused?: boolean; index?: number;
}) {
  return <article className="lgm-card">
    <h3><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" className="lgm-icon"><path d={icons[scene]} /></svg>{title}</h3>
    <p>{description}</p>
    <FeatureMotion scene={scene} paused={paused} />
    <div className="lgm-caption" aria-hidden="true">{scene}{index != null && '  /  '+String(index).padStart(2,'0')}</div>
  </article>;
}
