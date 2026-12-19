---
description: Especificación de los 5 tests e2e de regresión del CRUD de comunidades autónomas (alta, editar el nombre, borrar con confirmación, código mal formado y código repetido), con sus datos únicos.
sources:
  - resource: /agents_wiki/dominio/comunidad-autonoma.md
---

# Tests e2e del CRUD de comunidades autónomas

Los tests e2e de regresión que protegen el mantenimiento de las comunidades autónomas tal como funciona hoy. Los tests están en el anexo [`spec/spec.test-e2e.md`](spec/spec.test-e2e.md), en el formato de `k-test-e2e`.

## Intención

El CRUD de comunidades autónomas ya está hecho y funciona (ver [la página de dominio](../../agents_wiki/dominio/comunidad-autonoma.md)), pero ningún test comprueba la aplicación entera en el navegador: los tests unitarios del back y del front no ven que la pantalla, el back y los diálogos funcionen juntos. Esta especificación dice, desde el punto de vista de quien usa la pantalla, **qué debe hacer** la aplicación en los casos principales, para que se conviertan en tests e2e que se puedan repetir y que avisen si un cambio estropea el alta, la edición, el borrado o las validaciones.

No cambia ninguna funcionalidad: describe lo que la aplicación hace ahora. Este plan no se aplica; es el contrato que lee la persona y del que parten los tests.

## Contexto

- La aplicación no tiene login. Al arrancar trae 19 comunidades, de `01 Andalucía` a `19 Melilla`; los datos están en memoria y vuelven a ser esas 19 al reiniciar el back.
- Todo el mantenimiento está en una sola pantalla, «Comunidades autónomas» (a la que lleva también la raíz de la aplicación):
  - botón «Nuevo» y tabla con las columnas «Código» y «Nombre»;
  - pulsar una fila abre el diálogo «Comunidad autónoma» (lectura, con «Cerrar» y «Editar»); «Editar» pasa a edición, donde el código no se puede cambiar, con «Cancelar» y «Guardar»;
  - «Nuevo» abre el diálogo «Nueva comunidad autónoma» (campos «Código» y «Nombre», botones «Cancelar» y «Guardar»);
  - cada fila tiene un botón «Borrar <nombre>» que abre el diálogo «Borrar comunidad autónoma» con «¿Quieres borrar «<nombre>»?» y los botones «Cancelar» y «Aceptar»;
  - los errores que rechaza el back salen dentro del diálogo y no lo cierran; no hay mensajes de éxito, la tabla se recarga.
- Los mensajes de error que cubren los tests son «El código debe tener exactamente 2 dígitos.» y «Ya existe una comunidad autónoma con el código '<código>'.».
- Los nombres de los botones, diálogos y campos salen de las plantillas del front (`front/src/app/features/comunidad-autonoma/` y `front/src/app/shared/ui/dialogos/`).
- En el proyecto, cada test será un fichero en `front/e2e/comunidades-autonomas/` (`test-001-alta`, `test-002-editar-nombre`, `test-003-borrar`, `test-004-codigo-mal-formado`, `test-005-codigo-repetido`).

## Los tests

Los tres primeros prueban lo que sale bien y los dos últimos lo que la aplicación rechaza. Todos están en [`spec/spec.test-e2e.md`](spec/spec.test-e2e.md) y se entienden cada uno sin leer los demás.

| Test | Qué prueba |
|---|---|
| 001 | Alta: la comunidad no está, se crea con «Nuevo» y, tras recargar, sigue en la tabla y su detalle tiene sus datos |
| 002 | Editar el nombre desde el detalle: tras recargar está el nombre nuevo y ya no el antiguo; el código no cambia |
| 003 | Borrar con confirmación: «Cancelar» no borra (tampoco tras recargar) y «Aceptar» sí (tras recargar ya no está) |
| 004 | Código mal formado: sale «El código debe tener exactamente 2 dígitos.» y la comunidad no se crea |
| 005 | Código repetido: sale «Ya existe una comunidad autónoma con el código '<código>'.», no se crea la segunda y la primera no cambia |

## Decisiones

- **Cinco tests**: alta, editar, borrar (con cancelar), código mal formado y código repetido. Cubren el camino feliz de cada operación y los dos errores que el usuario puede provocar al guardar.
- **Datos únicos con un código de 2 dígitos**: un código de 2 dígitos no admite un timestamp, así que cada test que crea una comunidad elige, al ejecutarse, un código libre del 20 al 99 que no esté en la tabla, y el nombre lleva `<timestamp>`. La especificación no fija el código: uno fijo fallaría si una ejecución anterior se quedara a medias sin limpiar.
- **Cada test crea lo que usa**: ninguno depende de las 19 comunidades que trae la aplicación ni de otro test, y las comprobaciones son solo sobre lo que el test ha creado (nunca sobre cuántas filas hay).
- **El código mal formado del test 004 sí es fijo** («1»): no es un dato que se cree (la aplicación lo rechaza y no queda nada), así que no puede chocar con otros tests ni con ejecuciones anteriores.
- **Los tests 004 y 005 provocan un 400 a propósito**: la validación del back rechaza el alta con un error 400, que el navegador deja en la consola. Cada test lo dice en su paso, para que quien crea el `.spec.ts` lo declare como esperado y no lo trate como un fallo.
- **Los tests no se limpian en la especificación**: cada test borra al acabar lo que ha creado, pero eso lo hace quien escribe el `.spec.ts` (por la interfaz, con el botón «Borrar <nombre>»); no es un paso del test.
- **Los tests van en un plan de especificación que no se aplica**, en su anexo `spec/spec.test-e2e.md`.

## Descartado

- **Un código fijo por test**: falla si una ejecución anterior se quedó a medias sin limpiar.
- **Probar con las 19 comunidades iniciales** (editar o borrar `01 Andalucía`, o repetir el código `01`): rompería a los demás tests y a la propia aplicación al reiniciar; cada test trabaja solo con lo que crea.
- **Comprobar solo el aviso o el cierre del diálogo**: no prueba que el cambio se haya guardado; cada test comprueba el efecto tras recargar.

## Fuera de alcance

- Los casos que quedan en la sección `# Not covered` del anexo (entrada por el menú lateral y con el teclado, nombre vacío, cancelar la edición, cerrar los diálogos sin guardar, rechazo del borrado).
- Cambiar la aplicación o sus mensajes: la especificación describe lo que hace hoy.
- Probar el back por separado: ya tiene sus tests unitarios y de integración, y aquí solo se ve a través de la pantalla.
