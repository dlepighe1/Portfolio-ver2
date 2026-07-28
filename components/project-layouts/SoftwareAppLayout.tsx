import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Workflow, Layers, Code, ShieldAlert, Zap, Check,
  ArrowRight, BookOpen, ZoomIn, ChevronLeft, ChevronRight, Image
} from 'lucide-react';
import type { Project } from '../../types';
import { MetricGrid, getTechIcon, getTechColorClass, zoomableProps, hasText, hasItems } from './layoutHelpers';
import { Section } from './Section';
import { RichText } from '../../lib/richText';
import { FlowRail } from './FlowRail';


// ─────────────────────────────────────────────────────────────────────────────

export const SoftwareAppLayout: React.FC<{ project: Project; setLightboxImage: (s: string | null) => void }> = ({ project, setLightboxImage }) => {
  // Carousel state for System Architecture multi-image support
  const archImages: string[] = (project as { architectureDiagrams?: string[] }).architectureDiagrams?.length
    ? (project as { architectureDiagrams: string[] }).architectureDiagrams
    : project.architectureDiagram
    ? [project.architectureDiagram]
    : [];
  const [archIdx, setArchIdx] = React.useState(0);
  const prevArch = () => setArchIdx(i => (i - 1 + archImages.length) % archImages.length);
  const nextArch = () => setArchIdx(i => (i + 1) % archImages.length);
  // Only show the architecture panel when there's a real diagram or description —
  // no fabricated placeholder diagram.
  const showArchitecture = archImages.length > 0 || hasText(project.architectureText);

  return (
    <div className="space-y-12">
      {/* Key Features */}
      {hasItems(project.keyFeatures) && (
        <Section id="features" title="Key Features" icon={Sparkles}>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {project.keyFeatures.map((feat, idx: number) => (
                <div key={idx} className="glass-inset p-6 rounded-2xl relative overflow-hidden group border-transparent hover:border-blue-500/20 transition-all">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-[40px] pointer-events-none" />
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
                      <Check size={18} />
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 dark:text-white m-0 leading-none">{feat.title}</h4>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-light"><RichText text={feat.description} /></p>
                </div>
              ))}
            </div>
        </Section>
      )}

      {/* User Flow */}
      {hasItems(project.userFlowSteps) && (
        <Section id="user-flow" title="User Journey & Flow" icon={Workflow}>
          <FlowRail steps={project.userFlowSteps} />
        </Section>
      )}

      {/* System Architecture */}
      <Section id="architecture" title={showArchitecture ? 'Architecture & Stack' : 'Tech Stack'} bare>
        <div className={`grid grid-cols-1 gap-8 ${showArchitecture ? 'lg:grid-cols-12' : ''}`}>
          {showArchitecture && (
          <div className="lg:col-span-8 glass-panel p-6 md:p-8 rounded-3xl space-y-6 flex flex-col justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers size={20} className="text-purple-500" />
              System Architecture
            </h3>
            {project.architectureText && (
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-light mb-4"><RichText text={project.architectureText} /></p>
            )}

            {archImages.length > 0 && (
              <div className="relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={archIdx}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.35, ease: 'easeInOut' }}
                    {...zoomableProps(() => setLightboxImage(archImages[archIdx]), `View larger: architecture diagram ${archIdx + 1}`)}
                    className="glass-inset p-3 rounded-2xl overflow-hidden cursor-zoom-in group aspect-video relative flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <img src={archImages[archIdx]} alt={`Architecture Diagram ${archIdx + 1}`} className="w-full h-full object-contain rounded-xl" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <ZoomIn size={24} className="text-white" />
                    </div>
                  </motion.div>
                </AnimatePresence>

                {archImages.length > 1 && (
                  <>
                    <button
                      onClick={prevArch}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full glass-pill flex items-center justify-center text-slate-700 dark:text-white hover:bg-white/20 transition-all shadow-lg z-20"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      onClick={nextArch}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full glass-pill flex items-center justify-center text-slate-700 dark:text-white hover:bg-white/20 transition-all shadow-lg z-20"
                    >
                      <ChevronRight size={16} />
                    </button>

                    <div className="flex justify-center gap-2 pt-3">
                      {archImages.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setArchIdx(i)}
                          className="tap-target tap-target-y relative w-6 h-1.5 rounded-full overflow-hidden bg-slate-300 dark:bg-white/10 transition-all"
                        >
                          {i === archIdx && (
                            <motion.span
                              layoutId="arch-dot"
                              className="absolute inset-0 bg-blue-500 rounded-full"
                              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
          )}

          <div className="lg:col-span-4 glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 m-0 leading-none">
              <Code size={20} className="text-blue-500" />
              Tech Stack
            </h3>
            <div className="flex flex-col gap-2">
              {project.tags.map((tech: string, idx: number) => (
                <div key={idx} className="glass-inset px-4 py-3 rounded-2xl flex items-center gap-3 border-transparent hover:border-blue-500/20">
                  <div className={`${getTechColorClass(tech)} shrink-0`}>
                    {getTechIcon(tech)}
                  </div>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{tech}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* Challenges & Optimizations */}
      {(hasItems(project.engineeringChallenges) || hasItems(project.performanceOptimizations)) && (
      <Section id="challenges" title="Challenges & Optimizations" bare>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {hasItems(project.engineeringChallenges) && (
            <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert size={20} className="text-red-500" />
                Engineering Challenges
              </h3>
              <div className="space-y-4">
                {project.engineeringChallenges.map((item, idx: number) => (
                  <div key={idx} className="glass-inset p-4 rounded-2xl space-y-2 border-l-2 border-l-red-500/50">
                    <div className="flex justify-between items-start gap-4">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight"><RichText text={item.issue} /></h4>
                    </div>
                    <p className="text-sm text-red-500/80 leading-relaxed"><span className="font-semibold">Impact:</span> <RichText text={item.impact} /></p>
                    <div className="flex gap-2 items-start pl-3.5 border-l border-slate-200 dark:border-white/5 mt-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed"><span className="font-semibold text-emerald-500 dark:text-emerald-400">Solution:</span> <RichText text={item.solution} /></p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {hasItems(project.performanceOptimizations) && (
            <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Zap size={20} className="text-yellow-500" />
                Performance & Optimizations
              </h3>
              <div className="space-y-3.5">
                {project.performanceOptimizations.map((opt: string, idx: number) => (
                  <div key={idx} className="flex gap-3 items-center glass-inset p-3 rounded-2xl border-transparent hover:border-emerald-500/20">
                    <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0 shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                      <Check size={14} />
                    </div>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300"><RichText text={opt} /></span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Section>
      )}

      {/* Visual Showcase */}
      {project.visualShowcase && project.visualShowcase.length > 0 && (
        <Section id="showcase" title="Visual Showcase" icon={Image}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {project.visualShowcase.map((img: string, idx: number) => (
                <div
                  key={idx}
                  {...zoomableProps(() => setLightboxImage(img), `View larger: showcase image ${idx + 1}`)}
                  className="relative aspect-video rounded-2xl overflow-hidden cursor-zoom-in border border-slate-200 dark:border-white/5 group shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <img src={img} alt={`Showcase asset ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <ZoomIn size={18} className="text-white" />
                  </div>
                </div>
              ))}
            </div>
        </Section>
      )}

      {/* Impact Metrics */}
      <MetricGrid title="Impact" metrics={project.impact} />

      {/* Results Metrics */}
      <MetricGrid title="Results" metrics={project.result} />

      {/* Learnings & Roadmap */}
      {(hasText(project.whatILearned) || hasItems(project.nextVersion)) && (
        <Section id="learnings" title="Learnings & Roadmap" bare>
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

          {hasItems(project.nextVersion) && (
            <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ArrowRight size={20} className="text-purple-500" />
                Next Version Roadmap
              </h3>
              <ul className="space-y-3">
                {project.nextVersion.map((step: string, idx: number) => (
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
