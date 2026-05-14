import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Github, Globe, AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, X, ZoomIn, ExternalLink } from 'lucide-react';
import { PROJECTS } from '../constants';
import { useScrollContext } from '../components/Layout';

// Reusable component for animating sections into view
const FadeInSection: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
    transition={{
      opacity: { duration: 0.15, ease: "easeOut", delay: delay * 0.3 },
      y: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1], delay }
    }}
  >
    {children}
  </motion.div>
);

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const project = PROJECTS.find((p) => p.id === id);
  
  // Use the scroll container from Layout context to ensure useScroll works with overflow-y-auto
  const { scrollContainerRef } = useScrollContext();
  const { scrollY } = useScroll({ container: scrollContainerRef });
  
  // Gallery Slider State
  const [currentSlide, setCurrentSlide] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  
  // Parallax effects
  const y = useTransform(scrollY, [0, 500], [0, 150]);

  // Auto-slide effect
  useEffect(() => {
    if (!project?.gallery || project.gallery.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % project.gallery!.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [project?.gallery]);

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Project not found</h2>
          <Link to="/projects" className="text-blue-400 hover:text-blue-300 flex items-center gap-2 justify-center">
             <ArrowLeft size={16} /> Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  const galleryImages = project.gallery || [];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % galleryImages.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  return (
    <div className="min-h-screen pb-20 pt-24 md:pt-32">
      
      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4"
            onClick={() => setLightboxIndex(null)}
          >
            <button className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors">
              <X size={24} />
            </button>
            <motion.img 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={galleryImages[lightboxIndex]} 
              alt="Full screen view" 
              className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-16">
        <motion.div 
          className="relative w-full h-[50vh] min-h-[400px] max-h-[600px] rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/10 bg-slate-900 group"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Back Button - Positioned on top of image as requested */}
          <div className="absolute top-6 left-6 md:top-8 md:left-8 z-30">
            <Link 
              to="/projects"
              className="flex items-center gap-2 px-5 py-3 glass-pill text-slate-900 dark:text-white font-bold transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] group/back"
            >
              <ArrowLeft size={18} className="group-hover/back:-translate-x-1 transition-transform" />
              <span className="text-sm tracking-wide">Back to Projects</span>
            </Link>
          </div>

          {/* Image Parallax */}
          <motion.div style={{ y }} className="absolute inset-0">
             <img 
               src={project.image} 
               alt={project.title} 
               className="w-full h-full object-cover opacity-90 scale-105"
             />
          </motion.div>

          {/* Strong Gradient Overlay (Scrim) for Text Visibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/50 to-transparent opacity-100" />

          {/* Hero Content Overlay */}
          <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 z-20 flex flex-col items-start gap-4">
             {/* Tags with Glow Effect */}
             <div className="flex flex-wrap gap-3">
               {project.tags.map(tag => (
                 <span key={tag} className="px-3 py-1.5 glass-pill border-transparent text-xs font-bold !text-white" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
                   {tag}
                 </span>
               ))}
             </div>

             <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold !text-white tracking-tight leading-none" style={{ textShadow: '0 2px 16px rgba(0,0,0,0.8), 0 1px 4px rgba(0,0,0,0.9)' }}>
               {project.title}
             </h1>
          </div>
        </motion.div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Left Column: Overview & Gallery (8 cols) */}
            <div className="lg:col-span-8 space-y-12">
               
               {/* Project Overview */}
               <FadeInSection>
                 <div className="space-y-6">
                   <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">Project Overview</h2>
                   <div className="prose prose-lg prose-invert max-w-none">
                     <p className="text-slate-700 dark:text-slate-300 text-base md:text-lg leading-relaxed whitespace-pre-line font-light">
                       {project.longDescription || project.description}
                     </p>
                   </div>
                 </div>
               </FadeInSection>



               {/* Gallery */}
               {galleryImages.length > 0 && (
                 <FadeInSection>
                   <div className="space-y-6">
                     <div className="flex items-center justify-between">
                       <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Gallery</h2>
                     </div>

                     <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-900 shadow-2xl">
                       <AnimatePresence initial={false} mode="popLayout">
                         <motion.div
                           key={currentSlide}
                           initial={{ opacity: 0, scale: 1.1 }}
                           animate={{ opacity: 1, scale: 1 }}
                           exit={{ opacity: 0 }}
                           transition={{ duration: 0.5 }}
                           className="absolute inset-0 cursor-zoom-in group"
                           onClick={() => setLightboxIndex(currentSlide)}
                         >
                            <img 
                              src={galleryImages[currentSlide]} 
                              alt={`Gallery slide ${currentSlide + 1}`} 
                              className="w-full h-full object-cover" 
                            />
                            {/* Hover Overlay */}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                               <div className="glass-pill px-4 py-2 text-slate-900 dark:text-white flex items-center gap-2 border-transparent">
                                 <ZoomIn size={16} /> <span className="text-sm font-medium">View Fullscreen</span>
                               </div>
                            </div>
                         </motion.div>
                       </AnimatePresence>
                     </div>
                     {/* Dots Navigation Outside Gallery */}
                     <div className="flex justify-center mt-6">
                       <div className="flex gap-2 glass-pill px-3 py-2 border-transparent">
                         {galleryImages.map((_, idx) => (
                           <button 
                             key={idx}
                             onClick={(e) => { e.stopPropagation(); setCurrentSlide(idx); }}
                             className={`h-2 rounded-full transition-all duration-300 ${currentSlide === idx ? 'w-6 bg-blue-500' : 'w-2 bg-slate-400 dark:bg-slate-600 hover:bg-slate-500 dark:hover:bg-slate-400'}`}
                             aria-label={`Go to slide ${idx + 1}`}
                           />
                         ))}
                       </div>
                     </div>
                   </div>
                 </FadeInSection>
               )}
            </div>

            {/* Right Column: Details & Actions (4 cols) */}
            <div className="lg:col-span-4 space-y-8">
               
               {/* Actions Card */}
               {(project.demoUrl || project.githubUrl || project.articleUrl) && (
                 <FadeInSection>
                   <div className="glass-card p-6 rounded-2xl">
                     <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Actions</h3>
                     <div className="flex flex-col gap-3">
                       {project.demoUrl && (
                          <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] transition-all hover:scale-105 group text-sm border border-blue-500/20 w-full">
                            <Globe size={18} className="group-hover:rotate-12 transition-transform" /> 
                            <span>Live Demo</span>
                            <ExternalLink size={14} className="opacity-70 ml-1" />
                          </a>
                        )}
                       {project.githubUrl && (
                          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-6 py-3 glass-card rounded-xl font-bold transition-all hover:scale-105 group text-sm w-full">
                            <Github size={18} /> 
                            <span>View Source</span>
                          </a>
                        )}
                       {project.articleUrl && (
                          <a href={project.articleUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-6 py-3 glass-card rounded-xl font-bold transition-all hover:scale-105 group text-sm w-full">
                            <ExternalLink size={18} /> 
                            <span>Read Article</span>
                          </a>
                        )}
                     </div>
                   </div>
                 </FadeInSection>
               )}

               {/* Challenges Card */}
               {project.challenges && (
                 <FadeInSection delay={0.2}>
                   <div className="glass-card p-6 rounded-2xl bg-red-500/5">
                     <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                       <AlertCircle size={20} className="text-red-500 dark:text-red-400" /> 
                       Key Challenges
                     </h3>
                     <ul className="space-y-4">
                       {project.challenges.map((challenge, idx) => (
                         <li key={idx} className="flex gap-3 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                           <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0 shadow-[0_0_5px_rgba(248,113,113,0.5)]" />
                           {challenge}
                         </li>
                       ))}
                     </ul>
                   </div>
                 </FadeInSection>
               )}

               {/* Solutions Card */}
               {project.solutions && (
                 <FadeInSection delay={0.3}>
                   <div className="glass-card p-6 rounded-2xl bg-emerald-500/5">
                     <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                       <CheckCircle2 size={20} className="text-emerald-500 dark:text-emerald-400" /> 
                       Technical Solutions
                     </h3>
                     <ul className="space-y-4">
                       {project.solutions.map((solution, idx) => (
                         <li key={idx} className="flex gap-3 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                           <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0 shadow-[0_0_5px_rgba(52,211,153,0.5)]" />
                           {solution}
                         </li>
                       ))}
                     </ul>
                   </div>
                 </FadeInSection>
               )}
            </div>

         </div>
      </div>
    </div>
  );
};

export default ProjectDetails;