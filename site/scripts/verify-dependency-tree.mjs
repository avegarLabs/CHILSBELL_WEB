import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const npmArguments = ['ls', '--all', '--json'];

export function verifyDependencyTree({
  npmExecPath = process.env.npm_execpath,
} = {}) {
  assert.ok(
    npmExecPath,
    'No se pudo detectar npm_execpath; ejecuta este gate mediante npm',
  );

  let stdout;
  try {
    stdout = execFileSync(process.execPath, [npmExecPath, ...npmArguments], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 32 * 1024 * 1024,
    });
  } catch (error) {
    throw new Error(
      `npm ls --all --json rechazó el árbol de dependencias`,
      { cause: error },
    );
  }

  const report = JSON.parse(stdout.replace(/^\uFEFF/, ''));
  const problems = Array.isArray(report.problems) ? report.problems : [];
  assert.deepEqual(
    problems,
    [],
    `El árbol de dependencias contiene problemas:\n${problems.join('\n')}`,
  );

  return report;
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : '';
if (invokedPath === fileURLToPath(import.meta.url)) {
  verifyDependencyTree();
  console.log('Árbol de dependencias reproducible: sin extraneous, invalid ni faltantes.');
}
