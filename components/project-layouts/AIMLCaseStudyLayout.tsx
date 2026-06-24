import React from 'react';
import {
  AlertTriangle, Target, Award, Database, Cpu,
  TrendingUp, BarChart2, ShieldAlert, Sparkles, BookOpen, Layers,
  Globe, Workflow, Activity, Code, ZoomIn, ArrowRight
} from 'lucide-react';
import type { Project } from '../../types';
import { MetricCounter } from '../MetricCounter';
import { FadeInSection, MetricGrid, zoomableProps, hasText, hasItems } from './layoutHelpers';

// ── Pipeline step icon helper ─────────────────────────────────────────────────
const getPipelineIcon = (step: string) => {
  const s = step.toLowerCase();
  if (s.includes('ingest') || s.includes('collect') || s.includes('fetch') || s.includes('source') || s.includes('data') || s.includes('input')) {
    return <Database size={16} />;
  }
  if (s.includes('clean') || s.includes('filter') || s.includes('preprocess') || s.includes('format') || s.includes('prep') || s.includes('sanitize')) {
    return <Activity size={16} />;
  }
  if (s.includes('token') || s.includes('embed') || s.includes('vector') || s.includes('parse') || s.includes('code') || s.includes('nlp')) {
    return <Code size={16} />;
  }
  if (s.includes('infer') || s.includes('model') || s.includes('predict') || s.includes('train') || s.includes('bert') || s.includes('gpt') || s.includes('ai') || s.includes('network') || s.includes('cnn') || s.includes('rnn')) {
    return <Cpu size={16} />;
  }
  if (s.includes('post') || s.includes('output') || s.includes('extract') || s.includes('process') || s.includes('save') || s.includes('load')) {
    return <Workflow size={16} />;
  }
  if (s.includes('dash') || s.includes('client') || s.includes('ui') || s.includes('visual') || s.includes('update') || s.includes('render') || s.includes('dashboard') || s.includes('web') || s.includes('app')) {
    return <Globe size={16} />;
  }
  return <Layers size={16} />;
};

// ─────────────────────────────────────────────────────────────────────────────

export const AIMLCaseStudyLayout: React.FC<{ project: Project; setLightboxImage: (s: string | null) => void }> = ({ project, setLightboxImage }) => {
  const hasResultImages = Boolean(project.resultImages?.length);
  const hasResultSection = Boolean(
    project.resultsMetrics?.length ||
    project.confusionMatrix ||
    project.trainingCurve ||
    hasResultImages
  );

  // Only keep spec rows that actually have a value, so partially-filled
  // projects render a tidy panel instead of blank rows.
  const datasetSpecs = [
    { label: 'Source', value: project.datasetSource },
    { label: 'Dataset Size', value: project.datasetSize },
    { label: 'Classes', value: project.datasetClasses },
    { label: 'Preprocessing', value: project.datasetPreprocessing },
  ].filter((item) => hasText(item.value));

  const modelSpecs = [
    { label: 'Architecture', value: project.modelUsed },
    { label: 'Approach', value: project.modelApproach },
    { label: 'Training Specs', value: project.modelTraining },
    { label: 'Evaluation Strategy', value: project.modelEvaluation },
  ].filter((item) => hasText(item.value));

  return (
    <div className="space-y-12">
      {/* Problem, Goal & Outcome */}
      {(hasText(project.problem) || hasText(project.goal) || hasText(project.outcome)) && (
        <FadeInSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {hasText(project.problem) && (
              <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-[40px] pointer-events-none" />
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 shrink-0">
                    <AlertTriangle size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white m-0 leading-none">Problem</h3>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed font-light">{project.problem}</p>
              </div>
            )}

            {hasText(project.goal) && (
              <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-[40px] pointer-events-none" />
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
                    <Target size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white m-0 leading-none">Goal</h3>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed font-light">{project.goal}</p>
              </div>
            )}

            {hasText(project.outcome) && (
              <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-[40px] pointer-events-none" />
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
                    <Award size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white m-0 leading-none">Outcome</h3>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed font-light">{project.outcome}</p>
              </div>
            )}
          </div>
        </FadeInSection>
      )}

      {/* Dataset & Model specs */}
      {(hasItems(datasetSpecs) || hasItems(modelSpecs)) && (
        <FadeInSection>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {hasItems(datasetSpecs) && (
              <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 m-0 leading-none">
                  <Database size={20} className="text-blue-500" />
                  Dataset Specifications
                </h3>
                <div className="divide-y divide-slate-200 dark:divide-white/5">
                  {datasetSpecs.map((item, idx) => (
                    <div key={idx} className="py-3 grid grid-cols-12 gap-2">
                      <span className="col-span-12 sm:col-span-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-left">{item.label}</span>
                      <span className="col-span-12 sm:col-span-8 text-sm text-slate-800 dark:text-slate-200 font-medium text-left">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {hasItems(modelSpecs) && (
              <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 m-0 leading-none">
                  <Cpu size={20} className="text-purple-500" />
                  Model & Approach
                </h3>
                <div className="divide-y divide-slate-200 dark:divide-white/5">
                  {modelSpecs.map((item, idx) => (
                    <div key={idx} className="py-3 grid grid-cols-12 gap-2">
                      <span className="col-span-12 sm:col-span-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-left">{item.label}</span>
                      <span className="col-span-12 sm:col-span-8 text-sm text-slate-800 dark:text-slate-200 font-medium text-left">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </FadeInSection>
      )}

      {/* Pipeline steps */}
      {project.pipelineSteps && (
        <FadeInSection>
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Workflow size={20} className="text-blue-500" />
              Pipeline & Data Workflow
            </h3>
            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-2 pt-2">
              {project.pipelineSteps.map((step: string, idx: number) => (
                <React.Fragment key={idx}>
                  <div className="flex items-center gap-3 md:flex-col md:text-center flex-1 relative z-10">
                    <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-500 shrink-0 shadow-[0_0_15px_rgba(59,130,246,0.15)]">
                      {getPipelineIcon(step)}
                    </div>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 md:max-w-[120px]">{step}</span>
                  </div>
                  {idx < project.pipelineSteps!.length - 1 && (
                    <div className="hidden md:block h-[1px] flex-grow bg-gradient-to-r from-blue-500/30 to-blue-500/5 relative -top-3" />
                  )}
                  {idx < project.pipelineSteps!.length - 1 && (
                    <div className="md:hidden w-[1px] h-6 bg-blue-500/20 ml-4" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </FadeInSection>
      )}

      {/* Results & Visual Metrics */}
      {hasResultSection && (
        <FadeInSection>
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp size={20} className="text-emerald-500" />
                Evaluation Results & Metrics
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">Key performance metrics achieved by the trained model</p>
            </div>

            {project.resultsMetrics && project.resultsMetrics.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {project.resultsMetrics.map((metric, idx) => (
                  <MetricCounter key={idx} metric={metric} />
                ))}
              </div>
            )}

            {(project.confusionMatrix || project.trainingCurve) && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
                {project.confusionMatrix && (
                  <div className="space-y-4">
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <BarChart2 size={16} className="text-blue-500" /> Primary Result Image
                    </span>
                    <div
                      {...zoomableProps(() => setLightboxImage(project.confusionMatrix || null), 'View larger: primary result visual')}
                      className="glass-card p-3 rounded-2xl overflow-hidden cursor-zoom-in group aspect-video relative flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <img src={project.confusionMatrix} alt="Primary result visual" className="w-full h-full object-contain rounded-xl" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <ZoomIn size={24} className="text-white" />
                      </div>
                    </div>
                  </div>
                )}

                {project.trainingCurve && (
                  <div className="space-y-4">
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Activity size={16} className="text-purple-500" /> Secondary Result Image
                    </span>
                    <div
                      {...zoomableProps(() => setLightboxImage(project.trainingCurve || null), 'View larger: secondary result visual')}
                      className="glass-card p-3 rounded-2xl overflow-hidden cursor-zoom-in group aspect-video relative flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <img src={project.trainingCurve} alt="Secondary result visual" className="w-full h-full object-contain rounded-xl" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <ZoomIn size={24} className="text-white" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {hasResultImages && (
              <div className="space-y-4 pt-2">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <BarChart2 size={16} className="text-emerald-500" /> Result Images
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {project.resultImages!.map((result, idx) => (
                    <div key={idx} className="space-y-3">
                      <div
                        {...zoomableProps(() => setLightboxImage(result.image), `View larger: ${result.title || `result image ${idx + 1}`}`)}
                        className="glass-card p-3 rounded-2xl overflow-hidden cursor-zoom-in group aspect-video relative flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      >
                        <img src={result.image} alt={result.title || `Result image ${idx + 1}`} className="w-full h-full object-contain rounded-xl" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <ZoomIn size={24} className="text-white" />
                        </div>
                      </div>
                      {(result.title || result.caption) && (
                        <div className="space-y-1">
                          {result.title && <h4 className="text-sm font-bold text-slate-900 dark:text-white">{result.title}</h4>}
                          {result.caption && <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{result.caption}</p>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </FadeInSection>
      )}

      {/* Live Demo Showcase */}
      {project.demoUrl && project.gallery && project.gallery.length > 0 && (
        <FadeInSection>
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Globe size={20} className="text-blue-500" />
                Live Demo Showcase
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">Interfaces and previews from the live application</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {project.gallery.map((img: string, idx: number) => (
                <div
                  key={idx}
                  {...zoomableProps(() => setLightboxImage(img), `View larger: live demo preview ${idx + 1}`)}
                  className="relative aspect-video rounded-2xl overflow-hidden cursor-zoom-in border border-slate-200 dark:border-white/5 group shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <img src={img} alt={`Live demo preview ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <ZoomIn size={18} className="text-white" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </FadeInSection>
      )}

      {/* Challenges & Key Insights */}
      {project.challengesSolutions && (
        <FadeInSection>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 glass-panel p-6 md:p-8 rounded-3xl space-y-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert size={20} className="text-red-500" />
                Technical Challenges & Solutions
              </h3>
              <div className="space-y-4">
                {project.challengesSolutions.map((item, idx: number) => (
                  <div key={idx} className="glass-card p-4 rounded-2xl space-y-2 border-l-2 border-l-red-500/50">
                    <div className="flex gap-2 items-start">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0 shadow-[0_0_5px_rgba(248,113,113,0.5)]" />
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200 leading-tight">{item.challenge}</p>
                    </div>
                    <div className="flex gap-2 items-start pl-3.5 border-l border-slate-200 dark:border-white/5 mt-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0 shadow-[0_0_5px_rgba(52,211,153,0.5)]" />
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed"><span className="font-semibold text-emerald-500 dark:text-emerald-400">Solution:</span> {item.solution}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 glass-panel p-6 md:p-8 rounded-3xl space-y-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles size={20} className="text-amber-500" />
                Key Insights
              </h3>
              <ul className="space-y-4">
                {project.keyInsights?.map((insight, idx: number) => {
                  const title = typeof insight === 'string' ? insight : insight.title;
                  const description = typeof insight === 'string' ? undefined : insight.description;
                  return (
                    <li key={idx} className="flex gap-3 items-start">
                      <div className="w-6 h-6 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center font-bold text-amber-500 text-[10px] shrink-0">
                        {idx + 1}
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">{title}</h4>
                        {description && <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">{description}</p>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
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
                Next Steps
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
