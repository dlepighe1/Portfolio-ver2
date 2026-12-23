import { useEffect, useState } from 'react';
import { fetchProjectPage, ProjectPage } from '../lib/sanityProjectPage';

type State = { page: ProjectPage | null; isLoading: boolean; failed: boolean };

export const useSanityProjectPage = (id: string | undefined): State => {
  const [state, setState] = useState<State>({ page: null, isLoading: true, failed: false });

  useEffect(() => {
    let live = true;
    if (!id) {
      setState({ page: null, isLoading: false, failed: false });
      return;
    }
    setState({ page: null, isLoading: true, failed: false });
    fetchProjectPage(id)
      .then((page) => live && setState({ page, isLoading: false, failed: false }))
      .catch((err) => {
        console.error('Project failed to load:', err);
        if (live) setState({ page: null, isLoading: false, failed: true });
      });
    return () => { live = false; };
  }, [id]);

  return state;
};
