# Editar el nombre de una comunidad autónoma desde el detalle Test Plan

## Application Overview

Test 002 de `/agents_plans/20261219-005341-0-test-e2e-comunidades/spec/spec.test-e2e.md` («Editar el nombre de una comunidad autónoma desde el detalle»).
La app no tiene login y arranca con 19 comunidades (de «01 Andalucía» a «19 Melilla»). El test crea una comunidad con
«Nuevo», abre su detalle pulsando la fila, pulsa «Editar» (el código queda deshabilitado), cambia el «Nombre», guarda y
comprueba que la tabla muestra el nombre nuevo y ya no el original, también tras recargar.

## Test Scenarios

### 1. Comunidades autónomas

**Seed:** `front/e2e/seed.spec.ts`

#### 1.1. test-002-editar-nombre

**File:** `front/e2e/comunidades-autonomas/test-002-editar-nombre.spec.ts`

**Steps:**
  1. Abrir la aplicación (`/`)
    - expect: se ve el encabezado «Comunidades autónomas» (heading, nivel 1), el botón «Nuevo» y una tabla con las columnas «Código» y «Nombre» (columnheader)
  2. Mirar las celdas de la columna «Código» y elegir un código de dos dígitos entre 20 y 99 que no esté (`<código libre>`)
    - expect: la tabla no tiene ninguna fila con `<código libre>` ni ninguna fila con «Original <timestamp>» o «Editada <timestamp>»
  3. Pulsar el botón «Nuevo», escribir `<código libre>` en «Código» y «Original <timestamp>» en «Nombre» y pulsar «Guardar»
    - expect: el diálogo «Nueva comunidad autónoma» (dialog) se cierra y la tabla muestra una fila con `<código libre>` en la celda de «Código» y «Original <timestamp>» en la de «Nombre»
  4. Pulsar la fila «Original <timestamp>»
    - expect: se abre el diálogo «Comunidad autónoma» (dialog) con `<código libre>` como «Código» y «Original <timestamp>» como «Nombre», y los botones «Cerrar» y «Editar»
  5. Pulsar el botón «Editar»
    - expect: el diálogo pasa a modo edición: el campo «Código» (textbox) muestra `<código libre>` y está deshabilitado, el campo «Nombre» (textbox) muestra «Original <timestamp>» y están los botones «Cancelar» y «Guardar»
  6. Cambiar el «Nombre» por «Editada <timestamp>» y pulsar «Guardar»
    - expect: el diálogo se cierra y la tabla muestra una fila con `<código libre>` en «Código» y «Editada <timestamp>» en «Nombre», y ninguna fila con «Original <timestamp>»
  7. Recargar la página
    - expect: la tabla sigue mostrando la fila con `<código libre>` y «Editada <timestamp>», y no hay ninguna fila con «Original <timestamp>»
  8. Pulsar la fila «Editada <timestamp>»
    - expect: se abre el diálogo «Comunidad autónoma» (dialog) con `<código libre>` como «Código» y «Editada <timestamp>» como «Nombre»

**Notes:**
  - Las celdas de la columna «Código» son `cell` con el código de dos dígitos («01»...«19» al arrancar). Para elegir el código libre, leer los `cell` de la primera columna y tomar un número de 20 a 99 que no esté (en la observación, 78).
  - Los textbox «Código» y «Nombre» tienen nombre accesible estable (el asterisco de obligatorio es `aria-hidden`); dentro del diálogo, `getByRole('textbox', { name: 'Código' })` y `getByRole('textbox', { name: 'Nombre' })` dan 1 elemento cada uno.
  - Al guardar la alta, la app hace POST a `/comunidades-autonomas` (201) y vuelve a pedir la lista (GET 200); la fila aparece sin recargar. Esperar a que aparezca la fila.
  - Localizar la fila con `getByRole('row').filter({ hasText: 'Original <timestamp>' })` (1 elemento, validado); las filas no tienen nombre accesible propio. Pulsar la fila (toda ella tiene cursor pointer) abre el detalle.
  - El diálogo de detalle «Comunidad autónoma» muestra los datos como `term` «Código» / `definition` `<código libre>` y `term` «Nombre» / `definition` «Original <timestamp>», con los botones «Cerrar» (hay dos «Cerrar»: el icono del encabezado y el del pie) y «Editar».
  - Al pulsar «Editar», el mismo diálogo (mismo título «Comunidad autónoma») cambia a un formulario: el textbox «Código» queda `disabled` (no editable, `isEditable()` falso) con el código, y el textbox «Nombre» editable con el nombre actual; los botones pasan a «Cancelar» y «Guardar». Ya no están «Cerrar» (el del pie) ni «Editar».
  - Para cambiar el nombre usar `fill` en el textbox «Nombre» (reemplaza el texto). Al guardar, la app hace PUT a `/comunidades-autonomas/<código>` (200) y vuelve a pedir la lista (GET 200); el diálogo se cierra y la fila muestra el nombre nuevo sin recargar.
  - La app guarda el código y el nombre tal cual se escriben: la fila muestra «78» y «Editada <timestamp>».
  - Tras recargar, los refs del snapshot cambian: volver a hacer snapshot o usar localizadores por rol.
  - Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido (solo el log informativo «Angular is running in development mode»).
  - Para limpiar: el botón «Borrar Editada <timestamp>» de la fila (fuera del diálogo de detalle, que hay que cerrar antes) abre el diálogo de confirmación «Borrar comunidad autónoma» (alertdialog) con el texto «¿Quieres borrar «Editada <timestamp>»?» y los botones «Cancelar» y «Aceptar»; «Aceptar» borra (DELETE `/comunidades-autonomas/<código>`, 204) y la fila desaparece de la tabla. Si el test falla antes de editar, la fila se llama «Original <timestamp>» y su botón «Borrar Original <timestamp>».
