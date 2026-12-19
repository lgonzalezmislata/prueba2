# Test 001 — Alta de una comunidad autónoma

## Initial state
- The app has no login.
- The app starts with 19 comunidades autónomas, from «01 Andalucía» to «19 Melilla».

## Steps
1. **When** they open the app.
2. **Then** they see the page «Comunidades autónomas» with the button «Nuevo» and a table with the columns «Código» and «Nombre».
3. **When** they look at the «Código» column to pick a code between 20 and 99 that is not in it (called `<free code>` from now on).
4. **Then** the table shows no row with `<free code>` and no row named «Alta <timestamp>».
5. **When** they press «Nuevo».
6. **Then** they see the dialog «Nueva comunidad autónoma» with the empty fields «Código» and «Nombre» and the buttons «Cancelar» and «Guardar».
7. **When** they type `<free code>` in «Código» and «Alta <timestamp>» in «Nombre» and press «Guardar».
8. **Then** the dialog closes and the table shows a row with `<free code>` in «Código» and «Alta <timestamp>» in «Nombre».
9. **When** they reload the page and press the row «Alta <timestamp>».
10. **Then** they see the dialog «Comunidad autónoma» with `<free code>` as «Código» and «Alta <timestamp>» as «Nombre».

## Expected result
- After reloading, the table shows a row with `<free code>` in «Código» and «Alta <timestamp>» in «Nombre».
- After reloading, the dialog «Comunidad autónoma» of that row shows `<free code>` as «Código» and «Alta <timestamp>» as «Nombre».

# Test 002 — Editar el nombre de una comunidad autónoma desde el detalle

## Initial state
- The app has no login.
- The app starts with 19 comunidades autónomas, from «01 Andalucía» to «19 Melilla».

## Steps
1. **When** they open the app.
2. **Then** they see the page «Comunidades autónomas» with the button «Nuevo» and a table with the columns «Código» and «Nombre».
3. **When** they look at the «Código» column to pick a code between 20 and 99 that is not in it (called `<free code>` from now on).
4. **Then** the table shows no row with `<free code>` and no row named «Original <timestamp>» or «Editada <timestamp>».
5. **When** they press «Nuevo», type `<free code>` in «Código» and «Original <timestamp>» in «Nombre» and press «Guardar».
6. **Then** the dialog closes and the table shows a row with `<free code>` in «Código» and «Original <timestamp>» in «Nombre».
7. **When** they press the row «Original <timestamp>».
8. **Then** they see the dialog «Comunidad autónoma» with `<free code>` as «Código» and «Original <timestamp>» as «Nombre», and the buttons «Cerrar» and «Editar».
9. **When** they press «Editar».
10. **Then** they see the field «Código» with `<free code>`, which they cannot edit, the field «Nombre» with «Original <timestamp>» and the buttons «Cancelar» and «Guardar».
11. **When** they replace the «Nombre» with «Editada <timestamp>» and press «Guardar».
12. **Then** the dialog closes and the table shows a row with `<free code>` in «Código» and «Editada <timestamp>» in «Nombre», and no row named «Original <timestamp>».

## Expected result
- After reloading, the table shows a row with `<free code>` in «Código» and «Editada <timestamp>» in «Nombre».
- After reloading, the table shows no row named «Original <timestamp>».
- After reloading, the dialog «Comunidad autónoma» of that row shows `<free code>` as «Código» and «Editada <timestamp>» as «Nombre».

# Test 003 — Borrar una comunidad autónoma con confirmación

## Initial state
- The app has no login.
- The app starts with 19 comunidades autónomas, from «01 Andalucía» to «19 Melilla».

## Steps
1. **When** they open the app.
2. **Then** they see the page «Comunidades autónomas» with the button «Nuevo» and a table with the columns «Código» and «Nombre».
3. **When** they look at the «Código» column to pick a code between 20 and 99 that is not in it (called `<free code>` from now on).
4. **Then** the table shows no row with `<free code>` and no row named «Para borrar <timestamp>».
5. **When** they press «Nuevo», type `<free code>` in «Código» and «Para borrar <timestamp>» in «Nombre» and press «Guardar».
6. **Then** the dialog closes and the table shows a row with `<free code>` in «Código» and «Para borrar <timestamp>» in «Nombre».
7. **When** they press the button «Borrar Para borrar <timestamp>» of that row.
8. **Then** they see the dialog «Borrar comunidad autónoma» with the text «¿Quieres borrar «Para borrar <timestamp>»?» and the buttons «Cancelar» and «Aceptar».
9. **When** they press «Cancelar».
10. **Then** the dialog closes and the table still shows the row «Para borrar <timestamp>».
11. **When** they reload the page.
12. **Then** the table still shows a row with `<free code>` in «Código» and «Para borrar <timestamp>» in «Nombre».
13. **When** they press the button «Borrar Para borrar <timestamp>» of that row and press «Aceptar».
14. **Then** the dialog closes and the table no longer shows the row «Para borrar <timestamp>».

## Expected result
- After pressing «Cancelar» and reloading, the table still shows the row with `<free code>` and «Para borrar <timestamp>».
- After pressing «Aceptar» and reloading, the table shows no row with `<free code>` and no row named «Para borrar <timestamp>».

# Test 004 — Código mal formado al crear una comunidad autónoma

## Initial state
- The app has no login.
- The app starts with 19 comunidades autónomas, from «01 Andalucía» to «19 Melilla».

## Steps
1. **When** they open the app.
2. **Then** they see the page «Comunidades autónomas» with the button «Nuevo» and a table with the columns «Código» and «Nombre», and the table shows no row named «Rechazada <timestamp>».
3. **When** they press «Nuevo».
4. **Then** they see the dialog «Nueva comunidad autónoma» with the empty fields «Código» and «Nombre» and the buttons «Cancelar» and «Guardar».
5. **When** they type «1» in «Código» and «Rechazada <timestamp>» in «Nombre» and press «Guardar».
6. **Then** the dialog stays open and shows the message «El código debe tener exactamente 2 dígitos.». The test provokes this validation error on purpose: the app rejects the code and the browser console shows a failed request (HTTP 400), which is expected.
7. **When** they press «Cancelar».
8. **Then** the dialog closes and the table shows no row named «Rechazada <timestamp>».

## Expected result
- After reloading, the table shows no row named «Rechazada <timestamp>».

# Test 005 — Código repetido al crear una comunidad autónoma

## Initial state
- The app has no login.
- The app starts with 19 comunidades autónomas, from «01 Andalucía» to «19 Melilla».

## Steps
1. **When** they open the app.
2. **Then** they see the page «Comunidades autónomas» with the button «Nuevo» and a table with the columns «Código» and «Nombre».
3. **When** they look at the «Código» column to pick a code between 20 and 99 that is not in it (called `<free code>` from now on).
4. **Then** the table shows no row with `<free code>` and no row named «Primera <timestamp>» or «Segunda <timestamp>».
5. **When** they press «Nuevo», type `<free code>` in «Código» and «Primera <timestamp>» in «Nombre» and press «Guardar».
6. **Then** the dialog closes and the table shows a row with `<free code>` in «Código» and «Primera <timestamp>» in «Nombre».
7. **When** they press «Nuevo», type `<free code>` in «Código» and «Segunda <timestamp>» in «Nombre» and press «Guardar».
8. **Then** the dialog stays open and shows the message «Ya existe una comunidad autónoma con el código '<free code>'.». The test provokes this validation error on purpose: the app rejects the repeated code and the browser console shows a failed request (HTTP 400), which is expected.
9. **When** they press «Cancelar».
10. **Then** the dialog closes and the table shows no row named «Segunda <timestamp>», and the row with `<free code>` still has «Primera <timestamp>» as «Nombre».

## Expected result
- After reloading, the table shows a row with `<free code>` in «Código» and «Primera <timestamp>» in «Nombre».
- After reloading, the table shows no row named «Segunda <timestamp>».

# Not covered
- **Opening the page from the side menu («Comunidades autónomas»)**: the tests start from the app's own address, which already shows the page; the menu only leads to the same page.
- **Opening a comunidad with the keyboard (Enter on a row)**: it opens the same dialog «Comunidad autónoma» as pressing the row (Test 001 and Test 002); the tests only use the mouse.
- **Saving with an empty «Nombre»**: the form does not let them save; it is left for a later set of tests, as the 5 tests cover the main validations of the code.
- **«Cancelar» while editing a comunidad from its detail**: not tested; only the «Cancelar» of the creation (Test 004, Test 005) and of the deletion (Test 003) are.
- **Closing the dialogs without saving, with «Cerrar» or with the close icon of their header**: no data changes, so there is nothing to compare after reloading.
- **The deletion being rejected by the back**: today the deletion checks nothing more than that the comunidad exists, so the user cannot provoke that error from the screen.
