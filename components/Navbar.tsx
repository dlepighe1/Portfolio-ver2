import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X, Moon, Sun, Download } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface NavbarProps {
  isDark: boolean;
  toggleTheme: (e: React.MouseEvent) => void;
}

const Navbar: React.FC<NavbarProps> = ({ isDark, toggleTheme }) => {
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { path: '/about', label: 'About' },
    { path: '/projects', label: 'Projects' },
    { path: '/contact', label: 'Contact' },
  ];

  return (
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
        className="fixed top-6 left-0 right-0 z-50 px-4 sm:px-6 pointer-events-none"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">

          {/* Left: Logo */}
          <div className="flex-1 flex justify-start">
            <NavLink
              to="/"
              className={`pointer-events-auto glass-pill px-5 py-2.5 rounded-full flex items-center gap-2 group hover:scale-105 transition-transform ${isDark ? 'text-white' : 'text-slate-900'}`}
            >
              <span className={`font-bold text-2xl tracking-tighter transition-colors ${isDark ? 'group-hover:text-blue-400' : 'group-hover:text-blue-600'}`}>DL</span>
            </NavLink>
          </div>

          {/* Center: Navigation Links (Desktop) */}
          <div className="hidden md:flex justify-center pointer-events-auto">
            <div className="glass-pill rounded-full px-2 py-1.5 flex items-center gap-1 relative">
              {links.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive }) =>
                    `relative px-5 py-2 text-sm font-medium transition-colors duration-200 rounded-full ${isActive
                      ? (isDark ? 'text-white' : 'text-slate-900')
                      : (isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900')
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.div
                          layoutId="navbar-indicator"
                          className={`absolute inset-0 rounded-full ${isDark ? 'bg-white/[0.12]' : 'bg-black/[0.06]'}`}
                          style={{ boxShadow: isDark ? '0 0 12px rgba(59,130,246,0.15)' : 'none' }}
                          transition={{ type: "spring", stiffness: 350, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10">{link.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>

          {/* Right: Theme Toggle & CV & Mobile Toggle */}
          <div className="flex-1 flex justify-end items-center gap-3 md:gap-4 pointer-events-auto">
            <button
              onClick={toggleTheme}
              className={`w-12 h-12 flex items-center justify-center rounded-full glass-pill 
                hover:scale-105 transition-all duration-300 active:scale-95
                ${isDark
                  ? 'text-white hover:border-blue-400/60 hover:shadow-[0_0_0_1px_rgba(96,165,250,0.4),0_0_16px_rgba(96,165,250,0.3),inset_0_0_8px_rgba(96,165,250,0.1)]'
                  : 'text-slate-800 hover:border-slate-400/50 hover:shadow-[0_0_0_1px_rgba(100,116,139,0.35),0_0_12px_rgba(100,116,139,0.18),inset_0_0_6px_rgba(100,116,139,0.08)]'
                }`}
              aria-label="Toggle Theme"
            >
              {isDark ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            <a
              href="#"
              className="hidden sm:inline-flex items-center gap-2 bg-blue-500 hover:bg-blue-400 text-white font-medium py-2 px-5 text-sm rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)] transform hover:-translate-y-0.5"
            >
              <Download size={14} />
              <span>Download CV</span>
            </a>

            {/* Mobile Toggle Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-12 h-12 flex items-center justify-center rounded-full glass-pill hover:scale-105 transition-transform ${isDark ? 'text-white' : 'text-slate-800'}`}
                aria-label={isOpen ? 'Close menu' : 'Open menu'}
              >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="fixed inset-x-4 top-24 z-40 md:hidden"
          >
            <div className={`glass-panel rounded-2xl p-2 flex flex-col gap-1`}>
              {links.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between text-lg font-medium p-4 rounded-xl transition-all border border-transparent ${isActive
                      ? (isDark ? 'bg-white/10 text-white border-white/5 shadow-inner' : 'bg-black/5 text-slate-900 border-black/5 shadow-inner')
                      : (isDark ? 'text-slate-400 hover:bg-white/5 hover:text-white' : 'text-slate-600 hover:bg-black/5 hover:text-slate-900')
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;