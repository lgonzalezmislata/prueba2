---
description: Decisiones de la arquitectura del front y por qué.
---

# ADR del front

Las decisiones de arquitectura que toma el front, con su contexto, las alternativas que se descartaron y sus consecuencias. Cómo queda la arquitectura resultante está en [la arquitectura del front](arquitectura.md).

## ADR-01 · Los componentes los pone Angular Material, y los mlt-* solo cuando aportan

### Contexto

El front (Angular + Angular Material) tiene que pintar tablas, tarjetas, campos de formulario, menús o diálogos. Programar esos componentes propios duplica lo que Material ya ofrece y obliga a mantener dos APIs para lo mismo: la de Material por dentro y la propia por fuera. Pero tampoco conviene envolver cada componente de Material en uno propio sin más: una capa que no aporta nada es una capa más que mantener y que leer.

### Decisión

**Los componentes los pone Angular Material**: en las plantillas se usan los `mat-*` directamente. Se crea un componente propio (`mlt-*`, en `shared/ui/componentes/`) solo cuando:

- **Material no lo tiene**: el título de una página, un texto, los mensajes de error o un campo de solo lectura (`mlt-titulo`, `mlt-texto`, `mlt-mensajes`, `mlt-campo-lectura`).
- **El mismo código de Material se repite en muchas páginas**: la tabla, la tarjeta, el campo de edición, la carga o el marco del diálogo (`mlt-tabla`, `mlt-tarjeta`, `mlt-campo-edicion`, `mlt-cargando`, `mlt-recurso`, `mlt-dialogo`). El criterio es que envolverlo quita trabajo, como `mlt-tabla`, que convierte un `matColumnDef` por columna en una línea por columna.

### Alternativas descartadas

- **Un componente propio por cada componente de Material** (un `mlt-icono` que por dentro sea un `mat-icon`): no aporta nada —esconde la API de Material sin facilitar su uso— y multiplica el código que mantener: cada componente nuevo de Material tendría su envoltorio, su test y su documentación para seguir haciendo lo mismo.

### Consecuencias

- `shared/ui/componentes/` queda **casi vacía**: solo hay `mlt-*` donde Material no llega o donde se quita repetición.
- En las plantillas de `features/` casi no aparecen etiquetas de Material: solo `mat-icon` y `mat-progress-bar`; todo lo demás llega ya envuelto en un `mlt-*`.
- El conocimiento de Material se concentra en `shared/`: una página solo compone `mlt-*` y no sabe qué componente de Material hay debajo, así que cambiar ese componente no toca las páginas.

## ADR-02 · Las pantallas de mantenimiento siguen el patrón listado + diálogo modal

### Contexto

Una pantalla de mantenimiento (ver, crear, modificar y borrar los elementos de una lista) tiene que decidir dónde van el detalle y el formulario: en páginas propias del router o en una ventana modal encima del listado. La primera es la de las comunidades autónomas, y las siguientes (provincias, municipios) tienen el mismo problema.

### Decisión

Cada funcionalidad de mantenimiento tiene **una sola página, el listado**, y todo lo demás ocurre sin salir de ella:

- **El listado**: una tabla con `mlt-recurso` y `mlt-tabla pulsable`, un botón «Nueva comunidad» y, en cada fila, un botón de borrar. Borrar pide confirmación con `DialogoConfirmarService` y, al terminar, la página recarga el recurso para que la tabla refleje el cambio. Si el borrado falla, los mensajes del back salen en un `mlt-mensajes` de la página.
- **Un único diálogo de dos modos, lectura y edición**, para el detalle, crear y editar. Pulsar una fila lo abre en lectura, con «Cerrar» y «Editar»; «Editar» pasa a edición dentro de la misma ventana y «Cancelar» vuelve a la lectura. «Nueva comunidad» lo abre directamente en edición. El diálogo guarda él mismo con el servicio de `api/`, y si el back rechaza los datos **no se cierra** y enseña sus mensajes con `mlt-mensajes`.
- **El diálogo solo se abre desde su servicio** (como dice [Los diálogos](dialogos.md)), que devuelve el elemento guardado o `null` si se cierra sin guardar; el listado recarga solo cuando recibe un elemento. Como conoce el modelo, vive en `features/<funcionalidad>/dialogos/`.

### Alternativas descartadas

- **El formulario en una página propia** (una ruta `:id` con su página, como en los ejemplos de [la arquitectura del front](arquitectura.md)): obliga a salir del listado para ver o editar un elemento y añade una ruta y una página por funcionalidad.
- **Dos diálogos separados**, uno de detalle en solo lectura y otro de formulario: con un único diálogo de dos modos el detalle y la edición comparten ventana y el paso de uno a otro no cierra y vuelve a abrir.

### Consecuencias

- Provincias y municipios repetirán el patrón: un listado, un diálogo con dos modos y su servicio.
- Las URL de la app solo llevan al listado de cada funcionalidad (`/comunidades-autonomas`), sin rutas de formulario ni de detalle: no se puede enlazar a un elemento concreto.
- Al crear o modificar, la petición la hace el diálogo y la página solo recarga el listado; el borrado, en cambio, lo hace la propia página.

---

Fuentes:

- [DIW · Angular: Estructura de carpetas](https://logongas.es/doku.php?id=clase:daw:diw:angular-estructura-carpetas)
