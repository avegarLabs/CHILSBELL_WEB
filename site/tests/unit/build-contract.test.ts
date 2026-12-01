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
import { verifyBuildContract } from '../../scripts/verify-build-contract.mjs';

const fixtureRoots: string[] = [];

afterEach(() => {
  for (const root of fixtureRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

function createFixture() {
  const root = mkdtempSync(join(tmpdir(), 'chilsbel-build-contract-'));
  fixtureRoots.push(root);

  const dist = join(root, 'dist');
  const assets = join(dist, '_astro');
  mkdirSync(join(dist, 'privacidad'), { recursive: true });
  mkdirSync(assets, { recursive: true });
  mkdirSync(join(root, 'node_modules', 'astro'), { recursive: true });

  const indexHtml = `<!doctype html>
<html>
  <head><style>body { color: #123456; }</style></head>
  <body>
    <img src="/_astro/hero-1600.webp" srcset="/_astro/hero-640.webp 640w, /_astro/hero-1024.webp 1024w, /_astro/hero-1600.webp 1600w" fetchpriority="high" width="1600" height="800" class="hero__photo">
    <p>¿Prefieres hablar? <a href="tel:+5354668207">5466 8207</a></p>
    <a href="tel:+5354668207">Llamar ahora<span class="urgency__num">: 5466 8207</span></a>
    <img src="/_astro/logo.webp" alt="CHILSBEL" width="180" height="74">
  </body>
</html>`;

  const privacyHtml = '<!doctype html><html><head><style>body { color: #123456; }</style></head><body><img src="/_astro/privacy-logo.webp" alt="CHILSBEL" width="180" height="74">Privacidad</body></html>';

  writeFileSync(join(dist, 'index.html'), indexHtml);
  writeFileSync(join(dist, 'privacidad', 'index.html'), privacyHtml);
  writeFileSync(join(assets, 'hero-640.webp'), 'hero-640');
  writeFileSync(join(assets, 'hero-1024.webp'), 'hero-1024');
  writeFileSync(join(assets, 'hero-1600.webp'), 'hero-1600');
  writeFileSync(join(assets, 'logo.webp'), 'logo');
  writeFileSync(join(assets, 'privacy-logo.webp'), 'privacy-logo');
  writeFileSync(
    join(dist, 'sitemap-index.xml'),
    '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://chilsbel.pages.dev/sitemap-0.xml</loc></sitemap></sitemapindex>',
  );
  writeFileSync(
    join(dist, 'sitemap-0.xml'),
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://chilsbel.pages.dev/</loc></url><url><loc>https://chilsbel.pages.dev/privacidad/</loc></url></urlset>',
  );
  writeFileSync(
    join(root, 'node_modules', 'astro', 'package.json'),
    JSON.stringify({ version: '7.4.13' }),
  );

  return { root, indexHtml, privacyHtml };
}

describe('contrato del build generado', () => {
  it('acepta un build estático completo', () => {
    const { root } = createFixture();

    expect(() => verifyBuildContract(root)).not.toThrow();
  });

  it('rechaza la ausencia de CSS inline', () => {
    const { root, indexHtml } = createFixture();
    writeFileSync(
      join(root, 'dist', 'index.html'),
      indexHtml.replace(/<style>[\s\S]*?<\/style>/, ''),
    );

    expect(() => verifyBuildContract(root)).toThrow(/CSS inline/);
  });

  it('rechaza un estilo inline vacío', () => {
    const { root, indexHtml } = createFixture();
    writeFileSync(
      join(root, 'dist', 'index.html'),
      indexHtml.replace(
        /<style>[\s\S]*?<\/style>/,
        '<style></style>',
      ),
    );

    expect(() => verifyBuildContract(root)).toThrow(/CSS inline/);
  });

  it('rechaza CSS externalizado en la página de privacidad', () => {
    const { root, privacyHtml } = createFixture();
    writeFileSync(
      join(root, 'dist', 'privacidad', 'index.html'),
      privacyHtml.replace(
        /<style>[\s\S]*?<\/style>/,
        '<link rel="stylesheet" href="/privacy.css">',
      ),
    );

    expect(() => verifyBuildContract(root)).toThrow(/CSS inline|stylesheet/);
  });

  it('rechaza un hero que no use assets locales optimizados', () => {
    const { root, indexHtml } = createFixture();
    writeFileSync(
      join(root, 'dist', 'index.html'),
      indexHtml.replaceAll(
        '/_astro/hero-640.webp',
        'https://cdn.example/hero-640.webp',
      ),
    );

    expect(() => verifyBuildContract(root)).toThrow(/hero/);
  });

  it('rechaza un logo que no use assets locales optimizados', () => {
    const { root, indexHtml } = createFixture();
    writeFileSync(
      join(root, 'dist', 'index.html'),
      indexHtml.replace(
        '/_astro/logo.webp',
        'https://cdn.example/logo.webp',
      ),
    );

    expect(() => verifyBuildContract(root)).toThrow(/logo/);
  });

  it('rechaza un asset local ausente', () => {
    const { root } = createFixture();
    rmSync(join(root, 'dist', '_astro', 'logo.webp'));

    expect(() => verifyBuildContract(root)).toThrow(/logo\.webp/);
  });

  it('rechaza un asset local ausente en privacidad', () => {
    const { root } = createFixture();
    rmSync(join(root, 'dist', '_astro', 'privacy-logo.webp'));

    expect(() => verifyBuildContract(root)).toThrow(/privacy-logo\.webp/);
  });

  it('rechaza un sitemap sin las páginas esperadas', () => {
    const { root } = createFixture();
    writeFileSync(
      join(root, 'dist', 'sitemap-0.xml'),
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>',
    );

    expect(() => verifyBuildContract(root)).toThrow(/sitemap/i);
  });

  it('rechaza una ruta extra en el sitemap', () => {
    const { root } = createFixture();
    writeFileSync(
      join(root, 'dist', 'sitemap-0.xml'),
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://chilsbel.pages.dev/</loc></url><url><loc>https://chilsbel.pages.dev/privacidad/</loc></url><url><loc>https://chilsbel.pages.dev/ruta-extra/</loc></url></urlset>',
    );

    expect(() => verifyBuildContract(root)).toThrow(/sitemap/i);
  });

  it('acepta páginas repartidas entre varios sitemaps', () => {
    const { root } = createFixture();
    writeFileSync(
      join(root, 'dist', 'sitemap-index.xml'),
      '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://chilsbel.pages.dev/sitemap-0.xml</loc></sitemap><sitemap><loc>https://chilsbel.pages.dev/sitemap-1.xml</loc></sitemap></sitemapindex>',
    );
    writeFileSync(
      join(root, 'dist', 'sitemap-0.xml'),
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://chilsbel.pages.dev/</loc></url></urlset>',
    );
    writeFileSync(
      join(root, 'dist', 'sitemap-1.xml'),
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://chilsbel.pages.dev/privacidad/</loc></url></urlset>',
    );

    expect(() => verifyBuildContract(root)).not.toThrow();
  });
});
