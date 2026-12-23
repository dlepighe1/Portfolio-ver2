import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, X } from 'lucide-react';
import { RevealWords } from '../components/Reveal';
import { headlineStart } from '../lib/motion';
import { useScrollContext } from '../components/Layout';
import { useSanityProjectPage } from '../hooks/useSanityProjectPage';
import ProjectBody, { handleBodyClick, tocOf } from '../components/project/ProjectBody';
import '../components/project/project.css';
import { mountProjectPage } from '../lib/projectMotion';
import Seo from '../components/Seo';

/*
 * The project page at /projects/:id. The page itself is components/project/ProjectBody.tsx, shared
 * with docs/project-detail-lab.html; this adds the data, search tags, links and full-size images.
 */

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { page, isLoading, failed } = useSanityProjectPage(id);
  const { scrollContainerRef } = useScrollContext();
  const [zoom, setZoom] = useState<string | null>(null);
  const [active, setActive] = useState('overview');
  const zoomOpener = useRef<HTMLElement | null>(null); // gets focus back when the dialog closes

  const bodyRef = useRef<HTMLDivElement>(null);
  // before the first paint, so nothing shows and then hides again
  useLayoutEffect(() => (page && bodyRef.current ? mountProjectPage(bodyRef.current) : undefined), [page]);

  // Highlight the section being read in the index.
  const toc = useMemo(() => (page ? tocOf(page) : []), [page]);
  useEffect(() => {
    const root = scrollContainerRef.current;
    if (!root || !toc.length) return;
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (vis) setActive(vis.target.id);
    }, { root, rootMargin: '-20% 0px -70% 0px' });
    toc.forEach((t) => { const el = document.getElementById(t.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [toc, scrollContainerRef]);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(null);
      if (e.key === 'Tab') e.preventDefault(); // Close is the only control in the dialog
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); zoomOpener.current?.focus({ preventScroll: true }); };
  }, [zoom]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><p className="text-sm">Loading project...</p></div>;
  if (!page) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center">
        <Seo title={failed ? 'Projects' : 'Project not found'} noindex={!failed} />
        <div className="space-y-4">
          <h1 className="text-2xl font-bold">{failed ? "This project couldn't be loaded" : 'Project not found'}</h1>
          {failed && <p className="text-sm max-w-md">Please refresh the page, or try again in a minute.</p>}
          <Link to="/projects" className="text-blue-500 flex items-center gap-2 justify-center"><ArrowLeft size={16} /> Back to Projects</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 pt-10 md:pt-14">
      <Seo title={page.title} description={page.description} image={page.image ? `${page.image}?w=1200&h=630&fit=crop&fm=jpg&q=80` : undefined} />
      <div className="pd-ground fixed inset-0 -z-10 pointer-events-none" />

      <div ref={bodyRef}><ProjectBody
        page={page} active={active}
        title={<RevealWords text={page.title} delay={headlineStart + 0.1} />}
        backLink={(inner, className) => <Link to="/projects" className={className}>{inner}</Link>}
        projectLink={(pid, inner, className) => <Link to={`/projects/${pid}`} className={className}>{inner}</Link>}
        onClick={(e) => handleBodyClick(e, (src) => { zoomOpener.current = document.activeElement as HTMLElement | null; setZoom(src); })}
      /></div>

      <AnimatePresence>
        {zoom && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Enlarged image"
            className="fixed inset-0 z-[100] bg-slate-950/95 flex items-center justify-center p-4 cursor-zoom-out" onClick={() => setZoom(null)}>
            <button autoFocus className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white" aria-label="Close"><X size={24} /></button>
            <img src={zoom} alt="" className="max-w-full max-h-[90vh] object-contain rounded-lg" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProjectDetails;
