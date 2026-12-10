---
description: Cómo se pasan los datos de un httpResource a la tabla o a una ficha con mlt-recurso, el contrato RecursoLectura, las columnas de acciones de mlt-tabla y de dónde salen los mensajes de error.
---

# mlt-recurso y mlt-tabla

Una página pide sus datos a `api/`, que le devuelve un `httpResource`, y lo pone dentro de `mlt-recurso`. Este se ocupa de la carga y los errores y pasa los datos al contenido; la página no escribe ni un `@if` de carga. Los componentes están en [shared/ui/componentes](/front/src/app/shared/ui/componentes); aquí va solo cómo encajan entre sí. Qué hace cada `mlt-*` y por qué existe, en [la arquitectura del front](arquitectura.md).

## Qué pinta mlt-recurso

`mlt-recurso` recibe el recurso en su input `recurso` y pinta, con `mlt-cargando`:

- La barra de progreso mientras `isLoading()`.
- Los mensajes de error si el recurso falla.
- El contenido cuando el recurso tiene valor. Durante una recarga (`reload()`) el contenido **se conserva** y la barra se ve encima, para que la tabla no desaparezca y vuelva.

El input no pide un `httpResource` concreto sino un **`RecursoLectura`**, la interfaz de [recurso.ts](/front/src/app/shared/ui/componentes/recurso/recurso.ts) con `isLoading`, `error`, `hasValue`, `value` y `reload`. Un `HttpResourceRef` la cumple tal cual y en los tests se puede pasar un objeto con esos cinco métodos.

## Cómo llegan los datos al contenido

De dos maneras, según qué haya dentro:

- **Una `mlt-tabla`**: recibe las filas sola. `mlt-recurso` proporciona el token `RECURSO_DATOS` y la tabla lo inyecta, así que no se le pasa nada. Si se le da el input `datos`, manda ese.

  ```html
  <mlt-recurso [recurso]="recursoListado">
    <mlt-tabla pulsable (filaPulsada)="abrir($event)">
      <mlt-columna campo="nombre" titulo="Nombre" destacada />
    </mlt-tabla>
  </mlt-recurso>
  ```

- **Cualquier otro contenido** (una ficha): un `<ng-template let-datos>` que cuelga directamente de `mlt-recurso`, que recibe el valor del recurso.

  ```html
  <mlt-recurso [recurso]="recursoFicha">
    <ng-template let-comunidad>
      <mlt-campo-lectura etiqueta="Nombre" [valor]="comunidad.nombre" />
    </ng-template>
  </mlt-recurso>
  ```

Si hay `ng-template`, se pinta ese; si no, el contenido normal.

`Tabla<T = any>` es genérica y **`any` por defecto**: dentro de un `mlt-recurso` la plantilla no conoce el tipo de las filas, y así `(filaPulsada)="abrir($event)"` acepta el método de la página con su tipo.

## Las columnas

Cada `<mlt-columna>` dice a la tabla un `campo` y un `titulo`; el campo admite rutas con puntos (`comunidadAutonoma.nombre`), y `destacada` y `secundaria` cambian el aspecto del texto. Con `pulsable` en la tabla, pulsar una fila (o Intro con el foco en ella) emite `filaPulsada` con la fila.

Una **columna de acciones** lleva el atributo `accion` y un `<ng-template let-fila>` hijo directo, que se pinta en cada fila con la fila como `fila`. Pulsar dentro de esa columna **no** emite `filaPulsada`, para que un botón de la fila no abra además la fila:

```html
<mlt-columna campo="acciones" titulo="" accion>
  <ng-template let-fila>
    <button class="c-boton" type="button" (click)="borrar(fila)">Borrar</button>
  </ng-template>
</mlt-columna>
```

## Los mensajes de error

Los mensajes que enseña `mlt-recurso` salen del cuerpo `{"mensajes": [...]}` de las respuestas de error del back ([la API](../comun/api.md)); si no hay conexión enseña «No se puede conectar con el servidor.» y, con cualquier otro error, «Ha ocurrido un error inesperado.».

`shared/ui/` no puede importar de `api/`, así que `mlt-recurso` lee ese cuerpo **por su forma** y no con `mensajesError()` de [api.ts](/front/src/app/api/api.ts), que hace lo mismo para el resto del front. Son dos copias: si cambia el formato de los errores del back, se cambian las dos, o la página le pasa a `mlt-recurso` otra función en su input `extraerMensajes`.
