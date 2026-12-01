import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteRoot = resolve(fileURLToPath(new URL('../', import.meta.url)));
const expectedPages = [
  'https://chilsbel.pages.dev/',
  'https://chilsbel.pages.dev/privacidad/',
];

function assertInlineCss(html, pageLabel) {
  const inlineStyles = [...html.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/gi)];
  assert.ok(
    inlineStyles.some((match) => match[1].trim().length > 0),
    `El CSS inline falta o está vacío en ${pageLabel}`,
  );
  assert.doesNotMatch(
    html,
    /<link[^>]+rel="stylesheet"/,
    `El CSS debe continuar inline en ${pageLabel}`,
  );
}

function assertOptimizedLocalAssets(tag, label, dist) {
  const references = [...tag.matchAll(/(?:src|srcset)="([^"]+)"/g)].flatMap(
    (match) => match[1].split(','),
  );
  assert.ok(references.length > 0, `No se encontraron referencias de ${label}`);

  for (const candidate of references) {
    const publicPath = candidate.trim().split(/\s+/)[0];
    assert.match(
      publicPath,
      /^\/_astro\//,
      `${label} debe usar assets locales optimizados en /_astro/`,
    );

    const relativePath = publicPath.replace(/^\/+/, '');
    const assetPath = join(dist, ...relativePath.split('/'));
    assert.ok(existsSync(assetPath), `Falta el asset ${publicPath} de ${label}`);
    assert.ok(statSync(assetPath).size > 0, `El asset ${publicPath} de ${label} está vacío`);
  }
}

function assertHero(html, dist) {
  const hero = html.match(/<img[^>]+class="hero__photo"[^>]*>/)?.[0];
  assert.ok(hero, 'No se encontró la imagen responsiva del hero');
  assert.match(hero, /width="1600"/);
  assert.match(hero, /height="800"/);
  assert.match(hero, /fetchpriority="high"/);
  assert.match(hero, /srcset="[^"]* 640w,[^"]* 1024w,[^"]* 1600w"/);
  assertOptimizedLocalAssets(hero, 'hero', dist);
}

function assertLogo(html, pageLabel, dist) {
  const logo = html.match(/<img[^>]+src="[^"]*logo[^"]+"[^>]*>/)?.[0];
  assert.ok(logo, `No se encontró el logo optimizado en ${pageLabel}`);
  assert.match(logo, /width="180"/);
  assert.match(logo, /height="74"/);
  assertOptimizedLocalAssets(logo, `logo de ${pageLabel}`, dist);
}

export function verifyBuildContract(rootPath = siteRoot) {
  const root = resolve(rootPath);
  const dist = join(root, 'dist');
  const htmlPath = join(dist, 'index.html');
  const privacyPath = join(dist, 'privacidad', 'index.html');
  const installedAstroPath = join(root, 'node_modules', 'astro', 'package.json');

  assert.ok(existsSync(htmlPath), 'Falta dist/index.html; ejecuta npm run build');
  assert.ok(existsSync(privacyPath), 'Falta dist/privacidad/index.html; ejecuta npm run build');
  assert.ok(existsSync(installedAstroPath), 'Falta la instalación local de Astro');

  const installedAstro = JSON.parse(readFileSync(installedAstroPath, 'utf8'));
  assert.equal(installedAstro.version, '7.4.13', 'El build debe usar Astro 7.4.13');

  const html = readFileSync(htmlPath, 'utf8');
  const privacyHtml = readFileSync(privacyPath, 'utf8');

  assertInlineCss(html, 'la página principal');
  assertInlineCss(privacyHtml, 'la página de privacidad');
  assertHero(html, dist);
  assertLogo(html, 'la página principal', dist);
  assertLogo(privacyHtml, 'la página de privacidad', dist);

  assert.match(html, /¿Prefieres hablar\? <a/, 'Se perdió el espacio inline antes del teléfono');
  assert.match(html, /Llamar ahora<span/, 'Se alteró el texto inline de la barra de urgencias');

  const sitemapIndexPath = join(dist, 'sitemap-index.xml');
  assert.ok(existsSync(sitemapIndexPath), 'Falta el sitemap');
  const sitemapIndex = readFileSync(sitemapIndexPath, 'utf8');
  const sitemapReferences = [...sitemapIndex.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => match[1],
  );
  assert.ok(sitemapReferences.length > 0, 'El sitemap index no referencia ningún sitemap');

  const pageUrls = [];
  for (const reference of sitemapReferences) {
    const sitemapFile = new URL(reference).pathname.replace(/^\/+/, '');
    const sitemapPath = join(dist, ...sitemapFile.split('/'));
    assert.ok(existsSync(sitemapPath), `Falta el sitemap referenciado ${sitemapFile}`);

    const sitemap = readFileSync(sitemapPath, 'utf8');
    for (const match of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      pageUrls.push(match[1]);
    }
  }

  assert.deepEqual(
    [...pageUrls].sort(),
    [...expectedPages].sort(),
    'El sitemap debe contener exactamente las páginas estáticas esperadas',
  );
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : '';
if (invokedPath === fileURLToPath(import.meta.url)) {
  verifyBuildContract();
  console.log('Contrato de build: HTML, CSS inline, sitemap e imágenes correctos.');
}
