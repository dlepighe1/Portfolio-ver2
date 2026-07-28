import React from 'react';
import {
  BarChart2, Workflow, Sparkles, BookOpen, Layers, Code,
  Gamepad2, Cpu
} from 'lucide-react';
import { SKILLS } from '../../constants';
import type { Metric } from '../../types';
import { MetricCounter } from '../MetricCounter';
import { useReveal } from '../../hooks/useReveal';

// ── Shared animation wrapper ──────────────────────────────────────────────────
// Uses `.reveal-lift` (travel, no fade) rather than a framer-motion opacity
// animation. Everything this wraps is a glass panel, and fading the wrapper
// makes it the backdrop root for the panels inside it — which is what caused
// them to sample a transparent surface and render as flat grey rectangles.
export const FadeInSection: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
  const ref = useReveal<HTMLDivElement>({ delay: Math.round(delay * 1000) });
  return (
    <div ref={ref} className="reveal-lift">
      {children}
    </div>
  );
};

// ── Presence helpers ──────────────────────────────────────────────────────────
// Use these to render a section/field only when Sanity actually returned data,
// so sparsely-filled projects stay clean instead of showing blank cards.
export const hasText = (v?: string | null): v is string =>
  typeof v === 'string' && v.trim().length > 0;

export const hasItems = <T,>(v?: T[] | null): v is T[] =>
  Array.isArray(v) && v.length > 0;

// ── Accessible "open in lightbox" props ───────────────────────────────────────
// Spread onto any clickable image wrapper to make it keyboard-operable (Enter/Space),
// focusable, and announced to screen readers. Pair with a `focus-visible:ring-*` class.
export const zoomableProps = (onActivate: () => void, label: string) => ({
  role: 'button' as const,
  tabIndex: 0,
  'aria-label': label,
  onClick: onActivate,
  onKeyDown: (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onActivate();
    }
  },
});

// ── Shared metric grid (Impact / Results / etc.) ──────────────────────────────
// Renders nothing when there are no metrics, so it is safe to drop into any layout.
// Pass `id` when the default slug would collide with another section anchor
// on the same page.
export const MetricGrid: React.FC<{ title: string; metrics?: Metric[]; id?: string }> = ({ title, metrics, id }) => {
  if (!metrics || metrics.length === 0) return null;
  const anchor = id ?? title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return <MetricGridInner anchor={anchor} title={title} metrics={metrics} />;
};

// Split out so the reveal ref can sit on the glass panel itself rather than on a
// wrapper around it — an element's own opacity is applied after its
// backdrop-filter samples the page, so it fades correctly; an ancestor's does not.
const MetricGridInner: React.FC<{ anchor: string; title: string; metrics: Metric[] }> = ({
  anchor,
  title,
  metrics,
}) => {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section id={anchor} className="scroll-mt-28">
      <div ref={ref} className="reveal glass-panel p-fl-lg md:p-fl-xl rounded-fl-2xl space-y-fl-md">
        <h3 className="text-fl-1 font-bold text-slate-900 dark:text-white">{title}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-fl-sm">
          {metrics.map((metric, idx) => (
            <MetricCounter key={idx} metric={metric} />
          ))}
        </div>
      </div>
    </section>
  );
};

// ── Tech icon helper ──────────────────────────────────────────────────────────
export const getTechIcon = (techName: string) => {
  const normalized = techName.trim().toLowerCase();

  const skill = SKILLS.find(s => s.name.toLowerCase() === normalized);
  if (skill) {
    const IconComponent = skill.icon;
    if (typeof IconComponent === 'function' || typeof IconComponent === 'object') {
      const Icon = IconComponent as React.ElementType;
      return <Icon size={18} />;
    }
  }

  switch (normalized) {
    case 'tensorflow':
      return <Cpu size={18} />;
    case 'd3.js':
    case 'd3':
      return <BarChart2 size={18} />;
    case 'langchain':
      return <Workflow size={18} />;
    case 'openai api':
    case 'openai':
      return <Sparkles size={18} />;
    case 'arkit':
      return <Layers size={18} />;
    case 'unity':
      return <Gamepad2 size={18} />;
    case 'swift':
      return <Code size={18} />;
    case 'storybook':
      return <BookOpen size={18} />;
    default:
      return <Code size={18} />;
  }
};

// ── Tech color helper ─────────────────────────────────────────────────────────
export const getTechColorClass = (techName: string): string => {
  const normalized = techName.trim().toLowerCase();
  switch (normalized) {
    case 'react':
      return 'text-[#61DAFB]';
    case 'typescript':
      return 'text-[#3178C6]';
    case 'javascript':
      return 'text-[#F7DF1E]';
    case 'python':
      return 'text-[#3776AB]';
    case 'tensorflow':
      return 'text-[#FF6F00]';
    case 'pytorch':
      return 'text-[#EE4C2C]';
    case 'opencv':
      return 'text-[#5C3EE8]';
    case 'd3.js':
    case 'd3':
      return 'text-[#F9A03F]';
    case 'langchain':
      return 'text-[#38B2AC]';
    case 'openai api':
    case 'openai':
      return 'text-[#10A37F]';
    case 'next.js':
      return 'text-slate-800 dark:text-white';
    case 'tailwind':
    case 'tailwind css':
      return 'text-[#06B6D4]';
    case 'css':
    case 'css3':
      return 'text-[#1572B6]';
    case 'html':
    case 'html5':
      return 'text-[#E34F26]';
    case 'flask':
      return 'text-slate-800 dark:text-slate-200';
    case 'node.js':
    case 'node':
      return 'text-[#339933]';
    case 'mysql':
      return 'text-[#4479A1]';
    case 'postgresql':
      return 'text-[#4169E1]';
    case 'redis':
      return 'text-[#DC382D]';
    case 'aws':
      return 'text-[#FF9900]';
    case 'google cloud platform':
    case 'gcp':
      return 'text-[#4285F4]';
    case 'docker':
      return 'text-[#2496ED]';
    case 'git':
      return 'text-[#F05032]';
    case 'n8n':
      return 'text-[#FF6C37]';
    case 'figma':
      return 'text-[#F24E1E]';
    case 'linux':
      return 'text-[#FCC624]';
    case 'arkit':
      return 'text-[#007AFF]';
    case 'unity':
      return 'text-slate-800 dark:text-white';
    case 'swift':
      return 'text-[#F05138]';
    case 'storybook':
      return 'text-[#FF4785]';
    default:
      return 'text-blue-500';
  }
};
