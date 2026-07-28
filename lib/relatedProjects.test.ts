import { describe, it, expect } from 'vitest';
import { getAdjacentProjects, getRelatedProjects } from './relatedProjects';
import type { Project } from '../types';

const p = (id: string, category: string, tags: string[]) =>
  ({ id, category, tags, title: id } as unknown as Project);

const all = [
  p('a', 'Software', ['react', 'ts']),
  p('b', 'Software', ['react']),
  p('c', 'Data Science', ['python']),
  p('d', 'Software', ['go']),
];

describe('getAdjacentProjects', () => {
  it('wraps around at the ends', () => {
    expect(getAdjacentProjects(all, 'a')).toEqual({ prev: all[3], next: all[1] });
    expect(getAdjacentProjects(all, 'd')).toEqual({ prev: all[2], next: all[0] });
  });

  it('returns nulls when project not found or list too small', () => {
    expect(getAdjacentProjects(all, 'zzz')).toEqual({ prev: null, next: null });
    expect(getAdjacentProjects([all[0]], 'a')).toEqual({ prev: null, next: null });
  });
});

describe('getRelatedProjects', () => {
  it('ranks shared tags above shared category and excludes self', () => {
    const rel = getRelatedProjects(all, 'a', 2);
    // b shares a tag + category (score 3); d shares only category (score 1); c scores 0.
    expect(rel.map((r) => r.id)).toEqual(['b', 'd']);
  });

  it('drops zero-score projects entirely', () => {
    const rel = getRelatedProjects(all, 'a', 3);
    expect(rel.map((r) => r.id)).not.toContain('c');
  });

  it('returns empty for singleton lists or unknown ids', () => {
    expect(getRelatedProjects([all[0]], 'a', 3)).toEqual([]);
    expect(getRelatedProjects(all, 'zzz', 3)).toEqual([]);
  });
});
