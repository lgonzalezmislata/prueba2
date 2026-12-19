# Código mal formado al crear una comunidad autónoma Test Plan

## Application Overview

Test 004 de `/agents_plans/20261219-005341-0-test-e2e-comunidades/spec/spec.test-e2e.md` («Código mal formado al crear una comunidad autónoma»).
La app no tiene login y arranca con 19 comunidades (de «01 Andalucía» a «19 Melilla»). El test pulsa «Nuevo», escribe el
código «1» (un solo dígito) y un nombre, pulsa «Guardar», comprueba que el diálogo sigue abierto con el mensaje de error del
código, pulsa «Cancelar» y comprueba que no se ha creado ninguna fila (tampoco tras recargar).

## Test Scenarios

### 1. Comunidades autónomas

**Seed:** `front/e2e/seed.spec.ts`

#### 1.1. test-004-codigo-mal-formado

**File:** `front/e2e/comunidades-autonomas/test-004-codigo-mal-formado.spec.ts`

**Steps:**
  1. Abrir la aplicación (`/`)
    - expect: se ve el encabezado «Comunidades autónomas» (heading, nivel 1), el botón «Nuevo» y una tabla con las columnas «Código» y «Nombre» (columnheader)
    - expect: la tabla no tiene ninguna fila con «Rechazada <timestamp>»
  2. Pulsar el botón «Nuevo»
    - expect: se abre el diálogo «Nueva comunidad autónoma» (dialog) con los campos «Código» y «Nombre» (textbox) vacíos y los botones «Cancelar» y «Guardar»
  3. Escribir «1» en «Código» y «Rechazada <timestamp>» en «Nombre» y pulsar «Guardar»
    - expect: el diálogo «Nueva comunidad autónoma» sigue abierto y muestra el mensaje «El código debe tener exactamente 2 dígitos.» (un `alert` con un `listitem` con ese texto)
  4. Pulsar «Cancelar»
    - expect: el diálogo se cierra y la tabla no muestra ninguna fila con «Rechazada <timestamp>»
  5. Recargar la página
    - expect: la tabla no muestra ninguna fila con «Rechazada <timestamp>»

**Notes:**
  - Los textbox «Código» y «Nombre» tienen nombre accesible estable (con un asterisco `aria-hidden` de obligatorio); dentro del diálogo, `getByRole('dialog').getByRole('textbox', { name: 'Código' })` y `getByRole('dialog').getByRole('textbox', { name: 'Nombre' })` dan 1 elemento cada uno. Los botones del diálogo son «Cancelar» y «Guardar» (también hay un icono «Cerrar» en el encabezado).
  - Al pulsar «Guardar» con «1» la app hace POST a `/comunidades-autonomas` y el back responde 400 (la validación es del back, no del formulario): el diálogo sigue abierto con los datos escritos y el mensaje «El código debe tener exactamente 2 dígitos.» aparece en un `alert` con un `listitem`. No hace falta recargar; esperar a que aparezca el mensaje. No se vuelve a pedir la lista ni se crea nada.
  - La app no cambia lo escrito: tras el error, «Código» sigue mostrando «1» y «Nombre» «Rechazada <timestamp>».
  - «Cancelar» cierra el diálogo sin hacer ninguna petición: la tabla sigue con las 19 filas iniciales (20 `row` contando la cabecera) y sin la fila «Rechazada <timestamp>»; tras recargar, igual.
  - Tras recargar, los refs del snapshot cambian: volver a hacer snapshot o usar localizadores por rol. La consola tras recargar queda sin errores.
  - Error provocado: al guardar con el código «1», el back responde 400 y la consola muestra «Failed to load resource: the server responded with a status of 400 ()» → `erroresEsperados: [/400/]`. El fixture de errores solo mira los `console.error` y las respuestas 5xx, así que el 400 solo se declara por el `console.error`.
  - Aparte de ese 400 provocado, no hay ningún otro error en la consola ni otras respuestas 4xx/5xx (solo el log informativo «Angular is running in development mode»).
  - Para limpiar: no hace falta, el test no crea nada (la comunidad se rechaza).
