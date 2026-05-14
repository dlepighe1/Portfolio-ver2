import React from 'react';
import { motion } from 'framer-motion';

const Preloader: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020617] overflow-hidden">
      {/* Background Ripples - Reduced Radius */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
        <motion.div
          animate={{
            scale: [0.8, 1.2, 1.5],
            opacity: [0.4, 0.1, 0],
            rotate: [0, 45, 90]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="w-[150px] h-[150px] rounded-[40%] bg-blue-600 blur-[40px]"
        />
        <motion.div
          animate={{
            scale: [1, 1.5, 2],
            opacity: [0.4, 0.1, 0],
            rotate: [90, 45, 0]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5
          }}
          className="absolute w-[120px] h-[120px] rounded-[35%] bg-purple-600 blur-[30px]"
        />
      </div>

      {/* Main Content with Distortion Filter */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, filter: 'url(#liquid-filter) blur(8px)' }}
          animate={{
            opacity: 1,
            filter: 'url(#liquid-filter) blur(0px)',
            transition: { duration: 1.2, ease: "easeOut" }
          }}
          exit={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
          className="relative px-8 py-4 overflow-hidden"
        >
          {/* Diagonal Overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent opacity-30 -rotate-12 scale-150 pointer-events-none" />

          <h1 className="text-6xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400 tracking-tighter relative z-10">
            DL
          </h1>

          {/* Diagonal Line Cut */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3, ease: "circOut" }}
            className="absolute top-1/2 left-0 right-0 h-[1px] bg-blue-500/50 origin-left -rotate-12 mix-blend-overlay"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="mt-2 text-blue-200/40 font-mono text-xs tracking-[0.3em]"
        >
          INITIALIZING
        </motion.div>
      </div>
    </div>
  );
};

export default Preloader;