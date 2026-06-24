import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { Project } from '../types';
import { getSanityProjects } from './sanity';
import { selectProjectById } from './selectProject';

interface ProjectsContextValue {
  projects: Project[];
  loading: boolean;
  error: Error | null;
}

const ProjectsContext = createContext<ProjectsContextValue | undefined>(undefined);

export const ProjectsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let active = true;
    getSanityProjects()
      .then((data) => { if (active) setProjects(data); })
      .catch((e) => { if (active) setError(e as Error); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <ProjectsContext.Provider value={{ projects, loading, error }}>
      {children}
    </ProjectsContext.Provider>
  );
};

export const useProjects = (): ProjectsContextValue => {
  const ctx = useContext(ProjectsContext);
  if (!ctx) throw new Error('useProjects must be used within ProjectsProvider');
  return ctx;
};

export const useProject = (id: string | undefined) => {
  const { projects, loading, error } = useProjects();
  return { project: selectProjectById(projects, id), loading, error };
};
