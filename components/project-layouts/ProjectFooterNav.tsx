import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Project } from '../../types';
import { getAdjacentProjects, getRelatedProjects } from '../../lib/relatedProjects';
import { getProjectTheme } from '../../lib/projectTheme';
import { FadeInSection } from './layoutHelpers';

// End-of-case-study navigation: previous/next project plus a "More like this"
// row, so visitors keep flowing instead of bouncing. The scroll container
// already resets to top on route change (Layout.tsx).
export const ProjectFooterNav: React.FC<{ projects: Project[]; currentId: string }> = ({ projects, currentId }) => {
  const { prev, next } = getAdjacentProjects(projects, currentId);
  const related = getRelatedProjects(projects, currentId, 3);

  if (!prev && !next && related.length === 0) return null;

  return (
    <FadeInSection>
      <div className="space-y-8 mt-12">
        {(prev || next) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {prev && (
              <Link
                to={`/projects/${prev.id}`}
                className="glass-card p-5 rounded-2xl flex items-center gap-4 group"
              >
                <ArrowLeft size={18} className="shrink-0 text-slate-400 group-hover:text-[rgb(var(--pd-accent))] group-hover:-translate-x-1 transition-all" />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Previous</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{prev.title}</div>
                </div>
              </Link>
            )}
            {next && (
              <Link
                to={`/projects/${next.id}`}
                className={`glass-card p-5 rounded-2xl flex items-center justify-end gap-4 text-right group ${!prev ? 'sm:col-start-2' : ''}`}
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Next</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{next.title}</div>
                </div>
                <ArrowRight size={18} className="shrink-0 text-slate-400 group-hover:text-[rgb(var(--pd-accent))] group-hover:translate-x-1 transition-all" />
              </Link>
            )}
          </div>
        )}

        {related.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              More like this
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((proj) => (
                <Link key={proj.id} to={`/projects/${proj.id}`} className="glass-card rounded-2xl overflow-hidden group">
                  <div className="aspect-video overflow-hidden">
                    <img
                      src={proj.image}
                      alt={proj.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-widest" style={{ color: `rgb(${getProjectTheme(proj.projectType).accent})` }}>
                      {getProjectTheme(proj.projectType).label}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{proj.title}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </FadeInSection>
  );
};
