import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import visualConfig from '../../playwright.visual.config';
import { copyVisualBaselines } from '../../scripts/prepare-visual-baselines.mjs';

const fixtureRoots: string[] = [];

afterEach(() => {
  for (const root of fixtureRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe('contrato de baselines visuales', () => {
  it('compara contra copias temporales y no actualiza snapshots', () => {
    const screenshotConfig = visualConfig.expect?.toHaveScreenshot as {
      pathTemplate?: string;
    };

    expect(visualConfig.updateSnapshots).toBe('none');
    expect(visualConfig.globalSetup).toBe('./scripts/prepare-visual-baselines.mjs');
    expect(screenshotConfig.pathTemplate).toBe(
      'test-results/visual-baselines/{arg}{ext}',
    );
  });

  it('copia los baselines aceptados sin modificar su origen', () => {
    const root = mkdtempSync(join(tmpdir(), 'chilsbel-visual-baselines-'));
    fixtureRoots.push(root);

    const source = join(root, 'source');
    const target = join(root, 'target');
    mkdirSync(source);
    for (const name of ['mobile.png', 'tablet.png', 'desktop.png']) {
      writeFileSync(join(source, name), `accepted-${name}`);
    }

    copyVisualBaselines(source, target);

    expect(readFileSync(join(target, 'mobile.png'), 'utf8')).toBe(
      'accepted-mobile.png',
    );

    writeFileSync(join(target, 'mobile.png'), 'changed-copy');
    expect(readFileSync(join(source, 'mobile.png'), 'utf8')).toBe(
      'accepted-mobile.png',
    );
  });
});
