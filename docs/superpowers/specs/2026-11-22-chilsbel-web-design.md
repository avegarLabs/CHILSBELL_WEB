# Clínica Estomatológica CHILSBEL — Auditoría y especificación del nuevo sitio

Fecha: 2026-11-22
Fuentes analizadas: `code.html` (prototipo exportado de Stitch), `screen.png` (captura 1280×4224), `DESIGN.md` (design system "Estética CHILSBEL").

---

## 1. Contexto y supuestos

| Tema | Supuesto (confirmar con la clínica) |
|---|---|
| Ubicación | Los teléfonos `54668207` / `54942985` son móviles cubanos (8 dígitos, prefijo 5). Se asume clínica en **Cuba** → prefijo internacional `+53`. |
| Canal principal | En Cuba la gente reserva por **WhatsApp** y llamada, no por formularios web. El sitio debe convertir a WhatsApp/llamada. |
| Conectividad | Datos móviles caros y lentos → **presupuesto de peso estricto** (≤ 500 KB primera carga, ≤ 150 KB JS = idealmente 0). |
| Nombre | El usuario escribió "CHISBEL"; el logo y el prototipo dicen "CHILSBEL"; la carpeta dice "CHILSBELL". Se usa **CHILSBEL** (el del logo) hasta confirmar. |
| Denominación | "Clínica estomatológica" (término usado en Cuba) en lugar de "Estética" sola, que sugiere spa y no clínica. |
| Audiencia | Adultos 25–65 que buscan estética (blanqueamiento, carillas) + familias y personas con dolor agudo (urgencias). Una parte relevante son pacientes mayores → legibilidad alta. |
| Trabajo principal de la página | Que una persona con dolor **llame en ≤ 1 toque**, y que una persona interesada en estética **escriba por WhatsApp** con el tratamiento ya indicado. |

---

## 2. Auditoría del prototipo actual

### 2.1 Defectos funcionales (bloqueantes)

| # | Hallazgo | Evidencia | Impacto |
|---|---|---|---|
| F1 | **No hay menú en móvil.** La navegación es `hidden lg:flex` y no existe botón hamburguesa. | `code.html:138` | En teléfonos (la mayoría del tráfico) no se puede navegar. |
| F2 | **El formulario no envía nada.** `onsubmit` hace `preventDefault()` + `alert()`. Los datos del paciente se pierden y se le dice "nos pondremos en contacto". | `code.html:424` | Promesa falsa al paciente; cero citas captadas. |
| F3 | **Imágenes enlazadas a URLs temporales de Stitch** (`lh3.googleusercontent.com/aida-public/...`). Logo, hero y foto de clínica. | `code.html:136,165,377,474` | Caducarán; el sitio quedará sin logo ni imágenes. **Descargarlas ya.** |
| F4 | **El grid de servicios sale vacío en la captura.** Las tarjetas arrancan con `opacity:0` por `animation … backwards`; si la animación no corre (captura, impresión, algunos crawlers, JS/CSS tardío) el contenido es invisible. | `code.html:118-120`, `screen.png` (zona en blanco entre "Servicios" y "Urgencias") | El contenido más importante puede no verse ni indexarse. |
| F5 | **Tailwind por CDN en producción** (`cdn.tailwindcss.com`): ~300 KB de JS que genera CSS en el navegador, parpadeo de estilos, aviso de consola "should not be used in production". | `code.html:12` | Lento en 3G/4G cubano; mala puntuación de rendimiento. |

### 2.2 Accesibilidad

| # | Hallazgo | Evidencia |
|---|---|---|
| A1 | **Contraste insuficiente del color de marca.** `#26C6DA` sobre blanco = **2.06:1** (WCAG exige 4.5:1 en texto, 3:1 en UI). Se usa como texto ("CHILSBEL", "NUESTRA PASIÓN", eyebrows) y como fondo de botones con texto blanco. | `code.html:158,165,172,457` |
| A2 | Etiquetas de formulario sin `for`/`id`; lector de pantalla no asocia label ↔ campo. | `code.html:426-454` |
| A3 | `text-shadow` triple sobre texto del hero para compensar una foto con texto horneado: reduce legibilidad. | `code.html:165` |
| A4 | Tarjetas con `cursor-pointer` y hover de elevación que **no son enlaces** (solo el "Consultar" interno lo es). | `code.html:182` y siguientes |
| A5 | Sin enlace "Saltar al contenido", sin estados de foco visibles diseñados, enlace "Inicio" siempre marcado como activo. | `code.html:139` |
| A6 | Logo `h-20 md:h-24` dentro de un header `h-24`: desborda/toca bordes. | `code.html:134-136` |

### 2.3 Contenido y SEO

| # | Hallazgo |
|---|---|
| C1 | La imagen de fondo del hero tiene **texto horneado** ("Salud + Belleza + Confianza", logo, "Tu sonrisa, nuestra prioridad") que compite con el H1 real, no es indexable, no es traducible y se recorta mal en móvil. |
| C2 | Faltan datos que un paciente necesita para decidir: **dirección, mapa, horario, quién atiende (estomatólogos/as), fotos reales, testimonios, preguntas frecuentes**. |
| C3 | Afirmaciones sanitarias absolutas ("100% Bioseguridad", "Sin Dolor", "indoloros") difíciles de sostener; mejor lenguaje honesto ("anestesia local y técnica mínimamente invasiva"). |
| C4 | Sin `meta description`, Open Graph, favicon, datos estructurados `Dentist` (schema.org), sitemap ni `robots.txt`. |
| C5 | `© 2024` fijo. |
| C6 | Dos tonos de voz mezclados: comentarios del HTML copian otra marca ("SmilePure"); eyebrows en MAYÚSCULAS sobre cada sección; "Consultar →" en las 9 tarjetas. Lee como plantilla. |

### 2.4 Coherencia del design system

| # | Hallazgo |
|---|---|
| D1 | Tres "primarios" distintos: `DESIGN.md` dice `#0088CC`; el config dice `primary: #006193`; el HTML usa `#26C6DA` hardcodeado en ~40 sitios. |
| D2 | Radios: `DESIGN.md` define `lg = 1rem`, el config `lg = 0.5rem`; los botones usan `rounded-sm` aunque la guía pide píldora. |
| D3 | Se carga Playfair Display y nunca se usa (peso desperdiciado). |
| D4 | El patrón visual es el "kit de tarjetas SaaS": 9 tarjetas idénticas, misma sombra, mismo radio, mismo CTA. No comunica jerarquía (una urgencia y un blanqueamiento pesan igual salvo el borde rojo). |

### 2.5 Lo que sí funciona y se conserva

- Paleta de base marino + cian: coherente con el logo (diente/corazón) y con el sector.
- La sección de **urgencias** con llamada directa: es el trabajo más valioso de la página; se refuerza.
- El catálogo de 9 tratamientos y sus descripciones: buena base de copy.
- Valores de marca **Salud · Belleza · Confianza** del `DESIGN.md`.
- `prefers-reduced-motion` ya contemplado.

---

## 3. Objetivos y métricas de éxito

| Objetivo | Métrica | Meta |
|---|---|---|
| Captar citas | Clics en WhatsApp + clics en `tel:` | Medible por evento (Plausible/Umami o contador propio) |
| Urgencias en 1 toque | Botón "Llamar" visible sin scroll en móvil 360×640 | Sí, siempre (barra fija) |
| Velocidad | Lighthouse Performance móvil | ≥ 95 |
| Peso | Transferencia primera carga | ≤ 500 KB; JS ≤ 15 KB |
| Accesibilidad | axe-core sin violaciones; Lighthouse A11y | 0 violaciones; ≥ 100 |
| SEO local | Lighthouse SEO; schema `Dentist` válido | 100; válido en validator.schema.org |

---

## 4. Arquitectura de información

Página única (one-page) + 1 página legal. Orden según el trabajo de la página:

```
/                      (index)
 ├─ Barra de urgencia fija (móvil: inferior · escritorio: superior)
 ├─ Header: logo · Tratamientos · La clínica · Cómo llegar · [Pedir cita]
 ├─ #inicio        Hero: quiénes somos + 2 acciones (WhatsApp / Llamar)
 ├─ #tratamientos  3 familias, cada tratamiento desplegable (<details>)
 ├─ #urgencias     Bloque de dolor/urgencia con pasos qué hacer mientras llegas
 ├─ #clinica       Equipo (nombres, especialidad), fotos reales, cómo trabajamos
 ├─ #opiniones     Testimonios reales (solo si la clínica los aporta) ─ fase 2
 ├─ #preguntas     FAQ (precio orientativo, duración, anestesia, niños)
 ├─ #cita          Formulario → abre WhatsApp con el mensaje redactado
 └─ #llegar        Dirección, horario, mapa estático, teléfonos, footer
/privacidad            Qué datos se usan (ninguno se guarda en servidor)
```

Familias de tratamientos (reagrupación de los 9 actuales):

| Familia | Tratamientos |
|---|---|
| Cuidado y prevención | Limpieza profunda con pulido · Restauraciones con resina |
| Estética de la sonrisa | Blanqueamiento · Recromía · Carillas estéticas |
| Tratamientos especializados | Endodoncia (TPR) · Ortodoncia · Extracciones |
| (aparte, siempre visible) | Urgencias por dolor |

---

## 5. Dirección de diseño

### 5.1 Primer borrador (y por qué se descartó)

Primer impulso: fondo blanco-menta, Plus Jakarta Sans, hero con foto + "+10 años / 100% / Sin dolor", tarjetas de servicios con icono en disco y hover elevado. **Es exactamente el prototipo actual y el default de cualquier clínica dental generada.** Se revisa cada eje:

| Eje | Default descartado | Decisión para CHILSBEL |
|---|---|---|
| Tipografía | Plus Jakarta Sans para todo | **Bricolage Grotesque** (display, variable, con carácter cálido y humano) + **Atkinson Hyperlegible Next** (texto; diseñada para baja visión — encaja con pacientes mayores y pantallas baratas). |
| Hero | Número grande + stats + degradado | **El contorno del diente del logo como máscara** sobre una foto real de la clínica: es el único elemento "atrevido" de la página. Texto a la izquierda, sin text-shadow, sobre fondo liso. |
| Servicios | 9 tarjetas idénticas | **Lista por familias con desplegables nativos** (`<details>`): se lee como una carta de tratamientos, la jerarquía la da la familia; el movimiento solo ocurre al abrir (responde a una acción). |
| Etiquetas | Eyebrow en MAYÚSCULAS sobre cada H2 | Sin eyebrows. Títulos en tipo de frase, el H2 dice lo que hay. |
| Urgencia | Una tarjeta roja más dentro del grid | **Barra fija** con "¿Dolor fuerte? Llama: 5466 8207" — siempre a un toque. |
| CTA | "Consultar →" ×9 | Un único verbo en todo el flujo: **"Pedir cita por WhatsApp"**; el botón del formulario dice lo mismo. |
| Motion | Fade-up en cada tarjeta | Ninguna animación de entrada. Solo: apertura de `<details>`, menú móvil, foco. |

### 5.2 Tokens

**Color** (todos verificados ≥ 4.5:1 cuando llevan texto):

| Token | Hex | Uso | Contraste |
|---|---|---|---|
| `--marino` | `#0B2545` | Texto principal, header de urgencias, fondos oscuros | 15.4:1 sobre blanco |
| `--ceruleo` | `#0A6FA8` | Botones primarios (texto blanco), enlaces | 5.45:1 con blanco |
| `--destello` | `#26C6DA` | **Solo** acentos no textuales sobre claro (máscara, filetes) y texto sobre `--marino` | 7.46:1 sobre marino; nunca texto sobre blanco |
| `--esmalte` | `#F6FAFB` | Fondo de página | — |
| `--pizarra` | `#4A5F73` | Texto secundario | 6.6:1 sobre blanco |
| `--urgencia` | `#B42318` | Solo bloque y botón de urgencias | 6.57:1 con blanco |

**Tipografía** (escala modular 1.25, base 18px en texto por legibilidad):

| Rol | Familia | Tamaño / interlineado | Peso |
|---|---|---|---|
| Display (H1) | Bricolage Grotesque | clamp(2.5rem, 6vw, 4.25rem) / 1.05, tracking −0.02em, `font-stretch: 90%` | 700 |
| H2 | Bricolage Grotesque | clamp(1.75rem, 3.5vw, 2.5rem) / 1.15 | 650 |
| H3 | Bricolage Grotesque | 1.25rem / 1.3 | 600 |
| Texto | Atkinson Hyperlegible Next | 1.125rem / 1.6, medida máx. 65ch | 400 |
| Pequeño | Atkinson Hyperlegible Next | 0.9375rem / 1.5 | 400/700 |

**Forma:** radio 12px en contenedores, 999px en botones; la forma "diente" (clipPath SVG derivado del logo) aparece **solo dos veces**: hero y footer.

### 5.3 Layout

Alineación a la izquierda en todo el sitio (texto clínico se lee, no se centra). Contenedor máx. 72rem, márgenes 20px móvil / 48px escritorio.

```
ESCRITORIO (≥ 1024px)
┌──────────────────────────────────────────────────────────────┐
│ ¿Dolor fuerte? Llama ahora: 5466 8207 · 5494 2985   (marino)│
├──────────────────────────────────────────────────────────────┤
│ [logo]      Tratamientos  La clínica  Cómo llegar  [Pedir cita]│
├──────────────────────────────────────────────────────────────┤
│ Clínica estomatológica CHILSBEL      ╭──────╮╭──────╮        │
│ Cuidamos tu boca y tu sonrisa,      │  foto real en       │  │
│ con calma y explicándote cada paso.  │  forma de diente    │  │
│ [Pedir cita por WhatsApp] [Llamar]    ╰──╮            ╭──╯  │
│ Lun–Sáb · dirección corta              ╰─╯          ╰─╯     │
├──────────────────────────────────────────────────────────────┤
│ Tratamientos                                                 │
│ Cuidado y prevención   │ ▸ Limpieza profunda con pulido      │
│                        │ ▸ Restauraciones con resina         │
│ Estética de la sonrisa │ ▸ Blanqueamiento  ▸ Recromía ...    │
│ Especializados         │ ▸ Endodoncia (TPR) ...              │
├──────────────────────────────────────────────────────────────┤
│ (marino) ¿Tienes dolor ahora? 3 pasos + [Llamar] (urgencia)  │
├──────────────────────────────────────────────────────────────┤
│ La clínica: foto · equipo (nombre, especialidad) · cómo      │
│ trabajamos                                                   │
├──────────────────────────────────────────────────────────────┤
│ Preguntas frecuentes (<details>)                             │
├──────────────────────────────────────────────────────────────┤
│ Pedir cita: nombre · tratamiento · día · nota → WhatsApp     │
├──────────────────────────────────────────────────────────────┤
│ Cómo llegar: dirección · horario · mapa estático · footer    │
└──────────────────────────────────────────────────────────────┘

MÓVIL (360px)
┌────────────────────┐
│ [logo]        [☰]  │
│ H1                 │
│ texto              │
│ [WhatsApp]         │
│ ╭ foto-diente ╮    │
│ ...                │
├────────────────────┤
│[📞 Urgencia][💬 Cita]│ ← barra fija inferior, 56px
└────────────────────┘
```

### 5.4 Principios

1. **Un toque hasta un humano.** Llamar o WhatsApp siempre visibles.
2. **Clínica antes que spa.** Calma y claridad; la estética se demuestra con fotos reales, no con brillos.
3. **Una sola audacia:** la máscara del diente. Todo lo demás, sobrio.
4. **Honestidad médica.** Nada de "100%" ni "sin dolor"; decir qué se hace y cómo.
5. **Ligero por diseño.** HTML estático, cero JS salvo el menú y el formulario (< 3 KB).

---

## 6. Requisitos no funcionales

- **Stack:** Astro 5 (salida 100% estática), CSS propio con custom properties (sin Tailwind CDN), fuentes auto-alojadas (woff2, subset latín), `astro:assets` para AVIF/WebP responsivas.
- **Sin backend:** el formulario compone un enlace `https://wa.me/5354668207?text=…`; no se almacenan datos personales → política de privacidad simple.
- **Pruebas:** Vitest (lógica pura), Playwright (flujos y menú móvil), @axe-core/playwright (accesibilidad), Lighthouse CI (presupuestos).
- **Hosting:** estático (Cloudflare Pages / Netlify / GitHub Pages). Dominio a decidir (`.cu` requiere trámite local; `.com` inmediato).
- **Navegadores:** últimas 2 versiones de Chrome/Android WebView, Safari iOS 15+, Firefox.

---

## 7. Contenido que debe aportar la clínica (bloquea el lanzamiento)

1. Logo en vector (SVG) o PNG ≥ 1000px — el actual solo existe en URL temporal.
2. 4–8 fotos reales: fachada/entrada, sillón, equipo humano, (opcional) antes/después con consentimiento escrito.
3. Nombres, títulos y especialidad de cada estomatólogo/a.
4. Dirección exacta, referencias ("frente a…"), horario por día.
5. Confirmar cuál número tiene WhatsApp.
6. Rango de precios orientativo (o decisión explícita de no publicarlos).
7. 3–6 testimonios reales con permiso (fase 2).
8. Redes sociales (Facebook/Instagram) si existen.

## 8. Preguntas abiertas

| # | Pregunta | Default si no hay respuesta |
|---|---|---|
| Q1 | ¿CHILSBEL, CHISBEL o CHILSBELL? | CHILSBEL (logo) |
| Q2 | ¿Qué número recibe WhatsApp? | 54668207 |
| Q3 | ¿Clínica privada (trabajo por cuenta propia / MIPYME) o estatal? Afecta textos legales. | Privada |
| Q4 | ¿Se publican precios? | No; "precio tras valoración" |
| Q5 | Dominio y hosting | Cloudflare Pages + subdominio gratuito hasta tener dominio |
