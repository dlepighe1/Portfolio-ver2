import {useEffect, useState} from 'react';
import {Project} from '../types';
import {fetchProjects} from '../lib/sanityProjects';

type ProjectsState = {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
};

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Unable to load projects from Sanity.';

export const useSanityProjects = (): ProjectsState => {
  const [state, setState] = useState<ProjectsState>({
    projects: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let isMounted = true;

    fetchProjects()
      .then((projects) => {
        if (isMounted) {
          setState({projects, isLoading: false, error: null});
        }
      })
      .catch((error) => {
        if (isMounted) {
          setState({projects: [], isLoading: false, error: getErrorMessage(error)});
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return state;
};
