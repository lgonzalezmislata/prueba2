# Código repetido al crear una comunidad autónoma Test Plan

## Application Overview

Test 005 de `/agents_plans/20261219-005341-0-test-e2e-comunidades/spec/spec.test-e2e.md` («Código repetido al crear una comunidad autónoma»).
La app no tiene login y arranca con 19 comunidades (de «01 Andalucía» a «19 Melilla»). El test elige un código libre entre
20 y 99, crea una comunidad «Primera <timestamp>» con él, intenta crear otra «Segunda <timestamp>» con el mismo código, comprueba
que el diálogo sigue abierto con el mensaje de código repetido, pulsa «Cancelar» y comprueba que la fila original no ha cambiado
(tampoco tras recargar).

## Test Scenarios

### 1. Comunidades autónomas

**Seed:** `front/e2e/seed.spec.ts`

#### 1.1. test-005-codigo-repetido

**File:** `front/e2e/comunidades-autonomas/test-005-codigo-repetido.spec.ts`

**Steps:**
  1. Abrir la aplicación (`/`)
    - expect: se ve el encabezado «Comunidades autónomas» (heading, nivel 1), el botón «Nuevo» y una tabla con las columnas «Código» y «Nombre» (columnheader)
  2. Mirar la columna «Código» y elegir un `<código libre>` entre 20 y 99 que no esté en ella
    - expect: la tabla no tiene ninguna fila con `<código libre>` ni con «Primera <timestamp>» ni con «Segunda <timestamp>»
  3. Pulsar el botón «Nuevo», escribir `<código libre>` en «Código» y «Primera <timestamp>» en «Nombre» y pulsar «Guardar»
    - expect: el diálogo «Nueva comunidad autónoma» (dialog) se cierra
    - expect: la tabla muestra una fila con `<código libre>` en la celda «Código» y «Primera <timestamp>» en la celda «Nombre»
  4. Pulsar el botón «Nuevo», escribir `<código libre>` en «Código» y «Segunda <timestamp>» en «Nombre» y pulsar «Guardar»
    - expect: el diálogo «Nueva comunidad autónoma» sigue abierto, con «Código» = `<código libre>` y «Nombre» = «Segunda <timestamp>», y muestra el mensaje «Ya existe una comunidad autónoma con el código '<código libre>'.» (un `alert` con un `listitem` con ese texto)
  5. Pulsar «Cancelar»
    - expect: el diálogo se cierra y la tabla no muestra ninguna fila con «Segunda <timestamp>»
    - expect: la fila con `<código libre>` sigue mostrando «Primera <timestamp>» en «Nombre»
  6. Recargar la página
    - expect: la tabla muestra una fila con `<código libre>` en «Código» y «Primera <timestamp>» en «Nombre»
    - expect: la tabla no muestra ninguna fila con «Segunda <timestamp>»

**Notes:**
  - Elección del código libre: al abrir, la tabla solo trae los códigos «01» a «19» (celdas `cell` de la primera columna, leídas con `eval`/`locator`); el recorrido usó «87». El test debe leer los códigos de la columna «Código» y elegir uno del 20 al 99 que no esté (no fijar un valor).
  - Los textbox «Código» y «Nombre» tienen nombre accesible estable (con un asterisco `aria-hidden` de obligatorio); dentro del diálogo, `getByRole('dialog').getByRole('textbox', { name: 'Código' })` y `getByRole('dialog').getByRole('textbox', { name: 'Nombre' })` dan 1 elemento cada uno. Los botones del diálogo son «Cancelar» y «Guardar» (también hay un icono «Cerrar» en el encabezado). El botón «Nuevo» da 1 elemento con `getByRole('button', { name: 'Nuevo' })`.
  - Al pulsar «Guardar» con un código libre la app hace POST a `/comunidades-autonomas` (201), cierra el diálogo y vuelve a pedir la lista (GET, 200): esperar a que aparezca la fila nueva. La fila tiene «Código» y «Nombre» en `cell`; para localizarla, `getByRole('row').filter({ hasText: 'Primera <timestamp>' })` da 1 elemento.
  - Al pulsar «Guardar» con el código repetido el POST responde 400 (la validación es del back): el diálogo sigue abierto con los datos escritos y el mensaje «Ya existe una comunidad autónoma con el código '<código libre>'.» aparece en un `alert` con un `listitem`. No hace falta recargar; esperar a que aparezca el mensaje. No se vuelve a pedir la lista ni se crea nada.
  - La app no cambia lo escrito: el código se guarda tal cual (p. ej. «87») y el nombre sin transformar.
  - «Cancelar» cierra el diálogo sin hacer ninguna petición: la tabla sigue con las 19 filas iniciales más la de «Primera <timestamp>» (21 `row` contando la cabecera) y sin la fila «Segunda <timestamp>»; tras recargar, igual. Tras recargar, los refs del snapshot cambian de prefijo: volver a hacer snapshot o usar localizadores por rol.
  - Error provocado: al guardar con el código repetido, el back responde 400 y la consola muestra «Failed to load resource: the server responded with a status of 400 ()» → `erroresEsperados: [/400/]`. El fixture de errores solo mira los `console.error` y las respuestas 5xx, así que el 400 solo se declara por el `console.error`.
  - Aparte de ese 400 provocado, no hay ningún otro error en la consola ni otras respuestas 4xx/5xx (solo el log informativo «Angular is running in development mode»); tras recargar y tras borrar, la consola queda sin errores.
  - Para limpiar: el botón «Borrar Primera <timestamp>» (de la fila de «Primera <timestamp>») abre el diálogo «Borrar comunidad autónoma» (`alertdialog`, con el texto «¿Quieres borrar «Primera <timestamp>»?» y los botones «Cancelar» y «Aceptar»); `getByRole('alertdialog').getByRole('button', { name: 'Aceptar' })` borra (DELETE) y la fila desaparece. «Segunda <timestamp>» no existe, no hay nada que limpiar.
