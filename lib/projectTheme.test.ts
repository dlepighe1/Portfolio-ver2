import { describe, it, expect } from 'vitest';
import { getProjectTheme } from './projectTheme';
import type { Project } from '../types';

describe('getProjectTheme', () => {
  it('maps each project type to a distinct accent', () => {
    expect(getProjectTheme('ai_ml_case_study').accent).toBe('139 92 246');
    expect(getProjectTheme('software_app').accent).toBe('59 130 246');
    expect(getProjectTheme('ui_ux_design').accent).toBe('236 72 153');
    expect(getProjectTheme('automation_system').accent).toBe('245 158 11');
  });

  it('gives every type a human-readable label', () => {
    const types: Project['projectType'][] = ['ai_ml_case_study', 'software_app', 'ui_ux_design', 'automation_system'];
    for (const t of types) {
      expect(getProjectTheme(t).label.length).toBeGreaterThan(0);
    }
  });

  it('falls back to the software accent for unknown types', () => {
    expect(getProjectTheme(undefined as unknown as Project['projectType']).accent).toBe('59 130 246');
  });
});
