---
description: Qué es una comunidad autónoma en el proyecto, sus datos, sus reglas de mantenimiento, cómo se usa la pantalla y las 19 que hay al empezar.
---

# Comunidad autónoma

La primera funcionalidad del proyecto es el mantenimiento de las comunidades autónomas de España: ver la lista, consultar una, crear, modificar y borrar. Las palabras (comunidad autónoma, código del INE) están en [el glosario](glosario.md).

## Datos

- **Código**: el código del INE, de 2 cifras (`01`).
- **Nombre**: el nombre oficial tal como lo da el INE, con su forma de ordenar (`Asturias, Principado de`, `Balears, Illes`, `Rioja, La`).

## Reglas de mantenimiento

- Al crear hay que dar el código y el nombre. El código tiene exactamente 2 cifras y no puede estar ya en uso; el nombre no puede estar vacío.
- Al modificar solo cambia el nombre: el código es la clave y no se cambia.
- Se puede borrar cualquier comunidad que exista. Cuando haya provincias, una comunidad solo se podrá borrar si no tiene ninguna; hoy no hay provincias y el borrado no comprueba nada más.
- La lista sale siempre completa y ordenada por código.

## Cómo se usa

Todo el mantenimiento se hace desde una sola pantalla, «Comunidades autónomas», que es la que se abre al entrar en la aplicación:

- **Ver**: la pantalla enseña la lista completa, con el código y el nombre de cada comunidad.
- **Consultar**: pulsar una comunidad abre una ventana con su código y su nombre. Desde ella, «Editar» pasa a modificar el nombre (el código no se puede tocar) y «Guardar» deja el cambio en la lista; «Cancelar» vuelve a ver la comunidad sin cambiar nada.
- **Crear**: «Nueva comunidad» abre una ventana para escribir el código y el nombre.
- **Borrar**: cada comunidad tiene un botón de borrar que antes pide confirmación.
- **Errores**: si el back rechaza lo que se ha escrito (un código mal formado o ya en uso, por ejemplo), la ventana no se cierra y enseña el motivo para poder corregirlo; si rechaza un borrado, el motivo sale sobre la lista.

La lista se actualiza sola al guardar o borrar. Lo que se ve y se guarda es lo que sirve el back, con las reglas de arriba; cómo arrancar las dos partes para probarlo está en [arrancar y probar](../comun/arrancar.md).

## Qué hay al empezar

Al arrancar hay 19 comunidades, las del listado del INE: de `01 Andalucía` a `19 Melilla`. Los datos no se guardan en ningún sitio permanente, así que al reiniciar vuelven a ser esas 19 (ver el ADR-04 de [las decisiones del back](../back/ADR.md)).
