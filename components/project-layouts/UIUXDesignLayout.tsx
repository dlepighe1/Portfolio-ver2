import React from 'react';
import {
  Sparkles, Workflow, Layers, ShieldAlert, Check, ArrowRight,
  BookOpen, ZoomIn, Search, Activity, Globe
} from 'lucide-react';
import type { Project } from '../../types';
import { FadeInSection, MetricGrid, zoomableProps, hasText, hasItems } from './layoutHelpers';

// ── UI/UX design step icon helper ─────────────────────────────────────────────
const getUIDesignStepIcon = (step: string) => {
  const s = step.toLowerCase();
  if (s.includes('research') || s.includes('wireframe') || s.includes('brief') || s.includes('moodboard') || s.includes('competitor')) {
    return <Search size={16} />;
  }
  if (s.includes('ideat') || s.includes('sketch') || s.includes('low') || s.includes('layout') || s.includes('concept')) {
    return <Layers size={16} />;
  }
  if (s.includes('style') || s.includes('guide') || s.includes('system') || s.includes('color') || s.includes('theme') || s.includes('typography')) {
    return <Sparkles size={16} />;
  }
  if (s.includes('high') || s.includes('prototype') || s.includes('ui') || s.includes('final') || s.includes('screen')) {
    return <Globe size={16} />;
  }
  if (s.includes('test') || s.includes('usability') || s.includes('feedback') || s.includes('iteration') || s.includes('rational') || s.includes('user')) {
    return <Activity size={16} />;
  }
  return <Workflow size={16} />;
};

// ─────────────────────────────────────────────────────────────────────────────

export const UIUXDesignLayout: React.FC<{ project: Project; setLightboxImage: (s: string | null) => void }> = ({ project, setLightboxImage }) => {
  const showBrief = hasText(project.designBrief) || hasText(project.targetUsers);
  const showMoodboard = hasItems(project.researchInspiration);

  return (
    <div className="space-y-12">
      {/* Design Brief & Moodboard */}
      {(showBrief || showMoodboard) && (
      <FadeInSection>
        <div className={`grid grid-cols-1 gap-8 ${showBrief && showMoodboard ? 'lg:grid-cols-12' : ''}`}>
          {showBrief && (
          <div className={`${showBrief && showMoodboard ? 'lg:col-span-5' : ''} glass-panel p-6 md:p-8 rounded-3xl space-y-6 justify-between flex flex-col relative overflow-hidden`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-[40px] pointer-events-none" />
            {hasText(project.designBrief) && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Design Brief</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed font-light">{project.designBrief}</p>
            </div>
            )}
            {hasText(project.targetUsers) && (
            <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-white/5">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Target Audience</h4>
              <p className="text-slate-700 dark:text-slate-300 text-sm font-semibold">{project.targetUsers}</p>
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
      </FadeInSection>
      )}

      {/* Design Process track */}
      {project.designProcessSteps && (
        <FadeInSection>
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Workflow size={20} className="text-blue-500" />
              Design Process
            </h3>
            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-2 pt-2">
              {project.designProcessSteps.map((step: string, idx: number) => {
                const descriptions = [
                  'User & competitor analysis',
                  'Low-fidelity layouts',
                  'Components & styles',
                  'Final UI exploration',
                  'Interactions & testing',
                ];
                return (
                  <React.Fragment key={idx}>
                    <div className="flex items-center gap-3 md:flex-col md:text-center flex-1 relative z-10">
                      <div className="w-8 h-8 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-500 shrink-0 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
                        {getUIDesignStepIcon(step)}
                      </div>
                      <div className="space-y-0.5 md:text-center">
                        <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">{step}</span>
                        <span className="block text-[10px] text-slate-500 dark:text-slate-400 font-light max-w-[120px] mx-auto leading-normal">{descriptions[idx]}</span>
                      </div>
                    </div>
                    {idx < project.designProcessSteps!.length - 1 && (
                      <div className="hidden md:block h-[1px] flex-grow bg-gradient-to-r from-purple-500/30 to-purple-500/5 relative -top-6" />
                    )}
                    {idx < project.designProcessSteps!.length - 1 && (
                      <div className="md:hidden w-[1px] h-6 bg-purple-500/20 ml-4" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </FadeInSection>
      )}

      {/* Design System specifications */}
      {project.designSystem && (hasItems(project.designSystem.colors) || hasItems(project.designSystem.typography)) && (
        <FadeInSection>
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers size={20} className="text-blue-500" />
                Design System & Guidelines
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">Foundational tokens built for cross-platform scalability</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {hasItems(project.designSystem.colors) && (
                <div className="glass-card p-5 rounded-2xl space-y-4">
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
                <div className="glass-card p-5 rounded-2xl space-y-4">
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
            </div>
          </div>
        </FadeInSection>
      )}

      {/* Selected Screens showcase */}
      {hasItems(project.selectedScreens) && (
        <FadeInSection>
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Selected Screens Showcase</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {project.selectedScreens.map((screen, idx: number) => (
                <div key={idx} className="glass-card overflow-hidden rounded-2xl border-transparent flex flex-col group shadow-lg">
                  <div
                    {...zoomableProps(() => setLightboxImage(screen.screenImage), `View larger: ${screen.screenName}`)}
                    className="relative aspect-[4/3] overflow-hidden cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <img src={screen.screenImage} alt={screen.screenName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <ZoomIn size={18} className="text-white" />
                    </div>
                  </div>
                  <div className="p-4 border-t border-slate-200 dark:border-white/5 bg-[#020617]/5 dark:bg-white/[0.02]">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{screen.screenName}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </FadeInSection>
      )}

      {/* UX Decisions & Iterations */}
      {(hasItems(project.uxDecisions) || hasItems(project.iterations)) && (
      <FadeInSection>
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
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{title}</h4>
                        {desc && <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed font-light">{desc}</p>}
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
                  <div className="glass-card p-4 rounded-xl border-transparent">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-1 uppercase tracking-wider">{iter.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-light">{iter.explanation}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </FadeInSection>
      )}

      {/* Impact & Results Metrics */}
      <MetricGrid title="Impact" metrics={project.impact} />
      <MetricGrid title="Results" metrics={project.result} />

      {/* Learnings & Next Steps */}
      {(hasText(project.whatILearned) || hasItems(project.nextSteps)) && (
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

          {hasItems(project.nextSteps) && (
            <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ArrowRight size={20} className="text-purple-500" />
                Next Design Cycles
              </h3>
              <ul className="space-y-3">
                {project.nextSteps.map((step: string, idx: number) => (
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
