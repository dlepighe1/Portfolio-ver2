import type { Project } from '../types';

export function resolveProjects(
  fetched: Project[] | null | undefined,
  fallback: Project[]
): Project[] {
  if (!fetched || fetched.length === 0) {
    if (import.meta.env?.DEV) {
      console.warn('[sanity] No projects returned — using local fallback. Check CORS origins and that projects are published.');
    }
    return fallback;
  }
  return fetched;
}
