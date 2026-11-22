# Sitio web Clínica Estomatológica CHILSBEL — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar el prototipo de Stitch (`code.html`) por un sitio estático, rápido y accesible que convierta visitas en llamadas y mensajes de WhatsApp.

**Architecture:** Sitio Astro 5 de salida 100% estática en `site/`. Los datos de la clínica y los tratamientos viven en módulos TypeScript tipados (fuente única de verdad) que alimentan componentes `.astro`, los datos estructurados schema.org y el formulario. El formulario no tiene backend: compone un enlace `wa.me` con el mensaje ya redactado. Solo hay dos scripts de cliente (menú móvil y formulario).

**Tech Stack:** Astro 5, TypeScript estricto, CSS con custom properties, `@fontsource` (fuentes auto-alojadas), `astro:assets`, `@astrojs/sitemap`, Vitest, Playwright, `@axe-core/playwright`, Lighthouse CI.

**Spec:** `docs/superpowers/specs/2026-11-22-chilsbel-web-design.md`

## Global Constraints

- Nombre visible de la marca: `CHILSBEL`; denominación: `Clínica estomatológica CHILSBEL` (hasta respuesta a Q1 de la spec).
- Teléfonos: `54668207` y `54942985`; WhatsApp: `5354668207` (prefijo Cuba `53`).
- Colores (exactos): `--marino #0B2545`, `--ceruleo #0A6FA8`, `--destello #26C6DA`, `--esmalte #F6FAFB`, `--pizarra #4A5F73`, `--urgencia #B42318`. `--destello` **nunca** como color de texto sobre fondo claro.
- Fuentes: Bricolage Grotesque (títulos), Atkinson Hyperlegible Next (texto). Ninguna otra.
- Sin eyebrows en mayúsculas, sin "→" en botones, sin animaciones de entrada. Únicos movimientos: `<details>`, menú móvil, foco.
- Verbo único de conversión: **"Pedir cita por WhatsApp"**.
- Copy sin afirmaciones absolutas ("100%", "sin dolor", "indoloro").
- Presupuesto: primera carga ≤ 500 KB transferidos; JS total ≤ 15 KB; Lighthouse móvil Performance ≥ 95, Accessibility = 100, SEO = 100.
- Node ≥ 20. Todo el código del sitio vive en `site/`. El prototipo (`code.html`, `screen.png`, `DESIGN.md`) se conserva como referencia y no se modifica.

## Estructura de archivos

```
site/
├─ astro.config.mjs              config Astro + sitemap + site URL
├─ playwright.config.ts          e2e contra `astro preview`
├─ lighthouserc.json             presupuestos Lighthouse CI
├─ public/
│  ├─ favicon.svg
│  └─ robots.txt
├─ src/
│  ├─ assets/                    imágenes optimizadas por astro:assets
│  │  ├─ logo.png
│  │  └─ clinica-instrumental.jpg
│  ├─ data/
│  │  ├─ clinic.ts               datos de contacto, horario, equipo (fuente única)
│  │  └─ treatments.ts           familias y tratamientos
│  ├─ lib/
│  │  ├─ phone.ts                formateo de teléfonos
│  │  ├─ whatsapp.ts             mensaje + URL wa.me
│  │  └─ schema.ts               JSON-LD Dentist
│  ├─ styles/
│  │  ├─ tokens.css              custom properties
│  │  └─ base.css                reset, tipografía, utilidades mínimas
│  ├─ layouts/Base.astro         <head>, SEO, fuentes, skip link
│  ├─ components/
│  │  ├─ UrgencyBar.astro
│  │  ├─ Header.astro            incluye menú móvil
│  │  ├─ ToothMask.astro         clipPath SVG reutilizable
│  │  ├─ Hero.astro
│  │  ├─ Treatments.astro
│  │  ├─ Urgencias.astro
│  │  ├─ Clinica.astro
│  │  ├─ Faq.astro
│  │  ├─ BookingForm.astro
│  │  ├─ Location.astro
│  │  └─ Footer.astro
│  └─ pages/
│     ├─ index.astro
│     └─ privacidad.astro
└─ tests/
   ├─ unit/phone.test.ts
   ├─ unit/whatsapp.test.ts
   ├─ unit/schema.test.ts
   ├─ unit/treatments.test.ts
   └─ e2e/
      ├─ home.spec.ts
      ├─ mobile-nav.spec.ts
      ├─ booking.spec.ts
      └─ a11y.spec.ts
```

---

### Task 1: Andamiaje del proyecto y tooling de pruebas

**Files:**
- Create: `site/` (scaffold), `site/playwright.config.ts`, `site/vitest.config.ts`, `.gitignore`
- Modify: `site/package.json` (scripts), `site/astro.config.mjs`

**Interfaces:**
- Produces: scripts `npm run dev | build | preview | test:unit | test:e2e`; servidor de preview en `http://localhost:4321`.

- [ ] **Step 1: Inicializar git en la raíz del repo**

```bash
cd D:/Avegar_Repo/CHILSBELL_WEB
git init
printf "node_modules/\nsite/dist/\nsite/.astro/\n.lighthouseci/\ntest-results/\nplaywright-report/\n" > .gitignore
git add .gitignore code.html DESIGN.md screen.png resouces docs
git commit -m "chore: prototipo Stitch, imágenes rescatadas y spec del nuevo sitio"
```

- [ ] **Step 2: Crear el proyecto Astro**

```bash
npm create astro@latest site -- --template minimal --install --no-git --skip-houston --yes
cd site
npx astro add sitemap --yes
npm i -D vitest @playwright/test @axe-core/playwright @lhci/cli
npm i @fontsource-variable/bricolage-grotesque @fontsource/atkinson-hyperlegible-next
npx playwright install chromium
```

Si `@fontsource/atkinson-hyperlegible-next` devuelve 404, consultar `npx ctx7@latest library fontsource "atkinson hyperlegible next"` y usar el nombre de paquete que indique.

- [ ] **Step 3: Configurar Astro**

`site/astro.config.mjs`:

```js
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://chilsbel.pages.dev',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
});
```

- [ ] **Step 4: Configurar Vitest y Playwright**

`site/vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['tests/unit/**/*.test.ts'] },
});
```

`site/playwright.config.ts`:

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: 'http://localhost:4321' },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 5'] } },
  ],
});
```

En `site/package.json`, sección `scripts`, añadir:

```json
"test:unit": "vitest run",
"test:e2e": "playwright test",
"lhci": "lhci autorun"
```

- [ ] **Step 5: Verificar que compila**

Run: `cd site && npm run build`
Expected: `Complete!` y `site/dist/index.html` existe.

- [ ] **Step 6: Commit**

```bash
git add site .gitignore
git commit -m "chore: andamiaje Astro con Vitest, Playwright y sitemap"
```

---

### Task 2: Datos de la clínica y utilidades de teléfono

**Files:**
- Create: `site/src/data/clinic.ts`, `site/src/lib/phone.ts`
- Test: `site/tests/unit/phone.test.ts`

**Interfaces:**
- Produces:
  - `formatPhone(digits: string): string` → `"5466 8207"`
  - `telHref(digits: string): string` → `"tel:+5354668207"`
  - `clinic: Clinic` con `name`, `legalName`, `tagline`, `phones: string[]`, `whatsapp: string`, `address: Address | null`, `hours: OpeningHours[]`, `team: TeamMember[]`, `url: string`
  - tipos exportados `Clinic`, `Address`, `OpeningHours`, `TeamMember`

- [ ] **Step 1: Escribir el test que falla**

`site/tests/unit/phone.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { formatPhone, telHref } from '../../src/lib/phone';

describe('formatPhone', () => {
  it('agrupa un móvil cubano de 8 dígitos en 4+4', () => {
    expect(formatPhone('54668207')).toBe('5466 8207');
  });
  it('ignora espacios y guiones de entrada', () => {
    expect(formatPhone('5494-2985 ')).toBe('5494 2985');
  });
});

describe('telHref', () => {
  it('antepone el prefijo internacional de Cuba', () => {
    expect(telHref('54668207')).toBe('tel:+5354668207');
  });
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `cd site && npx vitest run tests/unit/phone.test.ts`
Expected: FAIL — `Failed to resolve import "../../src/lib/phone"`.

- [ ] **Step 3: Implementar**

`site/src/lib/phone.ts`:

```ts
const COUNTRY_CODE = '53';

const digitsOnly = (value: string) => value.replace(/\D/g, '');

export function formatPhone(value: string): string {
  const d = digitsOnly(value);
  return `${d.slice(0, 4)} ${d.slice(4)}`;
}

export function telHref(value: string): string {
  return `tel:+${COUNTRY_CODE}${digitsOnly(value)}`;
}
```

`site/src/data/clinic.ts`:

```ts
export interface Address {
  street: string;
  locality: string;
  region: string;
  reference: string;
  mapUrl: string;
}

export interface OpeningHours {
  days: string;      // texto visible, p. ej. "Lunes a viernes"
  schemaDays: string[]; // ["Monday", ...] para schema.org
  opens: string;     // "08:00"
  closes: string;    // "17:00"
}

export interface TeamMember {
  name: string;
  role: string;
}

export interface Clinic {
  name: string;
  legalName: string;
  tagline: string;
  phones: string[];
  whatsapp: string;
  address: Address | null;
  hours: OpeningHours[];
  team: TeamMember[];
  url: string;
}

// address, hours y team se rellenan con los datos que entregue la clínica
// (spec §7). Mientras estén vacíos, los componentes muestran la alternativa
// "escríbenos y te indicamos" en lugar de inventar datos.
export const clinic: Clinic = {
  name: 'CHILSBEL',
  legalName: 'Clínica estomatológica CHILSBEL',
  tagline: 'Cuidamos tu boca y tu sonrisa, con calma y explicándote cada paso.',
  phones: ['54668207', '54942985'],
  whatsapp: '5354668207',
  address: null,
  hours: [],
  team: [],
  url: 'https://chilsbel.pages.dev',
};
```

- [ ] **Step 4: Ejecutar y verificar que pasa**

Run: `cd site && npx vitest run tests/unit/phone.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add site/src/lib/phone.ts site/src/data/clinic.ts site/tests/unit/phone.test.ts
git commit -m "feat: datos de la clínica y formateo de teléfonos"
```

---

### Task 3: Catálogo de tratamientos

**Files:**
- Create: `site/src/data/treatments.ts`
- Test: `site/tests/unit/treatments.test.ts`

**Interfaces:**
- Produces:
  - `interface Treatment { id: string; name: string; summary: string; detail: string }`
  - `interface TreatmentFamily { id: string; name: string; intro: string; treatments: Treatment[] }`
  - `families: TreatmentFamily[]`
  - `allTreatments(): Treatment[]` (orden de aparición, usado por el `<select>` del formulario)

- [ ] **Step 1: Escribir el test que falla**

`site/tests/unit/treatments.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { families, allTreatments } from '../../src/data/treatments';

describe('treatments', () => {
  it('agrupa los 8 tratamientos programables en 3 familias', () => {
    expect(families.map((f) => f.id)).toEqual(['prevencion', 'estetica', 'especializados']);
    expect(allTreatments()).toHaveLength(8);
  });

  it('usa ids únicos', () => {
    const ids = allTreatments().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('no contiene afirmaciones absolutas prohibidas por la spec', () => {
    const text = JSON.stringify(families).toLowerCase();
    for (const banned of ['100%', 'sin dolor', 'indoloro']) {
      expect(text).not.toContain(banned);
    }
  });
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `cd site && npx vitest run tests/unit/treatments.test.ts`
Expected: FAIL — import no resuelto.

- [ ] **Step 3: Implementar**

`site/src/data/treatments.ts`:

```ts
export interface Treatment {
  id: string;
  name: string;
  summary: string;
  detail: string;
}

export interface TreatmentFamily {
  id: string;
  name: string;
  intro: string;
  treatments: Treatment[];
}

export const families: TreatmentFamily[] = [
  {
    id: 'prevencion',
    name: 'Cuidado y prevención',
    intro: 'Lo que mantiene sanos tus dientes y evita tratamientos mayores.',
    treatments: [
      {
        id: 'limpieza',
        name: 'Limpieza profunda con pulido',
        summary: 'Quitamos sarro y placa con ultrasonido y pulimos la superficie.',
        detail:
          'Recomendada cada 6 meses. Elimina el sarro que el cepillo no alcanza, reduce el sangrado de encías y deja los dientes lisos, lo que retrasa que la placa vuelva a acumularse.',
      },
      {
        id: 'resina',
        name: 'Restauraciones con resina',
        summary: 'Reparamos caries y fracturas con resina del color de tu diente.',
        detail:
          'Retiramos la parte dañada y reconstruimos el diente con resina compuesta. También sustituimos empastes oscuros antiguos por resina del tono natural.',
      },
    ],
  },
  {
    id: 'estetica',
    name: 'Estética de la sonrisa',
    intro: 'Color, forma y armonía, siempre después de comprobar que la boca está sana.',
    treatments: [
      {
        id: 'blanqueamiento',
        name: 'Blanqueamiento profesional',
        summary: 'Aclaramos el tono de los dientes de forma controlada.',
        detail:
          'Antes de blanquear revisamos caries y encías. Usamos protección para las encías y ajustamos la concentración para reducir la sensibilidad.',
      },
      {
        id: 'recromia',
        name: 'Recromía',
        summary: 'Corregimos manchas internas del esmalte que el blanqueamiento no quita.',
        detail:
          'Indicada para manchas por medicamentos, flúor en exceso o golpes. Valoramos el origen de la mancha para elegir la técnica adecuada.',
      },
      {
        id: 'carillas',
        name: 'Carillas estéticas',
        summary: 'Láminas finas que corrigen forma, color y pequeñas separaciones.',
        detail:
          'Diseñamos contigo la forma de la sonrisa antes de empezar. Pueden ser de resina (una sesión) o de cerámica, según el caso.',
      },
    ],
  },
  {
    id: 'especializados',
    name: 'Tratamientos especializados',
    intro: 'Para salvar dientes, alinearlos o retirarlos cuando no hay otra opción.',
    treatments: [
      {
        id: 'endodoncia',
        name: 'Endodoncia (TPR)',
        summary: 'Tratamiento pulporradicular para conservar un diente infectado.',
        detail:
          'Limpiamos y sellamos los conductos del diente con instrumental rotatorio. Se hace con anestesia local y permite conservar la pieza natural.',
      },
      {
        id: 'ortodoncia',
        name: 'Ortodoncia',
        summary: 'Alineamos dientes y corregimos la mordida.',
        detail:
          'Tras un estudio de la mordida te proponemos el tipo de aparato, la duración estimada y la frecuencia de las revisiones.',
      },
      {
        id: 'extracciones',
        name: 'Extracciones',
        summary: 'Retiramos piezas que no se pueden conservar, incluidas muelas del juicio.',
        detail:
          'Con anestesia local y técnica cuidadosa. Te damos por escrito las indicaciones para las primeras 48 horas.',
      },
    ],
  },
];

export const allTreatments = (): Treatment[] => families.flatMap((f) => f.treatments);
```

- [ ] **Step 4: Ejecutar y verificar que pasa**

Run: `cd site && npx vitest run tests/unit/treatments.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add site/src/data/treatments.ts site/tests/unit/treatments.test.ts
git commit -m "feat: catálogo de tratamientos agrupado en familias"
```

---

### Task 4: Mensaje y enlace de WhatsApp

**Files:**
- Create: `site/src/lib/whatsapp.ts`
- Test: `site/tests/unit/whatsapp.test.ts`

**Interfaces:**
- Consumes: `clinic.whatsapp` (Task 2).
- Produces:
  - `interface BookingRequest { name: string; treatment: string; preferredDate?: string; note?: string }`
  - `formatDateEs(iso: string): string` → `"miércoles 3 de diciembre"`
  - `buildBookingMessage(req: BookingRequest): string`
  - `whatsappUrl(phone: string, message?: string): string`

- [ ] **Step 1: Escribir el test que falla**

`site/tests/unit/whatsapp.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { buildBookingMessage, formatDateEs, whatsappUrl } from '../../src/lib/whatsapp';

describe('formatDateEs', () => {
  it('convierte ISO a fecha legible sin desfase de zona horaria', () => {
    expect(formatDateEs('2026-12-03')).toBe('jueves 3 de diciembre');
  });
});

describe('buildBookingMessage', () => {
  it('incluye nombre y tratamiento', () => {
    const msg = buildBookingMessage({ name: 'Camila', treatment: 'Blanqueamiento profesional' });
    expect(msg).toBe(
      'Hola, soy Camila. Quisiera pedir cita para: Blanqueamiento profesional.',
    );
  });

  it('añade fecha y nota cuando existen, recortando espacios', () => {
    const msg = buildBookingMessage({
      name: '  Camila ',
      treatment: 'Limpieza profunda con pulido',
      preferredDate: '2026-12-03',
      note: ' Me sangran las encías ',
    });
    expect(msg).toBe(
      'Hola, soy Camila. Quisiera pedir cita para: Limpieza profunda con pulido.\n' +
        'Me vendría bien el jueves 3 de diciembre.\n' +
        'Nota: Me sangran las encías',
    );
  });
});

describe('whatsappUrl', () => {
  it('codifica el mensaje en el parámetro text', () => {
    expect(whatsappUrl('5354668207', 'Hola, ¿cita?')).toBe(
      'https://wa.me/5354668207?text=Hola%2C%20%C2%BFcita%3F',
    );
  });
  it('omite text si no hay mensaje', () => {
    expect(whatsappUrl('5354668207')).toBe('https://wa.me/5354668207');
  });
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `cd site && npx vitest run tests/unit/whatsapp.test.ts`
Expected: FAIL — import no resuelto.

- [ ] **Step 3: Implementar**

`site/src/lib/whatsapp.ts`:

```ts
export interface BookingRequest {
  name: string;
  treatment: string;
  preferredDate?: string;
  note?: string;
}

const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

export function formatDateEs(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  // Date.UTC evita que la zona horaria del navegador mueva el día.
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DAYS[weekday]} ${d} de ${MONTHS[m - 1]}`;
}

export function buildBookingMessage(req: BookingRequest): string {
  const lines = [`Hola, soy ${req.name.trim()}. Quisiera pedir cita para: ${req.treatment}.`];
  if (req.preferredDate) lines.push(`Me vendría bien el ${formatDateEs(req.preferredDate)}.`);
  const note = req.note?.trim();
  if (note) lines.push(`Nota: ${note}`);
  return lines.join('\n');
}

export function whatsappUrl(phone: string, message?: string): string {
  const base = `https://wa.me/${phone}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
```

- [ ] **Step 4: Ejecutar y verificar que pasa**

Run: `cd site && npx vitest run tests/unit/whatsapp.test.ts`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add site/src/lib/whatsapp.ts site/tests/unit/whatsapp.test.ts
git commit -m "feat: composición de mensaje y enlace de WhatsApp"
```

---

### Task 5: Datos estructurados schema.org (`Dentist`)

**Files:**
- Create: `site/src/lib/schema.ts`
- Test: `site/tests/unit/schema.test.ts`

**Interfaces:**
- Consumes: `Clinic` (Task 2), `allTreatments()` (Task 3).
- Produces: `dentistJsonLd(clinic: Clinic): Record<string, unknown>`

- [ ] **Step 1: Escribir el test que falla**

`site/tests/unit/schema.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { dentistJsonLd } from '../../src/lib/schema';
import { clinic } from '../../src/data/clinic';

describe('dentistJsonLd', () => {
  it('describe la clínica como Dentist con teléfonos internacionales', () => {
    const ld = dentistJsonLd(clinic);
    expect(ld['@type']).toBe('Dentist');
    expect(ld.name).toBe('Clínica estomatológica CHILSBEL');
    expect(ld.telephone).toBe('+5354668207');
  });

  it('omite address y openingHours mientras no haya datos', () => {
    const ld = dentistJsonLd({ ...clinic, address: null, hours: [] });
    expect(ld).not.toHaveProperty('address');
    expect(ld).not.toHaveProperty('openingHoursSpecification');
  });

  it('incluye address y horario cuando existen', () => {
    const ld = dentistJsonLd({
      ...clinic,
      address: { street: 'Calle 1 #2', locality: 'La Habana', region: 'La Habana', reference: '', mapUrl: '' },
      hours: [{ days: 'Lunes a viernes', schemaDays: ['Monday'], opens: '08:00', closes: '17:00' }],
    });
    expect(ld.address).toMatchObject({ '@type': 'PostalAddress', addressCountry: 'CU' });
    expect(ld.openingHoursSpecification).toHaveLength(1);
  });

  it('lista los tratamientos como servicios', () => {
    const ld = dentistJsonLd(clinic) as { availableService: unknown[] };
    expect(ld.availableService).toHaveLength(8);
  });
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `cd site && npx vitest run tests/unit/schema.test.ts`
Expected: FAIL — import no resuelto.

- [ ] **Step 3: Implementar**

`site/src/lib/schema.ts`:

```ts
import type { Clinic } from '../data/clinic';
import { allTreatments } from '../data/treatments';

export function dentistJsonLd(clinic: Clinic): Record<string, unknown> {
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    name: clinic.legalName,
    url: clinic.url,
    telephone: `+53${clinic.phones[0]}`,
    availableService: allTreatments().map((t) => ({
      '@type': 'MedicalProcedure',
      name: t.name,
      description: t.summary,
    })),
  };

  if (clinic.address) {
    ld.address = {
      '@type': 'PostalAddress',
      streetAddress: clinic.address.street,
      addressLocality: clinic.address.locality,
      addressRegion: clinic.address.region,
      addressCountry: 'CU',
    };
  }

  if (clinic.hours.length > 0) {
    ld.openingHoursSpecification = clinic.hours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.schemaDays,
      opens: h.opens,
      closes: h.closes,
    }));
  }

  return ld;
}
```

- [ ] **Step 4: Ejecutar y verificar que pasa**

Run: `cd site && npm run test:unit`
Expected: PASS (todas las suites: phone, treatments, whatsapp, schema).

- [ ] **Step 5: Commit**

```bash
git add site/src/lib/schema.ts site/tests/unit/schema.test.ts
git commit -m "feat: JSON-LD Dentist generado desde los datos de la clínica"
```

---

### Task 6: Tokens, estilos base y layout con SEO

**Files:**
- Create: `site/src/styles/tokens.css`, `site/src/styles/base.css`, `site/src/layouts/Base.astro`, `site/public/robots.txt`, `site/public/favicon.svg`, `site/src/assets/logo.png`, `site/src/assets/clinica-instrumental.jpg`
- Modify: `site/src/pages/index.astro`
- Test: `site/tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `clinic`, `dentistJsonLd` (Tasks 2, 5).
- Produces: `<Base title description>` con `<slot />`; clases utilitarias `.container`, `.btn`, `.btn--primary`, `.btn--urgent`, `.btn--ghost`, `.visually-hidden`, `.section`; `id="main"` en `<main>`.

- [ ] **Step 1: Escribir el test e2e que falla**

`site/tests/e2e/home.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('head tiene título, descripción, OG y JSON-LD Dentist', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Clínica estomatológica CHILSBEL · Odontología general y estética');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /WhatsApp/);
  await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
  expect(ld['@type']).toBe('Dentist');
});

test('el enlace "Saltar al contenido" lleva a main', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute('href', '#main');
});

test('no carga Tailwind CDN ni imágenes de Stitch', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    const u = r.url();
    if (u.includes('cdn.tailwindcss.com') || u.includes('googleusercontent.com')) external.push(u);
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(external).toEqual([]);
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `cd site && npx playwright test tests/e2e/home.spec.ts --project=desktop`
Expected: FAIL — el título es el de la plantilla minimal ("Astro").

- [ ] **Step 3: Copiar los recursos rescatados**

```bash
cp ../resouces/stitch-images/logo-header.png src/assets/logo.png
cp ../resouces/stitch-images/clinica-instrumental.jpg src/assets/clinica-instrumental.jpg
```

(`hero.png` **no** se usa: tiene texto horneado — hallazgo C1 de la spec. El hero usa `clinica-instrumental.jpg` hasta recibir fotos reales.)

`site/public/robots.txt`:

```
User-agent: *
Allow: /
Sitemap: https://chilsbel.pages.dev/sitemap-index.xml
```

`site/public/favicon.svg` (contorno de diente en `--ceruleo`):

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="#0A6FA8" d="M50 8C38 0 12 0 6 18 0 36 8 55 16 70c6 12 8 30 17 30s9-22 17-22 8 22 17 22 11-18 17-30c8-15 16-34 10-52C88 0 62 0 50 8Z"/></svg>
```

- [ ] **Step 4: Tokens y estilos base**

`site/src/styles/tokens.css`:

```css
:root {
  --marino: #0b2545;
  --ceruleo: #0a6fa8;
  --ceruleo-hover: #085a89;
  --destello: #26c6da;
  --esmalte: #f6fafb;
  --pizarra: #4a5f73;
  --urgencia: #b42318;
  --urgencia-hover: #921c13;
  --blanco: #ffffff;
  --linea: #d7e3ea;

  --font-display: 'Bricolage Grotesque Variable', 'Trebuchet MS', sans-serif;
  --font-text: 'Atkinson Hyperlegible Next', 'Segoe UI', system-ui, sans-serif;

  --step-h1: clamp(2.5rem, 6vw, 4.25rem);
  --step-h2: clamp(1.75rem, 3.5vw, 2.5rem);
  --step-h3: 1.25rem;
  --step-body: 1.125rem;
  --step-small: 0.9375rem;

  --radius: 12px;
  --radius-pill: 999px;
  --gutter: 1.25rem;
  --section-space: clamp(4rem, 9vw, 7rem);
  --container: 72rem;
  --bar-height: 3.5rem;
}

@media (min-width: 64rem) {
  :root { --gutter: 3rem; }
}
```

`site/src/styles/base.css`:

```css
*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; scroll-padding-top: 6rem; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { transition: none !important; }
}

body {
  margin: 0;
  background: var(--esmalte);
  color: var(--marino);
  font-family: var(--font-text);
  font-size: var(--step-body);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  padding-bottom: var(--bar-height); /* barra de urgencia inferior en móvil */
}
@media (min-width: 64rem) { body { padding-bottom: 0; } }

h1, h2, h3 { font-family: var(--font-display); margin: 0; text-wrap: balance; }
h1 { font-size: var(--step-h1); line-height: 1.05; letter-spacing: -0.02em; font-weight: 700; font-stretch: 90%; }
h2 { font-size: var(--step-h2); line-height: 1.15; letter-spacing: -0.01em; font-weight: 650; }
h3 { font-size: var(--step-h3); line-height: 1.3; font-weight: 600; }
p { margin: 0; max-width: 65ch; }
img { max-width: 100%; height: auto; display: block; }
a { color: var(--ceruleo); text-underline-offset: 0.2em; }

:focus-visible { outline: 3px solid var(--ceruleo); outline-offset: 3px; border-radius: 4px; }

.container { width: min(100% - 2 * var(--gutter), var(--container)); margin-inline: auto; }
.section { padding-block: var(--section-space); }
.section > .container > h2 { margin-bottom: 2rem; }
.lede { color: var(--pizarra); margin-top: 1rem; }

.visually-hidden {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}

.skip-link {
  position: absolute; left: 1rem; top: -4rem; z-index: 100;
  background: var(--marino); color: var(--blanco); padding: 0.75rem 1rem; border-radius: var(--radius);
}
.skip-link:focus { top: 1rem; }

.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
  min-height: 3rem; padding: 0.75rem 1.5rem; border-radius: var(--radius-pill);
  font: 700 1rem/1.2 var(--font-text); text-decoration: none; border: 2px solid transparent;
  cursor: pointer; transition: background-color 150ms ease;
}
.btn--primary { background: var(--ceruleo); color: var(--blanco); }
.btn--primary:hover { background: var(--ceruleo-hover); }
.btn--urgent { background: var(--urgencia); color: var(--blanco); }
.btn--urgent:hover { background: var(--urgencia-hover); }
.btn--ghost { background: transparent; color: var(--marino); border-color: var(--marino); }
.btn--ghost:hover { background: var(--marino); color: var(--blanco); }
.btn svg { width: 1.25rem; height: 1.25rem; flex: none; }
```

- [ ] **Step 5: Layout base**

`site/src/layouts/Base.astro`:

```astro
---
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/atkinson-hyperlegible-next/400.css';
import '@fontsource/atkinson-hyperlegible-next/700.css';
import '../styles/tokens.css';
import '../styles/base.css';
import { clinic } from '../data/clinic';
import { dentistJsonLd } from '../lib/schema';

interface Props {
  title: string;
  description: string;
}
const { title, description } = Astro.props;
const canonical = new URL(Astro.url.pathname, Astro.site);
const ld = JSON.stringify(dentistJsonLd(clinic));
---
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonical} />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <meta name="theme-color" content="#0B2545" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="es_ES" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={canonical} />
    <script type="application/ld+json" set:html={ld} />
  </head>
  <body>
    <a class="skip-link" href="#main">Saltar al contenido</a>
    <slot />
  </body>
</html>
```

`site/src/pages/index.astro` (versión inicial; se completa en Task 13):

```astro
---
import Base from '../layouts/Base.astro';
---
<Base
  title="Clínica estomatológica CHILSBEL · Odontología general y estética"
  description="Limpiezas, resinas, blanqueamiento, carillas, endodoncia, ortodoncia y urgencias por dolor. Pide cita por WhatsApp o llama al 5466 8207."
>
  <main id="main"></main>
</Base>
```

- [ ] **Step 6: Ejecutar y verificar que pasa**

Run: `cd site && npx playwright test tests/e2e/home.spec.ts`
Expected: PASS (3 tests × 2 proyectos).

- [ ] **Step 7: Commit**

```bash
git add site/src/styles site/src/layouts site/src/pages/index.astro site/public site/src/assets site/tests/e2e/home.spec.ts
git commit -m "feat: tokens de diseño, layout base con SEO y JSON-LD"
```

---

### Task 7: Barra de urgencia y header con menú móvil

**Files:**
- Create: `site/src/components/UrgencyBar.astro`, `site/src/components/Header.astro`
- Modify: `site/src/pages/index.astro`
- Test: `site/tests/e2e/mobile-nav.spec.ts`

**Interfaces:**
- Consumes: `clinic`, `formatPhone`, `telHref`, `whatsappUrl`.
- Produces: anclas de navegación `#tratamientos`, `#clinica`, `#llegar`, `#cita` (las secciones las crean Tasks 9–12); botón `[data-menu-toggle]` con `aria-expanded`; panel `#menu`.

- [ ] **Step 1: Escribir el test que falla**

`site/tests/e2e/mobile-nav.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test.describe('móvil', () => {
  test.skip(({ isMobile }) => !isMobile, 'solo móvil');

  test('el menú se abre, se cierra con Escape y devuelve el foco', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Menú' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Tratamientos' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
  });

  test('la barra de urgencia está visible sin hacer scroll y llama con prefijo +53', async ({ page }) => {
    await page.goto('/');
    const call = page.getByRole('link', { name: /Llamar ahora/ });
    await expect(call).toBeInViewport();
    await expect(call).toHaveAttribute('href', 'tel:+5354668207');
  });
});

test.describe('escritorio', () => {
  test.skip(({ isMobile }) => isMobile, 'solo escritorio');

  test('la navegación está visible y el botón de menú no', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Menú' })).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'La clínica' })).toBeVisible();
  });
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `cd site && npx playwright test tests/e2e/mobile-nav.spec.ts`
Expected: FAIL — no existe el botón "Menú".

- [ ] **Step 3: Implementar la barra de urgencia**

`site/src/components/UrgencyBar.astro`:

```astro
---
import { clinic } from '../data/clinic';
import { formatPhone, telHref, } from '../lib/phone';
import { whatsappUrl } from '../lib/whatsapp';
const [main, alt] = clinic.phones;
---
<aside class="urgency" aria-label="Contacto rápido">
  <div class="container urgency__inner">
    <p class="urgency__text">¿Dolor fuerte? Te atendemos hoy.</p>
    <a class="urgency__call" href={telHref(main)}>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/></svg>
      Llamar ahora<span class="urgency__num">: {formatPhone(main)}</span>
    </a>
    <a class="urgency__alt" href={telHref(alt)}>o {formatPhone(alt)}</a>
    <a class="urgency__wa" href={whatsappUrl(clinic.whatsapp)}>WhatsApp</a>
  </div>
</aside>

<style>
  .urgency { background: var(--marino); color: var(--blanco); font-size: var(--step-small); }
  .urgency__inner { display: flex; align-items: center; gap: 1.25rem; min-height: 2.75rem; }
  .urgency a { color: var(--blanco); font-weight: 700; }
  .urgency__call { display: inline-flex; align-items: center; gap: 0.4rem; color: var(--destello) !important; }
  .urgency__call svg { width: 1rem; height: 1rem; }
  .urgency__wa { margin-left: auto; }

  /* Móvil: barra fija inferior con dos botones grandes */
  @media (max-width: 63.99rem) {
    .urgency {
      position: fixed; inset: auto 0 0 0; z-index: 40;
      height: var(--bar-height); box-shadow: 0 -4px 16px rgb(11 37 69 / 0.2);
    }
    .urgency__inner { width: 100%; height: 100%; gap: 0; }
    .urgency__text, .urgency__alt, .urgency__num { display: none; }
    .urgency__call, .urgency__wa {
      flex: 1; height: 100%; display: flex; align-items: center; justify-content: center;
      gap: 0.5rem; font-size: 1rem; text-decoration: none; margin: 0;
    }
    .urgency__call { background: var(--urgencia); color: var(--blanco) !important; }
    .urgency__wa { background: var(--ceruleo); }
  }
</style>
```

- [ ] **Step 4: Implementar el header**

`site/src/components/Header.astro`:

```astro
---
import { Image } from 'astro:assets';
import logo from '../assets/logo.png';
import { clinic } from '../data/clinic';
import { whatsappUrl } from '../lib/whatsapp';

const links = [
  { href: '#tratamientos', label: 'Tratamientos' },
  { href: '#clinica', label: 'La clínica' },
  { href: '#preguntas', label: 'Preguntas' },
  { href: '#llegar', label: 'Cómo llegar' },
];
---
<header class="header">
  <div class="container header__inner">
    <a href="#inicio" class="header__logo">
      <Image src={logo} alt={clinic.legalName} width={180} loading="eager" />
    </a>

    <button class="header__toggle" type="button" aria-expanded="false" aria-controls="menu" data-menu-toggle>
      <span class="visually-hidden">Menú</span>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
    </button>

    <nav id="menu" class="header__nav" aria-label="Principal" data-open="false">
      <ul>
        {links.map((l) => <li><a href={l.href}>{l.label}</a></li>)}
      </ul>
      <a class="btn btn--primary" href={whatsappUrl(clinic.whatsapp)}>Pedir cita por WhatsApp</a>
    </nav>
  </div>
</header>

<script>
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]')!;
  const nav = document.getElementById('menu')!;

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.dataset.open = String(open);
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
</script>

<style>
  .header { position: sticky; top: 0; z-index: 30; background: rgb(255 255 255 / 0.92); backdrop-filter: blur(12px); border-bottom: 1px solid var(--linea); }
  .header__inner { display: flex; align-items: center; justify-content: space-between; min-height: 4.5rem; gap: 2rem; }
  .header__logo img { height: 3.5rem; width: auto; }
  .header__toggle { display: inline-grid; place-items: center; width: 3rem; height: 3rem; background: none; border: 0; color: var(--marino); cursor: pointer; }
  .header__toggle svg { width: 1.75rem; height: 1.75rem; }

  .header__nav ul { list-style: none; margin: 0; padding: 0; display: flex; gap: 1.75rem; }
  .header__nav ul a { color: var(--marino); font-weight: 700; text-decoration: none; }
  .header__nav ul a:hover { text-decoration: underline; }

  @media (max-width: 63.99rem) {
    .header__nav {
      position: absolute; inset: 100% 0 auto 0; background: var(--blanco);
      border-bottom: 1px solid var(--linea); padding: 1rem var(--gutter) 1.5rem;
      display: none; flex-direction: column; gap: 1rem;
    }
    .header__nav[data-open='true'] { display: flex; }
    .header__nav ul { flex-direction: column; gap: 0; }
    .header__nav ul a { display: block; padding: 0.875rem 0; border-bottom: 1px solid var(--linea); }
  }
  @media (min-width: 64rem) {
    .header__toggle { display: none; }
    .header__nav { display: flex; align-items: center; gap: 2rem; }
  }
</style>
```

- [ ] **Step 5: Montar en la página**

En `site/src/pages/index.astro`, reemplazar el contenido del frontmatter y del `<Base>`:

```astro
---
import Base from '../layouts/Base.astro';
import UrgencyBar from '../components/UrgencyBar.astro';
import Header from '../components/Header.astro';
---
<Base
  title="Clínica estomatológica CHILSBEL · Odontología general y estética"
  description="Limpiezas, resinas, blanqueamiento, carillas, endodoncia, ortodoncia y urgencias por dolor. Pide cita por WhatsApp o llama al 5466 8207."
>
  <UrgencyBar />
  <Header />
  <main id="main"></main>
</Base>
```

- [ ] **Step 6: Ejecutar y verificar que pasa**

Run: `cd site && npx playwright test tests/e2e/mobile-nav.spec.ts tests/e2e/home.spec.ts`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add site/src/components/UrgencyBar.astro site/src/components/Header.astro site/src/pages/index.astro site/tests/e2e/mobile-nav.spec.ts
git commit -m "feat: barra de urgencia fija y header con menú móvil accesible"
```

---

### Task 8: Hero con máscara de diente

**Files:**
- Create: `site/src/components/ToothMask.astro`, `site/src/components/Hero.astro`
- Modify: `site/src/pages/index.astro`
- Test: añadir a `site/tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `clinic`, `whatsappUrl`, `telHref`, `formatPhone`; imagen `src/assets/clinica-instrumental.jpg`.
- Produces: `<ToothMask />` define `<clipPath id="tooth">` (se monta una sola vez en la página); clase `.tooth-clip` aplica `clip-path: url(#tooth)`.

- [ ] **Step 1: Añadir el test que falla**

Al final de `site/tests/e2e/home.spec.ts`:

```ts
test('hero: un solo h1 y dos acciones directas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText('Clínica estomatológica CHILSBEL');
  const hero = page.locator('#inicio');
  await expect(hero.getByRole('link', { name: 'Pedir cita por WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\/5354668207/);
  await expect(hero.getByRole('link', { name: /Llamar al 5466 8207/ })).toHaveAttribute('href', 'tel:+5354668207');
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `cd site && npx playwright test tests/e2e/home.spec.ts -g hero`
Expected: FAIL — `h1` count 0.

- [ ] **Step 3: Implementar**

`site/src/components/ToothMask.astro`:

```astro
<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">
  <clipPath id="tooth" clipPathUnits="objectBoundingBox">
    <path d="M0.5,0.08 C0.38,0 0.12,0 0.06,0.18 C0,0.36 0.08,0.55 0.16,0.7 C0.22,0.82 0.24,1 0.33,1 C0.42,1 0.42,0.78 0.5,0.78 C0.58,0.78 0.58,1 0.67,1 C0.76,1 0.78,0.82 0.84,0.7 C0.92,0.55 1,0.36 0.94,0.18 C0.88,0 0.62,0 0.5,0.08 Z" />
  </clipPath>
</svg>
<style is:global>
  .tooth-clip { clip-path: url(#tooth); }
</style>
```

`site/src/components/Hero.astro`:

```astro
---
import { Image } from 'astro:assets';
import photo from '../assets/clinica-instrumental.jpg';
import { clinic } from '../data/clinic';
import { whatsappUrl } from '../lib/whatsapp';
import { formatPhone, telHref } from '../lib/phone';
const main = clinic.phones[0];
---
<section id="inicio" class="hero">
  <div class="container hero__grid">
    <div class="hero__copy">
      <h1>Clínica estomatológica CHILSBEL</h1>
      <p class="hero__lede">{clinic.tagline}</p>
      <div class="hero__actions">
        <a class="btn btn--primary" href={whatsappUrl(clinic.whatsapp, 'Hola, quisiera pedir una cita.')}>Pedir cita por WhatsApp</a>
        <a class="btn btn--ghost" href={telHref(main)}>Llamar al {formatPhone(main)}</a>
      </div>
      {clinic.hours.length > 0 && (
        <p class="hero__meta">{clinic.hours.map((h) => `${h.days}, ${h.opens}–${h.closes}`).join(' · ')}</p>
      )}
    </div>
    <div class="hero__figure">
      <span class="hero__halo" aria-hidden="true"></span>
      <Image
        class="tooth-clip"
        src={photo}
        alt="Gabinete de la clínica con instrumental esterilizado"
        widths={[360, 560, 720]}
        sizes="(min-width: 64rem) 34rem, 90vw"
        loading="eager"
        fetchpriority="high"
      />
    </div>
  </div>
</section>

<style>
  .hero { padding-block: clamp(3rem, 8vw, 6rem); }
  .hero__grid { display: grid; gap: 3rem; align-items: center; }
  .hero__lede { font-size: 1.25rem; color: var(--pizarra); margin-top: 1.25rem; max-width: 34ch; }
  .hero__actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2rem; }
  .hero__meta { margin-top: 1.25rem; font-size: var(--step-small); color: var(--pizarra); }
  .hero__figure { position: relative; justify-self: center; width: min(100%, 34rem); aspect-ratio: 1 / 1.05; }
  .hero__figure :global(img) { position: relative; width: 100%; height: 100%; object-fit: cover; }
  /* El contorno cian desplazado repite la forma del logo: única "audacia" visual del sitio */
  .hero__halo {
    position: absolute; inset: 0; translate: 4% 4%;
    background: var(--destello); opacity: 0.35; clip-path: url(#tooth);
  }
  @media (min-width: 64rem) {
    .hero__grid { grid-template-columns: 1.1fr 1fr; }
  }
</style>
```

En `site/src/pages/index.astro`: importar `ToothMask` y `Hero`, montar `<ToothMask />` justo después de `<Base ...>` y `<Hero />` dentro de `<main id="main">`.

```astro
---
import Base from '../layouts/Base.astro';
import ToothMask from '../components/ToothMask.astro';
import UrgencyBar from '../components/UrgencyBar.astro';
import Header from '../components/Header.astro';
import Hero from '../components/Hero.astro';
---
<Base
  title="Clínica estomatológica CHILSBEL · Odontología general y estética"
  description="Limpiezas, resinas, blanqueamiento, carillas, endodoncia, ortodoncia y urgencias por dolor. Pide cita por WhatsApp o llama al 5466 8207."
>
  <ToothMask />
  <UrgencyBar />
  <Header />
  <main id="main">
    <Hero />
  </main>
</Base>
```

- [ ] **Step 4: Ejecutar y verificar que pasa**

Run: `cd site && npx playwright test tests/e2e/home.spec.ts`
Expected: PASS.

- [ ] **Step 5: Revisión visual**

Run: `cd site && npm run dev` y abrir `http://localhost:4321` a 360px y 1280px. Comprobar: la foto se recorta con forma de diente, el halo cian asoma abajo-derecha, el H1 cabe en ≤ 3 líneas en 360px, nada desborda horizontalmente.

- [ ] **Step 6: Commit**

```bash
git add site/src/components/ToothMask.astro site/src/components/Hero.astro site/src/pages/index.astro site/tests/e2e/home.spec.ts
git commit -m "feat: hero con máscara de diente y acciones directas"
```

---

### Task 9: Tratamientos por familias y bloque de urgencias

**Files:**
- Create: `site/src/components/Treatments.astro`, `site/src/components/Urgencias.astro`
- Modify: `site/src/pages/index.astro`
- Test: añadir a `site/tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `families` (Task 3), `clinic`, `telHref`, `formatPhone`, `whatsappUrl`.
- Produces: secciones `#tratamientos` y `#urgencias`; cada tratamiento es `<details id="t-{id}">`.

- [ ] **Step 1: Añadir el test que falla**

```ts
test('tratamientos: 3 familias, 8 desplegables visibles sin animación', async ({ page }) => {
  await page.goto('/#tratamientos');
  const section = page.locator('#tratamientos');
  await expect(section.locator('h3')).toHaveText(['Cuidado y prevención', 'Estética de la sonrisa', 'Tratamientos especializados']);
  await expect(section.locator('details')).toHaveCount(8);
  const first = section.locator('details').first();
  await expect(first).toBeVisible();
  await first.locator('summary').click();
  await expect(first.getByRole('link', { name: 'Pedir cita por WhatsApp' })).toHaveAttribute('href', /Limpieza%20profunda/);
});

test('urgencias: botón de llamada en rojo de urgencia', async ({ page }) => {
  await page.goto('/');
  const btn = page.locator('#urgencias').getByRole('link', { name: /Llamar al 5466 8207/ });
  await expect(btn).toHaveAttribute('href', 'tel:+5354668207');
  await expect(btn).toHaveCSS('background-color', 'rgb(180, 35, 24)');
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `cd site && npx playwright test tests/e2e/home.spec.ts -g "tratamientos|urgencias"`
Expected: FAIL — `#tratamientos` no existe.

- [ ] **Step 3: Implementar**

`site/src/components/Treatments.astro`:

```astro
---
import { families } from '../data/treatments';
import { clinic } from '../data/clinic';
import { whatsappUrl, treatmentMessage } from '../lib/whatsapp';
---
<section id="tratamientos" class="section">
  <div class="container">
    <h2>Tratamientos</h2>
    <p class="lede">Primero revisamos tu boca y te explicamos las opciones. Después decides tú.</p>

    <div class="families">
      {families.map((family) => (
        <div class="family">
          <div class="family__head">
            <h3>{family.name}</h3>
            <p>{family.intro}</p>
          </div>
          <ul class="family__list">
            {family.treatments.map((t) => (
              <li>
                <details id={`t-${t.id}`}>
                  <summary>
                    <span class="t-name">{t.name}</span>
                    <span class="t-summary">{t.summary}</span>
                  </summary>
                  <div class="t-body">
                    <p>{t.detail}</p>
                    <a class="btn btn--primary" href={whatsappUrl(clinic.whatsapp, treatmentMessage(t.name))}>
                      Pedir cita por WhatsApp
                    </a>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </div>
</section>

<style>
  .families { display: grid; gap: 3rem; margin-top: 3rem; }
  .family { display: grid; gap: 1.25rem; padding-top: 1.5rem; border-top: 2px solid var(--marino); }
  .family__head p { color: var(--pizarra); margin-top: 0.5rem; font-size: var(--step-small); }
  .family__list { list-style: none; margin: 0; padding: 0; }
  details { border-bottom: 1px solid var(--linea); }
  summary {
    display: grid; gap: 0.25rem; padding: 1.125rem 2.5rem 1.125rem 0; cursor: pointer;
    list-style: none; position: relative;
  }
  summary::-webkit-details-marker { display: none; }
  summary::after {
    content: ''; position: absolute; right: 0.5rem; top: 1.5rem; width: 0.75rem; height: 0.75rem;
    border-right: 2px solid var(--ceruleo); border-bottom: 2px solid var(--ceruleo);
    rotate: 45deg; transition: rotate 200ms ease;
  }
  details[open] summary::after { rotate: 225deg; }
  .t-name { font-family: var(--font-display); font-weight: 600; font-size: 1.25rem; }
  .t-summary { color: var(--pizarra); font-size: var(--step-small); }
  .t-body { display: grid; gap: 1.25rem; justify-items: start; padding-bottom: 1.5rem; }
  @media (min-width: 64rem) {
    .family { grid-template-columns: 18rem 1fr; gap: 3rem; }
  }
</style>
```

El componente usa `treatmentMessage`, que se añade ahora a `site/src/lib/whatsapp.ts` con su test (el mensaje debe quedar `Hola, quisiera pedir cita para: <tratamiento>.`):

Test (añadir a `site/tests/unit/whatsapp.test.ts`):

```ts
import { treatmentMessage } from '../../src/lib/whatsapp';

describe('treatmentMessage', () => {
  it('redacta un mensaje anónimo para un tratamiento', () => {
    expect(treatmentMessage('Ortodoncia')).toBe('Hola, quisiera pedir cita para: Ortodoncia.');
  });
});
```

Implementación (añadir a `site/src/lib/whatsapp.ts`):

```ts
export const treatmentMessage = (treatment: string): string =>
  `Hola, quisiera pedir cita para: ${treatment}.`;
```

`site/src/components/Urgencias.astro`:

```astro
---
import { clinic } from '../data/clinic';
import { formatPhone, telHref } from '../lib/phone';
const [main, alt] = clinic.phones;
const steps = [
  'Llámanos y cuéntanos qué te duele y desde cuándo.',
  'Si hay hinchazón, aplica frío por fuera de la cara, 10 minutos cada vez.',
  'No pongas aspirina sobre la encía ni calor en la zona.',
];
---
<section id="urgencias" class="urgencias">
  <div class="container urgencias__grid">
    <div>
      <h2>¿Tienes dolor ahora?</h2>
      <p class="urgencias__lede">Dolor fuerte, un diente roto o la cara hinchada no deben esperar. Damos prioridad a estos casos.</p>
      <div class="urgencias__actions">
        <a class="btn btn--urgent" href={telHref(main)}>Llamar al {formatPhone(main)}</a>
        <a class="urgencias__alt" href={telHref(alt)}>o al {formatPhone(alt)}</a>
      </div>
    </div>
    <div>
      <h3>Mientras llegas</h3>
      <ol class="urgencias__steps">
        {steps.map((s) => <li>{s}</li>)}
      </ol>
    </div>
  </div>
</section>

<style>
  .urgencias { background: var(--marino); color: var(--blanco); padding-block: var(--section-space); }
  .urgencias__grid { display: grid; gap: 3rem; }
  .urgencias__lede { margin-top: 1rem; color: #d5e2ee; }
  .urgencias__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; margin-top: 2rem; }
  .urgencias__alt { color: var(--destello); font-weight: 700; }
  .urgencias h3 { color: var(--destello); }
  .urgencias__steps { margin: 1rem 0 0; padding-left: 1.25rem; display: grid; gap: 0.75rem; }
  .urgencias :focus-visible { outline-color: var(--destello); }
  @media (min-width: 64rem) { .urgencias__grid { grid-template-columns: 1.2fr 1fr; } }
</style>
```

Los pasos van numerados (`<ol>`) porque **sí** son una secuencia. Antes de publicar, la clínica debe validar el texto de los pasos.

Montar en `index.astro` dentro de `<main>`, después de `<Hero />`: `<Treatments />` y `<Urgencias />` (con sus imports).

- [ ] **Step 4: Ejecutar y verificar que pasa**

Run: `cd site && npm run test:unit && npx playwright test tests/e2e/home.spec.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add site/src/components/Treatments.astro site/src/components/Urgencias.astro site/src/lib/whatsapp.ts site/tests site/src/pages/index.astro
git commit -m "feat: tratamientos por familias con desplegables y bloque de urgencias"
```

---

### Task 10: La clínica (equipo) y preguntas frecuentes

**Files:**
- Create: `site/src/components/Clinica.astro`, `site/src/components/Faq.astro`
- Modify: `site/src/pages/index.astro`
- Test: añadir a `site/tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `clinic.team`.
- Produces: secciones `#clinica` y `#preguntas`.

- [ ] **Step 1: Añadir el test que falla**

```ts
test('la clínica y preguntas frecuentes existen y el FAQ es desplegable', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#clinica h2')).toHaveText('Cómo trabajamos');
  const faq = page.locator('#preguntas details');
  expect(await faq.count()).toBeGreaterThanOrEqual(4);
  await faq.first().locator('summary').click();
  await expect(faq.first()).toHaveAttribute('open', '');
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `cd site && npx playwright test tests/e2e/home.spec.ts -g "clínica y preguntas"`
Expected: FAIL.

- [ ] **Step 3: Implementar**

`site/src/components/Clinica.astro`:

```astro
---
import { clinic } from '../data/clinic';
const principles = [
  { title: 'Te explicamos antes de empezar', text: 'Sabrás qué vamos a hacer, cuántas sesiones necesitas y qué alternativas tienes.' },
  { title: 'Instrumental esterilizado en cada paciente', text: 'Autoclave, material desechable y protocolos de bioseguridad en cada consulta.' },
  { title: 'Anestesia local y técnica cuidadosa', text: 'Trabajamos despacio y paramos cuando lo necesites.' },
];
---
<section id="clinica" class="section clinica">
  <div class="container">
    <h2>Cómo trabajamos</h2>
    <ul class="clinica__principles">
      {principles.map((p) => (
        <li><h3>{p.title}</h3><p>{p.text}</p></li>
      ))}
    </ul>

    {clinic.team.length > 0 && (
      <>
        <h3 class="clinica__team-title">Quién te atiende</h3>
        <ul class="clinica__team">
          {clinic.team.map((m) => <li><strong>{m.name}</strong><span>{m.role}</span></li>)}
        </ul>
      </>
    )}
  </div>
</section>

<style>
  .clinica { background: var(--blanco); }
  .clinica__principles { list-style: none; margin: 0; padding: 0; display: grid; gap: 2rem; }
  .clinica__principles li { padding-left: 1.25rem; border-left: 3px solid var(--destello); }
  .clinica__principles p { color: var(--pizarra); margin-top: 0.5rem; }
  .clinica__team-title { margin-top: 3.5rem; }
  .clinica__team { list-style: none; margin: 1.25rem 0 0; padding: 0; display: grid; gap: 1rem; }
  .clinica__team li { display: grid; }
  .clinica__team span { color: var(--pizarra); font-size: var(--step-small); }
  @media (min-width: 64rem) {
    .clinica__principles { grid-template-columns: repeat(3, 1fr); }
    .clinica__team { grid-template-columns: repeat(3, 1fr); }
  }
</style>
```

`site/src/components/Faq.astro`:

```astro
---
const faqs = [
  { q: '¿Cuánto cuesta un tratamiento?', a: 'Depende del estado de cada diente. En la primera consulta revisamos tu boca y te damos el presupuesto antes de empezar.' },
  { q: '¿Duele?', a: 'Usamos anestesia local en los tratamientos que lo requieren. Puedes pedirnos parar en cualquier momento.' },
  { q: '¿Cuántas sesiones necesito?', a: 'Una limpieza o una resina suelen hacerse en una sesión. Endodoncia, carillas y ortodoncia necesitan varias; te lo decimos el primer día.' },
  { q: '¿Atienden a niños?', a: 'Sí. Escríbenos indicando la edad para reservar el tiempo adecuado.' },
  { q: '¿Qué hago si tengo dolor fuera de horario?', a: 'Llámanos. Si no respondemos al momento, deja un mensaje de WhatsApp y te contestamos en cuanto podamos.' },
];
---
<section id="preguntas" class="section">
  <div class="container faq">
    <h2>Preguntas frecuentes</h2>
    <div>
      {faqs.map((f) => (
        <details>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  </div>
</section>

<style>
  .faq { display: grid; gap: 2rem; }
  details { border-bottom: 1px solid var(--linea); }
  summary { padding: 1.125rem 0; font-weight: 700; cursor: pointer; }
  details p { padding-bottom: 1.25rem; color: var(--pizarra); }
  @media (min-width: 64rem) { .faq { grid-template-columns: 1fr 2fr; } }
</style>
```

La clínica debe validar las respuestas (sobre todo niños y fuera de horario) antes del lanzamiento.

Montar `<Clinica />` y `<Faq />` en `index.astro` tras `<Urgencias />`.

- [ ] **Step 4: Ejecutar y verificar que pasa**

Run: `cd site && npx playwright test tests/e2e/home.spec.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add site/src/components/Clinica.astro site/src/components/Faq.astro site/src/pages/index.astro site/tests/e2e/home.spec.ts
git commit -m "feat: secciones cómo trabajamos y preguntas frecuentes"
```

---

### Task 11: Formulario de cita → WhatsApp

**Files:**
- Create: `site/src/components/BookingForm.astro`
- Modify: `site/src/pages/index.astro`
- Test: `site/tests/e2e/booking.spec.ts`

**Interfaces:**
- Consumes: `allTreatments()`, `clinic.whatsapp`, `buildBookingMessage`, `whatsappUrl`.
- Produces: `form#booking` con campos `name`, `treatment`, `date`, `note`; al enviar navega a `https://wa.me/...`.

- [ ] **Step 1: Escribir el test que falla**

`site/tests/e2e/booking.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('envía a WhatsApp con el mensaje redactado', async ({ page }) => {
  await page.route('https://wa.me/**', (route) => route.fulfill({ status: 200, body: 'ok' }));
  await page.goto('/#cita');

  await page.getByLabel('Tu nombre').fill('Camila');
  await page.getByLabel('Tratamiento').selectOption({ label: 'Ortodoncia' });
  await page.getByLabel('Día que prefieres (opcional)').fill('2026-12-03');
  await page.getByLabel('Algo que debamos saber (opcional)').fill('Tengo brackets antiguos');

  const nav = page.waitForURL(/wa\.me/);
  await page.getByRole('button', { name: 'Pedir cita por WhatsApp' }).click();
  await nav;

  const text = new URL(page.url()).searchParams.get('text');
  expect(text).toBe(
    'Hola, soy Camila. Quisiera pedir cita para: Ortodoncia.\n' +
      'Me vendría bien el jueves 3 de diciembre.\n' +
      'Nota: Tengo brackets antiguos',
  );
});

test('sin nombre muestra el error y no navega', async ({ page }) => {
  await page.goto('/#cita');
  await page.getByRole('button', { name: 'Pedir cita por WhatsApp' }).click();
  await expect(page).toHaveURL(/#cita$/);
  const missing = await page.getByLabel('Tu nombre').evaluate((el: HTMLInputElement) => el.validity.valueMissing);
  expect(missing).toBe(true);
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `cd site && npx playwright test tests/e2e/booking.spec.ts`
Expected: FAIL — no existe el label "Tu nombre".

- [ ] **Step 3: Implementar**

`site/src/components/BookingForm.astro`:

```astro
---
import { allTreatments } from '../data/treatments';
import { clinic } from '../data/clinic';
import { formatPhone, telHref } from '../lib/phone';
const today = new Date().toISOString().slice(0, 10);
---
<section id="cita" class="section">
  <div class="container booking">
    <div>
      <h2>Pedir cita</h2>
      <p class="lede">Rellena esto y se abrirá WhatsApp con el mensaje listo para enviar. Confirmamos el horario por ahí. No guardamos tus datos en esta web.</p>
      <p class="lede">¿Prefieres hablar? <a href={telHref(clinic.phones[0])}>{formatPhone(clinic.phones[0])}</a></p>
    </div>

    <form id="booking" class="booking__form" data-whatsapp={clinic.whatsapp}>
      <div class="field">
        <label for="f-name">Tu nombre</label>
        <input id="f-name" name="name" type="text" autocomplete="name" required />
      </div>
      <div class="field">
        <label for="f-treatment">Tratamiento</label>
        <select id="f-treatment" name="treatment">
          <option value="Revisión general">Revisión general / no lo sé</option>
          {allTreatments().map((t) => <option value={t.name}>{t.name}</option>)}
        </select>
      </div>
      <div class="field">
        <label for="f-date">Día que prefieres (opcional)</label>
        <input id="f-date" name="date" type="date" min={today} />
      </div>
      <div class="field field--wide">
        <label for="f-note">Algo que debamos saber (opcional)</label>
        <textarea id="f-note" name="note" rows="3" maxlength="300"></textarea>
      </div>
      <button class="btn btn--primary field--wide" type="submit">Pedir cita por WhatsApp</button>
    </form>
  </div>
</section>

<script>
  import { buildBookingMessage, whatsappUrl } from '../lib/whatsapp';

  const form = document.getElementById('booking') as HTMLFormElement;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const message = buildBookingMessage({
      name: String(data.get('name') ?? ''),
      treatment: String(data.get('treatment') ?? ''),
      preferredDate: String(data.get('date') ?? '') || undefined,
      note: String(data.get('note') ?? ''),
    });
    window.location.href = whatsappUrl(form.dataset.whatsapp!, message);
  });
</script>

<style>
  .booking { display: grid; gap: 2.5rem; }
  .booking__form { display: grid; gap: 1.25rem; background: var(--blanco); padding: clamp(1.25rem, 4vw, 2.5rem); border-radius: var(--radius); border: 1px solid var(--linea); }
  .field { display: grid; gap: 0.5rem; }
  .field label { font-weight: 700; }
  .field input, .field select, .field textarea {
    font: inherit; color: var(--marino); background: var(--blanco);
    min-height: 3rem; padding: 0.625rem 0.875rem; border: 1.5px solid #9fb6c6; border-radius: 10px;
  }
  .field input:focus-visible, .field select:focus-visible, .field textarea:focus-visible {
    outline: 3px solid rgb(10 111 168 / 0.35); outline-offset: 0; border-color: var(--ceruleo);
  }
  .field input:user-invalid { border-color: var(--urgencia); }
  @media (min-width: 48rem) {
    .booking__form { grid-template-columns: 1fr 1fr; }
    .field--wide { grid-column: 1 / -1; }
  }
  @media (min-width: 64rem) { .booking { grid-template-columns: 1fr 1.4fr; align-items: start; } }
</style>
```

Montar `<BookingForm />` en `index.astro` tras `<Faq />`.

- [ ] **Step 4: Ejecutar y verificar que pasa**

Run: `cd site && npx playwright test tests/e2e/booking.spec.ts`
Expected: PASS (2 tests × 2 proyectos).

- [ ] **Step 5: Commit**

```bash
git add site/src/components/BookingForm.astro site/src/pages/index.astro site/tests/e2e/booking.spec.ts
git commit -m "feat: formulario de cita que abre WhatsApp con el mensaje redactado"
```

---

### Task 12: Cómo llegar, footer y página de privacidad

**Files:**
- Create: `site/src/components/Location.astro`, `site/src/components/Footer.astro`, `site/src/pages/privacidad.astro`
- Modify: `site/src/pages/index.astro`
- Test: añadir a `site/tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `clinic.address`, `clinic.hours`, `clinic.phones`.
- Produces: sección `#llegar`, `<footer>`, ruta `/privacidad`.

- [ ] **Step 1: Añadir el test que falla**

```ts
test('cómo llegar muestra alternativa si no hay dirección y el footer tiene año actual', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#llegar h2')).toHaveText('Cómo llegar');
  await expect(page.locator('#llegar')).toContainText('Escríbenos y te indicamos cómo llegar');
  await expect(page.locator('footer')).toContainText(String(new Date().getFullYear()));
  await page.getByRole('link', { name: 'Privacidad' }).click();
  await expect(page.locator('h1')).toHaveText('Privacidad');
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `cd site && npx playwright test tests/e2e/home.spec.ts -g "cómo llegar"`
Expected: FAIL.

- [ ] **Step 3: Implementar**

`site/src/components/Location.astro`:

```astro
---
import { clinic } from '../data/clinic';
import { formatPhone, telHref } from '../lib/phone';
import { whatsappUrl } from '../lib/whatsapp';
const { address, hours, phones } = clinic;
---
<section id="llegar" class="section location">
  <div class="container location__grid">
    <div>
      <h2>Cómo llegar</h2>
      {address ? (
        <address>
          <p>{address.street}<br />{address.locality}, {address.region}</p>
          {address.reference && <p class="location__ref">{address.reference}</p>}
          {address.mapUrl && <a href={address.mapUrl} rel="noopener">Abrir en el mapa</a>}
        </address>
      ) : (
        <p class="lede">
          Escríbenos y te indicamos cómo llegar.{' '}
          <a href={whatsappUrl(clinic.whatsapp, 'Hola, ¿me indican la dirección de la clínica?')}>Preguntar por WhatsApp</a>
        </p>
      )}
    </div>
    <div>
      <h3>Teléfonos</h3>
      <ul class="location__list">
        {phones.map((p) => <li><a href={telHref(p)}>{formatPhone(p)}</a></li>)}
      </ul>
      {hours.length > 0 && (
        <>
          <h3>Horario</h3>
          <ul class="location__list">
            {hours.map((h) => <li>{h.days}: {h.opens}–{h.closes}</li>)}
          </ul>
        </>
      )}
    </div>
  </div>
</section>

<style>
  .location { background: var(--blanco); }
  .location__grid { display: grid; gap: 2.5rem; }
  address { font-style: normal; margin-top: 1rem; display: grid; gap: 0.75rem; }
  .location__ref { color: var(--pizarra); }
  .location h3 { margin-top: 0; }
  .location h3 + .location__list { margin-bottom: 2rem; }
  .location__list { list-style: none; padding: 0; margin: 0.75rem 0 0; display: grid; gap: 0.5rem; }
  .location__list a { font-weight: 700; }
  @media (min-width: 64rem) { .location__grid { grid-template-columns: 2fr 1fr; } }
</style>
```

`site/src/components/Footer.astro`:

```astro
---
import { clinic } from '../data/clinic';
const year = new Date().getFullYear();
---
<footer class="footer">
  <div class="container footer__inner">
    <svg class="footer__mark" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="M50 8C38 0 12 0 6 18 0 36 8 55 16 70c6 12 8 30 17 30s9-22 17-22 8 22 17 22 11-18 17-30c8-15 16-34 10-52C88 0 62 0 50 8Z"/></svg>
    <p>© {year} {clinic.legalName}</p>
    <a href="/privacidad">Privacidad</a>
  </div>
</footer>

<style>
  .footer { background: var(--marino); color: #d5e2ee; padding-block: 2.5rem; font-size: var(--step-small); }
  .footer__inner { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem 2rem; }
  .footer__mark { width: 2rem; height: 2rem; color: var(--destello); }
  .footer a { color: var(--blanco); }
  .footer :focus-visible { outline-color: var(--destello); }
</style>
```

`site/src/pages/privacidad.astro`:

```astro
---
import Base from '../layouts/Base.astro';
import Header from '../components/Header.astro';
import Footer from '../components/Footer.astro';
import { clinic } from '../data/clinic';
---
<Base title={`Privacidad · ${clinic.legalName}`} description="Qué datos usa esta web y para qué.">
  <Header />
  <main id="main" class="section">
    <div class="container" style="display:grid;gap:1.25rem">
      <h1>Privacidad</h1>
      <p>Esta web no guarda datos personales. El formulario de cita solo redacta un mensaje y abre WhatsApp en tu dispositivo; tú decides si lo envías.</p>
      <p>Lo que nos escribas por WhatsApp o nos digas por teléfono lo usamos únicamente para gestionar tu cita y tu atención.</p>
      <p>No usamos cookies de publicidad ni de seguimiento.</p>
      <p><a href="/">Volver al inicio</a></p>
    </div>
  </main>
  <Footer />
</Base>
```

En `privacidad.astro`, el Header enlaza a `#tratamientos` etc. de la home: cambiar los `href` de `Header.astro` a `/#tratamientos`, `/#clinica`, `/#preguntas`, `/#llegar` y el logo a `/#inicio` para que funcionen desde ambas páginas.

Montar `<Location />` dentro de `<main>` tras `<BookingForm />` y `<Footer />` después de `</main>` en `index.astro`.

- [ ] **Step 4: Ejecutar y verificar que pasa**

Run: `cd site && npx playwright test`
Expected: PASS (todas las suites e2e).

- [ ] **Step 5: Commit**

```bash
git add site/src/components/Location.astro site/src/components/Footer.astro site/src/components/Header.astro site/src/pages site/tests/e2e/home.spec.ts
git commit -m "feat: cómo llegar, footer y página de privacidad"
```

---

### Task 13: Auditoría de accesibilidad y presupuestos de rendimiento

**Files:**
- Create: `site/tests/e2e/a11y.spec.ts`, `site/lighthouserc.json`

**Interfaces:**
- Consumes: la página completa.

- [ ] **Step 1: Escribir los tests**

`site/tests/e2e/a11y.spec.ts`:

```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const path of ['/', '/privacidad']) {
  test(`sin violaciones axe en ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('sin scroll horizontal en 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('JS total transferido ≤ 15 KB', async ({ page }) => {
  let bytes = 0;
  page.on('response', async (r) => {
    if (r.request().resourceType() === 'script') bytes += (await r.body()).length;
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(bytes).toBeLessThanOrEqual(15 * 1024);
});
```

`site/lighthouserc.json`:

```json
{
  "ci": {
    "collect": {
      "staticDistDir": "./dist",
      "url": ["/index.html", "/privacidad/index.html"],
      "numberOfRuns": 3
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.95 }],
        "categories:accessibility": ["error", { "minScore": 1 }],
        "categories:seo": ["error", { "minScore": 1 }],
        "categories:best-practices": ["error", { "minScore": 0.95 }],
        "resource-summary:total:size": ["error", { "maxNumericValue": 512000 }]
      }
    }
  }
}
```

- [ ] **Step 2: Ejecutar**

Run: `cd site && npx playwright test tests/e2e/a11y.spec.ts && npm run build && npm run lhci`
Expected: PASS en Playwright; Lighthouse CI "All results processed" sin aserciones fallidas.

- [ ] **Step 3: Corregir lo que falle**

Si axe reporta `color-contrast`, cambiar el color concreto por otro token de la tabla de Global Constraints (nunca `--destello` sobre claro). Si Lighthouse marca LCP alto, comprobar que la imagen del hero lleva `loading="eager"` y `fetchpriority="high"` y que `widths` incluye 360. Repetir Step 2 hasta verde.

- [ ] **Step 4: Commit**

```bash
git add site/tests/e2e/a11y.spec.ts site/lighthouserc.json
git commit -m "test: auditoría axe, overflow móvil y presupuestos Lighthouse"
```

---

### Task 14: Revisión visual final y despliegue

**Files:**
- Modify: `site/astro.config.mjs` (URL definitiva), `site/src/data/clinic.ts` (`url`), `site/public/robots.txt`

- [ ] **Step 1: Revisión visual contra la spec**

Run: `cd site && npm run build && npm run preview`. Capturar a 360, 768 y 1280 px con Playwright:

```bash
npx playwright screenshot --viewport-size=360,740 --full-page http://localhost:4321 ../docs/screens/mobile.png
npx playwright screenshot --viewport-size=1280,800 --full-page http://localhost:4321 ../docs/screens/desktop.png
```

Checklist (todo debe cumplirse):
- [ ] Ningún texto en `#26C6DA` sobre fondo claro.
- [ ] Ninguna etiqueta en mayúsculas sobre los títulos; ningún "→".
- [ ] La forma de diente aparece solo en el hero y en el footer.
- [ ] La barra de urgencia inferior no tapa el botón del formulario en móvil.
- [ ] Todos los botones de conversión dicen "Pedir cita por WhatsApp".

- [ ] **Step 2: Ejecutar la batería completa**

Run: `cd site && npm run test:unit && npx playwright test && npm run lhci`
Expected: todo PASS.

- [ ] **Step 3: Desplegar (requiere cuenta del usuario)**

```bash
cd site
npx wrangler login            # interactivo: ejecutarlo el usuario con `! npx wrangler login`
npx wrangler pages deploy dist --project-name chilsbel
```

Si se usa un dominio propio, actualizar `site` en `astro.config.mjs`, `url` en `clinic.ts` y la línea `Sitemap:` de `robots.txt`, reconstruir y volver a desplegar.

- [ ] **Step 4: Commit**

```bash
git add site docs/screens
git commit -m "chore: revisión visual final y configuración de despliegue"
```

---

## Fase 2 (fuera de este plan, requiere contenido de la clínica)

| Mejora | Desbloqueante |
|---|---|
| Galería antes/después con slider accesible (input range) | Fotos con consentimiento escrito |
| Testimonios reales | 3–6 opiniones con permiso |
| Equipo con fotos | Retratos y títulos |
| Mapa estático (imagen) + enlace a OSM/Google Maps | Dirección exacta |
| Analítica sin cookies (Plausible/Umami) contando clics `tel:` y `wa.me` | Decisión de hosting de analítica |
| Logo vectorizado (SVG) | Archivo original o encargo de vectorización |
| Página por tratamiento para SEO local ("blanqueamiento dental en <ciudad>") | Ciudad y contenidos ampliados |
