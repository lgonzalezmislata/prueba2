---
description: Dónde están los tests e2e del front (Playwright), su config, la variable E2E_BASE_URL, el fixture de errores y cómo se lanza la suite.
---

# Tests e2e

Los tests e2e son de Playwright y prueban la app entera por el navegador: front y back arrancados. Están en [front/e2e/](/front/e2e), agrupados en subcarpetas por tema, junto al config en `front/playwright.config.ts`. Cada test es un par `test-NNN-<slug>.guion.md` (el guion: los pasos explorados en el navegador) y `test-NNN-<slug>.spec.ts` (el test de Playwright).

## Qué hay que saber

- [playwright.config.ts](/front/playwright.config.ts): los tests van en secuencia (`workers: 1`) y sin reintentos. Los informes (`playwright-report/`, `test-results/`) están ignorados por git.
- La URL de la app sale de la variable de entorno `E2E_BASE_URL`: sin ella, el config falla. La pone quien lanza Playwright (`just test-online-slow` pone la del front, la de `just info`).
- [fixtures.ts](/front/e2e/fixtures.ts): todos los tests importan `test` y `expect` de aquí y nunca de `@playwright/test`. Su fixture de `page` hace fallar un test si hay un `console.error` o una respuesta 5xx que no se esperaban. Los que un test provoca a propósito (por ejemplo, un 400 de validación) se declaran con `test.use({ erroresEsperados: [/400/] })`.

## Cómo se lanzan

Con la app arrancada (`just start`, ver [arrancar y probar](../comun/arrancar.md)), `just test-online-slow` pasa la suite entera: la receta no arranca la app y falla si no está arrancada.
