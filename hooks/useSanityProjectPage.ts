import {useEffect, useState} from 'react';
import {fetchProjectPage, ProjectPage} from '../lib/sanityProjectPage';

type State = {page: ProjectPage | null; isLoading: boolean; error: string | null};

export const useSanityProjectPage = (id: string | undefined): State => {
  const [state, setState] = useState<State>({page: null, isLoading: true, error: null});

  useEffect(() => {
    let live = true;
    if (!id) {
      setState({page: null, isLoading: false, error: 'Project id is missing.'});
      return () => { live = false; };
    }
    setState({page: null, isLoading: true, error: null});
    fetchProjectPage(id)
      .then((page) => live && setState({page, isLoading: false, error: null}))
      .catch((e) => live && setState({page: null, isLoading: false, error: e instanceof Error ? e.message : 'Unable to load project.'}));
    return () => { live = false; };
  }, [id]);

  return state;
};
