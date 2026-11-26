import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const requiredNode = '22.23.4';
const requiredNpm = '12.2.3';

function parseVersion(version) {
  const match = version.match(/^v?(\d+)\.(\d+)\.(\d+)/);
  if (!match) return null;
  return match.slice(1, 4).map(Number);
}

function versionAtLeast(actual, required) {
  const actualParts = parseVersion(actual);
  const requiredParts = parseVersion(required);
  if (!actualParts || !requiredParts) return false;

  for (let index = 0; index < 3; index += 1) {
    if (actualParts[index] > requiredParts[index]) return true;
    if (actualParts[index] < requiredParts[index]) return false;
  }
  return true;
}

export function detectNpmVersion(npmExecPath = process.env.npm_execpath) {
  assert.ok(
    npmExecPath,
    'No se pudo detectar npm_execpath; ejecuta este gate mediante npm',
  );

  try {
    return execFileSync(process.execPath, [npmExecPath, '--version'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (error) {
    throw new Error(
      `No se pudo ejecutar el CLI de npm indicado por npm_execpath (${npmExecPath})`,
      { cause: error },
    );
  }
}

export function assertToolchain({
  nodeVersion = process.version,
  npmExecPath = process.env.npm_execpath,
} = {}) {
  assert.ok(
    versionAtLeast(nodeVersion, requiredNode),
    `Se requiere Node >=${requiredNode}; se detectó ${nodeVersion}`,
  );

  const npmVersion = detectNpmVersion(npmExecPath);
  assert.equal(
    npmVersion,
    requiredNpm,
    `Se requiere npm ${requiredNpm}; se detectó npm ${npmVersion}`,
  );
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : '';
if (invokedPath === fileURLToPath(import.meta.url)) {
  assertToolchain();
  console.log(`Toolchain validado: Node ${process.version} y npm ${requiredNpm}.`);
}
