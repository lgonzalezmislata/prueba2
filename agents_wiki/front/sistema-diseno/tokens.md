---
description: Tokens de sistema --mlt-sys-*, tokens de diseño por componente y estado privado, y quién cambia a quién.
---

# Tokens

Los tokens son **los valores del sistema**: colores, fuentes, tamaños, espaciados… En [BEM](bem.md) se vio cómo se nombran las clases; aquí se decide de dónde sacan sus valores esas clases, y la regla es que **nunca llevan números mágicos ni `style` en el HTML**: todo valor pasa antes por un token. Es lo mismo que hace Angular Material con sus `--mat-sys-*`, pero hecho por nosotros; cómo se aplica a Material está en [Personalizando Material](material-tokens.md).

Hay dos tipos de tokens y una pieza más que no lo es:

- **Tokens de sistema** (`--mlt-sys-*`): variables CSS globales que usan todos los componentes.
- **Tokens de diseño** (`--<componente>-*`): variables CSS públicas de cada componente, como `--boton-color-peligrosa`.
- **Estado privado** (`--<componente>-privateState-*`): variables que no son tokens sino CSS que el componente necesita para funcionar y que al diseñador no le interesa.

## Números mágicos

El problema que resuelven: un botón con los valores puestos directamente en las propiedades.

```scss
.boton {
  font-family: sans-serif;
  font-size: 16px;
  padding: 6px;

  border-radius: 6px;
  border-width: 1px;
  border-style: solid;

  display: inline-block;
  cursor: pointer;
  text-decoration: none;

  border-color: #0056b8;
  background-color: #0056b8;
  color: #ffffff;
}
```

Cada `16px` o `#0056b8` es un *número mágico*: un valor sin controlar que no limita las opciones —cada componente puede inventarse el suyo— y que no permite temas —cambiar el color del sistema es cazar hex por todo el CSS—. La solución son variables CSS: los tokens.

## Tokens de sistema

Son **variables CSS globales** definidas en el `:root` con **todos los valores que se pueden usar**: colores, fuentes, tamaños, márgenes… Así las opciones quedan limitadas a esa lista. El prefijo es **`mlt-sys`**: `mlt` es de nuestro framework (igual que `mat` es de Angular Material) y `sys` dice que se usan en todo el sistema, porque afectan a todos los componentes —`--mat-sys-secondary` en Material es aquí `--mlt-sys-color-alternativo-5`.

Los colores van en dos grupos:

- **Colores** (`--mlt-sys-color-azul-*`, `-rojo-*`, `-gris-*`, `-verde-*`…): con el **nombre de cómo son**. Cada gama va del tono más oscuro al más claro (`-1` a `-9`) y **son los que tienen el valor**.
- **Colores semánticos** (`--mlt-sys-color-principal-*`, `-alternativo-*` y `-peligroso-*`): con el **nombre de para qué se usan**. No tienen valor propio: **cada tono apunta al mismo tono de una gama** —`--mlt-sys-color-principal-5: var(--mlt-sys-color-azul-5)`—.

Los componentes usan los semánticos: **el botón es `principal`, no `azul`**. Así, si mañana el principal es verde, se cambia el token para que apunte a la gama verde y cambian todos los componentes a la vez.

```css
:root {
  /* Colores: con el nombre de cómo son */
  --mlt-sys-color-gris-1: #171717;
  /* ... hasta el -9, y lo mismo con blanco, rojo, naranja, verde, azul y amarillo */
  --mlt-sys-color-azul-5: #2B7FFF;

  /* Colores semánticos: con el nombre de para qué se usan */
  --mlt-sys-color-principal-5: var(--mlt-sys-color-azul-5);
  --mlt-sys-color-alternativo-5: var(--mlt-sys-color-naranja-5);
  --mlt-sys-color-peligroso-5: var(--mlt-sys-color-rojo-5);

  --mlt-sys-font-sans-serif: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --mlt-sys-font-default: var(--mlt-sys-font-sans-serif);

  --mlt-sys-font-size-1: 10px;
  /* ... de 10px a 30px, de 2 en 2 */

  --mlt-sys-margin-0: 0px;
  /* ... de 0 a 40px, de 4 en 4 */

  --mlt-sys-padding-0: 0px;
  /* ... de 0 a 40px, de 4 en 4 */

  --mlt-sys-border-radius-1: 1px;
  /* ... hasta 6px */

  --mlt-sys-width-0: 0px;
  /* ... de 0 a 40px */
}
```

Además de los colores hay tokens de **fuentes** (`--mlt-sys-font-*`, con un `--mlt-sys-font-default`), **tamaños de letra** (`--mlt-sys-font-size-1` a `-11`), **márgenes** (`--mlt-sys-margin-0` a `-10`), **paddings** (`--mlt-sys-padding-0` a `-10`), **redondeo de esquinas** (`--mlt-sys-border-radius-1` a `-4`) y **anchos** (`--mlt-sys-width-0` a `-11`).

**No se escriben a mano: los generan bucles SASS.** Los valores viven en los mapas y listas de `s01_utilities/_variables.scss` (`$colores`, `$colores-semanticos`, `$fuentes`, `$font-sizes`, `$margins`, `$paddings`…), y `s03_base/_system-tokens.scss` los transforma en el `:root` con `@each` y `@for`:

```scss
// En s01_utilities/_variables.scss
$colores: (
  'azul': (#1C398E, #193CB8, #1447E6, #155DFC, #2B7FFF, #51A2FF, #8EC5FF, #BEDBFF, #DBEAFE),
  'rojo': (#82181A, #9F0712, #C10007, #E7000B, #FB2C36, #FF6467, #FFA2A2, #FFC9C9, #FFE2E2),
  // ... el resto de gamas
);

$colores-semanticos: (
  'principal': 'azul',
  'alternativo': 'naranja',
  'peligroso': 'rojo'
);
```

```scss
// En s03_base/_system-tokens.scss
:root {
  @each $nombre, $tonos in $colores {
    @for $i from 1 through list.length($tonos) {
      --mlt-sys-color-#{$nombre}-#{$i}: #{list.nth($tonos, $i)};
    }
  }

  // Cada tono de un color semántico apunta al mismo tono de su gama
  @each $nombre, $gama in $colores-semanticos {
    @for $i from 1 through list.length(map.get($colores, $gama)) {
      --mlt-sys-color-#{$nombre}-#{$i}: var(--mlt-sys-color-#{$gama}-#{$i});
    }
  }

  // ... y lo mismo con fuentes, font-sizes, margins, paddings, border-radius y widths
}
```

Que el principal sea verde es cambiar `azul` por `verde` en `$colores-semanticos`: **cambiar el tema toca solo `_variables.scss`**, así lo recoge [el ADR del tema](ADR.md).

Con los tokens de sistema, el botón —ya con su nombre BEM, `c-boton`— queda así:

```scss
.c-boton {
  font-family: var(--mlt-sys-font-default);
  font-size: var(--mlt-sys-font-size-4);
  padding: var(--mlt-sys-padding-3);

  border-radius: var(--mlt-sys-border-radius-4);
  border-width: var(--mlt-sys-width-1);
  border-style: solid;

  display: inline-block;
  cursor: pointer;
  text-decoration: none;

  border-color: var(--mlt-sys-color-principal-5);
  background-color: var(--mlt-sys-color-principal-5);
  color: var(--mlt-sys-color-blanco-9);
}
```

## Tokens de diseño

Todavía se puede mejorar: en vez de usar los tokens de sistema directamente en las propiedades, **el componente crea sus propias variables públicas y las propiedades usan esas**. Son los **tokens de diseño**: las decisiones del diseñador sobre el componente —de qué color es, qué fuente, qué tamaño, cuánto se redondea…—. Cada token tiene **un único valor**, que por defecto es un token de sistema:

```scss
.c-boton {
  /* Tokens de diseño: decisiones del diseñador, un valor cada uno */
  --boton-color: var(--mlt-sys-color-principal-5);
  --boton-color-texto: var(--mlt-sys-color-blanco-9);

  --boton-font-family: var(--mlt-sys-font-default);
  --boton-font-size: var(--mlt-sys-font-size-4);
  --boton-padding: var(--mlt-sys-padding-3);
  --boton-border-width: var(--mlt-sys-width-1);
  --boton-border-radius: var(--mlt-sys-border-radius-4);

  /* Propiedades CSS: solo usan los tokens */
  font-family: var(--boton-font-family);
  font-size: var(--boton-font-size);
  padding: var(--boton-padding);

  border-radius: var(--boton-border-radius);
  border-width: var(--boton-border-width);
  border-style: solid;

  display: inline-block;
  cursor: pointer;
  text-decoration: none;

  border-color: var(--boton-color);
  background-color: var(--boton-color);
  color: var(--boton-color-texto);
}
```

La ventaja: para cambiar el botón no hay que buscar entre sus propiedades, **todo lo que se puede cambiar está junto al principio**. Y quien usa el componente lo personaliza redefiniendo sus tokens, sin tocar su CSS. Por ejemplo, los botones de un aviso de borrado, en rojo:

```scss
.c-aviso .c-boton {
  --boton-color: var(--mlt-sys-color-peligroso-5);
}
```

Este botón se dibuja de una sola forma, así que cada propiedad usa directamente su token. Eso cambia en cuanto tiene modificadores.

## El estado privado

El botón pasa a tener dos grupos de modificadores: la **función** (`c-boton--funcion-normal`, `-alternativa` y `-peligrosa`), que elige el color, y la **importancia** (`c-boton--importancia-primaria`, `-secundaria` y `-terciaria`), que decide si el color va en el fondo, en el borde o en el texto. Ya no se dibuja de una sola forma, y aparece el **estado privado**:

```scss
.c-boton {
  /* Tokens de diseño: decisiones del diseñador, un valor cada uno */
  --boton-color-normal: var(--mlt-sys-color-principal-5);
  --boton-color-alternativa: var(--mlt-sys-color-alternativo-5);
  --boton-color-peligrosa: var(--mlt-sys-color-peligroso-5);
  --boton-color-texto-primaria: var(--mlt-sys-color-blanco-9);

  --boton-font-family: var(--mlt-sys-font-default);
  --boton-font-size: var(--mlt-sys-font-size-4);
  --boton-padding: var(--mlt-sys-padding-3);
  --boton-border-width: var(--mlt-sys-width-1);
  --boton-border-radius: var(--mlt-sys-border-radius-4);

  /* Estado privado: por defecto, normal y primaria */
  --boton-privateState-color: var(--boton-color-normal);
  --boton-privateState-background-color: var(--boton-privateState-color);
  --boton-privateState-border-color: var(--boton-privateState-color);
  --boton-privateState-text-color: var(--boton-color-texto-primaria);

  /* Propiedades CSS: solo usan el estado y los tokens */
  font-family: var(--boton-font-family);
  font-size: var(--boton-font-size);
  padding: var(--boton-padding);

  border-radius: var(--boton-border-radius);
  border-width: var(--boton-border-width);
  border-style: solid;

  display: inline-block;
  cursor: pointer;
  text-decoration: none;

  border-color: var(--boton-privateState-border-color);
  background-color: var(--boton-privateState-background-color);
  color: var(--boton-privateState-text-color);
}
```

Dentro del botón hay ahora dos tipos de variables:

- **Tokens de diseño** (`--boton-*`): lo que decide el diseñador —el color del botón normal, del alternativo y del peligroso, el color del texto en la primaria, la fuente, el tamaño…—. Cada token tiene **un único valor**, por defecto un token de sistema. Nota cómo `--boton-color` se ha partido: como solo puede tener un valor, **hay un token por función** (`--boton-color-normal`, `-alternativa`, `-peligrosa`); si hay tres colores, hay tres tokens.
- **Estado privado** (`--boton-privateState-*`): **cómo está el botón ahora mismo** —qué color le toca y dónde va: fondo, borde o texto—. No es diseño, es el CSS que hace falta para implementar el botón.

La prueba para distinguirlos: **si su valor depende del modificador que lleve el componente, es estado**. `--boton-color-peligrosa` vale siempre rojo, sea cual sea el botón; `--boton-privateState-color` vale el color que le toque según su función.

Y los **modificadores solo cambian el estado, nunca los tokens**:

```scss
.c-boton {
  // La función elige qué token de color se usa
  &--funcion-normal {
    --boton-privateState-color: var(--boton-color-normal);
  }
  &--funcion-alternativa {
    --boton-privateState-color: var(--boton-color-alternativa);
  }
  &--funcion-peligrosa {
    --boton-privateState-color: var(--boton-color-peligrosa);
  }

  // La importancia decide dónde va el color: fondo, borde o texto
  &--importancia-primaria {
    --boton-privateState-background-color: var(--boton-privateState-color);
    --boton-privateState-border-color: var(--boton-privateState-color);
    --boton-privateState-text-color: var(--boton-color-texto-primaria);
  }
  &--importancia-secundaria {
    --boton-privateState-background-color: transparent;
    --boton-privateState-border-color: var(--boton-privateState-color);
    --boton-privateState-text-color: var(--boton-privateState-color);
  }
  &--importancia-terciaria {
    --boton-privateState-background-color: transparent;
    --boton-privateState-border-color: transparent;
    --boton-privateState-text-color: var(--boton-privateState-color);
  }
}
```

```html
<button class="c-boton c-boton--funcion-peligrosa c-boton--importancia-secundaria">Borrar</button>
```

Los detalles que conviene ver en este ejemplo:

- **El `transparent` no es un token**: es una palabra clave de CSS y no hay nada que el diseñador pueda elegir. La secundaria y la terciaria quedan bien sobre cualquier fondo, y el borde transparente de la terciaria está solo para que el botón no cambie de tamaño: un truco de CSS, no una decisión de diseño.
- **No todo el estado lo usa una propiedad**: `--boton-privateState-color` la usan el fondo, el borde y el texto para no repetir el color en cada uno. Sigue siendo estado porque su valor depende del modificador.
- **Los nombres distinguen mayúsculas de minúsculas**: `--boton-privatestate-text-color` es otra variable y el botón no funcionaría.

### Un token, un único valor

Si el botón pasa a tener tres tamaños (`c-boton--size-s`, `-m` y `-l`), que cambian el `font-size` y el `padding`, la regla de **un token un único valor** se aplica otra vez: `--boton-font-size` y `--boton-padding` se parten en un token por tamaño —**tres tamaños, tres tokens**— y el estado privado guarda el que le toca ahora:

```scss
.c-boton {
  /* Tokens de diseño: un token por tamaño */
  --boton-font-size-s: var(--mlt-sys-font-size-3);
  --boton-font-size-m: var(--mlt-sys-font-size-4);
  --boton-font-size-l: var(--mlt-sys-font-size-6);
  --boton-padding-s: var(--mlt-sys-padding-2);
  --boton-padding-m: var(--mlt-sys-padding-3);
  --boton-padding-l: var(--mlt-sys-padding-4);

  /* Estado privado: por defecto, tamaño m */
  --boton-privateState-font-size: var(--boton-font-size-m);
  --boton-privateState-padding: var(--boton-padding-m);

  /* Propiedades CSS: solo usan el estado y los tokens */
  font-size: var(--boton-privateState-font-size);
  padding: var(--boton-privateState-padding);
}

/* El tamaño elige qué tokens de font-size y padding se usan */
.c-boton--size-s {
  --boton-privateState-font-size: var(--boton-font-size-s);
  --boton-privateState-padding: var(--boton-padding-s);
}
.c-boton--size-m {
  --boton-privateState-font-size: var(--boton-font-size-m);
  --boton-privateState-padding: var(--boton-padding-m);
}
.c-boton--size-l {
  --boton-privateState-font-size: var(--boton-font-size-l);
  --boton-privateState-padding: var(--boton-padding-l);
}
```

Si en `.c-boton--size-l` se pusiera directamente `font-size: var(--boton-font-size-l)`, funcionaría, pero el botón deja de cumplir la regla: **las propiedades CSS solo usan el estado y los tokens, y los modificadores siempre cambian el estado**. Cada nuevo modificador es un grupo más de estado privado, y por eso los modificadores se combinan sin problemas: un botón puede ser peligroso, secundario y pequeño a la vez, porque cada grupo toca sus propias variables de estado.

### `:hover` es un modificador más

Al pasar el ratón por encima el color se oscurece un poco, y el tono oscuro **se elige de la paleta**: el tono `-4` de la misma gama en vez del `-5`. No hacen falta tokens de sistema nuevos, porque ya están en el sistema. Lo que se añade es:

- **Tokens de diseño** con el color de cada función con el ratón encima: `--boton-color-normal-hover`, `--boton-color-alternativa-hover` y `--boton-color-peligrosa-hover`, por defecto el tono `-4` de su color semántico.
- **Estado privado** `--boton-privateState-color-hover`: el color de hover que le toca al botón según su función. Lo prepara el modificador de función, junto a `--boton-privateState-color`.
- **El `:hover`**, que **funciona como un modificador más** que pone el navegador: solo cambia el estado, copiando el color de hover al color actual:

```scss
.c-boton {
  // Tokens de diseño: el color de hover de cada función
  --boton-color-normal-hover: var(--mlt-sys-color-principal-4);
  --boton-color-alternativa-hover: var(--mlt-sys-color-alternativo-4);
  --boton-color-peligrosa-hover: var(--mlt-sys-color-peligroso-4);

  // La función deja preparado también el color de hover
  &--funcion-normal {
    --boton-privateState-color: var(--boton-color-normal);
    --boton-privateState-color-hover: var(--boton-color-normal-hover);
  }
  // ... lo mismo en -funcion-alternativa y -funcion-peligrosa

  // Al pasar el ratón, se usa el color de hover de su función
  &:hover {
    --boton-privateState-color: var(--boton-privateState-color-hover);
  }
}
```

En el `:hover` **no se puede poner directamente** `--boton-privateState-color: var(--boton-color-normal-hover)`: con el ratón encima, todos los botones pasarían al color normal, también los peligrosos. El `:hover` no sabe qué función tiene el botón; por eso el modificador de función deja en el estado privado el color de hover que le toca. La importancia no cambia: el fondo, el borde y el texto ya usan `--boton-privateState-color` y se oscurecen solos.

## Quién cambia a quién

Token de diseño y estado privado, cara a cara:

|  | Token de diseño | Estado privado |
| --- | --- | --- |
| Qué guarda | Una decisión del diseñador | Cómo está el componente ahora |
| Nombre | `--boton-*` | `--boton-privateState-*` |
| Su valor | Uno solo, por defecto un token de sistema | Depende de los modificadores |
| Quién lo cambia | El diseñador o quien personaliza el componente | Solo los modificadores |
| Ejemplo | `--boton-color-peligrosa` | `--boton-privateState-background-color` |

Y las capas, de dentro hacia fuera: **la propiedad CSS usa el estado, el estado apunta a tokens de diseño, el token de diseño a un token de sistema, y el token de sistema sale de las variables de SASS**. Cada capa solo la cambia quien le toca:

- **Cambiar el sistema** (el tema): las variables de `s01_utilities/_variables.scss` que generan las `--mlt-sys-*`.
- **Cambiar un componente**: redefinir sus tokens de diseño `--<componente>-*`, nunca el `privateState`. Si en un botón secundario se redefine `--boton-privateState-background-color`, se pinta de color el fondo que debía ser transparente y el borde y el texto se quedan como estaban.
- **Cambiar un modificador**: el propio componente, en su CSS, poniendo estado.

Dónde vive cada cosa —`_variables.scss`, `_system-tokens.scss`, el fichero del bloque— está en [la estructura de carpetas](estructura-carpetas.md).

## Comparación con Angular Material

Nuestro sistema es una versión sencilla de lo que hace Angular Material:

|  | Angular Material | Nuestro sistema |
| --- | --- | --- |
| Token de sistema | `--mat-sys-primary` | `--mlt-sys-color-principal-5` |
| Token de diseño | `--mat-button-filled-container-color` | `--boton-color-normal` |
| El token de diseño toma el valor de un token de sistema | `var(--mat-button-filled-container-color, var(--mat-sys-primary))` | `--boton-color-normal: var(--mlt-sys-color-principal-5)` |
| Cambiar un componente | mixin `mat.button-overrides(…)` | redefinir sus tokens de diseño `--boton-*` (nunca el `privateState`) |
| Cambiar todo el sistema | el tema (`mat.theme`) | cambiar las variables de SASS que generan las `--mlt-sys-*` |
| Variantes del componente | `matButton="filled"`, `"outlined"`, `"text"` | modificadores `--importancia-primaria`, `-secundaria`, `-terciaria` |

---

Fuentes:

- [DIW · Sistema de diseño: Tokens](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-tokens)
