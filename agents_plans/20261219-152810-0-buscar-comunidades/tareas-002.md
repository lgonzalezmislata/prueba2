---
description: Depurar la app para los 4 escenarios de la búsqueda con do-test-e2e-depurar (deja un .guion.md por escenario en front/e2e/buscar-comunidades/) y comprobar que no se ha roto nada.
---

# Fase 2 · Depurar la app

Cada check lanza el skill `do-test-e2e-depurar` con el fichero de escenarios, el `ESC-nn` y la ruta del `.guion.md` (si no está en la lista de skills, lee y sigue `~/.claude/skills/do-test-e2e-depurar/SKILL.md`).

- [ ] Depurar ESC-01 de /agents_plans/20261219-152810-0-buscar-comunidades/spec/escenarios.md → front/e2e/buscar-comunidades/test-001-parte-del-nombre.guion.md
- [ ] Depurar ESC-02 de /agents_plans/20261219-152810-0-buscar-comunidades/spec/escenarios.md → front/e2e/buscar-comunidades/test-002-sin-tildes.guion.md
- [ ] Depurar ESC-03 de /agents_plans/20261219-152810-0-buscar-comunidades/spec/escenarios.md → front/e2e/buscar-comunidades/test-003-sin-resultados.guion.md
- [ ] Depurar ESC-04 de /agents_plans/20261219-152810-0-buscar-comunidades/spec/escenarios.md → front/e2e/buscar-comunidades/test-004-borrar-busqueda.guion.md
- [ ] Comprobar: `just build`, `just test-offline-fast` y, levantando la app si hace falta (`just info`, y `just start` si no está todo en `running`), `just test-online-slow`.
- [ ] Actualizar la wiki
