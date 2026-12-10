---
description: Los utility classes g-- que cambian una sola cosa con tokens y sus versiones responsivas.
---

# Globales

Los **modificadores globales** —prefijo `g--`— son clases que **se pueden usar con cualquier componente** y que **cambian una única cosa** usando [los tokens de sistema](tokens.md). En [BEM](bem.md) se vio que son el único tipo de clase que no pertenece a un bloque; aquí se ve qué clases hay, cómo se generan y cómo se hacen responsivas. Viven en `s06_global` —[un fichero por cada tipo de global](estructura-carpetas.md)—, y también las usan los bloques de [Layout](layout.md) para los detalles concretos de cada página.

## El problema que resuelven

Los tokens quitan los números mágicos del CSS, pero queda un caso: **personalizar una instancia concreta de un componente**, un solo botón de la página que tiene que ser más grande que los demás. La salida fácil es el `style` en el HTML:

```html
<button boton style="font-size:var(--mlt-sys-font-size-5);padding:var(--mlt-sys-padding-4)">Aceptar</button>
```

El `style` tiene dos problemas:

- **Es tedioso de escribir**: cada personalización repite el `var(--mlt-sys-…)` completo en el HTML.
- **No permite valores responsivos**: un `style` vale igual para todas las resoluciones; no hay manera de decir «este tamaño en el móvil y este otro a partir de tablet».

La solución es sacar ese CSS del HTML y meterlo en clases, las *utility classes*:

```html
<button boton class="g--font-size-5 g--padding-4">Aceptar</button>
```

```scss
.g--font-size-5 {
  font-size: var(--mlt-sys-font-size-5) !important;
}
.g--padding-4 {
  padding: var(--mlt-sys-padding-4) !important;
}
```

Cada clase lleva `!important` para **ganar al CSS del propio componente**: la clase global se aplica desde fuera y tiene que poder sobreescribir lo que el componente decida. Como el CSS está ahora en clases con sufijo, **sí puede haber versiones responsivas** —más abajo se ve cómo—. La filosofía es la de [Tailwind CSS](https://tailwindcss.com/), un framework hecho solo de *utility classes*, o la [Utility API](https://getbootstrap.com/docs/5.3/utilities/api/) de [Bootstrap](https://getbootstrap.com/), que las añadió a un framework de componentes.

Cada global cambia **una sola cosa** y **nada más**: ni colores ni tamaños que no sean el suyo. Combinándolas se logra mucha versatilidad, pero **sin excesos**: si la misma combinación de globales se repite por media aplicación, lo que falta es un componente o un modificador, no más globales.

## Qué clases hay

Hay un grupo de globales por cada tipo de valor del sistema. Por ejemplo, para los espaciados, con `$margins` de 0 a 10:

- **Propiedad completa**: `g--margin-0`…`g--margin-10`, los cuatro lados a la vez.
- **Horizontal / vertical**: `g--margin-horizontal-0` pone `margin-left` y `margin-right`; `g--margin-vertical-0`, `margin-top` y `margin-bottom`.
- **Por lado**: `g--margin-top-0`, `-bottom-`, `-left-` y `-right-`.

```css
.g--margin-4 {
  margin: var(--mlt-sys-margin-4) !important;
}

.g--margin-horizontal-4 {
  margin-left: var(--mlt-sys-margin-4) !important;
  margin-right: var(--mlt-sys-margin-4) !important;
}

.g--margin-top-4 {
  margin-top: var(--mlt-sys-margin-4) !important;
}
```

Y lo mismo con los paddings (`g--padding-N`, `g--padding-horizontal-N`, `g--padding-vertical-N`, `g--padding-top-N`…). Otros grupos: tamaños de letra (`g--font-size-1`…`g--font-size-11`), fuentes (`g--font-sans-serif`, `g--font-serif`, `g--font-monospace`) y colores (`g--color-principal-5`, `g--background-color-azul-5`, `g--border-color-peligroso-3`…, para todas las gamas de `$colores`, los semánticos y sus tonos).

El número final es **el índice del token**: `g--font-size-5` no son «5 píxeles», es el token `--mlt-sys-font-size-5`. Así las clases no conocen valores, solo nombres de tokens, y cambiar el tema no rompe ninguna global.

## Generándolas con SASS

Todas las globales son iguales cambiando el número, así que **no se escriben a mano: las generan bucles SASS** desde los mapas y listas de `s01_utilities/_variables.scss` (`$font-sizes`, `$margins`, `$paddings`, `$colores`, `$fuentes`…). Sin bucles habría cientos de clases copiadas y pegadas, con su errata segura; con bucles, cada grupo se escribe una vez:

```scss
// En un fichero de s06_global, con las variables de _variables.scss
@use "sass:list";
@use "sass:map";

@for $i from 1 through list.length($font-sizes) {
  .g--font-size-#{$i} {
    font-size: var(--mlt-sys-font-size-#{$i}) !important;
  }
}

@for $i from 0 through list.length($margins) - 1 {
  .g--margin-#{$i} {
    margin: var(--mlt-sys-margin-#{$i}) !important;
  }
  .g--margin-horizontal-#{$i} {
    margin-left: var(--mlt-sys-margin-#{$i}) !important;
    margin-right: var(--mlt-sys-margin-#{$i}) !important;
  }
  .g--margin-vertical-#{$i} {
    margin-top: var(--mlt-sys-margin-#{$i}) !important;
    margin-bottom: var(--mlt-sys-margin-#{$i}) !important;
  }

  @each $lado in (top, bottom, left, right) {
    .g--margin-#{$lado}-#{$i} {
      margin-#{$lado}: var(--mlt-sys-margin-#{$i}) !important;
    }
  }
}
```

Los detalles de los bucles:

- **`@for $i from 1 through`**: los tamaños de letra empiezan en 1 (`g--font-size-1`).
- **`@for $i from 0 through list.length($margins) - 1`**: los márgenes empiezan en 0 (el token `--mlt-sys-margin-0`), así que el bucle llega hasta la longitud menos uno.
- **`@each $lado in (top, bottom, left, right)`**: las cuatro clases de cada lado salen del mismo código.

Los paddings se generan igual que los márgenes, y los colores con el mismo patrón de `@each` sobre `$colores` y `$colores-semanticos` que genera [los tokens](tokens.md). Cada tipo de global vive en su fichero de `s06_global` —`_g-tipografia.scss`, `_g-espaciado.scss`, `_g-color.scss`…—, y añadir un valor nuevo al sistema es añadirlo a su mapa: las clases aparecen solas.

## Globales responsivas

Una global puede cambiar de valor según el tamaño de pantalla: para cada breakpoint se crea **la misma clase con un sufijo**, dentro de su media query. Los sufijos son **`@tablet`**, **`@desktop`** y **`@fulldesktop`**, con los anchos mínimos del mapa `$breakpoints` de `_variables.scss` —576px, 768px y 992px—:

```scss
$breakpoints: (
  'tablet': 576px,
  'desktop': 768px,
  'fulldesktop': 992px
);
```

```css
@media (min-width: 992px) {
  .g--font-size-8\@fulldesktop {
    font-size: var(--mlt-sys-font-size-8) !important;
  }
}
```

En el HTML se ponen la base y las versiones por resolución que hagan falta:

```html
<p class="g--font-size-4 g--font-size-8@fulldesktop">Hola mundo</p>
```

Por defecto el texto vale `--mlt-sys-font-size-4` (16px) y, a partir de 992px, la media query lo sube a `--mlt-sys-font-size-8` (24px). **La base siempre en el HTML**: los sufijos solo cambian lo que difiere en cada resolución.

Dos reglas del CSS final que conviene no olvidar:

- **Las versiones con sufijo van siempre después de las base.** Las dos llevan `!important`, así que decide el orden del CSS: si la `@fulldesktop` se genera antes que la base, gana la base y el sufijo no hace nada. Por eso cada fichero de `s06_global` genera primero las base y después las responsivas.
- **`@` se escapa en el nombre de la clase** —`.g--font-size-8\@fulldesktop`—, igual que en el CSS plano.

También las generan bucles, con un `@each` sobre el mapa `$breakpoints`:

```scss
@each $nombre, $ancho in $breakpoints {
  @media (min-width: $ancho) {
    @for $i from 1 through list.length($font-sizes) {
      .g--font-size-#{$i}\@#{$nombre} {
        font-size: var(--mlt-sys-font-size-#{$i}) !important;
      }
    }
  }
}
```

Añadir un breakpoint nuevo es añadirlo al mapa `$breakpoints`: todas las globales ganan su versión con ese sufijo sin tocar más código. Es la misma idea de [los tokens](tokens.md): el sistema se cambia en `_variables.scss` y el resto se regenera solo.

## Las cuatro técnicas responsivas

En [CSS: Responsivo](https://logongas.es/doku.php?id=clase:daw:diw:css-responsivo) se vieron varias formas de hacer responsivo un componente. Junto con los globales responsivos, son cuatro, según **quién decide** —el propio componente o quien lo usa— y **cómo se adapta** —de forma fluida o por tamaños—:

|  | Interno | Externo |
| --- | --- | --- |
| **Fluido** | El componente decide cómo hacerse responsivo, de forma fluida al tamaño del dispositivo. | Quien usa el componente decide, de forma fluida al tamaño del dispositivo. |
| **Escalonado** | El componente decide cómo hacerse responsivo, solo para diversos tamaños de pantalla. | Quien usa el componente decide, solo para diversos tamaños de pantalla. |

Un ejemplo de cada una:

- **Interno/Fluido**: unidades `vw` o `clamp()` dentro del propio componente, o una tabla que se le pone scroll. El componente se adapta solo, nadie le dice nada:

  ```scss
  .titulo {
    font-size: 10vw;
  }
  ```

- **Interno/Escalonado**: el componente lleva sus propias media queries. Es lo que hace un menú responsivo con hamburguesa —él mismo se cambia de aspecto al llegar al breakpoint—:

  ```scss
  .titulo {
    font-size: 40px;
  }

  @media (min-width: 768px) {
    .titulo {
      font-size: 55px;
    }
  }
  ```

- **Externo/Fluido**: quien usa el componente le da un ancho que se adapta, con globales de `min-width` y `max-width` en las columnas de una tabla. Se usa muy poco.

- **Externo/Escalonado**: quien usa el componente elige sus valores por resolución con los sufijos `@tablet`, `@desktop`, `@fulldesktop`:

  ```html
  <p class="g--font-size-4 g--font-size-8@tablet">Hola mundo</p>
  ```

La técnica **normal es Externo/Escalonado** —es la que usan Tailwind y Bootstrap, y la de este sistema—: el componente no sabe dónde va a acabar, y es quien lo coloca en cada página quien decide cómo se adapta, combinando la base con los sufijos que necesite.

---

Fuentes:

- [DIW · Sistema de diseño: Globales](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-globales)
