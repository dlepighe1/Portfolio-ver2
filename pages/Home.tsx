import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import { HERO_ROLES } from '../constants';
import FadeInSection from '../components/FadeInSection';
import { useTypewriter } from '../hooks/useTypewriter';

const Home: React.FC = () => {
  const displayText = useTypewriter(HERO_ROLES);

  return (
    <div 
      className="flex flex-col justify-center w-full h-full relative overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-center max-w-7xl mx-auto w-full px-4 sm:px-6">

        {/* Text Content - Left Side */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col justify-center space-y-8 lg:space-y-6 order-2 lg:order-1 relative z-10 lg:col-span-6
                     text-center items-center mx-auto max-w-2xl lg:text-left lg:items-start lg:mx-0 lg:max-w-none"
        >
          <div className="w-full flex flex-col gap-2 md:gap-4 mb-2">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white pb-2">
              Hi, I'm{' '}
              <span
                className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-blue-400 to-blue-600 dark:from-blue-400 dark:via-blue-200 dark:to-blue-400 bg-[length:200%_auto] pb-2 animate-gradient-text"
                style={{ filter: 'drop-shadow(0 0 10px rgba(59,130,246,0.3))' }}
              >
                David Lepighe
              </span>
            </h1>

            <FadeInSection delay={0.2}>
              <div className="text-xl sm:text-2xl md:text-3xl font-medium text-slate-700 dark:text-slate-300 flex items-center justify-center lg:justify-start">
                <span className="opacity-70">I'm a&nbsp;</span>
                <span className="text-blue-400 font-bold drop-shadow-[0_0_10px_rgba(59,130,246,0.3)]">{displayText}</span>
                <motion.span
                  className="text-blue-400 ml-[2px]"
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ repeat: Infinity, duration: 0.9 }}
                >
                  |
                </motion.span>
              </div>
            </FadeInSection>
          </div>

          <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg leading-relaxed font-light">
            Interdisciplinary creative professional specializing in building innovative solutions through software engineering, data science, UI/UX design, and AI automation.
          </p>
          
           {/* Info Block */}
           <div className="flex flex-col gap-3 text-xs md:text-sm font-medium mt-2 items-center lg:items-start">
            <div className="flex items-center gap-3 text-slate-500">
              <span className="w-2 h-2 rounded-full dark:bg-slate-600 bg-slate-400 shrink-0"></span>
              <span>Location: <span className="text-slate-800 dark:text-slate-300">Based in US</span></span>
            </div>
            
            <div className="flex items-center gap-3 text-slate-500">
              <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)] shrink-0"></span>
              <span>Availability: <span className="text-slate-800 dark:text-slate-300">Open to new opportunities</span></span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-4 justify-center lg:justify-start">
            <a 
              href="#contact" 
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-full text-sm font-semibold transition-all duration-300 hover:shadow-[0_0_25px_rgba(37,99,235,0.4)] flex items-center gap-2 group hover:-translate-y-0.5"
            >
              <span>Hire me</span>
            </a>

            <Link 
              to="/projects"
              className="px-8 py-4 glass-pill text-slate-900 dark:text-white rounded-full text-sm font-semibold hover:scale-105 flex items-center gap-2 group"
            >
              View My Work
            </Link>
          </div>
        </motion.div>

        {/* Image Side */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative w-full flex items-center justify-center order-1 lg:order-2 lg:col-span-6 h-[440px] md:h-[560px] lg:h-[640px]"
        >
        {/* Main 3D Object — borderless, given extra room so the model never feels cropped */}
          <div className="relative z-10 w-full h-full mx-auto overflow-visible">
             {/* Borderless, transparent canvas so the model floats directly on the page background */}
             <spline-viewer
               loading-anim-type="none"
               url="https://prod.spline.design/SdkUBXEW2mbQJYn1/scene.splinecode"
               style={{ width: '115%', height: '115%', pointerEvents: 'auto', display: 'block', position: 'relative', left: '-7.5%', top: '-7.5%', zIndex: 1, background: 'transparent' }}
             ></spline-viewer>
          </div>

        </motion.div>
      </div>
    </div>
  );
};

export default Home;