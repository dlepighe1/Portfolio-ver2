import React from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, ExternalLink, FileText, Github, Globe, Info, Layers, Loader, Pause, Play, Target, UserRound } from 'lucide-react';
import { sanityImg } from '../../lib/sanity';
import { Metric, ProjectPage, Section, SectionImage, pickRelated } from '../../lib/sanityProjectPage';
import { PROJECT_COPY, ResultCopy, SPEC_COPY, STEP_COPY, SpecCopy } from '../../lib/projectCopy';

/*
 * The project page body: cover, key results, sections, sidebar, related projects. Markup only;
 * the look lives in project.css and the movement in lib/projectMotion.ts. It has no hooks or
 * motion, so the site and the static lab (scripts/build-project-lab.mjs) render the same thing.
 */

const Inline: React.FC<{ text?: string }> = ({ text }) => (
  <>
    {(text ?? '').split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((p, i) =>
      p.startsWith('**') && p.endsWith('**') && p.length > 4 ? <strong key={i}>{p.slice(2, -2)}</strong>
      : p.startsWith('`') && p.endsWith('`') && p.length > 2 ? <code key={i}>{p.slice(1, -1)}</code>
      : <React.Fragment key={i}>{p}</React.Fragment>)}
  </>
);

/** Breaks one long block every three sentences (decimals like 0.827 stay whole). */
const Paragraphs: React.FC<{ text?: string }> = ({ text }) => {
  const s = (text ?? '').split(/(?<=[.!?])\s+(?=[A-Z])/);
  const out: string[] = [];
  for (let i = 0; i < s.length; i += 3) out.push(s.slice(i, i + 3).join(' '));
  return <div className="pd-prose">{out.map((p, i) => <p key={i}><Inline text={p} /></p>)}</div>;
};

const Value: React.FC<{ m: Metric }> = ({ m }) => {
  const trend = m.trend === 'up' ? <i className="pd-tr" aria-label="up">▲</i> : m.trend === 'down' ? <i className="pd-tr dn" aria-label="down">▼</i> : null;
  const text = m.value != null ? (Number.isInteger(m.value) ? m.value.toLocaleString('en-US') : String(m.value)) : m.textValue ?? '';
  return <>{trend}<span data-count={text}>{text}</span>{m.value != null && m.unit && <small>{m.unit}</small>}</>;
};

const LINK_TITLE: Record<string, string> = {
  github: 'GitHub', demo: 'Live demo', figma: 'Figma', video: 'Video', report: 'Report', article: 'Article',
  paper: 'Paper (PDF)', arxiv: 'arXiv', huggingface: 'Hugging Face', kaggle: 'Kaggle', dataset: 'Dataset',
  notebook: 'Notebook', n8n: 'n8n workflow', make: 'Make scenario', other: 'Link',
};
const SECTION_DEFAULT: Record<string, string> = {
  secFraming: 'Brief', secSpecs: 'Specifications', secSteps: 'How it works', secMetrics: 'Results',
  secResultVisuals: 'Visuals', secGallery: 'Gallery', secInsights: 'Key insights', secCallout: 'Notes',
  secChallenges: 'Challenges & solutions', secLearnings: 'Learnings & next steps', secCitation: 'Citation',
};
/** Older default headings saved in Sanity, and what they are called now. */
const RENAMED: Record<string, string> = { 'Problem, goal, outcome': 'Brief', 'Dataset & model': 'Data & model', 'Result visuals': 'Visuals' };
const titleOf = (s: Section) => (s.heading && (RENAMED[s.heading] ?? s.heading)) || SECTION_DEFAULT[s._type] || '';

/** Empty seeded blocks stay hidden, as the Studio promises. */
const hasContent = (s: Section) => {
  const x = s as Record<string, unknown>;
  return ['problem', 'goal', 'outcome', 'text', 'learned', 'bibtex', 'apa'].some((k) => typeof x[k] === 'string' && (x[k] as string).trim() !== '')
    || ['panels', 'steps', 'metrics', 'images', 'items', 'next'].some((k) => Array.isArray(x[k]) && (x[k] as unknown[]).length > 0);
};
export const visibleSections = (page: ProjectPage) => page.sections.filter((s) => SECTION_DEFAULT[s._type] && hasContent(s));
export const tocOf = (page: ProjectPage) => [
  { id: 'overview', title: 'Overview' },
  ...visibleSections(page).map((s, i) => ({ id: `s-${i}`, title: titleOf(s) })),
];

/** The headline metrics, or the first three Results when none are set in Sanity. */
export const keyResults = (page: ProjectPage): Metric[] => {
  if (page.highlightMetrics.length) return page.highlightMetrics.slice(0, 3);
  const r = page.sections.find((s) => s._type === 'secMetrics') as { metrics?: Metric[] } | undefined;
  return (r?.metrics ?? []).filter((m) => m.value != null || m.textValue).slice(0, 3);
};

const Shot: React.FC<{ im: SectionImage; w: number }> = ({ im, w }) => (
  <button type="button" className="pd-shot" style={{ '--ar': im.w && im.h ? +(im.w / im.h).toFixed(4) : 1.6 } as React.CSSProperties}
    data-zoom={sanityImg(im.url, 2400)} aria-label={`Enlarge ${im.title || im.caption || 'image'}`}>
    <img src={sanityImg(im.url, w)} width={im.w} height={im.h} alt={im.title || im.caption || ''} loading="lazy" />
  </button>
);

const Slider: React.FC<{ kind: 'images' | 'results'; label: string; children: React.ReactNode }> = ({ kind, label, children }) => (
  <div className={`pd-slider is-${kind}`} data-slider={kind}>
    <div className="pd-strip" role="group" tabIndex={0} aria-label={`${label}, scrolls sideways`}>{children}</div>
    <button type="button" className="pd-arrow is-prev" data-step="-1" aria-label={`Previous ${kind === 'images' ? 'image' : 'result'}`}><ArrowLeft size={18} /></button>
    <button type="button" className="pd-arrow is-next" data-step="1" aria-label={`Next ${kind === 'images' ? 'image' : 'result'}`}><ArrowRight size={18} /></button>
    <div className="pd-ctrl"><span className="pd-dots" aria-hidden />
      {kind === 'images' && <button type="button" className="pd-play" aria-label="Pause slideshow"><Pause size={15} /><Play size={15} /></button>}</div>
  </div>
);

/** Brand colour per kind of link: black code, blue demo, green benchmark, yellow documents. */
const linkTone = (l: { kind: string; label?: string }) =>
  /benchmark/i.test(l.label ?? '') ? 'is-green' : l.kind === 'github' ? 'is-black' : l.kind === 'demo' ? 'is-blue'
  : ['report', 'article', 'paper', 'arxiv', 'notebook'].includes(l.kind) ? 'is-yellow' : '';

/** A button and the pop-up it slides out (lib/projectMotion.ts keeps the two side by side). */
const Tip: React.FC<{ id: string; about: string; title: string; icon?: boolean; children: React.ReactNode }> = ({ id, about, title, icon, children }) => (
  <>
    <button type="button" className={icon ? 'pd-i' : 'pd-info'} popoverTarget={id} aria-label={`Details: ${about}`}><Info size={18} aria-hidden />{!icon && 'Details'}</button>
    <div id={id} popover="manual" className="pd-tip"><h4>{title}</h4>{children}</div>
  </>
);

const BRIEF = [['problem', 'Problem', AlertTriangle], ['goal', 'Goal', Target], ['outcome', 'Outcome', CheckCircle2]] as const;

type Of<T extends string> = Extract<Section, { _type: T }>;
const Block: React.FC<{ s: Section; copy: Record<string, ResultCopy>; specs: Record<string, SpecCopy>; steps: Record<string, string>; id: string }> = ({ s, copy, specs, steps, id }) => {
  switch (s._type) {
    case 'secFraming': {
      const x = s as Of<'secFraming'>;
      return <div className="pd-frame">{BRIEF.filter(([k]) => x[k]).map(([k, t, Icon]) => (
        <div key={k} className={`pd-c pd-row pd-lit is-${k}`}><span className="pd-ico"><Icon size={22} aria-hidden /></span><div><h3>{t}</h3><p><Inline text={x[k]} /></p></div></div>))}</div>;
    }
    case 'secSpecs':
      return <div className="pd-specs">{((s as Of<'secSpecs'>).panels ?? []).map((p, i) => (
        <div key={i} className="pd-c"><h3>{p.title}</h3><dl>{(p.rows ?? []).map((r, j) => {
          const c = specs[r.key];
          return (
            <div key={j} data-anchor><dt>{r.key}</dt><dd><Inline text={c?.fact ?? r.value} /></dd>
              {c && <dd><Tip icon id={`${id}-p${i}-${j}`} about={r.key} title={r.key}>
                {c.list ? <ul>{c.list.map((t, k) => <li key={k}><Inline text={t} /></li>)}</ul> : <p><Inline text={r.value} /></p>}</Tip></dd>}
            </div>
          );
        })}</dl></div>))}</div>;
    case 'secSteps':
      return <ol className="pd-steps">{((s as Of<'secSteps'>).steps ?? []).map((t, i) => {
        const detail = t.detail || steps[t.label];
        return <li key={i}><span className="pd-num">{i + 1}</span><div><h3>{t.label}</h3>{detail && <p><Inline text={detail} /></p>}</div></li>;
      })}</ol>;
    case 'secMetrics':
      return <Slider kind="results" label="Results">{((s as Of<'secMetrics'>).metrics ?? []).map((m, i) => {
        const c = copy[m.label] ?? {};
        return (
          <div key={i} className="pd-c pd-met">
            <b><Value m={m} /></b><h3>{c.name ?? m.label}</h3>{c.plain && <p>{c.plain}</p>}
            {m.description && <Tip id={`${id}-m${i}`} about={c.name ?? m.label} title={m.label}><p><Inline text={m.description} /></p></Tip>}
          </div>
        );
      })}</Slider>;
    case 'secResultVisuals':
    case 'secGallery':
      return <Slider kind="images" label={titleOf(s)}>{((s as Of<'secGallery'>).images ?? []).map((im, i) => (
        <figure key={i}>{im.title && <h3>{im.title}</h3>}<Shot im={im} w={1600} />{im.caption && <figcaption><Inline text={im.caption} /></figcaption>}</figure>))}</Slider>;
    case 'secInsights':
      return <div className="pd-ins">{((s as Of<'secInsights'>).items ?? []).map((t, i) => (
        <div key={i} className="pd-c"><h3><Inline text={t.title} /></h3>{t.description && <p><Inline text={t.description} /></p>}</div>))}</div>;
    case 'secCallout':
      return <div className="pd-c pd-callout"><p><Inline text={(s as Of<'secCallout'>).text} /></p></div>;
    case 'secChallenges':
      return <div className="pd-chal">{((s as Of<'secChallenges'>).items ?? []).map((t, i) => (
        <div key={i} className="pd-c pd-lit"><h3><Inline text={t.challenge} /></h3><dl>
          {t.solution && <div><dt>Solution</dt><dd><Inline text={t.solution} /></dd></div>}
          {t.impact && <div><dt>Impact</dt><dd><Inline text={t.impact} /></dd></div>}</dl></div>))}</div>;
    case 'secLearnings': {
      const x = s as Of<'secLearnings'>;
      return (
        <div className="pd-learn">
          {x.learned && <div className="pd-c"><h3>What I learned</h3><Paragraphs text={x.learned} /></div>}
          {!!x.next?.length && <div className="pd-c"><h3>{x.nextHeading || "What's next"}</h3><ul>{x.next.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ul></div>}
        </div>
      );
    }
    case 'secCitation': {
      const x = s as Of<'secCitation'>;
      return <div className="pd-cite">{x.bibtex && <pre>{x.bibtex}</pre>}{x.apa && <p><Inline text={x.apa} /></p>}</div>;
    }
    default: return null;
  }
};

/** One delegated click handler for zoom and the index. */
export const handleBodyClick = (e: React.MouseEvent, onZoom: (src: string) => void) => {
  const t = e.target as HTMLElement;
  const zoom = t.closest<HTMLElement>('[data-zoom]');
  if (zoom) { onZoom(zoom.dataset.zoom!); return; }
  const jump = t.closest<HTMLAnchorElement>('a[data-jump]');
  if (jump) { e.preventDefault(); document.getElementById(jump.dataset.jump!)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
};

type Props = {
  page: ProjectPage;
  active?: string;
  /** Animated title on the site, plain heading in the lab. */
  title?: React.ReactNode;
  backLink?: (inner: React.ReactNode, className: string) => React.ReactNode;
  projectLink?: (id: string, inner: React.ReactNode, className: string) => React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
};

const ProjectBody: React.FC<Props> = ({ page, active, title, backLink, projectLink, onClick }) => {
  const sections = visibleSections(page);
  const results = keyResults(page);
  const copy = PROJECT_COPY[page.id] ?? {};
  const toc = tocOf(page);
  const tags = page.tags.slice(0, 5);
  const wip = page.status === 'in-progress';
  const facts = ([['Role', page.role, UserRound], ['Timeline', page.timeline, CalendarDays], ['Status', wip ? 'In progress' : 'Completed', wip ? Loader : CheckCircle2], ['Type', page.category, Layers]] as const).filter(([, v]) => v);
  const back = <><ArrowLeft size={18} />Back to Projects</>;
  return (
    <div className="pd" onClick={onClick}>
      <div className="pd-in">
        <header className={`pd-hero${page.title.length > 28 ? ' is-long' : ''}`}>
          <img src={sanityImg(page.image, 1800)} alt="" />
          <div className="pd-scrim" />
          {backLink ? backLink(back, 'pd-back') : <a className="pd-back" href="#">{back}</a>}
          <div className="pd-heroin">
            <ul className="pd-tags">{tags.map((t) => <li key={t}>{t}</li>)}{page.tags.length > 5 && <li>+{page.tags.length - 5} more</li>}</ul>
            {title ?? <h1>{page.title}</h1>}
          </div>
        </header>

        {results.length > 0 && (
          <section className="pd-results" aria-label="Key results">{results.map((m, i) => (
            <div key={i} className="pd-c pd-res"><b><Value m={m} /></b><span>{copy[m.label]?.key ?? m.label}</span></div>))}</section>
        )}

        <div className="pd-grid">
          <aside className="pd-side">
            {page.links.length > 0 && <div className="pd-c pd-links"><h3>Links</h3><div>{page.links.map((l, i) => (
              <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className={linkTone(l)}>
                {l.kind === 'github' ? <Github size={17} /> : l.kind === 'demo' ? <Globe size={17} /> : <FileText size={17} />}{l.label || LINK_TITLE[l.kind] || 'Link'}<ExternalLink size={14} className="pd-ext" /></a>))}</div></div>}
            <div className="pd-c pd-facts"><h3>At a glance</h3><dl>{facts.map(([k, v, Icon]) => <div key={k}><Icon size={19} aria-hidden /><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
            <div className="pd-c pd-stack"><h3>Built with</h3><p>{page.tags.map((t) => <span key={t}>{t}</span>)}</p></div>
            <nav className="pd-c pd-toc" aria-label="On this page"><h3>On this page</h3><ul>{toc.map((t) => (
              <li key={t.id}><a href={`#${t.id}`} data-jump={t.id} aria-current={active === t.id ? 'true' : undefined}><span>{t.title}</span></a></li>))}</ul></nav>
          </aside>
          <div className="pd-main">
            <section id="overview" className="pd-sec is-overview"><h2>Overview</h2><div className="pd-body"><div className="pd-c"><Paragraphs text={page.longDescription || page.description} /></div></div></section>
            {sections.map((s, i) => (
              <section key={i} id={`s-${i}`} className={`pd-sec is-${s._type}`}><h2>{titleOf(s)}</h2><div className="pd-body"><Block s={s} copy={copy} specs={SPEC_COPY[page.id] ?? {}} steps={STEP_COPY[page.id] ?? {}} id={`s-${i}`} /></div></section>))}
          </div>
        </div>

        <section className="pd-more"><h2>More like this</h2><div>{pickRelated(page).map((r) => {
          const inner = <><div className="pd-pic"><img src={sanityImg(r.image, 700)} alt="" loading="lazy" /></div><span><b>{r.title.split(':')[0]}</b>{r.category}<i className="pd-go"><ArrowRight size={17} aria-hidden /></i></span></>;
          return <React.Fragment key={r.id}>{projectLink ? projectLink(r.id, inner, 'pd-c pd-card') : <a className="pd-c pd-card" href="#" data-goto={r.id}>{inner}</a>}</React.Fragment>;
        })}</div></section>
      </div>
    </div>
  );
};

export default ProjectBody;
