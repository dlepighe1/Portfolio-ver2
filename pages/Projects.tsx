import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Github, Globe, ArrowRight, Layers, Sparkles, Mail } from 'lucide-react';
import { useProjects } from '../lib/ProjectsContext';
import { Project, ProjectCategory } from '../types';
import { Link } from 'react-router-dom';
import { hotspotToObjectPosition } from '../lib/hotspot';
import { useReveal } from '../hooks/useReveal';
import { DUR, EASE } from '../lib/motion';

const ProjectCard: React.FC<{ 
  project: Project; 
  featured?: boolean;
}> = ({ project, featured }) => {
  const isPending = project.status === 'in-progress';
  const hasDetails = true; // All featured/listed items now have detailed pages configured

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className={`group relative overflow-hidden rounded-2xl flex flex-col h-full border border-white/5
        ${isPending ? 'grayscale opacity-70' : 'hover:shadow-[0_25px_50px_-12px_rgba(59,130,246,0.25)] hover:border-blue-500/30'}
        glass-card
      `}
    >
      {/* Hover Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      {/* Image Section */}
      <div className={`relative ${featured ? 'h-[240px]' : 'h-[200px]'} overflow-hidden w-full shrink-0`}>
         {/* Gradient fade into content area */}
         <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/85 via-transparent to-transparent z-10 pointer-events-none" />
         {/* Bottom blend between image and content.
             This was a masked backdrop-filter, which is the worst case for the
             compositor: a blur nested inside the card's own blur, so the
             backdrop got sampled and re-blurred twice per card, on every card in
             the grid. A masked gradient produces the same soft hand-off into the
             text area at no sampling cost. */}
         <div
           className="absolute bottom-0 left-0 right-0 h-16 z-20 pointer-events-none"
           style={{ background: 'linear-gradient(to top, rgb(2 6 23 / 0.85), transparent)' }}
         />
         <motion.img
           src={project.image}
           alt={project.title}
           loading="lazy"
           decoding="async"
           className="w-full h-full object-cover"
           style={{ objectPosition: hotspotToObjectPosition(project.imageHotspot) }}
           whileHover={{ scale: 1.05 }}
           transition={{ duration: 0.7 }}
         />
      </div>

      {/* Content Section - Cleaner Glass Background */}
      <div className="relative z-10 p-5 md:p-6 flex flex-col flex-grow">
        <div className="flex flex-col gap-3 flex-grow">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
               <span className="text-[10px] font-bold text-blue-400 tracking-wider uppercase flex items-center gap-1.5">
                  <Layers size={12} />
                  {project.category}
               </span>
            </div>
            
            <h3 className={`font-bold text-slate-900 dark:text-white leading-tight mb-2 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors ${featured ? 'text-xl' : 'text-lg'}`}>
              {project.title}
            </h3>
            
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs md:text-sm line-clamp-3 group-hover:text-slate-800 dark:group-hover:text-slate-300 transition-colors">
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
             <Link 
              to={`/projects/${project.id}`}
              className={`inline-flex items-center justify-center gap-2 min-h-11 rounded-full font-bold transition-all duration-300 w-full md:w-auto
                ${featured 
                  ? 'bg-blue-600 text-white px-6 py-2.5 text-xs md:text-sm shadow-[0_0_15px_rgba(37,99,235,0.4)] hover:shadow-[0_0_25px_rgba(37,99,235,0.6)] hover:bg-blue-500 hover:scale-105' 
                  : 'glass-pill px-4 py-2 text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:scale-105 border-transparent'
                }`}
            >
              <span>
                {featured 
                  ? (project.category?.toLowerCase() === 'data science' || 
                     project.category?.toLowerCase() === 'research' || 
                     project.tags?.some(tag => tag.toLowerCase().includes('data science') || tag.toLowerCase().includes('research'))
                      ? 'View Case Study' 
                      : 'View more') 
                  : 'Details'}
              </span> 
              <ArrowRight size={featured ? 16 : 14} />
            </Link>

            <div className="flex gap-1 ml-auto">
              {project.demoUrl && (
                <a 
                  href={project.demoUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="grid place-items-center w-11 h-11 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors border border-transparent hover:border-slate-200 dark:hover:border-white/10"
                  title="Live Demo"
                >
                  <Globe size={16} />
                </a>
              )}
               {project.githubUrl && (
                <a 
                  href={project.githubUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="grid place-items-center w-11 h-11 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors border border-transparent hover:border-slate-200 dark:hover:border-white/10"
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

const Projects: React.FC = () => {
  const { projects, loading } = useProjects();
  const [activeFilter, setActiveFilter] = useState<ProjectCategory | 'All'>('All');
  const ctaRef = useReveal<HTMLDivElement>();

  const filters: (ProjectCategory | 'All')[] = ['All', 'Software', 'Data Science', 'UI/UX Design', 'AI Innovations'];

  // Global Featured Projects - limited to exactly 3 projects
  const globalFeatured = projects.filter(p => p.featured || p.caseStudyUrl).slice(0, 3);

  // Projects to show in the bottom grid, checking primary category and categories array mapping
  const gridProjects = projects.filter(p => {
    if (activeFilter === 'All') {
      return true;
    }
    if (p.categories && p.categories.includes(activeFilter)) {
      return true;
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
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-block"
            >
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight pb-1">
                My Projects
              </h1>
            </motion.div>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed"
            >
              A showcase of my work across software engineering, data science, UI/UX design, and AI automation.
            </motion.p>
          </div>

          {/* Featured Works - 3 Columns / 1 Row Layout */}
          {!loading && globalFeatured.length > 0 && (
            <div className="space-y-8">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="flex items-end justify-between border-b border-slate-300 dark:border-white/10 pb-4"
              >
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Featured Works</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-xs">Selected major case studies and deployments</p>
                </div>
              </motion.div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                {globalFeatured.map(project => (
                  <ProjectCard 
                    key={project.id} 
                    project={project} 
                    featured 
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* --- DIV 2: Filter Bar --- */}
        <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
            All Projects
          </h2>

          <div className="flex flex-wrap gap-2">
            {filters.map(filter => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`relative inline-flex items-center justify-center min-h-11 min-w-11 px-fl-md rounded-full text-xs font-medium transition-colors duration-200 cursor-pointer ${
                  activeFilter === filter
                    ? 'text-white'
                    : 'dark:bg-white/[0.06] bg-slate-200/80 border border-slate-300 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-300/80 dark:hover:bg-white/10'
                }`}
              >
                {activeFilter === filter && (
                  <motion.span
                    layoutId="filter-pill"
                    className="absolute inset-0 rounded-full bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.45)] -z-10"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{filter}</span>
              </button>
            ))}
          </div>
        </div>

        {/* --- DIV 3: Grid Section --- */}
        <div className="min-h-[400px]">
           {loading ? (
             <div className="flex items-center justify-center py-40">
               <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500" />
             </div>
           ) : (
             <AnimatePresence mode="wait">
               <motion.div 
                 key={activeFilter}
                 initial={{ opacity: 0, y: 8 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, y: -8 }}
                 transition={{ duration: 0.25, ease: 'easeInOut' }}
                 className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
               >
                 {gridProjects.map((project) => (
                   <ProjectCard 
                     key={project.id} 
                     project={project} 
                   />
                 ))}
               </motion.div>
             </AnimatePresence>
           )}

           {!loading && gridProjects.length === 0 && (
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-white/5 border-dashed"
             >
               <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4 text-slate-500">
                  <Layers size={20} />
               </div>
               <p className="text-slate-400 text-base mb-2">
                 {projects.length === 0 ? 'No Sanity projects published yet.' : 'No projects found in this category.'}
               </p>
               <p className="text-slate-600 text-xs">
                 {projects.length === 0 ? 'Publish a Project document in Sanity Studio to show it here.' : 'Try selecting a different filter.'}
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

        {/* --- DIV 4: Call to Action (Reduced Size) --- */}
        {/* The reveal is on the glass card itself, not on a wrapper around it —
            a fading wrapper becomes the card's backdrop root and the glass then
            samples a transparent surface instead of the page behind it. */}
        <div className="mt-fl-2xl flex justify-center">
          <div className="reveal glass-card rounded-fl-xl p-fl-lg md:p-fl-xl text-center relative overflow-hidden max-w-3xl w-full" ref={ctaRef}>
             {/* Decorative Blurs */}
             <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-[80px] translate-x-1/2 -translate-y-1/2 pointer-events-none" />
             <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-600/10 rounded-full blur-[80px] -translate-x-1/2 translate-y-1/2 pointer-events-none" />

             <div className="relative z-10 space-y-6">
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-300 text-[10px] font-bold tracking-wider uppercase shadow-[0_0_10px_rgba(59,130,246,0.2)]">
                 <Sparkles size={10} />
                 <span>Available for hire</span>
               </div>
               
               <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                 Let's build something amazing
               </h2>
               
               <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed max-w-lg mx-auto">
                 Looking for a partner to help turn your ideas into reality? Let's discuss how we can collaborate.
               </p>

               <div className="pt-2">
                 <Link 
                   to="/contact" 
                   className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 text-white hover:bg-blue-500 rounded-full font-bold transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] text-sm"
                 >
                   <Mail size={16} />
                   <span>Get in Touch</span>
                   <ArrowRight size={16} />
                 </Link>
               </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Projects;
