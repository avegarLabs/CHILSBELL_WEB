import { describe, expect, it } from 'vitest';
import e2eConfig from '../../playwright.config';
import visualConfig from '../../playwright.visual.config';

describe('contrato del navegador de pruebas', () => {
  it('usa siempre Chrome local en E2E y visuales', () => {
    expect(visualConfig.use?.channel).toBe('chrome');

    for (const project of e2eConfig.projects ?? []) {
      expect(project.use?.channel).toBe('chrome');
    }
  });
});
