import type { Project } from '../types';

export function selectProjectById(
  projects: Project[],
  id: string | undefined
): Project | undefined {
  if (!id) return undefined;
  // Match by id first; fall back to slug so direct /projects/<slug> links
  // resolve even when a project's id is its legacyId rather than its slug.
  return projects.find((p) => p.id === id) ?? projects.find((p) => p.slug === id);
}
