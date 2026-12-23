import React, { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Layout, { useScrollContext } from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Projects from './pages/Projects';
import Contact from './pages/Contact';
import ProjectDetails from './pages/ProjectDetails';
import NotFound from './pages/NotFound';
import Seo from './components/Seo';
import ErrorBoundary from './components/ErrorBoundary';

/*
 * Route changes go through the View Transitions API. The browser snapshots the whole old screen
 * (video, glass and all) and fades that picture out over the live new page, whose own entrance
 * (words rising, cards lifting) plays underneath. Nothing in the DOM fades, so no glass surface
 * ever samples a semi-transparent wrapper. Without the API, the page swaps and the entrance plays.
 * The displayed location lags the real one by the length of one startViewTransition call.
 */
const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  const { scrollContainerRef } = useScrollContext();
  const navigationType = useNavigationType();
  const [shown, setShown] = useState(location);
  const scrollPositions = useRef(new Map<string, number>()); // by history entry, for Back and Forward

  useLayoutEffect(() => {
    if (location.pathname === shown.pathname) { setShown(location); return; }
    const root = document.documentElement;
    const main = scrollContainerRef.current;
    if (main) scrollPositions.current.set(shown.key, main.scrollTop);
    const top = navigationType === 'POP' ? scrollPositions.current.get(location.key) ?? 0 : 0;
    const swap = () => {
      flushSync(() => setShown(location));
      // 'instant' overrides the container's scroll-behavior: smooth; the jump hides behind the fade.
      main?.scrollTo({ top, behavior: 'instant' });
      // Keyboard and screen-reader users continue from the new page, not from the link they left.
      main?.focus({ preventScroll: true });
    };
    // Skip while the theme reveal owns the view transition, or where the API is missing.
    if (typeof document.startViewTransition !== 'function' || root.classList.contains('theme-switching')) { swap(); return; }
    root.classList.add('route-vt');
    const vt = document.startViewTransition(swap);
    const done = () => root.classList.remove('route-vt');
    vt.finished.then(done, done);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  return (
    <Routes location={shown}>
      <Route path="/" element={<><Seo /><Home /></>} />
      <Route path="/about" element={<><Seo title="About" description="About David Lepighe: experience, skills, credentials and how he works across software, data, design and automation." /><About /></>} />
      <Route path="/projects" element={<><Seo title="Projects" description="Selected software, data science, UI/UX and AI automation projects by David Lepighe, with case studies." /><Projects /></>} />
      <Route path="/projects/:id" element={<ProjectDetails />} />
      <Route path="/contact" element={<><Seo title="Contact" description="Get in touch with David Lepighe about roles, freelance projects or collaborations." /><Contact /></>} />
      <Route path="*" element={<><Seo title="Page not found" noindex /><NotFound /></>} />
    </Routes>
  );
};

const App: React.FC = () => (
  // reducedMotion="user": with the OS setting on, framer drops every transform and keeps only fades.
  <MotionConfig reducedMotion="user">
    <Router>
      <Layout>
        <ErrorBoundary><AnimatedRoutes /></ErrorBoundary>
      </Layout>
    </Router>
  </MotionConfig>
);

export default App;
