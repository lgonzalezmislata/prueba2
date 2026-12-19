---
description: Repara los 5 tests e2e que fallan en la suite del proyecto (2026-12-19) y comprueba que la suite pasa.
---

# Reparar los tests e2e que fallan

Reparar con `do-test-e2e-reparar` cada test e2e que ha fallado en `just test-online-slow`, uno por check, y comprobar al final que la suite pasa. Escrito por `do-test-e2e-reparar-todos`. Si un test no se consigue reparar, el plan se para: se mira el motivo en el resultado del check, se vuelve a dejar ese check como `- [ ]` y se vuelve a aplicar el plan.

- [✅] Reparar front/e2e/comunidades-autonomas/test-001-alta.spec.ts: lanza el skill `do-test-e2e-reparar` con ese fichero (si no está en la lista de skills, lee y sigue `~/.claude/skills/do-test-e2e-reparar/SKILL.md`).
- [✅] Reparar front/e2e/comunidades-autonomas/test-002-editar-nombre.spec.ts: lanza el skill `do-test-e2e-reparar` con ese fichero (si no está en la lista de skills, lee y sigue `~/.claude/skills/do-test-e2e-reparar/SKILL.md`).
- [✅] Reparar front/e2e/comunidades-autonomas/test-003-borrar.spec.ts: lanza el skill `do-test-e2e-reparar` con ese fichero (si no está en la lista de skills, lee y sigue `~/.claude/skills/do-test-e2e-reparar/SKILL.md`).
- [✅] Reparar front/e2e/comunidades-autonomas/test-004-codigo-mal-formado.spec.ts: lanza el skill `do-test-e2e-reparar` con ese fichero (si no está en la lista de skills, lee y sigue `~/.claude/skills/do-test-e2e-reparar/SKILL.md`).
- [✅] Reparar front/e2e/comunidades-autonomas/test-005-codigo-repetido.spec.ts: lanza el skill `do-test-e2e-reparar` con ese fichero (si no está en la lista de skills, lee y sigue `~/.claude/skills/do-test-e2e-reparar/SKILL.md`).
- [✅] Suite: levantar la app si hace falta (`just info`, y `just start` si no está todo en `running`) y `just test-online-slow`, que tiene que pasar.
