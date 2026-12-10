---
description: BEM, bloques, elementos y modificadores con los prefijos c-, l- y el modificador global g--.
---

# BEM

BEM es la arquitectura CSS que decide **cómo se nombran las clases**: toda clase del proyecto es de uno de tres tipos —**B**loque, **E**lemento o **M**odificador— y el nombre lo dice sin abrir el fichero. Lo que cada clase hace con sus valores (colores, tamaños, espaciados) no va aquí: eso lo ponen [los tokens](tokens.md). Dónde va el fichero de cada bloque está en [la estructura de carpetas](estructura-carpetas.md).

## Bloque, Elemento y Modificador

Un **bloque** es un componente u objeto de la página: un panel, un botón, un menú, una página entera. Un **elemento** es una parte de un bloque que solo tiene sentido dentro de él (las pestañas de un menú, el título de un panel). Un **modificador** cambia el aspecto de un bloque o de un elemento concreto.

| Tipo | Nombre | Ejemplo |
| --- | --- | --- |
| **Bloque** componente visual | `c-` + nombre | `.c-panel`, `.c-boton` |
| **Bloque** de layout | `l-` + nombre | `.l-page`, `.l-columns` |
| **Elemento** | `bloque__elemento` | `.c-panel__titulo` |
| **Modificador** de bloque | `bloque--modificador` | `.c-panel--warning` |
| **Modificador** de elemento | `bloque__elemento--modificador` | `.c-panel__titulo--warning` |

El nombre de un elemento **lleva siempre el nombre del bloque** y el separador `__` (dos guiones bajos); no se puede abreviar de otra manera. Igual que el modificador se separa del bloque o elemento al que pertenece con `--` (dos guiones). Un bloque puede contener otro bloque —el `c-menu` dentro de la cabecera de la página—, pero el `<p>` que hay dentro de un `c-panel` no es un elemento del panel: es otro bloque que se mete dentro.

Por ejemplo, un panel con título y contenido:

```html
<div class="c-panel">
    <div class="c-panel__titulo">Cabecera</div>
    <div class="c-panel__contenido">
        <p>Contenido</p>
        <p>Mas contenido</p>
    </div>
</div>
```

Y si el panel puede avisar de algo, se le añade el modificador `warning` a cada clase que cambia:

```html
<div class="c-panel c-panel--warning">
    <div class="c-panel__titulo c-panel__titulo--warning">Cabecera</div>
    <div class="c-panel__contenido c-panel__contenido--warning">
        <p>Contenido</p>
        <p>Mas contenido</p>
    </div>
</div>
```

## Los prefijos y el modificador global

Los bloques llevan delante un prefijo que dice para qué sirven:

- **`c-`**: bloques que son **componentes visuales**, como paneles, botones o menús. Un componente visual también coloca sus elementos, pero no se dedica en exclusiva a colocar cosas.
- **`l-`**: bloques de **layout**, el tipo de bloque que **solo se dedica a indicar cómo se colocan otros bloques dentro de él**: sirve para organizar los `div` de la página. Sus reglas y sus bloques (`l-flex`, `l-columns`) están en [Layout](layout.md).

Y dentro de los modificadores hay uno especial, el **modificador global**, que empieza por **`g--`** (la letra `g` y **dos guiones**): es el único modificador que **se puede usar con cualquier componente**, sea cual sea su bloque. Sirve para lo que se repite en todos los componentes —márgenes, paddings, tamaños de letra, colores—, y así no hace falta tener el mismo modificador definido en cada componente:

```html
<form class="c-form g--margin-4 g--margin-bottom-6">
```

Se generan con bucles SASS desde las variables del sistema; qué clases hay y cómo se hacen está en [Globales](globales.md).

## Las reglas

1. **En cada tag solo puede haber una clase de bloque o de elemento.** El resto de clases del tag, si las hay, son modificadores (del propio bloque o elemento, como `c-panel--warning`) o globales (como `g--margin-4`).
2. **Las clases de elemento siempre van en un tag que está dentro de otro tag de tipo bloque.** Un `c-panel__titulo` no puede existir fuera de un `c-panel`.
3. **Un bloque o elemento puede tener más clases, pero solo modificadores suyos**: los modificadores son del bloque o elemento al que pertenecen y no se comparten entre componentes —para eso están los globales `g--`.

Una página con todo junto:

```html
<body class="c-body">
    <div class="l-page">
        <div class="l-page__area-header">
            <img class="c-logo">
            <div class="c-menu">
                <div class="c-menu__item">Nuevo</div>
                <div class="c-menu__item c-menu__item--active">Editar</div>
                <div class="c-menu__item c-menu__item--disable">Borrar</div>
            </div>
        </div>
        <div class="l-page__area-body">
            <form class="c-form g--margin-4 g--margin-bottom-6">
                <input class="c-input">
                <button class="c-boton c-boton--funcion-normal c-boton--importancia-primaria">Guardar</button>
            </form>
        </div>
    </div>
</body>
```

Hay bloques de componente (`c-body`, `c-logo`, `c-menu` con su `c-menu__item`, `c-form`, `c-input`, `c-boton`), bloques de layout (`l-page` con sus áreas `l-page__area-header` y `l-page__area-body`), modificadores de elemento (`c-menu__item--active`) y de bloque (`c-boton--funcion-normal`), y modificadores globales (`g--margin-4`, `g--margin-bottom-6`).

## BEM con SASS

Sin SASS, el CSS del panel repite `c-panel` en cada clase: `.c-panel`, `.c-panel__titulo`, `.c-panel--warning`, `.c-panel__titulo--warning`… El selector padre `&` de SASS lo evita: **un fichero por bloque** —`s04_components/_c-panel.scss` o `s05_layouts/_l-page.scss`— y **dentro un único `.c-xxx { }`** con todos sus elementos y modificadores anidados, de forma que el nombre del bloque se escribe una sola vez y todo el bloque queda junto:

```scss
.c-panel {
  border: 1px solid #c0c0c0;
  border-radius: 6px;

  &--warning {
    border-color: #ed8936;
  }

  &__titulo {
    padding: 8px;
    font-weight: bold;
    color: #ffffff;
    background-color: #0056b8;

    &--warning {
      background-color: #ed8936;
    }
  }

  &__contenido {
    padding: 8px;

    &--warning {
      background-color: #fef5e6;
    }
  }
}
```

## Los peligros de BEM

### Nombrar el contenido

Cuando no se sabe cómo llamar a algo, se acaba poniendo el nombre de lo que pone dentro, y el componente queda atado a ese contenido. El panel de control de una tienda muestra un número grande con un texto debajo, y lo fácil es llamarlo por lo que dice:

```html
<div class="c-ventas">
  <span class="c-ventas__euros">12.340 €</span>
  <span class="c-ventas__mes">Ventas de octubre</span>
</div>
```

Funciona hasta que hay que mostrar los clientes nuevos con el mismo aspecto: si se reutiliza `c-ventas`, los nombres mienten —ni son ventas, ni son euros, ni es un mes—; y si se crea `c-clientes`, se duplica el mismo CSS con otro nombre. Lo que hay en la pantalla no son unas ventas: **es un dato, un valor grande con su etiqueta**, y ese es el nombre del componente:

```html
<div class="c-dato">
  <span class="c-dato__valor">12.340 €</span>
  <span class="c-dato__etiqueta">Ventas de octubre</span>
</div>

<div class="c-dato">
  <span class="c-dato__valor">87</span>
  <span class="c-dato__etiqueta">Clientes nuevos</span>
</div>
```

La prueba: antes de dar por bueno un nombre, **cambia mentalmente el texto por otro**. Si la clase deja de tener sentido, está nombrando el contenido y no el componente.

### Dos elementos que son el mismo

El otro error es crear dos elementos para cosas que solo se diferencian en un detalle. Una ficha con el nombre y los apellidos de una persona, iguales salvo por el color:

```scss
.c-ficha {
  &__nombre {
    font-family: "Open Sans", Arial, sans-serif;
    font-size: 18px;
    color: #0056b8;
  }

  &__apellidos {
    font-family: "Open Sans", Arial, sans-serif;
    font-size: 18px;
    color: #6e6e6e;
  }
}
```

La fuente y el tamaño están repetidos: si cambia el tamaño hay que tocarlo en dos sitios y es fácil que acaben siendo distintos. En realidad **es un solo elemento con un modificador** que cambia únicamente el color, y todo lo demás se comparte:

```html
<div class="c-ficha">
  <span class="c-ficha__titulo">Ana</span>
  <span class="c-ficha__titulo c-ficha__titulo--secundario">García López</span>
</div>
```

```scss
.c-ficha {
  &__titulo {
    font-family: "Open Sans", Arial, sans-serif;
    font-size: 18px;
    color: #0056b8;

    &--secundario {
      color: #6e6e6e;
    }
  }
}
```

La regla: **si dos elementos comparten casi todo su CSS, son el mismo elemento con un modificador**.

---

Fuentes:

- [DIW · Sistema de diseño: BEM](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-bem)
