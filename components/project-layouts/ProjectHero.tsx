import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import type { Project } from '../../types';
import { hotspotToObjectPosition } from '../../lib/hotspot';
import { getProjectTheme } from '../../lib/projectTheme';
import { useScrollContext } from '../Layout';

export const ProjectHero: React.FC<{ project: Project }> = ({ project }) => {
  const { scrollContainerRef } = useScrollContext();
  const { scrollY } = useScroll({ container: scrollContainerRef });
  const reduce = useReducedMotion();
  // iPhone-style: start slightly zoomed, ease out as you scroll. Transform-only (GPU).
  const scale = useTransform(scrollY, [0, 500], reduce ? [1, 1] : [1.12, 1]);
  const theme = getProjectTheme(project.projectType);

  return (
    <div className="relative w-full h-[50vh] min-h-[400px] max-h-[600px] rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/10 bg-slate-900">
      {/* Back Button */}
      <div className="absolute top-6 left-6 md:top-8 md:left-8 z-30">
        <Link
          to="/projects"
          className="flex items-center gap-2 px-5 py-3 glass-pill text-slate-900 dark:text-white font-bold transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] group/back border-transparent"
        >
          <ArrowLeft size={18} className="group-hover/back:-translate-x-1 transition-transform" />
          <span className="text-xs md:text-sm tracking-wide">Back to Projects</span>
        </Link>
      </div>

      <motion.div
        style={{ scale, willChange: 'transform' }}
        className="absolute inset-0"
      >
        <img
          src={project.image}
          alt={project.title}
          className="w-full h-full object-cover opacity-90"
          style={{ objectPosition: hotspotToObjectPosition(project.imageHotspot) }}
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/50 to-transparent" />
      <div className="absolute bottom-0 left-0 w-full p-5 md:p-12 z-20 flex flex-col items-start gap-3 md:gap-4">
        {/* Project-type identity badge — accent color drives the whole page theme */}
        <span
          className="px-3.5 py-1.5 rounded-full border text-[11px] font-bold uppercase tracking-widest text-white"
          style={{
            backgroundColor: `rgb(${theme.accent} / 0.25)`,
            borderColor: `rgb(${theme.accent} / 0.5)`,
            textShadow: '0 1px 4px rgba(0,0,0,0.6)',
          }}
        >
          {theme.label}
        </span>
        <div className="flex flex-wrap gap-2.5">
          {project.tags.map((tag) => (
            <span key={tag} className="px-3 py-1.5 glass-pill border-transparent text-xs font-bold !text-white"
              style={{ textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>{tag}</span>
          ))}
        </div>
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold !text-white tracking-tight leading-tight"
          style={{ textShadow: '0 2px 16px rgba(0,0,0,0.8), 0 1px 4px rgba(0,0,0,0.9)' }}>
          {project.title}
        </h1>
      </div>
    </div>
  );
};
