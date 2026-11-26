import { describe, expect, it } from 'vitest';
import { isRegistrySemverSpec } from '../support/direct-dependency-policy';

describe('política de dependencias directas', () => {
  it('acepta versiones exactas y rangos caret de semver', () => {
    expect(isRegistrySemverSpec('7.4.13')).toBe(true);
    expect(isRegistrySemverSpec('^7.4.13')).toBe(true);
    expect(isRegistrySemverSpec('^0.16.1')).toBe(true);
  });

  it('rechaza protocolos, etiquetas y rangos no semver', () => {
    for (const spec of [
      'workspace:*',
      'gitlab:owner/repo',
      'bitbucket:owner/repo',
      'latest',
      '*',
      'file:../local',
      'git+https://example.com/repo.git',
    ]) {
      expect(isRegistrySemverSpec(spec), spec).toBe(false);
    }
  });
});
