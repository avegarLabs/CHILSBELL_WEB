import {
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { verifyDependencyTree } from '../../scripts/verify-dependency-tree.mjs';

const fixtureRoots: string[] = [];

afterEach(() => {
  for (const root of fixtureRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

function createNpmExecutable(problems: string[] = [], exitCode = 0) {
  const root = mkdtempSync(join(tmpdir(), 'chilsbel-npm-tree-'));
  fixtureRoots.push(root);

  const executablePath = join(root, 'npm-cli.js');
  writeFileSync(
    executablePath,
    `console.log(JSON.stringify({ args: process.argv.slice(2), problems: ${JSON.stringify(problems)} }));\nprocess.exit(${exitCode});\n`,
  );
  return executablePath;
}

describe('contrato del árbol de dependencias', () => {
  it('consulta el árbol completo con el CLI indicado', () => {
    const npmExecPath = createNpmExecutable();

    const report = verifyDependencyTree({ npmExecPath });

    expect(report.args).toEqual(['ls', '--all', '--json']);
    expect(report.problems).toEqual([]);
  });

  it('rechaza paquetes extraneous, invalid o faltantes', () => {
    const npmExecPath = createNpmExecutable([
      'extraneous: sharp-wasm32@0.35.5',
    ]);

    expect(() => verifyDependencyTree({ npmExecPath })).toThrow(
      /extraneous: sharp-wasm32/,
    );
  });

  it('rechaza un árbol que el CLI considera inválido', () => {
    const npmExecPath = createNpmExecutable([], 1);

    expect(() => verifyDependencyTree({ npmExecPath })).toThrow(
      /árbol de dependencias|npm ls/,
    );
  });
});
