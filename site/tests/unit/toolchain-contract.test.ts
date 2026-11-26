import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { assertToolchain } from '../../scripts/verify-toolchain.mjs';

const fixtureRoots: string[] = [];
const npmrcUrl = new URL('../../.npmrc', import.meta.url);

afterEach(() => {
  for (const root of fixtureRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

function createNpmExecutable(version: string) {
  const root = mkdtempSync(join(tmpdir(), 'chilsbel-npm-executable-'));
  fixtureRoots.push(root);

  const executablePath = join(root, 'npm-cli.js');
  writeFileSync(executablePath, `console.log('${version}');\n`);
  return executablePath;
}

describe('contrato del toolchain', () => {
  it('exige una barrera estricta de engines antes de reinstalar', () => {
    expect(existsSync(npmrcUrl)).toBe(true);

    const settings = new Map(
      readFileSync(npmrcUrl, 'utf8')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(
          (line) =>
            line.length > 0 &&
            !line.startsWith('#') &&
            !line.startsWith(';'),
        )
        .map((line) => {
          const separator = line.indexOf('=');
          return [
            line.slice(0, separator).trim(),
            line.slice(separator + 1).trim(),
          ] as const;
        }),
    );

    expect(settings.get('engine-strict')).toBe('true');
    expect(settings.get('ignore-scripts')).not.toBe('true');
  });

  it('acepta el CLI npm real aunque el user agent heredado esté obsoleto', () => {
    const npmExecPath = createNpmExecutable('12.2.3');

    expect(() =>
      assertToolchain({
        nodeVersion: 'v26.13.1',
        npmExecPath,
        npmUserAgent: 'npm/10.8.2 node/v26.13.1 win32 x64 workspaces/false',
      }),
    ).not.toThrow();
  });

  it('rechaza una versión de npm diferente', () => {
    const npmExecPath = createNpmExecutable('10.8.2');

    expect(() =>
      assertToolchain({
        nodeVersion: 'v26.13.1',
        npmExecPath,
        npmUserAgent: 'npm/12.2.3 node/v26.13.1 win32 x64 workspaces/false',
      }),
    ).toThrow(/npm 12\.2\.3/);
  });

  it('rechaza un Node anterior al mínimo', () => {
    const npmExecPath = createNpmExecutable('12.2.3');

    expect(() =>
      assertToolchain({
        nodeVersion: 'v22.23.3',
        npmExecPath,
        npmUserAgent: 'npm/12.2.3 node/v22.23.3 win32 x64 workspaces/false',
      }),
    ).toThrow(/Node >=22\.23\.4/);
  });
});
