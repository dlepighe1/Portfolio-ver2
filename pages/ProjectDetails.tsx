import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Github, Globe, X, ExternalLink, BookOpen, Zap, Play
} from 'lucide-react';
import { useProjects } from '../lib/ProjectsContext';
import { selectProjectById } from '../lib/selectProject';
import { getProjectTheme } from '../lib/projectTheme';
import { RichText } from '../lib/richText';
import { DUR, EASE, dialogPanel } from '../lib/motion';
import { ProjectHero } from '../components/project-layouts/ProjectHero';
import { ProjectFooterNav } from '../components/project-layouts/ProjectFooterNav';
import { ProjectDetailsSkeleton } from '../components/project-layouts/ProjectDetailsSkeleton';
import { AIMLCaseStudyLayout } from '../components/project-layouts/AIMLCaseStudyLayout';
import { SoftwareAppLayout } from '../components/project-layouts/SoftwareAppLayout';
import { UIUXDesignLayout } from '../components/project-layouts/UIUXDesignLayout';
import { AutomationSystemLayout } from '../components/project-layouts/AutomationSystemLayout';

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { projects, loading } = useProjects();
  const project = selectProjectById(projects, id) ?? null;
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Close the lightbox on Escape while it is open.
  useEffect(() => {
    if (lightboxImage === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxImage]);

  if (loading) {
    return <ProjectDetailsSkeleton />;
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Project not found</h2>
          <Link to="/projects" className="text-blue-400 hover:text-blue-300 flex items-center gap-2 justify-center">
            <ArrowLeft size={16} /> Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  const renderLayout = () => {
    switch (project.projectType) {
      case 'ai_ml_case_study':
        return <AIMLCaseStudyLayout project={project} setLightboxImage={setLightboxImage} />;
      case 'software_app':
        return <SoftwareAppLayout project={project} setLightboxImage={setLightboxImage} />;
      case 'ui_ux_design':
        return <UIUXDesignLayout project={project} setLightboxImage={setLightboxImage} />;
      case 'automation_system':
        return <AutomationSystemLayout project={project} setLightboxImage={setLightboxImage} />;
      default:
        return (
          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Project Details</h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line font-light">
              <RichText text={project.longDescription || project.description} />
            </p>
          </div>
        );
    }
  };

  const theme = getProjectTheme(project.projectType);

  return (
    // Deliberately not a motion.div. This wrapper contains every glass panel on
    // the page, and it already sits inside App's PageTransition — fading it too
    // stacked a second opacity animation on top of the first, giving the panels
    // two nested backdrop roots to sample through. The route transition alone is
    // the page's entrance; individual sections reveal on scroll from there.
    <div
      className="min-h-screen pb-fl-2xl pt-24 md:pt-32"
      style={{ '--pd-accent': theme.accent } as React.CSSProperties}
    >
      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxImage !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DUR.base, ease: EASE.out }}
            className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4"
            onClick={() => setLightboxImage(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Image viewer"
          >
            <button
              aria-label="Close image viewer"
              autoFocus
              onClick={() => setLightboxImage(null)}
              className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
              <X size={24} />
            </button>
            <motion.img
              {...dialogPanel}
              src={lightboxImage}
              alt="Fullscreen view"
              className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-16">
        <ProjectHero project={project} />
      </div>

      {/* Project Description & Actions Grid */}
      <div id="overview" className="max-w-5xl mx-auto px-4 sm:px-6 mb-8 scroll-mt-28">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left: Project Description (8 columns) */}
          <div className="md:col-span-8 glass-panel p-6 md:p-8 rounded-3xl flex flex-col justify-between border-transparent">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 m-0 leading-none mb-6">
                <BookOpen size={20} className="text-blue-500" />
                {project.projectType === 'software_app' ? 'Product Overview' : 'Project Description'}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-light whitespace-pre-line">
                <RichText
                  text={project.projectType === 'software_app'
                    ? (project.overviewText || project.longDescription || project.description)
                    : (project.longDescription || project.description)}
                />
              </p>
            </div>
          </div>

          {/* Right: Actions Card (4 columns) */}
          <div className="md:col-span-4 glass-panel p-6 md:p-8 rounded-3xl flex flex-col border-transparent self-start">
            <div className="space-y-6 w-full">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 m-0 leading-none">
                <ExternalLink size={20} className="text-purple-500" />
                Actions
              </h3>
              <div className="flex flex-col gap-3 w-full">
                {project.projectType === 'automation_system' && project.demoUrl ? (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-5 py-3 bg-[#FF6C37] hover:bg-[#e55b2b] text-white rounded-2xl font-bold shadow-[0_0_15px_rgba(255,108,55,0.3)] hover:shadow-[0_0_20px_rgba(255,108,55,0.5)] transition-all hover:scale-102 text-sm border border-transparent cursor-pointer"
                  >
                    <Zap size={18} />
                    <span>n8n Automation</span>
                    <ExternalLink size={12} className="opacity-70" />
                  </a>
                ) : project.demoUrl ? (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:shadow-[0_0_20px_rgba(37,99,235,0.5)] transition-all hover:scale-102 text-sm border border-blue-500/20 cursor-pointer"
                  >
                    <Globe size={18} />
                    <span>Live Demo</span>
                  </a>
                ) : null}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-5 py-3 bg-[#24292e] hover:bg-[#2f363d] text-white rounded-2xl font-bold transition-all hover:scale-102 text-sm cursor-pointer shadow-[0_0_15px_rgba(36,41,46,0.3)] border border-slate-700/30"
                  >
                    <Github size={18} />
                    <span>GitHub</span>
                  </a>
                )}
                {project.figmaUrl && (
                  <a
                    href={project.figmaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-5 py-3 bg-[#F24E1E] hover:bg-[#e04516] text-white rounded-2xl font-bold transition-all hover:scale-102 text-sm cursor-pointer shadow-[0_0_15px_rgba(242,78,30,0.3)] border border-transparent"
                  >
                    <svg className="w-4.5 h-4.5" viewBox="0 0 38 38" fill="currentColor">
                      <path d="M19 0a19 19 0 0 0-9.5 35.5v-7A9.5 9.5 0 0 1 19 19a9.5 9.5 0 0 1 9.5 9.5v7A19 19 0 0 0 19 0z"/>
                    </svg>
                    <span>View in Figma</span>
                  </a>
                )}
                {project.videoUrl && (
                  <a
                    href={project.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-5 py-3 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-bold transition-all hover:scale-102 text-sm cursor-pointer shadow-[0_0_15px_rgba(220,38,38,0.3)] border border-transparent"
                  >
                    <Play size={18} />
                    <span>Watch Video</span>
                  </a>
                )}
                {project.reportUrl && (
                  <a
                    href={project.reportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold transition-all hover:scale-102 text-sm cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.3)] border border-transparent"
                  >
                    <BookOpen size={18} />
                    <span>View Report</span>
                  </a>
                )}
                {project.articleUrl && (
                  <a
                    href={project.articleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-5 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-2xl font-bold transition-all hover:scale-102 text-sm cursor-pointer shadow-[0_0_15px_rgba(8,145,178,0.3)] border border-transparent"
                  >
                    <BookOpen size={18} />
                    <span>Read Article</span>
                  </a>
                )}
                {!(project.demoUrl || project.githubUrl || project.figmaUrl || project.videoUrl || project.reportUrl || project.articleUrl) && (
                  <div className="text-center text-xs text-slate-500 py-4">
                    No actions available for this project.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Adaptive Layout */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {renderLayout()}
        <ProjectFooterNav projects={projects} currentId={project.id} />
      </div>
    </div>
  );
};

export default ProjectDetails;
