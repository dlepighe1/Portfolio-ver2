import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart2, Workflow, Sparkles, BookOpen, Layers, Code,
  Gamepad2, Cpu
} from 'lucide-react';
import { SKILLS } from '../../constants';
import type { Metric } from '../../types';
import { MetricCounter } from '../MetricCounter';

// ── Shared animation wrapper ──────────────────────────────────────────────────
export const FadeInSection: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-10% 0px -10% 0px' }}
    transition={{
      opacity: { duration: 0.15, ease: 'easeOut', delay: delay * 0.15 },
      y: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1], delay },
    }}
  >
    {children}
  </motion.div>
);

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
export const MetricGrid: React.FC<{ title: string; metrics?: Metric[] }> = ({ title, metrics }) => {
  if (!metrics || metrics.length === 0) return null;
  return (
    <FadeInSection>
      <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {metrics.map((metric, idx) => (
            <MetricCounter key={idx} metric={metric} />
          ))}
        </div>
      </div>
    </FadeInSection>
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
