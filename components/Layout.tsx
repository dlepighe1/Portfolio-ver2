import React, { ReactNode, useRef, useEffect, createContext, useContext, useState } from 'react';
import Navbar from './Navbar';
import { flushSync } from 'react-dom';
import BackgroundLayer, { BackgroundLayerHandle, Theme } from './BackgroundLayer';
import { Linkedin, Github } from 'lucide-react';
import { initLiquidGlass } from '../lib/liquidGlass';
import { SITE, externalLink } from '../lib/site';
import { initLiquidDrop } from '../lib/liquidDrop';

interface LayoutProps {
  children: ReactNode;
}

interface ScrollContextType {
  scrollContainerRef: React.RefObject<HTMLElement | null>;
}

const ScrollContext = createContext<ScrollContextType | undefined>(undefined);

export const useScrollContext = () => {
  const context = useContext(ScrollContext);
  if (!context) {
    throw new Error('useScrollContext must be used within a Layout');
  }
  return context;
};

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const mainRef = useRef<HTMLElement>(null);

  const backgroundRef = useRef<BackgroundLayerHandle>(null);

  // The inline script in index.html has already set data-theme before first paint.
  const [isDark, setIsDark] = useState(() => document.documentElement.dataset.theme !== 'light');

  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const to: Theme = isDark ? 'light' : 'dark';
    const applyTheme = () => {
      const root = document.documentElement;
      root.dataset.theme = to;
      root.classList.toggle('dark', to === 'dark');
      try { localStorage.setItem('theme', to); } catch { /* private mode etc. */ }
      // Commit synchronously so the View Transition snapshots the new theme.
      flushSync(() => setIsDark(to === 'dark'));
    };
    backgroundRef.current?.switchTheme(to, e.currentTarget.getBoundingClientRect(), applyTheme);
  };

  // The page scrolls inside <main>, not <body>, so it needs focus before the keyboard can scroll it.
  useEffect(() => { mainRef.current?.focus({ preventScroll: true }); }, []);

  // Liquid glass: quality selector + refraction layer (Chromium), and the corner drop on glass cards.
  useEffect(() => {
    const stopGlass = initLiquidGlass();
    const stopDrop = initLiquidDrop();
    return () => { stopDrop(); stopGlass(); };
  }, []);

  // Scroll-to-top on route change happens in App, inside the view transition, so the old
  // page's snapshot is taken where the visitor left it.

  return (
    <ScrollContext.Provider value={{ scrollContainerRef: mainRef }}>
      <div className={`h-screen supports-[height:100dvh]:h-dvh relative selection:bg-blue-500/30 dark:selection:text-blue-200 selection:text-blue-700 overflow-hidden flex flex-col transition-colors duration-500 text-[color:var(--text)]`}>

        <a href="#main" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }}
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-full focus:bg-blue-600 focus:text-white">
          Skip to content
        </a>

        <BackgroundLayer ref={backgroundRef} />
        
        <Navbar isDark={isDark} toggleTheme={toggleTheme} />
        
        {/* Focusable, so the arrow keys, Space and Page Down scroll it */}
        <main
          id="main"
          tabIndex={-1}
          ref={mainRef}
          className="relative z-10 flex-grow w-full mx-auto flex flex-col overflow-y-auto overflow-x-hidden pt-20 custom-scrollbar outline-none"
        >
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex-grow flex flex-col pb-4">
            {children}
          </div>
          
          <footer className="relative z-10 glass-panel border-b-0 border-x-0 rounded-none shrink-0 mt-auto text-slate-600 dark:text-slate-400">
            <div className="max-w-7xl mx-auto py-4 px-4 grid grid-cols-1 md:grid-cols-3 gap-2 items-center text-xs text-center md:text-left">
              <p>Based in the US</p>
              <div className="flex gap-2 justify-center md:justify-end md:col-start-3 md:row-start-1 -my-3">
                <a {...externalLink(SITE.socials.linkedin)} className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-full hover:text-blue-400 transition-colors text-slate-500" aria-label="LinkedIn">
                  <Linkedin size={18} />
                </a>
                <a {...externalLink(SITE.socials.github)} className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-full hover:text-blue-400 transition-colors text-slate-500" aria-label="GitHub">
                  <Github size={18} />
                </a>
              </div>
              {/* Phones: location, socials, then copyright last. From md: copyright takes the centre column. */}
              <p className="md:col-start-2 md:row-start-1 md:text-center">© {new Date().getFullYear()} David Lepighe. All rights reserved.</p>
            </div>
          </footer>
        </main>
      </div>
    </ScrollContext.Provider>
  );
};

export default Layout;