import {
  copyFileSync,
  existsSync,
  mkdirSync,
  rmSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteRoot = resolve(fileURLToPath(new URL('../', import.meta.url)));
const acceptedBaselinesDir = resolve(siteRoot, '..', 'docs', 'screens');
const workingBaselinesDir = join(siteRoot, 'test-results', 'visual-baselines');
const baselineNames = ['mobile.png', 'tablet.png', 'desktop.png'];

export function copyVisualBaselines(
  sourceDirectory = acceptedBaselinesDir,
  targetDirectory = workingBaselinesDir,
) {
  assertBaselinesExist(sourceDirectory);

  rmSync(targetDirectory, { recursive: true, force: true });
  mkdirSync(targetDirectory, { recursive: true });

  for (const name of baselineNames) {
    copyFileSync(join(sourceDirectory, name), join(targetDirectory, name));
  }

  return baselineNames;
}

function assertBaselinesExist(sourceDirectory) {
  for (const name of baselineNames) {
    const baselinePath = join(sourceDirectory, name);
    if (!existsSync(baselinePath)) {
      throw new Error(`Falta el baseline visual aceptado ${baselinePath}`);
    }
  }
}

export default function prepareVisualBaselines() {
  copyVisualBaselines();
}
