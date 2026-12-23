import { useEffect, useState } from 'react';
import { Project } from '../types';
import { cachedProjects, fetchProjects } from '../lib/sanityProjects';

type State = { projects: Project[]; isLoading: boolean; failed: boolean };

export const useSanityProjects = (): State => {
  const [state, setState] = useState<State>(() => {
    const projects = cachedProjects();
    return { projects: projects ?? [], isLoading: !projects, failed: false };
  });

  useEffect(() => {
    if (cachedProjects()) return;
    let live = true;
    fetchProjects()
      .then((projects) => live && setState({ projects, isLoading: false, failed: false }))
      .catch((err) => {
        console.error('Projects failed to load:', err);
        if (live) setState({ projects: [], isLoading: false, failed: true });
      });
    return () => { live = false; };
  }, []);

  return state;
};
