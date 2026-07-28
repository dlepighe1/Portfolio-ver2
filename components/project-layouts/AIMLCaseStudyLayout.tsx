import React from 'react';
import {
  AlertTriangle, Target, Award, Database, Cpu,
  TrendingUp, BarChart2, ShieldAlert, Sparkles, BookOpen, Layers,
  Globe, Workflow, Activity, Code, ArrowRight, ListChecks
} from 'lucide-react';
import type { Project } from '../../types';
import { MetricCarousel } from '../MetricCarousel';
import { ResultMetricCards } from '../ResultMetricCards';
import { ImageCarousel } from '../ImageCarousel';
import { MetricGrid, hasText, hasItems } from './layoutHelpers';
import { Section } from './Section';
import { RichText } from '../../lib/richText';
import { StepIcon } from '../../lib/stepIcons';
import { FlowRail } from './FlowRail';

// ─────────────────────────────────────────────────────────────────────────────

export const AIMLCaseStudyLayout: React.FC<{ project: Project; setLightboxImage: (s: string | null) => void }> = ({ project, setLightboxImage }) => {
  // Numeric metrics animate in the carousel; non-numeric ones (textValue /
  // description only) get their own card grid below it.
  const resultsMetrics = project.resultsMetrics ?? [];
  const numericResultMetrics = resultsMetrics.filter((m) => typeof m.value === 'number');
  const qualitativeResultMetrics = resultsMetrics.filter((m) => typeof m.value !== 'number');
  // Evaluation visuals (confusion matrix, curves, plots…): the dedicated CMS
  // fields plus any ad-hoc resultImages, merged into one captioned strip.
  // These are analysis artifacts — distinct from the gallery/demo showcase.
  const resultVisuals: { title?: string; image: string; caption?: string }[] = [
    ...(hasText(project.confusionMatrix) ? [{ title: 'Confusion Matrix', image: project.confusionMatrix }] : []),
    ...(hasText(project.trainingCurve) ? [{ title: 'Training Curve', image: project.trainingCurve }] : []),
    ...(project.resultImages ?? []),
  ];
  const hasResultVisuals = resultVisuals.length > 0;
  const hasResultSection = Boolean(resultsMetrics.length || hasResultVisuals);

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
        <Section id="problem-goal-outcome" title="Problem & Goal" bare>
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
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-light whitespace-pre-line"><RichText text={project.problem} /></p>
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
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-light whitespace-pre-line"><RichText text={project.goal} /></p>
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
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-light whitespace-pre-line"><RichText text={project.outcome} /></p>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* Dataset & Model specs */}
      {(hasItems(datasetSpecs) || hasItems(modelSpecs)) && (
        <Section id="dataset-model" title="Dataset & Model" bare>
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
                      <span className="col-span-12 sm:col-span-8 text-sm text-slate-800 dark:text-slate-200 font-medium text-left"><RichText text={item.value} /></span>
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
                      <span className="col-span-12 sm:col-span-8 text-sm text-slate-800 dark:text-slate-200 font-medium text-left"><RichText text={item.value} /></span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* Pipeline steps */}
      {hasItems(project.pipelineSteps) && (
        <Section id="pipeline" title="Pipeline & Data Workflow" icon={Workflow}>
          <FlowRail steps={project.pipelineSteps} />
        </Section>
      )}

      {/* Results & Visual Metrics */}
      {hasResultSection && (
        <Section
          id="results"
          title="Results & Metrics"
          icon={TrendingUp}
          subtitle="Key performance metrics achieved with this project"
        >

            {numericResultMetrics.length > 0 && (
              <MetricCarousel metrics={numericResultMetrics} />
            )}

            {qualitativeResultMetrics.length > 0 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <ListChecks size={16} className="text-amber-500" /> Highlights
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Qualitative findings and special mentions
                  </p>
                </div>
                <ResultMetricCards metrics={qualitativeResultMetrics} />
              </div>
            )}

            {hasResultVisuals && (
              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <BarChart2 size={16} className="text-emerald-500" /> Visuals
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Plots, curves and evaluation charts
                  </p>
                </div>
                <ImageCarousel
                  images={resultVisuals.map((r) => r.image)}
                  fit="contain"
                  titlePosition="above"
                  onImageClick={(img) => setLightboxImage(img)}
                  alt={(idx) => resultVisuals[idx].title || `Result visual ${idx + 1}`}
                  captionFor={(idx) => ({
                    title: resultVisuals[idx].title,
                    caption: resultVisuals[idx].caption,
                  })}
                />
              </div>
            )}
        </Section>
      )}

      {/* Live Demo Showcase */}
      {project.demoUrl && project.gallery && project.gallery.length > 0 && (
        <Section
          id="live-demo"
          title="Live Demo Showcase"
          icon={Globe}
          subtitle="Interfaces and previews from the live application"
        >
            <ImageCarousel
              images={project.gallery}
              onImageClick={(img) => setLightboxImage(img)}
              alt={(idx) => `Live demo preview ${idx + 1}`}
            />
        </Section>
      )}

      {/* Challenges & Key Insights — each panel only when its CMS field has data */}
      {(hasItems(project.challengesSolutions) || hasItems(project.keyInsights)) && (
        <Section id="challenges" title="Challenges & Insights" bare>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {hasItems(project.challengesSolutions) && (
            <div className={`${hasItems(project.keyInsights) ? 'lg:col-span-7' : 'lg:col-span-12'} glass-panel p-6 md:p-8 rounded-3xl space-y-6`}>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert size={20} className="text-red-500" />
                Technical Challenges & Solutions
              </h3>
              <div className="space-y-4">
                {project.challengesSolutions.map((item, idx: number) => (
                  <div key={idx} className="glass-inset p-5 rounded-2xl flex gap-4">
                    {/* Red → emerald rail: the gradient connector carries the
                        "problem transforms into solution" meaning without labels. */}
                    <div className="flex flex-col items-center shrink-0" aria-hidden="true">
                      <div className="w-8 h-8 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center ring-1 ring-red-500/20 shrink-0 shadow-[0_0_10px_rgba(248,113,113,0.15)]">
                        <AlertTriangle size={15} />
                      </div>
                      <div className="w-px flex-1 my-1.5 bg-gradient-to-b from-red-500/50 via-amber-400/30 to-emerald-500/60" />
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center ring-1 ring-emerald-500/20 shrink-0 shadow-[0_0_10px_rgba(52,211,153,0.15)]">
                        <ArrowRight size={15} />
                      </div>
                    </div>
                    <div className="flex flex-col gap-3 flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug min-h-[2rem] flex items-center"><RichText text={item.challenge} /></p>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1"><RichText text={item.solution} /></p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            )}

            {hasItems(project.keyInsights) && (
            <div className={`${hasItems(project.challengesSolutions) ? 'lg:col-span-5' : 'lg:col-span-12'} lg:self-start glass-panel p-6 md:p-8 rounded-3xl space-y-6`}>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles size={20} className="text-amber-500" />
                Key Insights
              </h3>
              <ul className="space-y-4">
                {project.keyInsights.map((insight, idx: number) => {
                  const title = typeof insight === 'string' ? insight : insight.title;
                  const description = typeof insight === 'string' ? undefined : insight.description;
                  return (
                    <li key={idx} className="flex gap-3 items-start">
                      <div className="w-6 h-6 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center font-bold text-amber-500 text-[10px] shrink-0">
                        {idx + 1}
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug"><RichText text={title} /></h4>
                        {description && <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-light"><RichText text={description} /></p>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            )}
          </div>
        </Section>
      )}

      {/* Impact & Results Metrics */}
      <MetricGrid title="Impact" metrics={project.impact} />
      <MetricGrid title="Results" metrics={project.result} id="results-metrics" />

      {/* Learnings & Next Steps */}
      {(hasText(project.whatILearned) || hasItems(project.nextSteps)) && (
        <Section id="learnings" title="Learnings & Next Steps" bare>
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
                Next Steps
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
