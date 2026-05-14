import { useState, useEffect } from 'react';

export function useReducedMotionSafe() {
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduce(mediaQuery.matches);

    const listener = (e: MediaQueryListEvent) => setReduce(e.matches);
    mediaQuery.addEventListener('change', listener);
    
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  return reduce;
}
