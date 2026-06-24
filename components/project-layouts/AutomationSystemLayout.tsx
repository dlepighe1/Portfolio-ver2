import React from 'react';
import {
  Award, Layers, Workflow, ShieldAlert, ArrowRight, BookOpen,
  ZoomIn, Check, Code, Database, Cpu, Activity, ExternalLink, Zap
} from 'lucide-react';
import type { Project } from '../../types';
import { MetricCounter } from '../MetricCounter';
import { FadeInSection, MetricGrid, getTechIcon, getTechColorClass, zoomableProps, hasText, hasItems } from './layoutHelpers';

// ── Automation step icon helper ───────────────────────────────────────────────
const getAutomationStepIcon = (step: string) => {
  const s = step.toLowerCase();
  if (s.includes('trigger') || s.includes('schedule') || s.includes('start') || s.includes('cron') || s.includes('event')) {
    return <Zap size={16} />;
  }
  if (s.includes('ingest') || s.includes('fetch') || s.includes('download') || s.includes('read') || s.includes('input') || s.includes('receive')) {
    return <Database size={16} />;
  }
  if (s.includes('parse') || s.includes('extract') || s.includes('ocr') || s.includes('analyze') || s.includes('process')) {
    return <Cpu size={16} />;
  }
  if (s.includes('clean') || s.includes('validate') || s.includes('verify') || s.includes('filter')) {
    return <Activity size={16} />;
  }
  if (s.includes('save') || s.includes('store') || s.includes('insert') || s.includes('write') || s.includes('db') || s.includes('database')) {
    return <Code size={16} />;
  }
  if (s.includes('notify') || s.includes('email') || s.includes('send') || s.includes('alert') || s.includes('slack') || s.includes('output')) {
    return <ExternalLink size={16} />;
  }
  return <Workflow size={16} />;
};

// ─────────────────────────────────────────────────────────────────────────────

export const AutomationSystemLayout: React.FC<{ project: Project; setLightboxImage: (s: string | null) => void }> = ({ project, setLightboxImage }) => {
  return (
    <div className="space-y-12">
      {/* Key Benefits */}
      {project.keyBenefits && (
        <FadeInSection>
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 m-0 leading-none">
              <Award size={20} className="text-emerald-500" />
              Key System Benefits
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {project.keyBenefits.map((benefit: string, idx: number) => (
                <div key={idx} className="flex gap-3.5 items-center glass-card p-4 rounded-2xl border-transparent hover:border-emerald-500/20">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0 shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                    <Check size={14} />
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </FadeInSection>
      )}

      {/* Highlight Metrics */}
      {project.highlightMetrics && project.highlightMetrics.length > 0 && (
        <FadeInSection>
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Key Metrics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {project.highlightMetrics.map((metric, idx) => (
                <MetricCounter key={idx} metric={metric} />
              ))}
            </div>
          </div>
        </FadeInSection>
      )}

      {/* Impact Metrics */}
      {project.impact && project.impact.length > 0 && (
        <FadeInSection>
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Impact</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {project.impact.map((metric, idx) => (
                <MetricCounter key={idx} metric={metric} />
              ))}
            </div>
          </div>
        </FadeInSection>
      )}

      {/* Results Metrics */}
      <MetricGrid title="Results" metrics={project.result} />

      {/* System Architecture */}
      {hasText(project.architectureDiagram) && (
        <FadeInSection>
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers size={20} className="text-purple-500" />
              Automation Architecture Flow
            </h3>
            <div
              {...zoomableProps(() => setLightboxImage(project.architectureDiagram || null), 'View larger: architecture diagram')}
              className="glass-card p-3 rounded-2xl overflow-hidden cursor-zoom-in group aspect-video relative flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <img src={project.architectureDiagram} alt="Architecture Diagram" className="w-full h-full object-contain rounded-xl" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <ZoomIn size={24} className="text-white" />
              </div>
            </div>
          </div>
        </FadeInSection>
      )}

      {/* Steps & Tech Stack */}
      <FadeInSection>
        <div className={`grid grid-cols-1 gap-8 ${hasItems(project.workflowSteps) ? 'lg:grid-cols-12' : ''}`}>
          {hasItems(project.workflowSteps) && (
            <div className="lg:col-span-8 glass-panel p-6 md:p-8 rounded-3xl space-y-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Workflow size={20} className="text-blue-500" />
                Automation Sequence Steps
              </h3>
              <div className="space-y-4">
                {project.workflowSteps.map((step: string, idx: number) => (
                  <div key={idx} className="flex gap-4 items-start glass-card p-4 rounded-2xl border-transparent hover:border-blue-500/20">
                    <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-500 shrink-0 shadow-[0_0_15px_rgba(59,130,246,0.15)]">
                      {getAutomationStepIcon(step)}
                    </div>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 pt-1 leading-normal">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="lg:col-span-4 glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 m-0 leading-none">
              <Code size={20} className="text-purple-500" />
              Tech Stack
            </h3>
            <div className="flex flex-col gap-2.5">
              {project.tags.map((tech: string, idx: number) => (
                <div key={idx} className="glass-card px-4 py-3.5 rounded-2xl flex items-center gap-3 border-transparent hover:border-purple-500/20">
                  <div className={`${getTechColorClass(tech)} shrink-0`}>
                    {getTechIcon(tech)}
                  </div>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{tech}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </FadeInSection>

      {/* Challenges & Solutions */}
      {project.challengesSolutions && (
        <FadeInSection>
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldAlert size={20} className="text-red-500" />
              Technical Challenges & Solutions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.challengesSolutions.map((item, idx: number) => (
                <div key={idx} className="glass-card p-5 rounded-2xl space-y-2 border-l-2 border-l-red-500/50 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight mb-2">{item.challenge}</h4>
                  </div>
                  <div className="flex gap-2 items-start pl-3.5 border-l border-slate-200 dark:border-white/5 mt-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed"><span className="font-semibold text-emerald-500 dark:text-emerald-400">Solution:</span> {item.solution}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </FadeInSection>
      )}

      {/* Learnings & Improvements */}
      {(hasText(project.whatILearned) || hasItems(project.nextImprovements)) && (
        <FadeInSection>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {hasText(project.whatILearned) && (
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-[40px] pointer-events-none" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen size={20} className="text-blue-500" />
              What I Learned
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed whitespace-pre-line font-light">
              {project.whatILearned}
            </p>
          </div>
          )}

          {hasItems(project.nextImprovements) && (
            <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ArrowRight size={20} className="text-purple-500" />
                Future Roadmap Improvements
              </h3>
              <ul className="space-y-3">
                {project.nextImprovements.map((step: string, idx: number) => (
                  <li key={idx} className="flex gap-2.5 items-start text-sm text-slate-600 dark:text-slate-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-2 shrink-0" />
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        </FadeInSection>
      )}
    </div>
  );
};
