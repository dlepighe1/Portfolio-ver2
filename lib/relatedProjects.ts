import type { Project } from '../types';

// Previous/next in CMS order, wrapping at the ends so browsing never dead-ends.
export const getAdjacentProjects = (
  projects: Project[],
  id: string,
): { prev: Project | null; next: Project | null } => {
  const i = projects.findIndex((p) => p.id === id);
  if (i === -1 || projects.length < 2) return { prev: null, next: null };
  return {
    prev: projects[(i - 1 + projects.length) % projects.length],
    next: projects[(i + 1) % projects.length],
  };
};

// Similarity: shared tags count double, same primary category adds one.
// Zero-score projects are dropped rather than padded in — an empty
// "More like this" row beats an irrelevant one.
export const getRelatedProjects = (projects: Project[], id: string, limit = 3): Project[] => {
  const current = projects.find((p) => p.id === id);
  if (!current) return [];
  return projects
    .filter((p) => p.id !== id)
    .map((p, order) => {
      const sharedTags = p.tags.filter((t) => current.tags.includes(t)).length;
      return { p, order, score: sharedTags * 2 + (p.category === current.category ? 1 : 0) };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map((x) => x.p);
};
