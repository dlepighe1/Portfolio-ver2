import type { Project } from '../types';

// Per-type visual identity for project detail pages. `accent` is an RGB
// triplet consumed as a CSS variable (`rgb(var(--pd-accent) / <alpha>)`) so
// one wrapper div can theme every section beneath it.
export interface ProjectTheme {
  label: string;
  accent: string;
  /** Utility classes for the hero type badge. */
  badgeClasses: string;
  /** Default icon tint for section headers. */
  iconClasses: string;
}

const THEMES: Record<Project['projectType'], ProjectTheme> = {
  ai_ml_case_study: {
    label: 'AI / ML Case Study',
    accent: '139 92 246',
    badgeClasses: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/30',
    iconClasses: 'text-violet-500',
  },
  software_app: {
    label: 'Software / App',
    accent: '59 130 246',
    badgeClasses: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30',
    iconClasses: 'text-blue-500',
  },
  ui_ux_design: {
    label: 'UI/UX Design',
    accent: '236 72 153',
    badgeClasses: 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/30',
    iconClasses: 'text-pink-500',
  },
  automation_system: {
    label: 'Automation System',
    accent: '245 158 11',
    badgeClasses: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    iconClasses: 'text-amber-500',
  },
};

export const getProjectTheme = (type: Project['projectType']): ProjectTheme =>
  THEMES[type] ?? THEMES.software_app;
