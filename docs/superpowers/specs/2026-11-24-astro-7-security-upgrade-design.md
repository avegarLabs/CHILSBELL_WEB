# Actualización segura de Astro y LHCI

**Fecha:** 2026-11-24
**Estado:** Diseño aprobado para planificación
**Ámbito:** `site/` en la rama `main`

## 1. Contexto

La implementación del sitio web CHILSBEL ya está completa, fusionada en `main` y validada. La verificación de dependencias detectó que Astro 5.18.2 y varias de sus dependencias transitivas están afectadas por vulnerabilidades de producción, incluida una vulnerabilidad crítica de ejecución remota de código en la optimización de imágenes AVIF.

Astro 7.4.13 es la versión publicada que corrige los avisos auditados. Su requisito de Node es `>=22.23.4`. El runtime disponible durante esta actualización es Node `26.13.1`, por lo que el bloqueo detectado anteriormente con Node 22.17.0 ya no existe.

La actualización de LHCI a 0.16.1 se incluye para retirar los avisos del tooling de desarrollo y verificar el árbol completo, no solo las dependencias de producción.

## 2. Objetivos

- Ejecutar Astro 7.4.13 en una versión de Node compatible y declarada.
- Eliminar los avisos de seguridad auditados en dependencias de producción.
- Reducir a cero los avisos transitivos solucionables mediante la actualización de LHCI.
- Mantener el comportamiento, contenido, diseño y presupuesto de rendimiento del sitio.
- Dejar el proyecto en un estado reproducible, verificado y listo para integración o publicación.

## 3. Fuera de alcance

- Refactorizaciones de componentes, estilos, contenido o arquitectura del sitio.
- Nuevas funciones, cambios de copy o rediseño visual.
- Descarga de Chromium pinneado de Playwright.
- Despliegue en Cloudflare Pages: permanece pendiente por falta de autenticación y por decisión explícita del usuario.
- Incorporación de un repositorio remoto o publicación de un Pull Request: el repositorio todavía no tiene remote configurado.

## 4. Enfoque seleccionado

La actualización se realizará como una transacción única y verificable:

1. Actualizar las dependencias directas de Astro y LHCI.
2. Declarar el requisito mínimo de Node compatible con Astro 7.
3. Regenerar el lockfile mediante una instalación limpia.
4. Aplicar únicamente los cambios de compatibilidad que Astro 7 exija.
5. Ejecutar la matriz completa de validación.
6. Crear un commit de remediación únicamente si todas las comprobaciones obligatorias pasan.

No se utilizarán `overrides`, parches manuales ni excepciones de auditoría para ocultar avisos. El objetivo es que el árbol instalado sea realmente seguro y reproducible.

## 5. Cambios de dependencias

| Dependencia o campo | Estado actual | Estado objetivo | Motivo |
|---|---:|---:|---|
| `astro` | `^5.18.2` | `^7.4.13` | Corregir las vulnerabilidades de producción auditadas. |
| `@lhci/cli` | `^0.15.1` | `^0.16.1` | Actualizar el tooling y sus dependencias transitivas vulnerables. |
| `engines.node` | `>=20` | `>=22.23.4` | Reflejar el requisito real de Astro 7.4.13. |
| `package-lock.json` | Árbol de Astro 5 | Árbol regenerado de Astro 7 | Garantizar reproducibilidad de la instalación. |

El resto de versiones directas se conservará salvo que una incompatibilidad comprobada obligue a actualizarlas. La actualización se resolverá con el gestor de paquetes y con el lockfile generado, sin editar el árbol de `node_modules` de forma manual.

## 6. Compatibilidad y arquitectura

Se conservará la arquitectura actual:

- Astro con salida exclusivamente estática.
- Componentes `.astro` y módulos TypeScript sin framework de interfaz.
- `astro:assets` para imágenes locales.
- Sitemap mediante `@astrojs/sitemap`.
- CSS con custom properties y fuentes autoalojadas.
- Sin backend: teléfono, WhatsApp y formulario sin persistencia.
- Scripts de cliente limitados al menú móvil y al formulario.

No se requieren cambios de arquitectura. Si Astro 7 señala una incompatibilidad, se hará el cambio mínimo y se añadirá o ajustará una prueba de regresión antes de corregir la implementación.

## 7. Estrategia de pruebas

La validación se ejecutará en este orden:

1. Instalación limpia con `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`.
2. Build de producción con Astro 7.
3. Tests unitarios.
4. Tests E2E completos con Chrome local mediante `PLAYWRIGHT_USE_SYSTEM_CHROME=1`.
5. Lighthouse CI con los presupuestos existentes.
6. `npm audit --omit=dev`.
7. `npm audit` para el árbol completo.
8. Revisión de las capturas responsivas de 360, 768 y 1280 px frente a las aceptadas.

Los criterios de aceptación son:

- Build y tests unitarios sin errores.
- Los 40 casos E2E totales terminan correctamente: 36 se ejecutan y pasan, y 4 se omiten según el viewport conforme a la matriz prevista.
- Ninguna aserción de Lighthouse CI falla.
- El peso de primera carga y el JavaScript entregado continúan dentro de los límites existentes.
- La auditoría de producción no reporta vulnerabilidades conocidas.
- La auditoría completa no reporta vulnerabilidades conocidas después de actualizar LHCI; si una dependencia transitiva no resoluble persiste, se documentará de forma explícita con su origen e impacto.
- No hay regresiones visuales reseñables en los tres viewports.

## 8. Manejo de fallos

- Si el build falla tras la actualización, se investigará la causa antes de modificar componentes.
- Si una prueba falla, se determinantará si es una incompatibilidad real o un defecto de prueba y se añadirá cobertura de regresión cuando corresponda.
- Si Lighthouse falla por un cambio de la métrica de la herramienta, se comparará la métrica y el presupuesto antes de cambiar el umbral.
- Si la auditoría mantiene avisos irresolubles, no se declarará el trabajo como cerrado ni se ocultarán mediante excepciones.
- Si una migración resulta más invasiva de lo previsto, se revierte el commit de dependencia y se vuelve a documentar el riesgo.

## 9. Integración y cierre

La actualización se ejecutará en `main` después de documentar el diseño y preparar el plan de implementación. El commit de remediación será independiente de los cambios funcionales ya terminados.

Solo después de validar el commit final en `main` se retirarán:

- El worktree `D:\Avegar_Repo\CHILSBELL_WEB\.worktrees\chilsbel-web`.
- La rama local `feature/chilsbel-web`.

Los archivos locales ajenos `.agents/`, `.claude/` y `skills-lock.json` permanecerán sin seguimiento y no se incluirán en ningún commit.

## 10. Resultado esperado

Un sitio CHILSBEL funcional y visualmente idéntico al resultado aprobado, construido con Astro 7.4.13 sobre Node compatible, con un lockfile reproducible, sin vulnerabilidades de producción conocidas auditadas y con evidencia completa de build, unit, E2E, Lighthouse, peso, auditoría y regresión visual.
