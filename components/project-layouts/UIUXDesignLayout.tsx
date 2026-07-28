import React from 'react';
import {
  Sparkles, Workflow, Layers, ShieldAlert, Check, ArrowRight,
  BookOpen, ZoomIn
} from 'lucide-react';
import type { Project } from '../../types';
import { MetricGrid, zoomableProps, hasText, hasItems } from './layoutHelpers';
import { Section } from './Section';
import { SnapCarousel } from '../SnapCarousel';
import { RichText } from '../../lib/richText';
import { FlowRail } from './FlowRail';


// ─────────────────────────────────────────────────────────────────────────────

export const UIUXDesignLayout: React.FC<{ project: Project; setLightboxImage: (s: string | null) => void }> = ({ project, setLightboxImage }) => {
  const showBrief = hasText(project.designBrief) || hasText(project.targetUsers);
  const showMoodboard = hasItems(project.researchInspiration);

  return (
    <div className="space-y-12">
      {/* Design Brief & Moodboard */}
      {(showBrief || showMoodboard) && (
      <Section id="brief" title="Brief & Research" bare>
        <div className={`grid grid-cols-1 gap-8 ${showBrief && showMoodboard ? 'lg:grid-cols-12' : ''}`}>
          {showBrief && (
          <div className={`${showBrief && showMoodboard ? 'lg:col-span-5' : ''} glass-panel p-6 md:p-8 rounded-3xl space-y-6 justify-between flex flex-col relative overflow-hidden`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-[40px] pointer-events-none" />
            {hasText(project.designBrief) && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Design Brief</h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-light whitespace-pre-line"><RichText text={project.designBrief} /></p>
            </div>
            )}
            {hasText(project.targetUsers) && (
            <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-white/5">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Target Audience</h4>
              <p className="text-slate-700 dark:text-slate-300 text-sm font-semibold"><RichText text={project.targetUsers} /></p>
            </div>
            )}
          </div>
          )}

          {showMoodboard && (
            <div className={`${showBrief && showMoodboard ? 'lg:col-span-7' : ''} glass-panel p-6 md:p-8 rounded-3xl space-y-4`}>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles size={20} className="text-purple-500" />
                Research & Inspiration Moodboard
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.researchInspiration.map((img: string, idx: number) => (
                  <div
                    key={idx}
                    {...zoomableProps(() => setLightboxImage(img), `View larger: inspiration image ${idx + 1}`)}
                    className="relative aspect-video rounded-2xl overflow-hidden cursor-zoom-in border border-slate-200 dark:border-white/5 group shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <img src={img} alt={`Inspiration asset ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <ZoomIn size={18} className="text-white" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Section>
      )}

      {/* Design Process track */}
      {hasItems(project.designProcessSteps) && (
        <Section id="process" title="Design Process" icon={Workflow}>
          {/* The previous version captioned each step from a hardcoded list of
              five descriptions indexed by position, so a project whose steps
              differed from that assumed order was labelled with someone else's
              process. Removed: the step text from the CMS is the only real
              content here. */}
          <FlowRail steps={project.designProcessSteps} />
        </Section>
      )}

      {/* Design System specifications */}
      {project.designSystem && (hasItems(project.designSystem.colors) || hasItems(project.designSystem.typography) || hasItems(project.designSystem.componentsList) || hasItems(project.designSystem.icons)) && (
        <Section
          id="design-system"
          title="Design System & Guidelines"
          icon={Layers}
          subtitle="Foundational tokens built for cross-platform scalability"
        >

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {hasItems(project.designSystem.colors) && (
                <div className="glass-inset p-5 rounded-2xl space-y-4">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Colors</span>
                  <div className="space-y-2.5">
                    {project.designSystem.colors.map((color, idx: number) => (
                      <div key={idx} className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg shadow-inner border border-white/10 shrink-0" style={{ backgroundColor: color.hex }} />
                        <div className="space-y-0.5">
                          <span className="block text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">{color.name}</span>
                          <span className="block text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest">{color.hex}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hasItems(project.designSystem.typography) && (
                <div className="glass-inset p-5 rounded-2xl space-y-4">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Typography</span>
                  <div className="space-y-3 pt-1">
                    {project.designSystem.typography.map((font: string, idx: number) => (
                      <div key={idx} className="space-y-0.5">
                        <span className="block text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                          {font.includes('(') ? font.split('(')[0].trim() : font}
                        </span>
                        <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                          {font.includes('(') ? font.split('(')[1].replace(')', '').trim() : 'Font Family'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hasItems(project.designSystem.componentsList) && (
                <div className="glass-inset p-5 rounded-2xl space-y-4">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Components</span>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {project.designSystem.componentsList.map((component: string, idx: number) => (
                      <span key={idx} className="px-3 py-1.5 rounded-full bg-[rgb(var(--pd-accent)/0.08)] border border-[rgb(var(--pd-accent)/0.25)] text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {component}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {hasItems(project.designSystem.icons) && (
                <div className="glass-inset p-5 rounded-2xl space-y-4">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Icons</span>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {project.designSystem.icons.map((icon: string, idx: number) => (
                      <span key={idx} className="px-3 py-1.5 rounded-full bg-[rgb(var(--pd-accent)/0.08)] border border-[rgb(var(--pd-accent)/0.25)] text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {icon}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
        </Section>
      )}

      {/* Selected Screens showcase */}
      {hasItems(project.selectedScreens) && (
        <Section id="screens" title="Selected Screens Showcase">
            {/* 3-per-view slider so any number of screens fits without stretching the page */}
            <SnapCarousel
              ariaLabel="Selected screens"
              items={project.selectedScreens.map((screen, idx: number) => (
                <div key={idx} className="glass-inset overflow-hidden rounded-2xl border-transparent flex flex-col group shadow-lg h-full">
                  <div
                    {...zoomableProps(() => setLightboxImage(screen.screenImage), `View larger: ${screen.screenName}`)}
                    className="relative aspect-[4/3] overflow-hidden cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <img src={screen.screenImage} alt={screen.screenName} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <ZoomIn size={18} className="text-white" />
                    </div>
                  </div>
                  <div className="p-4 border-t border-slate-200 dark:border-white/5 bg-[#020617]/5 dark:bg-white/[0.02] flex-1">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{screen.screenName}</span>
                  </div>
                </div>
              ))}
            />
        </Section>
      )}

      {/* UX Decisions & Iterations */}
      {(hasItems(project.uxDecisions) || hasItems(project.iterations)) && (
      <Section id="ux-decisions" title="UX Decisions & Iterations" bare>
        <div className={`grid grid-cols-1 gap-8 ${hasItems(project.uxDecisions) && hasItems(project.iterations) ? 'lg:grid-cols-12' : ''}`}>
          {hasItems(project.uxDecisions) && (
            <div className={`${hasItems(project.uxDecisions) && hasItems(project.iterations) ? 'lg:col-span-5' : ''} glass-panel p-6 md:p-8 rounded-3xl space-y-6`}>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert size={20} className="text-blue-500" />
                UX Rationale & Decisions
              </h3>
              <ul className="space-y-4">
                {project.uxDecisions.map((decision: string, idx: number) => {
                  const parts = decision.split(':');
                  const title = parts[0]?.trim();
                  const desc = parts.slice(1).join(':')?.trim();
                  return (
                    <li key={idx} className="flex gap-3 items-start">
                      <div className="w-5 h-5 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 shrink-0">
                        <Check size={12} />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200"><RichText text={title} /></h4>
                        {desc && <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-light"><RichText text={desc} /></p>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {hasItems(project.iterations) && (
            <div className={`${hasItems(project.uxDecisions) && hasItems(project.iterations) ? 'lg:col-span-7' : ''} glass-panel p-6 md:p-8 rounded-3xl space-y-6 flex flex-col justify-between`}>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Workflow size={20} className="text-purple-500" />
                Before & After Iterations
              </h3>
              {project.iterations.map((iter, idx: number) => (
                <div key={idx} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Before</span>
                      <div
                        {...zoomableProps(() => setLightboxImage(iter.beforeImage), 'View larger: before design')}
                        className="relative aspect-video rounded-xl overflow-hidden cursor-zoom-in border border-slate-200 dark:border-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      >
                        <img src={iter.beforeImage} alt="Before design" className="w-full h-full object-cover" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">After</span>
                      <div
                        {...zoomableProps(() => setLightboxImage(iter.afterImage), 'View larger: after design')}
                        className="relative aspect-video rounded-xl overflow-hidden cursor-zoom-in border border-slate-200 dark:border-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      >
                        <img src={iter.afterImage} alt="After design" className="w-full h-full object-cover" />
                      </div>
                    </div>
                  </div>
                  <div className="glass-inset p-4 rounded-xl border-transparent">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-1 uppercase tracking-wider">{iter.title}</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-light"><RichText text={iter.explanation} /></p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Section>
      )}

      {/* Impact & Results Metrics */}
      <MetricGrid title="Impact" metrics={project.impact} />
      <MetricGrid title="Results" metrics={project.result} />

      {/* Learnings & Next Steps */}
      {(hasText(project.whatILearned) || hasItems(project.nextSteps)) && (
        <Section id="learnings" title="Learnings & Next Cycles" bare>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {hasText(project.whatILearned) && (
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-[40px] pointer-events-none" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen size={20} className="text-blue-500" />
              What I Learned
            </h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line font-light">
              <RichText text={project.whatILearned} />
            </p>
          </div>
          )}

          {hasItems(project.nextSteps) && (
            <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ArrowRight size={20} className="text-purple-500" />
                Next Design Cycles
              </h3>
              <ul className="space-y-3">
                {project.nextSteps.map((step: string, idx: number) => (
                  <li key={idx} className="flex gap-2.5 items-start text-sm text-slate-600 dark:text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-2 shrink-0" />
                    <RichText text={step} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        </Section>
      )}
    </div>
  );
};
