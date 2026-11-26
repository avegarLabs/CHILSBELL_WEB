# Actualización segura de Astro y LHCI — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrar el sitio estático de CHILSBELL de Astro 5.18.2 a Astro 7.4.13 y LHCI 0.15.1 a 0.16.1, eliminar las vulnerabilidades auditadas y demostrar que diseño, contenido, imágenes, rendimiento y pruebas permanecen equivalentes.

**Architecture:** La actualización se realiza como una transacción en la rama `main`: primero se fijan contratos automáticos para versiones, compatibilidad HTML y artefactos generados; después se actualiza el grafo de dependencias y el lockfile; finalmente se ejecuta la matriz completa de build, unit, E2E, Lighthouse, auditorías y regresión visual. La arquitectura del sitio no cambia: Astro con salida estática, `astro:assets`, sitemap, CSS inline y componentes `.astro` existentes.

**Tech Stack:** Astro 7.4.13, Node 26.13.1 local con requisito declarado `>=22.23.4`, LHCI 0.16.1, TypeScript, Vitest 5.1.1, Playwright 1.65.1 con Chrome local, `@axe-core/playwright`, `astro:assets`, `@astrojs/sitemap`.

**Spec:** `docs/superpowers/specs/2026-11-24-astro-7-security-upgrade-design.md`

## Global Constraints

- El cambio funcional se limita a `site/`; no se modifica `code.html`, `screen.png`, `DESIGN.md` ni se usa `hero.png` porque contiene texto horneado.
- Se conservan la paleta, las tipografías, el contenido y el CTA **"Pedir cita por WhatsApp"**.
- El sitio continúa siendo 100% estático, con sitemap, `astro:assets`, CSS inline y los componentes actuales.
- Se mantiene la primera carga en ≤500 KB y el JavaScript transferido en ≤15 KB.
- Versiones objetivo: `astro` `^7.4.13`, `@lhci/cli` `^0.16.1`, `engines.node` `>=22.23.4`.
- No se permiten `overrides`, parches manuales de `node_modules`, excepciones de `npm audit` ni cambios de umbrales Lighthouse para ocultar avisos.
- No se descarga Chromium pinneado; Playwright debe usar Chrome local mediante `PLAYWRIGHT_USE_SYSTEM_CHROME=1`.
- La imagen `hero.png` no se introduce; el hero continúa usando `src/assets/clinica-instrumental.jpg` a través de `astro:assets`.
- `.agents/`, `.claude/` y `skills-lock.json` permanecen sin seguimiento y fuera de todo commit.
- Cloudflare Pages, push remoto y Pull Request siguen fuera de alcance hasta disponer de autenticación y remote Git.

## Estructura de archivos

```
site/
├─ package.json                         # versiones, engines y scripts de contrato
├─ package-lock.json                    # grafo reproducible de Astro 7/LHCI 0.16.1
├─ astro.config.mjs                     # salida estática y política explícita compressHTML
├─ playwright.config.ts                 # E2E existente; conserva 40 casos totales
├─ playwright.visual.config.ts          # configuración aislada para 3 viewports
├─ scripts/
│  └─ verify-build-contract.mjs         # contrato de HTML, CSS e imágenes generadas
└─ tests/
   ├─ unit/
   │  └─ upgrade-contract.test.ts       # política de versiones y compatibilidad HTML
   └─ visual/
      └─ responsive.spec.ts             # comparación con docs/screens/*.png
docs/
└─ screens/
   ├─ mobile.png                        # baseline accepted, 360 px
   ├─ tablet.png                        # baseline accepted, 768 px
   └─ desktop.png                       # baseline accepted, 1280 px
```

### Responsabilidades

- `site/tests/unit/upgrade-contract.test.ts` valida el manifiesto, el lockfile y `compressHTML`; falla antes de la remediación y pasa después.
- `site/scripts/verify-build-contract.mjs` valida el HTML y los assets reales producidos por el build; no añade dependencias de comparación.
- `site/playwright.visual.config.ts` mantiene las capturas visuales fuera de la suite E2E numerada, de modo que el total siga siendo 36 pruebas ejecutadas y 4 omitidas.
- `site/tests/visual/responsive.spec.ts` compara 360, 768 y 1280 px contra los PNG aceptados usando el comparador visual nativo de Playwright.

---

### Task 1: Añadir contratos RED de actualización

**Files:**
- Create: `site/tests/unit/upgrade-contract.test.ts`
- Create: `site/scripts/verify-build-contract.mjs`
- Create: `site/playwright.visual.config.ts`
- Create: `site/tests/visual/responsive.spec.ts`
- Modify: `site/package.json` (scripts `test:contract` y `test:build-contract`)

**Interfaces:**
- Consumes: `site/package.json`, `site/package-lock.json`, `site/astro.config.mjs`, `site/dist/index.html`, `site/dist/privacidad/index.html`, `docs/screens/{mobile,tablet,desktop}.png`.
- Produces:
  - `npm run test:contract` — verifica política de versiones y compatibilidad HTML.
  - `npm run test:build-contract` — verifica HTML, CSS inline e imágenes generadas.
  - `npm run test:visual` — compara tres viewports sin alterar la cuenta E2E existente.

- [ ] **Step 1: Crear el contrato unitario RED**

`site/tests/unit/upgrade-contract.test.ts`:

```ts
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import astroConfig from '../../astro.config.mjs';

const packageJson = JSON.parse(
  readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
) as {
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  engines: { node: string };
};

const packageLock = JSON.parse(
  readFileSync(new URL('../../package-lock.json', import.meta.url), 'utf8'),
) as {
  packages: Record<string, { version?: string; dependencies?: Record<string, string>; devDependencies?: Record<string, string>; engines?: { node?: string } }>;
};

describe('contrato de actualización segura', () => {
  it('declara las versiones y el runtime objetivo', () => {
    expect(packageJson.dependencies.astro).toBe('^7.4.13');
    expect(packageJson.devDependencies['@lhci/cli']).toBe('^0.16.1');
    expect(packageJson.engines.node).toBe('>=22.23.4');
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
});
```

- [ ] **Step 2: Crear el contrato RED de artefactos construidos**

`site/scripts/verify-build-contract.mjs`:

```js
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const htmlPath = new URL('dist/index.html', root);
const privacyPath = new URL('dist/privacidad/index.html', root);
const installedAstroPath = new URL('node_modules/astro/package.json', root);

assert.ok(existsSync(htmlPath), 'Falta dist/index.html; ejecuta npm run build');
assert.ok(existsSync(privacyPath), 'Falta dist/privacidad/index.html; ejecuta npm run build');
assert.ok(existsSync(installedAstroPath), 'Falta la instalación local de Astro');

const installedAstro = JSON.parse(readFileSync(installedAstroPath, 'utf8'));
assert.equal(installedAstro.version, '7.4.13', 'El build debe usar Astro 7.4.13');

const html = readFileSync(htmlPath, 'utf8');
const hero = html.match(/<img[^>]+class="tooth-clip"[^>]*>/)?.[0];
const logo = html.match(/<img[^>]+src="[^"]*logo[^"]+"[^>]*>/)?.[0];

assert.ok(hero, 'No se encontró la imagen responsiva del hero');
assert.match(hero, /width="512"/);
assert.match(hero, /height="279"/);
assert.match(hero, /srcset="[^"]* 360w,[^"]* 512w"/);

assert.ok(logo, 'No se encontró el logo optimizado');
assert.match(logo, /width="180"/);
assert.match(logo, /height="118"/);

for (const match of hero.matchAll(/(?:src|srcset)="([^"]+)"/g)) {
  for (const url of match[1].split(',')) {
    const path = url.trim().split(/\s+/)[0];
    if (path.startsWith('/_astro/')) {
      assert.ok(existsSync(new URL(path.slice(1), root)), `Falta el asset ${path}`);
    }
  }
}

assert.doesNotMatch(html, /<link[^>]+rel="stylesheet"/, 'El CSS debe continuar inline');
assert.match(html, /¿Prefieres hablar\? <a/, 'Se perdió el espacio inline antes del teléfono');
assert.match(html, /Llamar ahora<span/, 'Se alteró el texto inline de la barra de urgencias');
assert.ok(existsSync(new URL('dist/sitemap-index.xml', root)), 'Falta el sitemap');

console.log('Contrato de build: HTML, CSS inline, sitemap e imágenes correctos.');
```

- [ ] **Step 3: Crear el harness visual aislado**

`site/playwright.visual.config.ts`:

```ts
import { defineConfig } from '@playwright/test';

const channel = process.env.PLAYWRIGHT_USE_SYSTEM_CHROME === '1' ? 'chrome' : undefined;

export default defineConfig({
  testDir: './tests/visual',
  timeout: 120_000,
  use: { baseURL: 'http://localhost:4321', channel },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4321',
    reuseExistingServer: false,
    timeout: 120_000,
  },
  expect: {
    toHaveScreenshot: {
      pathTemplate: '../docs/screens/{arg}{ext}',
    },
  },
});
```

`site/tests/visual/responsive.spec.ts`:

```ts
import { expect, test } from '@playwright/test';

const viewports = [
  { name: 'mobile.png', width: 360, height: 740 },
  { name: 'tablet.png', width: 768, height: 900 },
  { name: 'desktop.png', width: 1280, height: 800 },
] as const;

for (const viewport of viewports) {
  test(`captura ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveScreenshot(viewport.name, {
      fullPage: true,
      maxDiffPixelRatio: 0.03,
      threshold: 0.2,
    });
  });
}
```

El umbral de 3% absorbe el antialiasing del Chrome local detectado en la prueba temporal (máximo observado: 2.7623% en tablet) sin aceptar un cambio de layout de página completa. Los PNG existentes son los baselines; no se sobrescriben durante la comparación.

- [ ] **Step 4: Exponer los contratos como scripts**

En `site/package.json`, añadir dentro de `scripts`:

```json
"test:contract": "vitest run tests/unit/upgrade-contract.test.ts",
"test:build-contract": "node scripts/verify-build-contract.mjs",
"test:visual": "playwright test --config=playwright.visual.config.ts"
```

- [ ] **Step 5: Ejecutar el contrato unitario y confirmar RED**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB\site
npm run test:contract
```

Expected: FAIL en los tres casos: las versiones instaladas/declaradas siguen en Astro 5.18.2 y LHCI 0.15.1, y `compressHTML` todavía no está declarado explícitamente.

- [ ] **Step 6: Ejecutar el contrato de build y confirmar RED**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB\site
npm run build
npm run test:build-contract
```

Expected: FAIL en `El build debe usar Astro 7.4.13`; las aserciones de HTML e imágenes no deben reached porque el lock de Astro 5 no cumple el contrato.

- [ ] **Step 7: Ejecutar la regresión visual de caracterización sobre Astro 5**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB\site
$env:PLAYWRIGHT_USE_SYSTEM_CHROME='1'
npm run test:visual
```

Expected: 3 passed con Chrome local. Este paso demuestra que el harness y los baselines son utilizables antes de cambiar el toolchain. Si falla, revisar la geometría del viewport o el servidor; no modificar los baselines para hacer pasar la prueba.

---

### Task 2: Actualizar el grafo de dependencias y preservar HTML

**Files:**
- Modify: `site/package.json`
- Modify: `site/package-lock.json`
- Modify: `site/astro.config.mjs`

**Interfaces:**
- Consumes: contratos de Task 1.
- Produces: manifiesto y lockfile con Astro 7.4.13/LHCI 0.16.1, Node `>=22.23.4`, y configuración con `compressHTML: true`.

- [ ] **Step 1: Declarar el runtime mínimo y regenerar el lockfile**

Run desde `site/`:

```powershell
$env:PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD='1'
Remove-Item -LiteralPath package-lock.json
npm pkg set engines.node=">=22.23.4"
npm install astro@7.4.13 --save
npm install @lhci/cli@0.16.1 --save-dev
```

Expected: `package.json` declara `astro: ^7.4.13`, `@lhci/cli: ^0.16.1`, `engines.node: >=22.23.4`; `package-lock.json` queda regenerado por npm, sin `overrides`.

- [ ] **Step 2: Aplicar la compatibilidad mínima de Astro 7**

En `site/astro.config.mjs`, el archivo debe quedar exactamente así:

```js
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://chilsbel.pages.dev',
  compressHTML: true,
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
});
```

`compressHTML: true` es obligatorio: Astro 7 cambió el default a `'jsx'`, mientras Astro 5 usaba compresión HTML-aware. Esta opción conserva la separación de espacios inline de los componentes actuales.

- [ ] **Step 3: Ejecutar el contrato unitario y confirmar GREEN**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB\site
npm run test:contract
```

Expected: 3 passed.

- [ ] **Step 4: Ejecutar instalación limpia reproducible**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB\site
$env:PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD='1'
npm ci
```

Expected: exit code 0, sin descarga de Chromium y sin modificar `package-lock.json`.

- [ ] **Step 5: Construir y confirmar GREEN del contrato de artefactos**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB\site
npm run build
npm run test:build-contract
```

Expected:

- Astro informa `v7.4.13`.
- Se generan `index.html`, `privacidad/index.html` y `sitemap-index.xml`.
- El contrato termina con `Contrato de build: HTML, CSS inline, sitemap e imágenes correctos.`
- El hero conserva `width="512" height="279"` y `srcset` 360w/512w.
- El logo conserva `width="180" height="118"`.

- [ ] **Step 6: Verificar el árbol instalado sin versiones inválidas**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB\site
npm ls astro @lhci/cli --depth=0
```

Expected: `astro@7.4.13` y `@lhci/cli@0.16.1`, sin `invalid`, `extraneous` ni vulnerabilidades de árbol.

---

### Task 3: Validar comportamiento, rendimiento, auditorías y visuales

**Files:**
- Verify only: `site/dist/**`, `.lighthouseci/**`, `test-results/**`, `playwright-report/**`
- Preserve: `docs/screens/mobile.png`, `docs/screens/tablet.png`, `docs/screens/desktop.png`

**Interfaces:**
- Consumes: build y contratos de Tasks 1–2.
- Produces: evidencia de que Astro 7 no altera las 40 pruebas E2E, los presupuestos Lighthouse, el peso/JS ni el aspecto en tres viewports.

- [ ] **Step 1: Ejecutar todos los tests unitarios**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB\site
npm run test:unit
```

Expected: 19 passed — los 16 casos existentes más los 3 contratos nuevos.

- [ ] **Step 2: Ejecutar la suite E2E completa con Chrome local**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB\site
$env:PLAYWRIGHT_USE_SYSTEM_CHROME='1'
npm run test:e2e
```

Expected: 36 passed y 4 skipped según la matriz de viewport; exit code 0. El total permanece en 40 casos porque la regresión visual usa una configuración separada.

- [ ] **Step 3: Ejecutar Lighthouse CI sin cambiar presupuestos**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB\site
npm run lhci
```

Expected: 6 ejecuciones (2 URLs × 3 runs), ninguna aserción fallida; Performance ≥95, Accessibility =100, SEO =100, Best Practices ≥95 y total ≤512000 bytes.

- [ ] **Step 4: Auditar producción y árbol completo**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB\site
npm audit --omit=dev
npm audit
```

Expected: ambos comandos terminan con `found 0 vulnerabilities` y exit code 0. No añadir overrides, excepciones ni cambios de thresholds si aparece un aviso.

- [ ] **Step 5: Ejecutar la regresión visual final**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB\site
$env:PLAYWRIGHT_USE_SYSTEM_CHROME='1'
npm run test:visual
```

Expected: 3 passed. Para cada viewport:

- Las dimensiones del screenshot deben coincidir con el baseline: 360×6272, 768×5415 y 1280×4823.
- La diferencia perceptual debe ser ≤3% de los píxeles.
- Si una comparación falla, revisar el diff generado por Playwright. No actualizar el baseline automáticamente; solo sustituirlo si una revisión visual demuestra que el cambio es legítimo.

- [ ] **Step 6: Comprobar budgets y limpieza de diffs**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB\site
git diff --check
git status --short
```

Expected: `git diff --check` sin salida; solo cambios intencionados de `site/` aparecen en estado. Los directorios generados deben permanecer ignorados.

---

### Task 4: Crear el commit de remediación

**Files:**
- Stage: `site/package.json`
- Stage: `site/package-lock.json`
- Stage: `site/astro.config.mjs`
- Stage: `site/scripts/verify-build-contract.mjs`
- Stage: `site/tests/unit/upgrade-contract.test.ts`
- Stage: `site/playwright.visual.config.ts`
- Stage: `site/tests/visual/responsive.spec.ts`
- Do not stage: `.agents/`, `.claude/`, `skills-lock.json`

**Interfaces:**
- Consumes: validación completa y verde de Task 3.
- Produces: commit reproducible e independiente de los cambios funcionales ya terminados.

- [ ] **Step 1: Verificar exactamente qué se va a versionar**

Run desde la raíz:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB
git status --short
git diff -- site/package.json site/package-lock.json site/astro.config.mjs
```

Expected: los únicos cambios tracked son los siete archivos de remediación. `.agents/`, `.claude/` y `skills-lock.json` siguen con `??` y no se incluyen.

- [ ] **Step 2: Stage explícito y revisión del staged diff**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB
git add site/package.json site/package-lock.json site/astro.config.mjs site/scripts/verify-build-contract.mjs site/tests/unit/upgrade-contract.test.ts site/playwright.visual.config.ts site/tests/visual/responsive.spec.ts
git diff --cached --check
git diff --cached --stat
```

Expected: solo los siete archivos anteriores; ningún archivo ajeno.

- [ ] **Step 3: Crear el commit**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB
git commit -m "chore: actualizar Astro 7 y corregir dependencias vulnerables"
```

Expected: commit exitoso con los contratos, la configuración de compatibilidad y el lockfile regenerado.

- [ ] **Step 4: Verificar el commit y el árbol limpio**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB
git show --stat --oneline HEAD
git status --short --branch
```

Expected: HEAD contiene únicamente la remediación; los tres archivos ajenos continúan sin seguimiento.

---

### Task 5: Retirar la integración temporal ya fusionada

**Files:**
- Remove worktree: `D:\Avegar_Repo\CHILSBELL_WEB\.worktrees\chilsbel-web`
- Delete local branch: `feature/chilsbel-web`

**Interfaces:**
- Consumes: commit de remediación validado en `main`.
- Produces: repositorio local integrado en `main`, sin worktree ni rama funcional obsoletos.

- [ ] **Step 1: Confirmar que la rama funcional ya está integrada**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB
git merge-base --is-ancestor feature/chilsbel-web main
if ($LASTEXITCODE -ne 0) { throw 'feature/chilsbel-web no está integrada en main' }
```

Expected: exit code 0.

- [ ] **Step 2: Mover la sesión a la raíz antes de retirar el worktree**

Con OpenCode, ejecutar `session_move` hacia:

```text
D:\Avegar_Repo\CHILSBELL_WEB
```

Expected: la raíz de la sesión ya no está dentro del worktree que se eliminará.

- [ ] **Step 3: Retirar worktree, podar referencias y borrar la rama**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB
git worktree remove D:\Avegar_Repo\CHILSBELL_WEB\.worktrees\chilsbel-web
git worktree prune
git branch -d feature/chilsbel-web
git worktree list
git branch --list
```

Expected: solo queda el worktree raíz en `main`; `feature/chilsbel-web` ya no existe.

- [ ] **Step 4: Ejecutar una comprobación final de estado**

Run:

```powershell
cd D:\Avegar_Repo\CHILSBELL_WEB
git status --short --branch
git log -3 --oneline --decorate
```

Expected: `main` contiene el commit de remediación y los archivos ajenos siguen sin seguimiento.

## Criterios de aceptación finales

- `site/package.json` declara Astro `^7.4.13`, LHCI `^0.16.1` y Node `>=22.23.4`.
- `site/package-lock.json` fue regenerado por npm y fija Astro 7.4.13/LHCI 0.16.1 sin overrides.
- `astro.config.mjs` conserva `output: 'static'` por defecto, sitemap, CSS inline y añade `compressHTML: true`.
- Build de dos páginas y sitemap correcto con Astro 7.4.13.
- 19 tests unitarios pasan.
- 40 casos E2E conservan la matriz: 36 pasan y 4 se omiten según el viewport.
- LHCI completa sus 6 ejecuciones sin aserciones fallidas y mantiene los presupuestos.
- La primera carga permanece ≤500 KB y el JS transferido ≤15 KB.
- `npm audit --omit=dev` y `npm audit` reportan 0 vulnerabilidades.
- Las tres regresiones visuales pasan con diferencia perceptual ≤3% y dimensiones idénticas a los baselines.
- El commit de remediación contiene solo los archivos de `site/` indicados.
- `.agents/`, `.claude/` y `skills-lock.json` no se versionan.
- El worktree y la rama `feature/chilsbel-web` se retiran únicamente después de validar `main`.
- Publicación en Cloudflare Pages permanece pendiente de autenticación; no se considera fallo de esta remediación.
