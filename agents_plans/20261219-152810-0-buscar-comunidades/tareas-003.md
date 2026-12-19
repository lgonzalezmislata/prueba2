---
description: Crear los 4 .spec.ts de la búsqueda con do-test-e2e-crear a partir de sus .guion.md y pasar la suite e2e entera.
---

# Fase 3 · Crear los tests

Cada check lanza el skill `do-test-e2e-crear` con la ruta del `.guion.md` del mismo nombre (si no está en la lista de skills, lee y sigue `~/.claude/skills/do-test-e2e-crear/SKILL.md`).

- [ ] Crear front/e2e/buscar-comunidades/test-001-parte-del-nombre.spec.ts
- [ ] Crear front/e2e/buscar-comunidades/test-002-sin-tildes.spec.ts
- [ ] Crear front/e2e/buscar-comunidades/test-003-sin-resultados.spec.ts
- [ ] Crear front/e2e/buscar-comunidades/test-004-borrar-busqueda.spec.ts
- [ ] Suite: levantar la app si hace falta (`just info`, y `just start` si no está todo en `running`) y `just test-online-slow`, que tiene que pasar.
- [ ] Actualizar la wiki
