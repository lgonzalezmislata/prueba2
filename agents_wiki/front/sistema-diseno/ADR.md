---
description: Decisiones del sistema de diseño y por qué.
---

# ADR del sistema de diseño

Las decisiones del sistema de diseño, con su contexto, las alternativas que se descartaron y sus consecuencias. Cómo funciona cada pieza está en las páginas del tema, que se abren desde [el sistema de diseño](TEMA.md).

## ADR-01 · Todos los valores del CSS van con tokens

### Contexto

Un CSS sin política de valores llena el código de **números mágicos** —cada `16px`, cada `#0056b8` puesto directamente en una propiedad— y de **`style` en el HTML**. Ninguna de las dos cosas limita las opciones: cada componente puede inventarse su tamaño y su color, y nada garantiza que dos botones sean iguales. Y no permiten temas: cambiar el color del sistema sería cazar hex por todo el CSS.

### Decisión

**Todos los valores del CSS van con tokens**, en tres piezas que copian lo que hace Angular Material con sus `--mat-sys-*`, pero por nosotros ([Tokens](tokens.md)):

- **Tokens de sistema** (`--mlt-sys-*`): variables CSS globales con todos los valores que se pueden usar. No se escriben a mano: los generan bucles SASS desde los mapas de `s01_utilities/_variables.scss`, en `s03_base/_system-tokens.scss`.
- **Tokens de diseño** (`--<componente>-*`): las decisiones del diseñador sobre cada componente, un valor cada uno, por defecto un token de sistema.
- **Estado privado** (`--<componente>-privateState-*`): cómo está el componente ahora; solo lo cambian los modificadores, y las propiedades CSS usan el estado y los tokens, nunca valores directos.

### Alternativas descartadas

- **Valores directos en las propiedades** (números mágicos): no limitan las opciones ni permiten temas, que es justo el problema que se quería resolver.
- **Estilos en línea (`style` en el HTML)**: los `g--` del sistema los evitan, porque no se pueden reutilizar ni hacer responsivos, y dejan el aspecto repartido entre el HTML y el CSS.

### Consecuencias

- **Cambiar el tema toca solo `s01_utilities/_variables.scss`**: los tokens de sistema se regeneran desde sus mapas y cambian todos los componentes a la vez. Dónde vive cada cosa está en [la estructura de carpetas](estructura-carpetas.md).
- Los colores semánticos (`principal`, `alternativo`, `peligroso`) permiten redecidir el color del sistema cambiando a qué gama apunta cada uno, sin tocar un solo componente.

## ADR-02 · Material se personaliza con mat.theme y *-overrides, nunca con sus clases internas

### Contexto

Los componentes los pone Angular Material y hay que vestirlos. Material trae sus propias clases internas (`.mdc-*`, `.mat-mdc-*`), que son un detalle de implementación: **cambian entre versiones de Material**, y un selector escrito contra ellas deja de funcionar sin avisar con la siguiente actualización. Además, el CSS que genera Material tiene su propio esquema de tokens (`--mat-<componente>-*` y `--mat-sys-*`), que se puede aprovechar en vez de pelearse con él.

### Decisión

**La personalización de Material pasa por sus mixins de overrides, nunca por sus clases internas** ([Personalizando Material](material-tokens.md)):

- **Cada componente de Material que se usa tiene su fichero** en `s02_vendor/material/` (`_card.scss`, `_table.scss`…) con sus `mat.<componente>-overrides`, que cambian sus Design Tokens.
- **El tema va siempre en `styles.scss`**, nunca en el `.scss` de un componente (genera tanto CSS que el `ng build` falla por los *budgets*): tras el `mat.theme(...)` que exige `ng add @angular/material` se incluye `mat.theme-overrides(vendor.$sistema-material)`, que reescribe los System Tokens `--mat-sys-*` con el mapa `$sistema-material` de `s02_vendor/material/_sistema.scss` para que apunten a nuestros tokens `--mlt-sys-*` ([ADR-01](#adr-01--todos-los-valores-del-css-van-con-tokens)).

### Alternativas descartadas

- **Tocar las clases internas (`.mdc-*`, `.mat-mdc-*`)**: el estilo deja de funcionar al actualizar Material, y sin aviso; son un detalle de implementación, no una interfaz.
- **Editar el `theme.css` generado**: se regenera y se pierde lo escrito a mano; los colores de verdad ya están en `s01_utilities/_variables.scss`, no en las paletas que obliga a pedir el `mat.theme`, que no se ven en ningún sitio.

### Consecuencias

- **El aspecto de la app se decide en `s02_vendor/material/`** y en los mapas de `s01_utilities/_variables.scss`, y **sobrevive a las actualizaciones de Material**, porque los mixins son la interfaz pública de personalización y las clases internas no participan.
- La paleta que `mat.theme` obliga a pedir da igual cuál sea: `theme-overrides` la reescribe entera con nuestros tokens.

## ADR-03 · Un componente con interfaz es de Angular o es solo CSS, no las dos

### Contexto

Un mismo componente visual se puede escribir de dos formas en este sistema: como **bloque BEM solo CSS** (un fichero en `s04_components` o `s05_layouts`, que se usa con su clase) o como **componente de Angular** (una carpeta en `app/` con su propio `.scss`). Si se mantiene el bloque `c-` en SASS y a la vez el componente de Angular, el estilo queda **duplicado**: dos fuentes de verdad para el mismo aspecto, que se desincronizan con el primer cambio.

### Decisión

**Un componente se hace de una de las dos formas, no de las dos** ([la estructura de carpetas](estructura-carpetas.md)):

- **Solo CSS**: un fichero en `s04_components` (bloque `c-`) o `s05_layouts` (bloque `l-`), y se usa poniendo su clase BEM en el HTML, que nombra [BEM](bem.md).
- **Componente de Angular**: una carpeta en `app/` con su propio `.scss`, que importa las utilidades con la ruta larga; su aspecto lo decide su CSS, y no tiene un bloque gemelo en SASS.

### Alternativas descartadas

- **Mantener las dos versiones del mismo componente** (el bloque `c-` para usarlo con la clase y el componente de Angular para usarlo con su selector): duplica el estilo y el que cambia una versión deja la otra desfasada sin darse cuenta.

### Consecuencias

- **La clase BEM y el selector `mlt-*` no conviven para lo mismo**: si hay clase, no hay componente; si hay componente, no hay clase gemela. Cada pieza de interfaz tiene una única implementación y un único sitio donde se cambia su aspecto.
- Los `g--` y los tokens valen igual para las dos formas, porque en ambos casos el CSS consume los mismos tokens de sistema ([ADR-01](#adr-01--todos-los-valores-del-css-van-con-tokens)).

---

Fuentes:

- [DIW · Sistema de diseño: Tokens](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-tokens)
- [DIW · Angular: Personalizando Material (Tokens)](https://logongas.es/doku.php?id=clase:daw:diw:angular-material-tokens)
- [DIW · Sistema de diseño: Estructura de carpetas](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-estructura-carpetas)
- [DIW · Sistema de diseño: BEM](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-bem)
