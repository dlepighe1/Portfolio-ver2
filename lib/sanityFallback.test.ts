import { describe, it, expect } from 'vitest';
import { resolveProjects } from './sanityFallback';
import type { Project } from '../types';

const fallback = [{ id: 'local' }] as unknown as Project[];

describe('resolveProjects', () => {
  it('returns fetched data when non-empty', () => {
    const fetched = [{ id: 'remote' }] as unknown as Project[];
    expect(resolveProjects(fetched, fallback)[0].id).toBe('remote');
  });
  it('falls back when fetched is empty', () => {
    expect(resolveProjects([], fallback)[0].id).toBe('local');
  });
  it('falls back when fetched is null', () => {
    expect(resolveProjects(null, fallback)[0].id).toBe('local');
  });
});
