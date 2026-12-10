---
description: Personalización de Angular Material con Design Tokens, System Tokens, el tema y las paletas.
---

# Personalizando Material

Los componentes los pone Angular Material; el aspecto lo pone este sistema, que los viste. La personalización se hace con *tokens* —variables CSS, nunca a base de tocar su CSS— y es **el mismo esquema de dos niveles que el de nuestros tokens** ([Tokens](tokens.md)):

- **Design Tokens** (`--mat-<componente>-*`): las variables de cada componente. Se cambian con los mixins `mat.<componente>-overrides(...)`.
- **System Tokens** (`--mat-sys-*`): las variables globales que afectan a todos los componentes. Se cambian con el **tema**.

Si un Design Token no se cambia, su valor es el de un System Token: por eso cambiando el tema cambian todos los componentes a la vez. Dónde vive cada fichero que sale aquí está en [la estructura de carpetas](estructura-carpetas.md), en la subcarpeta `s02_vendor/material/`.

## Design Tokens: los de cada componente

Cada componente tiene sus propias variables CSS, que empiezan por `--mat-` y siguen con el nombre del componente. En el `Button`, por ejemplo, `--mat-button-filled-container-color` es el color de fondo de un botón `filled` y `--mat-button-outlined-outline-color` el color del borde de uno `outlined`.

No se redefinen a mano: **se cambian con el mixin de overrides del componente**, pasándole un mapa con los tokens y sus valores:

```scss
@use '@angular/material' as mat;

html {
  @include mat.button-overrides((
    filled-label-text-size: 20px,
    outlined-label-text-size: 20px,
  ));
}
```

Un componente puede traer más de un mixin. El `Button` los agrupa en tres —uno por tipo de botón—:

- `button-overrides`: los botones normales (`matButton="filled"`, `"outlined"`, `"text"`).
- `icon-button-overrides`: los que solo tienen un icono (`matIconButton`).
- `fab-overrides`: los *Floating Action Button*, los de solo icono que flotan sobre la página.

Algunos ejemplos de sus tokens, con la variable CSS en que se convierten:

| Token | Variable CSS | Qué es |
| --- | --- | --- |
| `filled-container-color` | `--mat-button-filled-container-color` | color del fondo (`filled`) |
| `filled-label-text-color` | `--mat-button-filled-label-text-color` | color del texto (`filled`) |
| `filled-container-shape` | `--mat-button-filled-container-shape` | el `border-radius` (`filled`) |
| `filled-horizontal-padding` | `--mat-button-filled-horizontal-padding` | padding horizontal (`filled`) |
| `outlined-outline-color` | `--mat-button-outlined-outline-color` | color del borde (`outlined`) |
| `outlined-state-layer-color` | `--mat-button-outlined-state-layer-color` | el fondo al hacer *hover* (`outlined`) |
| `text-label-text-color` | `--mat-button-text-label-text-color` | color del texto (`text`) |

**Dónde se listan**: en la documentación de cada componente, la pestaña **styling** (por ejemplo, la de [Button](https://material.angular.dev/components/button/styling)) tiene todos los Design Tokens que se pueden modificar, cada uno con su columna **Default value**: el System Token que se usa si no lo cambias.

En este proyecto, cada componente de Material que se usa tiene su fichero en `s02_vendor/material/` (`_card.scss`, `_table.scss`…) con sus `mat.<componente>-overrides`, como cuenta [la estructura de carpetas](estructura-carpetas.md).

## System Tokens: los globales

Si se mira el CSS que genera Material, cada Design Token es un `var()` con dos argumentos:

```css
background-color: var(--mat-button-filled-container-color, var(--mat-sys-primary));
color: var(--mat-button-filled-label-text-color, var(--mat-sys-on-primary));
border-radius: var(--mat-button-filled-container-shape, var(--mat-sys-corner-full));
padding: 0 var(--mat-button-filled-horizontal-padding, 24px);
font-size: var(--mat-button-filled-label-text-size, var(--mat-sys-label-large-size));
```

El segundo argumento es **el valor por defecto**: si nadie cambia el Design Token, se usa ese. Y esos valores por defecto son siempre variables globales que empiezan por `--mat-sys-`: los **System Tokens**. Variables como `--mat-sys-primary` (el color principal), `--mat-sys-on-primary` (el color que va encima), `--mat-sys-outline`, `--mat-sys-corner-full` (el redondeo completo) o `--mat-sys-label-large-size` **afectan a todos los componentes de Material**.

El listado completo está en la guía [System variables](https://material.angular.dev/guide/system-variables) de la documentación, agrupados en colores, tipografía, forma y elevación; también se pueden ver todos de golpe generando una paleta en versión CSS, como se cuenta abajo.

Es la misma idea que la de nuestros tokens: `--mat-sys-primary` aquí es `--mlt-sys-color-principal-5`, y el `var(--mat-button-filled-container-color, var(--mat-sys-primary))` de Material equivale a nuestro `--boton-color-normal: var(--mlt-sys-color-principal-5)`. La comparación completa está en [Tokens](tokens.md).

## El tema, en styles.scss

Los System Tokens **no se cambian a mano**: se cambian con el **tema**. Y el tema va **siempre en `src/styles.scss`, nunca en el `.scss` de un componente**: genera tanto CSS que el `ng build` falla por los límites de tamaño (*budgets*).

Al añadir Material, `ng add @angular/material` escribe en `styles.scss` un `@include mat.theme(...)` dentro de un `html {}`. Ese mixin **obliga a pedirle una paleta de colores**, además de la tipografía y la densidad. En este proyecto, después se incluye `mat.theme-overrides(vendor.$sistema-material)`, que reescribe los System Tokens con el mapa `$sistema-material` de `s02_vendor/material/_sistema.scss`: cada `--mat-sys-*` de Material pasa a apuntar a nuestros tokens `--mlt-sys-*`:

```scss
html {
  color-scheme: light;
  @include mat.theme(
    (
      color: (
        primary: mat.$blue-palette,
      ),
      typography: (
        plain-family: u.$familia-sans,
        brand-family: u.$familia-sans,
      ),
      density: 0,
    )
  );
  @include mat.theme-overrides(vendor.$sistema-material);
}
```

La consecuencia clave: **la paleta que `mat.theme` obliga a pedir no se ve en ningún sitio** —`theme-overrides` la reescribe entera—. Los colores de verdad se cambian en `s01_utilities/_variables.scss`, de donde salen nuestros `--mlt-sys-*` ([Tokens](tokens.md)), y Material los hereda a través de `$sistema-material`.

## Las paletas

Material maneja seis paletas de colores (`primary`, `secondary`, `tertiary`, `neutral`, `neutral-variant` y `error`); las importantes son tres:

- `primary`: el color principal.
- `secondary`: otro color para diferenciarse un poco del primario, para que no lo sea todo.
- `tertiary`: el color que se quiere que destaque sobre el primario.

Las paletas **se generan con `ng generate @angular/material:theme-color`**, guardando los ficheros en `src/styles/s02_vendor/material/`:

```text
ng generate @angular/material:theme-color
✔ What HEX color should be used to generate the M3 theme? ... #4084BF
✔ What HEX color should be used represent the secondary color palette? ... #B5BF40
✔ What HEX color should be used represent the tertiary color palette? ... #BF4040
✔ What is the directory you want to place the generated theme file in? src/styles/s02_vendor/material/
✔ Do you want the generated file to be a scss file? Yes
CREATE src/styles/s02_vendor/material/_theme-colors.scss (2555 bytes)
```

Ojo con la carpeta: se escribe **terminada en `/`** y el nombre del fichero lo pone Angular. Si falta la barra, el fichero se crea fuera de la carpeta (`materialtheme.css`).

Según la respuesta a la última pregunta, genera una versión u otra:

- **Versión CSS** (`theme.css`): todas las variables —los System Tokens— ya con sus valores. **No se carga en ningún sitio**: solo sirve para consultar el listado completo de System Tokens (es la forma de verlos todos de golpe, con los colores que se le hayan dado al comando).
- **Versión SASS** (`_theme-colors.scss`): no lleva variables CSS, genera las variables de SASS **`$primary-palette`** y **`$tertiary-palette`**, que son las paletas que se le pasan al `mat.theme` (`color: (primary: colores.$primary-palette, tertiary: colores.$tertiary-palette)`). Cada paleta generada incluye ya dentro los colores `secondary`, `neutral`, `neutral-variant` y `error`.

En este proyecto, pases la paleta que pases al `mat.theme`, después la reescribe `mat.theme-overrides(vendor.$sistema-material)` con nuestros tokens: los colores que se ven siempre vienen de `s01_utilities/_variables.scss`.

## Nunca las clases internas

Material trae sus propias clases internas (`.mdc-*`, `.mat-mdc-*`): **no se escriben selectores contra ellas, nunca**. Son un detalle de implementación que cambia entre versiones de Material: un estilo que hoy funciona, con la siguiente versión deja de funcionar sin avisar. Todo cambio de aspecto pasa por los `mat.<componente>-overrides` de cada componente o por `mat.theme-overrides` con los System Tokens; por qué está decidido así, en [el ADR del tema](ADR.md).

---

Fuentes:

- [DIW · Angular: Personalizando Material (Tokens)](https://logongas.es/doku.php?id=clase:daw:diw:angular-material-tokens)
