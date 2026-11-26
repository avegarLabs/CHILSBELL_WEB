import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import astroConfig from '../../astro.config.mjs';
import { isRegistrySemverSpec } from '../support/direct-dependency-policy';

const packageJson = JSON.parse(
  readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
) as {
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  engines: { node: string; npm?: string };
  scripts?: Record<string, string>;
  packageManager?: string;
  devEngines?: {
    runtime?: { name: string; version: string; onFail: string };
    packageManager?: { name: string; version: string; onFail: string };
  };
  overrides?: Record<string, unknown>;
};

const packageLock = JSON.parse(
  readFileSync(new URL('../../package-lock.json', import.meta.url), 'utf8'),
) as {
  overrides?: Record<string, unknown>;
  packages: Record<string, {
    version?: string;
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    engines?: { node?: string };
    resolved?: string;
    integrity?: string;
    link?: boolean;
    overridden?: boolean;
  }>;
};

describe('contrato de actualización segura', () => {
  it('declara las versiones y el runtime objetivo', () => {
    expect(packageJson.dependencies.astro).toBe('^7.4.13');
    expect(packageJson.devDependencies['@lhci/cli']).toBe('^0.16.1');
    expect(packageJson.engines.node).toBe('>=22.23.4');
  });

  it('fija y hace obligatoria la versión de npm probada', () => {
    expect(packageJson.packageManager).toBe('npm@12.2.3');
    expect(packageJson.engines.npm).toBe('12.2.3');
    expect(packageJson.devEngines?.runtime).toEqual({
      name: 'node',
      version: '>=22.23.4',
      onFail: 'error',
    });
    expect(packageJson.devEngines?.packageManager).toEqual({
      name: 'npm',
      version: '12.2.3',
      onFail: 'error',
    });
    expect(packageJson.scripts?.preinstall).toBe(
      'node scripts/verify-toolchain.mjs',
    );
    expect(packageJson.scripts?.preci).toBeUndefined();
    expect(packageJson.scripts?.['test:toolchain']).toBe(
      'node scripts/verify-toolchain.mjs',
    );
    expect(packageJson.scripts?.['test:tree']).toBe(
      'node scripts/verify-toolchain.mjs && node scripts/verify-dependency-tree.mjs',
    );
  });

  it('fija en el lockfile las versiones parcheadas', () => {
    expect(packageLock.packages['']?.dependencies?.astro).toBe('^7.4.13');
    expect(packageLock.packages['']?.devDependencies?.['@lhci/cli']).toBe('^0.16.1');
    expect(packageLock.packages['']?.engines?.node).toBe('>=22.23.4');
    expect(packageLock.packages['node_modules/astro']?.version).toBe('7.4.13');
    expect(packageLock.packages['node_modules/@lhci/cli']?.version).toBe('0.16.1');
  });

  it('conserva explícitamente la política de espacios HTML de Astro 5', () => {
    expect(astroConfig.compressHTML).toBe(true);
  });

  it('mantiene el lockfile verificable sin overrides', () => {
    expect(packageJson.overrides).toBeUndefined();
    expect(packageLock.overrides).toBeUndefined();

    const directSpecs = Object.values({
      ...packageJson.dependencies,
      ...packageJson.devDependencies,
    });
    for (const spec of directSpecs) {
      expect(isRegistrySemverSpec(spec), spec).toBe(true);
    }

    const lockPackages = Object.entries(packageLock.packages).filter(
      ([path]) => path !== '',
    );
    expect(lockPackages.length).toBeGreaterThan(0);
    expect(lockPackages.some(([, metadata]) => metadata.link)).toBe(false);

    for (const [path, metadata] of lockPackages) {
      expect(metadata.overridden, path).not.toBe(true);
      expect(metadata.resolved, path).toMatch(
        /^https:\/\/registry\.npmjs\.org\//,
      );
      expect(metadata.integrity, path).toMatch(
        /^sha512-[A-Za-z0-9+/]+={0,2}$/,
      );
    }
  });

  it('conserva las versiones directas aprobadas fuera de Astro y LHCI', () => {
    expect(packageJson.devDependencies['@axe-core/playwright']).toBe('4.14.0');
    expect(packageJson.devDependencies.vitest).toBe('5.1.1');
    expect(packageLock.packages['node_modules/@astrojs/sitemap']?.version).toBe(
      '3.7.6',
    );
    expect(
      packageLock.packages[
        'node_modules/@fontsource-variable/bricolage-grotesque'
      ]?.version,
    ).toBe('5.3.0');
    expect(
      packageLock.packages[
        'node_modules/@fontsource/atkinson-hyperlegible-next'
      ]?.version,
    ).toBe('5.3.0');
    expect(packageLock.packages['node_modules/@axe-core/playwright']?.version).toBe(
      '4.14.0',
    );
    expect(packageLock.packages['node_modules/@playwright/test']?.version).toBe(
      '1.65.1',
    );
    expect(packageLock.packages['node_modules/vitest']?.version).toBe('5.1.1');
  });
});
