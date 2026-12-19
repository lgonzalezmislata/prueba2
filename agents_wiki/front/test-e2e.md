---
description: Dónde están los tests e2e del front (Playwright), su config, la variable E2E_BASE_URL, el seed, el fixture de errores, los tests de las comunidades autónomas y qué prueba cada uno, y cómo se lanza la suite.
---

# Tests e2e

Los tests e2e son de Playwright y prueban la app entera por el navegador: front y back arrancados. Están en `front/e2e/`, junto al config en `front/playwright.config.ts`.

## Dónde está cada cosa

- [playwright.config.ts](/front/playwright.config.ts): `testDir` es `e2e`, los tests van en secuencia (`workers: 1`, `fullyParallel: false`), sin reintentos, con un solo proyecto (`chromium`) y trazas solo si fallan. Los informes (`playwright-report/`, `test-results/`) están ignorados por git.
- La URL de la app sale de la variable de entorno `E2E_BASE_URL`: sin ella, el config falla. La pone quien lanza Playwright (`just test-online-slow` pone la del front, la de `just info`).
- [seed.spec.ts](/front/e2e/seed.spec.ts): lleva la página al punto de partida de todos los tests (`/`) y comprueba que carga el encabezado «Comunidades autónomas».
- [fixtures.ts](/front/e2e/fixtures.ts): todos los tests importan `test` y `expect` de aquí y nunca de `@playwright/test`. Su fixture de `page` hace fallar un test si hay un `console.error` o una respuesta 5xx que no se esperaban. Los que un test provoca a propósito (por ejemplo, un 400 de validación, que escribe un `console.error` en el navegador) se declaran con `test.use({ erroresEsperados: [/400/] })`; cada patrón se prueba contra el texto del `console.error` y contra `<estado> <MÉTODO> <url>` de la respuesta.
- Los tests van en subcarpetas de `front/e2e/` por tema: los de las comunidades autónomas, en `front/e2e/comunidades-autonomas/`. Cada uno es un par `test-NNN-<slug>.plan.md` (los pasos explorados en el navegador, con los nombres accesibles reales y las trampas en `**Notes:**`) y `test-NNN-<slug>.spec.ts` (el test de Playwright).
- Cada test que crea una comunidad la borra en un `afterEach`, solo por la interfaz: carga `/`, espera a que la tabla tenga filas y borra la fila propia solo si existe (el test pudo fallar antes de guardar). El test 004 no crea nada y no lleva `afterEach`.

## Cómo se lanzan

Con la app arrancada (`just start`, ver [arrancar y probar](../comun/arrancar.md)), `just test-online-slow` pasa la suite entera: la receta no arranca la app y falla si no está arrancada.

## Qué se prueba

Cada test sigue un comportamiento de la pantalla de comunidades autónomas (ver [comunidad autónoma](../dominio/comunidad-autonoma.md)). Los datos que crean llevan un timestamp y todos comprueban también tras recargar la página:

| Test | Qué prueba |
|------|------------|
| `test-001-alta` | Alta con «Nuevo»: la comunidad aparece en la tabla, sigue tras recargar y su detalle se abre al pulsar la fila |
| `test-002-editar-nombre` | Editar el nombre desde el detalle (el código queda deshabilitado): la tabla muestra el nombre nuevo y no el original |
| `test-003-borrar` | Borrar con confirmación: al cancelar la fila sigue; al aceptar desaparece |
| `test-004-codigo-mal-formado` | Un código de un solo dígito no se guarda: el diálogo sigue abierto con el mensaje de error y no se crea ninguna fila. Declara el 400 con `erroresEsperados` |
| `test-005-codigo-repetido` | Un código ya existente no se guarda: el diálogo sigue abierto con el mensaje de código repetido y la fila original no cambia. Declara el 400 con `erroresEsperados` |

La suite pasa entera con `just test-online-slow`: el seed y estos cinco tests (seis en total).
