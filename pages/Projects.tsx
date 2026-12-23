import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RevealWords, Rise } from '../components/Reveal';
import { afterHeadline, ease, motion as mt, travel } from '../lib/motion';
import { Github, Globe, ArrowRight, Layers, Mail, LayoutGrid, List } from 'lucide-react';
import { Project, ProjectCategory } from '../types';
import { Link } from 'react-router-dom';
import { useSanityProjects } from '../hooks/useSanityProjects';

// Cards join the page entrance on cue after the headline; cards that mount later (data arriving,
// a filter change) start at once instead of waiting for a cue that has passed.
let pageMountedAt = 0;
const cardBase = () => Math.max(0, afterHeadline(2) + mt.stagger * 3 - (performance.now() - pageMountedAt) / 1000);

const ProjectCard: React.FC<{
  project: Project; 
  featured?: boolean;
  /** Position in its grid, for the entrance stagger (capped so long grids never wait). */
  index?: number;
}> = ({ project, featured, index = 0 }) => {
  const isPending = project.status === 'in-progress';
  const hasDetails = Boolean(project.caseStudyUrl || project.gallery?.length);

  return (
    <motion.div
      layout
      // Glass card holding a glass pill: it moves, never fades (see lib/motion.ts).
      initial={{ y: travel(), scale: 0.98 }}
      animate={{ y: 0, scale: 1, transition: { duration: mt.duration, ease, delay: cardBase() + mt.stagger * Math.min(index, 6) * 1.5 } }}
      whileHover={{ y: -8, transition: { duration: 0.3, ease } }}
      exit={{ y: travel(0.4), scale: 0.98, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] } }}
      className={`group relative overflow-hidden rounded-2xl flex flex-col h-full border border-white/5 transition-all duration-300
        ${isPending ? 'grayscale opacity-70' : 'hover:shadow-[0_25px_50px_-12px_rgba(59,130,246,0.25)] hover:border-blue-500/30'}
        glass-card
      `}
    >
      {/* Hover Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      {/* Image Section */}
      <div className={`relative ${featured ? 'h-[180px]' : 'h-[200px]'} overflow-hidden w-full shrink-0`}>
         {/* Gradient fade into content area */}
         <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/80 via-transparent to-transparent z-10 pointer-events-none" />
         {/* Bottom blur blend — creates frosted glass transition between image and text */}
         <div className="absolute bottom-0 left-0 right-0 h-16 z-20 pointer-events-none" style={{ backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', maskImage: 'linear-gradient(to top, black 0%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to top, black 0%, transparent 100%)' }} />
         <motion.img
           src={project.image}
           alt={project.title}
           loading="lazy"
           className="w-full h-full object-cover origin-center"
           whileHover={{ scale: 1.05 }}
           transition={{ duration: 0.7 }}
         />
      </div>

      {/* Content Section - Cleaner Glass Background */}
      <div className="relative z-10 p-5 md:p-6 flex flex-col flex-grow">
        <div className="flex flex-col gap-3 flex-grow">
          <div>
            <div className="flex items-center gap-2 mb-2">
               {isPending && (
                <span className="inline-block px-2 py-0.5 text-[10px] font-bold tracking-wider text-slate-900 bg-amber-400 rounded-sm shadow-sm">
                  WIP
                </span>
              )}
               <span className="text-[10px] font-bold text-blue-400 tracking-wider uppercase flex items-center gap-1.5">
                  <Layers size={12} />
                  {project.category}
               </span>
            </div>
            
            <h3 className={`font-bold text-slate-900 dark:text-white leading-tight mb-2 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors text-xl`}>
              {project.title}
            </h3>
            
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm line-clamp-3 group-hover:text-slate-800 dark:group-hover:text-slate-300 transition-colors">
              {project.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-auto pt-4">
            {project.tags.slice(0, 3).map(tag => (
              <span key={tag} className="px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-300 text-[10px] font-semibold tracking-wide group-hover:bg-blue-500/20 transition-colors">
                {tag}
              </span>
            ))}
            {project.tags.length > 3 && (
              <span className="text-[10px] text-slate-500 font-medium">+{project.tags.length - 3}</span>
            )}
          </div>

          <div className="flex items-center gap-3 mt-5 pt-4 border-t border-white/5">
            {hasDetails ? (
               <Link 
                to={`/projects/${project.id}`}
                className={`inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all duration-300 
                  ${featured 
                    ? 'bg-blue-600 text-white px-5 py-2 text-xs shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.6)] hover:bg-blue-500 hover:scale-105' 
                    : 'glass-pill px-4 py-2 text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:scale-105'
                  }`}
              >
                {featured ? 'View more' : 'Details'} 
                <ArrowRight size={14} />
              </Link>
            ) : (
               <button disabled className="px-4 py-2 rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 text-xs cursor-not-allowed border border-slate-200 dark:border-white/5 font-medium">Details Coming Soon</button>
            )}

            <div className="flex gap-2 ml-auto">
              {project.demoUrl && !featured && (
                <a 
                  href={project.demoUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors border border-transparent hover:border-slate-200 dark:hover:border-white/10"
                  title="Live Demo"
                >
                  <Globe size={16} />
                </a>
              )}
               {project.githubUrl && !featured && (
                <a 
                  href={project.githubUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors border border-transparent hover:border-slate-200 dark:hover:border-white/10"
                  title="GitHub Repo"
                >
                  <Github size={16} />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const ProjectRow: React.FC<{ project: Project }> = ({ project }) => {
  const hasDetails = Boolean(project.caseStudyUrl || project.gallery?.length);
  const isPending = project.status === 'in-progress';
  const body = (
    <div className={`group glass-card rounded-2xl border border-white/5 p-3 pr-5 flex items-center gap-5 transition-all duration-300 hover:border-blue-500/30 hover:translate-x-1 ${isPending ? 'grayscale opacity-70' : ''}`}>
      <img src={project.image} alt={project.title} loading="lazy" className="w-24 h-16 md:w-28 md:h-[72px] rounded-xl object-cover shrink-0" />
      <div className="flex-grow min-w-0 grid grid-cols-1 md:grid-cols-[1fr_160px_1fr] gap-1 md:gap-6 md:items-center">
        <h3 className="font-bold text-slate-900 dark:text-white text-base md:text-lg leading-tight truncate group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
          {isPending && <span className="mr-2 align-middle inline-block px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-slate-900 bg-amber-400 rounded-sm">WIP</span>}
          {project.title}
        </h3>
        <span className="text-[10px] font-bold text-blue-400 tracking-wider uppercase flex items-center gap-1.5">
          <Layers size={12} />
          {project.category}
        </span>
        <div className="hidden md:flex flex-wrap gap-1.5">
          {project.tags.slice(0, 3).map(tag => (
            <span key={tag} className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-300 text-[10px] font-semibold">{tag}</span>
          ))}
        </div>
      </div>
      <ArrowRight size={16} className="shrink-0 text-slate-400 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
    </div>
  );
  return hasDetails ? <Link to={`/projects/${project.id}`}>{body}</Link> : body;
};

const Projects: React.FC = () => {
  useState(() => { pageMountedAt = performance.now(); });
  const [activeFilter, setActiveFilter] = useState<ProjectCategory | 'All'>('All');
  const [view, setView] = useState<'grid' | 'list'>(() => {
    try { return (localStorage.getItem('projectsView') as 'grid' | 'list') || 'grid'; } catch { return 'grid'; }
  });
  const changeView = (v: 'grid' | 'list') => {
    setView(v);
    try { localStorage.setItem('projectsView', v); } catch { /* ignore */ }
  };
  const { projects, isLoading, error } = useSanityProjects();

  const filters: (ProjectCategory | 'All')[] = ['All', 'Software', 'Data Science', 'UI/UX Design', 'AI Innovations'];

  // Global Featured Projects
  const globalFeatured = projects.filter(p => p.featured || p.caseStudyUrl).slice(0, 3);

  // Projects to show in the bottom grid
  const gridProjects = projects.filter(p => {
    if (activeFilter === 'All') {
      return true; // Show all projects
    }
    return p.category === activeFilter;
  });

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* --- DIV 1: Header & Featured Section --- */}
        <div className="mb-20 space-y-16">
          
          {/* Header */}
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <RevealWords text="My Projects" delay={mt.delay + 0.16}
              className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight pb-1" />
            <Rise fade distance={0.5} delay={afterHeadline(2)}>
              <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg leading-relaxed">
                A showcase of my work across software engineering, data science, UI/UX design, and AI automation.
              </p>
            </Rise>
          </div>

          {/* Featured Works */}
          {globalFeatured.length > 0 && (
            <div className="space-y-8">
              <Rise fade distance={0.5} delay={afterHeadline(2) + mt.stagger * 2}
                className="flex items-end justify-between border-b border-slate-300 dark:border-white/10 pb-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Featured Works</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-xs">Selected case studies and major deployments</p>
                </div>
              </Rise>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {globalFeatured.map((project, i) => (
                  <ProjectCard key={project.id} project={project} index={i} featured />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* --- DIV 2: Filter Bar --- */}
        <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
            {activeFilter === 'All' ? 'All Projects' : activeFilter}
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {filters.map(filter => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
                  activeFilter === filter
                    ? 'bg-blue-500 text-white shadow-[0_0_12px_rgba(59,130,246,0.35)]'
                    : 'dark:bg-white/[0.06] bg-slate-200/80 border border-slate-300 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-300/80 dark:hover:bg-white/10'
                }`}
              >
                {filter}
              </button>
            ))}
            <div className="ml-1 md:ml-3 flex items-center p-1 rounded-full dark:bg-white/[0.06] bg-slate-200/80 border border-slate-300 dark:border-white/10" role="group" aria-label="Project layout">
              {([['grid', LayoutGrid, 'Grid view'], ['list', List, 'List view']] as const).map(([v, Icon, label]) => (
                <button
                  key={v}
                  onClick={() => changeView(v)}
                  aria-label={label}
                  aria-pressed={view === v}
                  title={label}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                    view === v ? 'bg-blue-500 text-white shadow-[0_0_12px_rgba(59,130,246,0.35)]' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon size={14} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* --- DIV 3: Grid Section --- */}
        <div className="min-h-[400px]">
           {isLoading ? (
             <motion.div
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="flex items-center justify-center py-20"
             >
               <p className="text-slate-500 dark:text-slate-400 text-sm">Loading projects...</p>
             </motion.div>
           ) : error ? (
             <motion.div
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-white/5 border-dashed"
             >
               <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4 text-slate-500">
                  <Layers size={20} />
               </div>
               <p className="text-slate-400 text-base mb-2">Unable to load projects.</p>
               <p className="text-slate-600 text-xs max-w-md text-center">{error}</p>
             </motion.div>
           ) : (
             <AnimatePresence mode="wait">
               {view === 'grid' ? (
                 <motion.div 
                   key={activeFilter + '-grid'}
                   className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                 >
                   {gridProjects.map((project, i) => (
                     <ProjectCard key={project.id} project={project} index={i} />
                   ))}
                 </motion.div>
               ) : (
                 <motion.div
                   key={activeFilter + '-list'}
                   className="flex flex-col gap-3"
                 >
                   {gridProjects.map((project) => (
                     <ProjectRow key={project.id} project={project} />
                   ))}
                 </motion.div>
               )}
             </AnimatePresence>
           )}

           {!isLoading && !error && gridProjects.length === 0 && (
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-white/5 border-dashed"
             >
               <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4 text-slate-500">
                  <Layers size={20} />
               </div>
               <p className="text-slate-400 text-base mb-2">
                 {projects.length === 0 ? 'No projects published yet.' : 'No projects found in this category.'}
               </p>
               <p className="text-slate-600 text-xs">
                 {projects.length === 0 ? 'Publish a project in Sanity Studio to show it here.' : 'Try selecting a different filter.'}
               </p>
               <button 
                 onClick={() => setActiveFilter('All')} 
                 className="mt-6 px-5 py-2 rounded-full bg-blue-600/10 text-blue-400 hover:bg-blue-600 hover:text-white transition-all font-medium text-xs"
               >
                 Clear Filters
               </button>
             </motion.div>
           )}
        </div>

        {/* --- DIV 4: Call to Action --- */}
        <motion.div
          initial={{ y: 24 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: mt.duration, ease }}
          className="mt-24"
        >
          <div className="glass-card relative overflow-hidden rounded-3xl border border-white/10 px-6 py-10 md:px-14 md:py-14 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
            {/* Glow */}
            <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-600/15 rounded-full blur-[90px] pointer-events-none" />

            <div className="relative md:col-span-7 flex flex-col gap-4 text-center md:text-left items-center md:items-start">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] uppercase text-blue-600 dark:text-blue-400">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                Available for hire
              </div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                Questions about a project?
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed max-w-md">
                I'm happy to walk through the code and the decisions behind it.
              </p>
            </div>

            <div className="relative md:col-span-5 flex flex-col gap-3">
              <Link
                to="/contact"
                className="group inline-flex items-center justify-center gap-2 h-12 px-6 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-full text-sm font-semibold transition-all duration-300 hover:shadow-[0_0_25px_rgba(37,99,235,0.4)]"
              >
                <Mail size={16} />
                Send a message
                <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center justify-center h-12 px-6 glass-pill text-slate-900 dark:text-white rounded-full text-sm font-semibold hover:-translate-y-0.5 transition-transform"
              >
                More about me
              </Link>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default Projects;
