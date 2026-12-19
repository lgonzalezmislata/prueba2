# Alta de una comunidad autónoma Test Plan

## Application Overview

Test 001 de `/agents_plans/20261219-005341-0-test-e2e-comunidades/spec/spec.test-e2e.md` («Alta de una comunidad autónoma»).
Alta desde la página «Comunidades autónomas» con el botón «Nuevo». La app no tiene login y arranca con 19 comunidades
(de «01 Andalucía» a «19 Melilla»). Tras guardar, la comunidad aparece en la tabla y sigue ahí al recargar; al pulsar su
fila se abre el diálogo de detalle «Comunidad autónoma».

## Test Scenarios

### 1. Comunidades autónomas

**Seed:** `front/e2e/seed.spec.ts`

#### 1.1. test-001-alta

**File:** `front/e2e/comunidades-autonomas/test-001-alta.spec.ts`

**Steps:**
  1. Abrir la aplicación (`/`)
    - expect: se ve el encabezado «Comunidades autónomas» (heading, nivel 1), el botón «Nuevo» y una tabla con las columnas «Código» y «Nombre» (columnheader)
  2. Mirar las celdas de la columna «Código» y elegir un código de dos dígitos entre 20 y 99 que no esté (`<código libre>`)
    - expect: la tabla no tiene ninguna fila con `<código libre>` ni ninguna fila con «Alta <timestamp>»
  3. Pulsar el botón «Nuevo»
    - expect: se abre el diálogo «Nueva comunidad autónoma» (dialog) con los campos «Código» y «Nombre» (textbox) vacíos y los botones «Cancelar» y «Guardar»
  4. Escribir `<código libre>` en «Código», «Alta <timestamp>» en «Nombre» y pulsar «Guardar»
    - expect: el diálogo se cierra y la tabla muestra una fila con `<código libre>` en la celda de «Código» y «Alta <timestamp>» en la de «Nombre»
  5. Recargar la página y pulsar la fila «Alta <timestamp>»
    - expect: tras recargar, la tabla sigue mostrando la fila con `<código libre>` y «Alta <timestamp>»
    - expect: se abre el diálogo «Comunidad autónoma» (dialog) con `<código libre>` como «Código» y «Alta <timestamp>» como «Nombre», y los botones «Cerrar» y «Editar»

**Notes:**
  - Las celdas de la columna «Código» son `cell` con el código de dos dígitos («01»...«19» al arrancar). Para elegir el código libre, leer los `cell` de la primera columna y tomar un número de 20 a 99 que no esté (en la observación, 77).
  - Los textbox «Código» y «Nombre» tienen nombre accesible estable (el asterisco de obligatorio es `aria-hidden`); `getByRole('textbox', { name: 'Código' })` y `getByRole('textbox', { name: 'Nombre' })` dan 1 elemento cada uno dentro del diálogo.
  - «Guardar» está habilitado desde el principio, con los campos vacíos (no se probó guardar vacío).
  - Al guardar, la app hace POST a `/comunidades-autonomas` (201) y vuelve a pedir la lista (GET 200); la fila aparece sin recargar. Esperar a que aparezca la fila.
  - La app guarda el código y el nombre tal cual se escriben: la fila muestra «77» y «Alta <timestamp>».
  - Localizar la fila con `getByRole('row').filter({ hasText: 'Alta <timestamp>' })` (1 elemento, validado); las filas no tienen nombre accesible propio. Pulsar la fila (toda ella tiene cursor pointer) abre el detalle.
  - El diálogo de detalle «Comunidad autónoma» muestra los datos como `term` «Código» / `definition` `<código libre>` y `term` «Nombre» / `definition` «Alta <timestamp>». Hay dos botones «Cerrar» (el icono del encabezado y el del pie): al cerrarlo usar `getByRole('dialog').getByRole('button', { name: 'Cerrar' }).last()` o acotar de otra forma.
  - Tras recargar, los refs del snapshot cambian: volver a hacer snapshot o usar localizadores por rol.
  - Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido (solo el log informativo «Angular is running in development mode»).
  - Para limpiar: el botón «Borrar Alta <timestamp>» de la fila (fuera del diálogo de detalle) abre el diálogo de confirmación «Borrar comunidad autónoma» (alertdialog) con el texto «¿Quieres borrar «Alta <timestamp>»?» y los botones «Cancelar» y «Aceptar»; «Aceptar» borra (DELETE `/comunidades-autonomas/<código>`, 204) y la fila desaparece de la tabla.
