import React, { ReactNode, useRef, useEffect, createContext, useContext, useState } from 'react';
import Navbar from './Navbar';
import BackgroundLayer from './BackgroundLayer';
import { Linkedin, Github, Instagram } from 'lucide-react';
import { useLocation } from 'react-router-dom';

interface LayoutProps {
  children: ReactNode;
}

// Create Context for Scroll Container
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
  const { pathname } = useLocation();

  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const toggleTheme = (e: React.MouseEvent) => {
    if (!document.startViewTransition) {
      setIsDark((prev) => !prev);
      return;
    }
    
    const x = e.clientX;
    const y = e.clientY;

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      setIsDark((prev) => !prev);
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 1000,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)"
        }
      );
    });
  };

  // Scroll to top on route change within the scroll container
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [pathname]);

  return (
    <ScrollContext.Provider value={{ scrollContainerRef: mainRef }}>
      <div className={`h-screen relative selection:bg-blue-500/30 dark:selection:text-blue-200 selection:text-blue-700 overflow-hidden flex flex-col transition-colors duration-500 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
        
        {/* Wave Background */}
        <BackgroundLayer isDark={isDark} />
        
        <Navbar isDark={isDark} toggleTheme={toggleTheme} />
        
        {/* Main Content Area */}
        <main 
          ref={mainRef}
          className="relative z-10 flex-grow w-full mx-auto flex flex-col overflow-y-auto overflow-x-hidden pt-20 custom-scrollbar"
        >
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex-grow flex flex-col pb-4">
            {children}
          </div>
          
          {/* Footer */}
          <footer className="relative z-10 glass-panel border-b-0 border-x-0 rounded-none shrink-0 mt-auto text-slate-600 dark:text-slate-400">
            <div className="max-w-7xl mx-auto py-4 px-4 flex flex-col md:flex-row justify-between items-center text-xs">
              <p>© {new Date().getFullYear()} DL. All rights reserved.</p>
              <div className="flex gap-6 mt-2 md:mt-0">
                <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-blue-400 transition-colors text-slate-500" aria-label="LinkedIn">
                  <Linkedin size={18} />
                </a>
                <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-blue-400 transition-colors text-slate-500" aria-label="GitHub">
                  <Github size={18} />
                </a>
                <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-blue-400 transition-colors text-slate-500" aria-label="Instagram">
                  <Instagram size={18} />
                </a>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </ScrollContext.Provider>
  );
};

export default Layout;