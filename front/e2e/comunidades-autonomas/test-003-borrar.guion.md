# Borrar una comunidad autónoma con confirmación Test Plan

## Application Overview

Test 003 de `/agents_plans/20261219-005341-0-test-e2e-comunidades/spec/spec.test-e2e.md` («Borrar una comunidad autónoma con confirmación»).
La app no tiene login y arranca con 19 comunidades (de «01 Andalucía» a «19 Melilla»). El test crea una comunidad con
«Nuevo», pulsa el botón «Borrar <nombre>» de su fila, cancela en el diálogo de confirmación, comprueba que la fila sigue
(también tras recargar), vuelve a pulsar «Borrar <nombre>», acepta y comprueba que la fila desaparece.

## Test Scenarios

### 1. Comunidades autónomas

**Seed:** `front/e2e/seed.spec.ts`

#### 1.1. test-003-borrar

**File:** `front/e2e/comunidades-autonomas/test-003-borrar.spec.ts`

**Steps:**
  1. Abrir la aplicación (`/`)
    - expect: se ve el encabezado «Comunidades autónomas» (heading, nivel 1), el botón «Nuevo» y una tabla con las columnas «Código» y «Nombre» (columnheader)
  2. Mirar las celdas de la columna «Código» y elegir un código de dos dígitos entre 20 y 99 que no esté (`<código libre>`)
    - expect: la tabla no tiene ninguna fila con `<código libre>` ni ninguna fila con «Para borrar <timestamp>»
  3. Pulsar el botón «Nuevo», escribir `<código libre>` en «Código» y «Para borrar <timestamp>» en «Nombre» y pulsar «Guardar»
    - expect: el diálogo «Nueva comunidad autónoma» (dialog) se cierra y la tabla muestra una fila con `<código libre>` en la celda de «Código» y «Para borrar <timestamp>» en la de «Nombre»
  4. Pulsar el botón «Borrar Para borrar <timestamp>» de esa fila
    - expect: se abre el diálogo «Borrar comunidad autónoma» (alertdialog) con el texto «¿Quieres borrar «Para borrar <timestamp>»?» y los botones «Cancelar» y «Aceptar»
  5. Pulsar «Cancelar»
    - expect: el diálogo se cierra y la tabla sigue mostrando la fila «Para borrar <timestamp>»
  6. Recargar la página
    - expect: la tabla sigue mostrando una fila con `<código libre>` en «Código» y «Para borrar <timestamp>» en «Nombre»
  7. Pulsar el botón «Borrar Para borrar <timestamp>» de esa fila y pulsar «Aceptar»
    - expect: el diálogo se cierra y la tabla ya no muestra la fila «Para borrar <timestamp>»
  8. Recargar la página
    - expect: la tabla no muestra ninguna fila con `<código libre>` ni ninguna fila con «Para borrar <timestamp>»

**Notes:**
  - Las celdas de la columna «Código» son `cell` con el código de dos dígitos («01»...«19» al arrancar). Para elegir el código libre, leer los `cell` de la primera columna y tomar un número de 20 a 99 que no esté (en la observación, 81).
  - Los textbox «Código» y «Nombre» tienen nombre accesible estable; dentro del diálogo, `getByRole('dialog').getByRole('textbox', { name: 'Código' })` y `getByRole('dialog').getByRole('textbox', { name: 'Nombre' })` dan 1 elemento cada uno.
  - Al guardar la alta, la app hace POST a `/comunidades-autonomas` (201) y vuelve a pedir la lista (GET 200); la fila aparece sin recargar. Esperar a que aparezca la fila.
  - La app guarda el código y el nombre tal cual se escriben: la fila muestra «81» y «Para borrar <timestamp>».
  - Cada fila tiene un botón con nombre accesible «Borrar <nombre de la fila>» (por ejemplo «Borrar Para borrar <timestamp>», icono `delete` con `aria-hidden`); `getByRole('button', { name: 'Borrar Para borrar <timestamp>' })` da 1 elemento. Las filas no tienen nombre accesible propio: localizarlas con `getByRole('row').filter({ hasText: 'Para borrar <timestamp>' })` (1 elemento, validado).
  - Al pulsar «Borrar …» se abre solo el diálogo de confirmación «Borrar comunidad autónoma» (`alertdialog`, no `dialog`): pulsar el botón de la fila no abre además el detalle de la comunidad (`getByRole('dialog')` da 0 y `getByRole('alertdialog')` da 1). Tiene un icono «Cerrar» en el encabezado y, en el pie, «Cancelar» y «Aceptar»; el texto es «¿Quieres borrar «Para borrar <timestamp>»?».
  - «Cancelar» cierra el diálogo sin hacer ninguna petición: la fila sigue en la tabla y tras recargar también.
  - «Aceptar» hace DELETE `/comunidades-autonomas/<código>` (204) y vuelve a pedir la lista (GET 200); el diálogo se cierra y la fila desaparece sin recargar. Tras recargar sigue sin estar (quedan las 19 filas iniciales).
  - Tras recargar, los refs del snapshot cambian: volver a hacer snapshot o usar localizadores por rol.
  - Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido (solo el log informativo «Angular is running in development mode»).
  - Para limpiar: el propio test borra la fila al final (paso 7). Si falla antes, el botón «Borrar Para borrar <timestamp>» de la fila abre «Borrar comunidad autónoma» y «Aceptar» borra.
