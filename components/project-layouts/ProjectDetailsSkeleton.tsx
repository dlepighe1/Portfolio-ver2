import React from 'react';

export const ProjectDetailsSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen pb-20 pt-24 md:pt-32 animate-pulse max-w-5xl mx-auto px-4 sm:px-6">
      {/* Hero Banner Skeleton */}
      <div className="w-full h-[50vh] min-h-[360px] max-h-[500px] rounded-[2.5rem] bg-slate-200/10 dark:bg-white/[0.03] border border-white/5 mb-10" />

      {/* Description & Actions Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-8">
        <div className="md:col-span-8 glass-panel p-6 md:p-8 rounded-3xl space-y-4">
          <div className="h-6 w-1/3 bg-slate-200/10 dark:bg-white/[0.03] rounded-lg" />
          <div className="h-4 w-full bg-slate-200/10 dark:bg-white/[0.03] rounded-lg" />
          <div className="h-4 w-5/6 bg-slate-200/10 dark:bg-white/[0.03] rounded-lg" />
          <div className="h-4 w-4/5 bg-slate-200/10 dark:bg-white/[0.03] rounded-lg" />
        </div>
        <div className="md:col-span-4 glass-panel p-6 md:p-8 rounded-3xl space-y-4">
          <div className="h-6 w-1/2 bg-slate-200/10 dark:bg-white/[0.03] rounded-lg" />
          <div className="h-10 w-full bg-slate-200/10 dark:bg-white/[0.03] rounded-lg" />
          <div className="h-10 w-full bg-slate-200/10 dark:bg-white/[0.03] rounded-lg" />
        </div>
      </div>

      {/* Lower Details Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-3xl h-48 bg-slate-200/10 dark:bg-white/[0.03]" />
        <div className="glass-panel p-6 rounded-3xl h-48 bg-slate-200/10 dark:bg-white/[0.03]" />
        <div className="glass-panel p-6 rounded-3xl h-48 bg-slate-200/10 dark:bg-white/[0.03]" />
      </div>
    </div>
  );
};
