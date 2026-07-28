import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Layout from './components/Layout';
import Preloader from './components/Preloader';
import { ProjectsProvider, useProjects } from './lib/ProjectsContext';
import { prefetchAppAssets } from './lib/prefetch';
import { initDeviceTier } from './lib/deviceTier';
import { DUR, EASE, TRAVEL } from './lib/motion';

const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Projects = lazy(() => import('./pages/Projects'));
const Contact = lazy(() => import('./pages/Contact'));
const ProjectDetails = lazy(() => import('./pages/ProjectDetails'));

/**
 * Route transition.
 *
 * Two things this deliberately does not do:
 *
 * • It does not leave an inline `opacity` on the wrapper once it has settled.
 *   Every glass panel on the page is a descendant of this element, and an
 *   ancestor with `opacity < 1` becomes their backdrop root — so for the length
 *   of the transition they sample this wrapper's transparent offscreen surface
 *   rather than the page. `onAnimationComplete` clears the inline styles so the
 *   wrapper stops being a composited layer the moment it is done, which is what
 *   stops a panel occasionally freezing as a flat rectangle.
 *
 * • It does not travel far. 15px down plus a 300ms fade on every navigation is
 *   the sort of thing that feels considered on the first visit and slow by the
 *   fourth. The exit is shorter than the enter for the same reason.
 */
const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);

  return (
    <motion.div
      ref={ref}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: TRAVEL.base }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -TRAVEL.sm }}
      transition={{ duration: reduce ? 0.01 : DUR.slow, ease: EASE.out }}
      onAnimationComplete={() => {
        const el = ref.current;
        if (!el) return;
        el.style.opacity = '';
        el.style.transform = '';
        el.style.willChange = '';
      }}
      className="w-full h-full"
    >
      {children}
    </motion.div>
  );
};

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <AnimatePresence mode="wait">
        <Routes key={location.pathname} location={location}>
          <Route path="/" element={<PageTransition><Home /></PageTransition>} />
          <Route path="/about" element={<PageTransition><About /></PageTransition>} />
          <Route path="/projects" element={<PageTransition><Projects /></PageTransition>} />
          <Route path="/projects/:id" element={<PageTransition><ProjectDetails /></PageTransition>} />
          <Route path="/contact" element={<PageTransition><Contact /></PageTransition>} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
};

// First-launch gate: the liquid preloader covers the app until the critical
// shell is ready (fonts + CMS project data + a short minimum so it never
// flashes). Once it exits, every route chunk and project image prefetches in
// the background, so later page transitions render instantly and completely.
const BootGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { projects, loading } = useProjects();
  const [minTimeDone, setMinTimeDone] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    // Decide the visual budget before the first real paint, so low-end machines
    // never render the expensive tier even briefly.
    initDeviceTier();

    const t = setTimeout(() => setMinTimeDone(true), 900);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => setFontsReady(true));
    } else {
      setFontsReady(true);
    }
    return () => clearTimeout(t);
  }, []);

  const booting = loading || !minTimeDone || !fontsReady;

  useEffect(() => {
    if (!booting) prefetchAppAssets(projects);
  }, [booting, projects]);

  return (
    <>
      {children}
      <AnimatePresence>{booting && <Preloader />}</AnimatePresence>
    </>
  );
};

const App: React.FC = () => {
  return (
    <ProjectsProvider>
      <Router>
        <BootGate>
          <Layout>
            <AnimatedRoutes />
          </Layout>
        </BootGate>
      </Router>
    </ProjectsProvider>
  );
};

export default App;