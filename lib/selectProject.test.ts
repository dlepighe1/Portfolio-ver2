import { describe, it, expect } from 'vitest';
import { selectProjectById } from './selectProject';
import type { Project } from '../types';

const make = (id: string, slug?: string): Project => ({
  id, title: id, description: '', image: '', tags: [],
  category: 'Software', status: 'completed', projectType: 'software_app',
  ...(slug ? { slug } as any : {}),
});

describe('selectProjectById', () => {
  it('matches by id', () => {
    const list = [make('datagen'), make('other')];
    expect(selectProjectById(list, 'datagen')?.id).toBe('datagen');
  });
  it('returns undefined when not found', () => {
    expect(selectProjectById([make('a')], 'missing')).toBeUndefined();
  });
  it('returns undefined for empty id', () => {
    expect(selectProjectById([make('a')], undefined)).toBeUndefined();
  });
  it('falls back to slug when id does not match', () => {
    const list = [make('legacy-7', 'datagen')];
    expect(selectProjectById(list, 'datagen')?.id).toBe('legacy-7');
  });
  it('prefers id over slug when both could match', () => {
    const list = [make('datagen', 'other-slug'), make('x', 'datagen')];
    expect(selectProjectById(list, 'datagen')?.id).toBe('datagen');
  });
});
