---
description: Las seis carpetas de src/styles, qué va en cada una y cómo las carga Angular.
---

# Estructura de carpetas

Todo el SASS del sistema de diseño vive en `src/styles/`, y lo carga el único fichero que compila Angular entero: `src/styles.scss`. La estructura es una adaptación del patrón 7-1 de [Sass Guidelines](https://sass-guidelin.es/es/#arquitectura): **seis carpetas, una por tipo de cosa**, más el fichero que las junta. El SASS es exactamente el mismo en un proyecto con Angular y sin él, y con Angular Material y sin él.

## Las seis carpetas

Las carpetas llevan delante una `s` y un número. El **número fija el orden** de carga —que es el orden del CSS final— y la **`s` es imprescindible**: SASS usa el nombre de la carpeta como prefijo al hacer `@use`, y un nombre que empieza por número no es válido.

Las **seis carpetas se crean siempre**, aunque alguna acabe con solo su `_index.scss` vacío dentro: así todos los proyectos tienen la misma estructura, con Material o sin él.

```
src/
 ├─ styles.scss                 los @use de styles/ y el tema de Material
 └─ styles/
     ├─ s01_utilities/          las herramientas de SASS (no genera CSS)
     ├─ s02_vendor/             el CSS de librerías de terceros (Material)
     ├─ s03_base/               tokens de sistema, reset y tipografía
     ├─ s04_components/         los bloques c- que no son de Angular
     ├─ s05_layouts/            los bloques l-
     └─ s06_global/             los modificadores globales g--
```

Dónde encaja `styles/` en el conjunto del front está en [la arquitectura del front](../arquitectura.md); aquí va solo el sistema de diseño.

## Qué va en cada carpeta

### s01_utilities — las herramientas de SASS

Las herramientas de SASS del sistema. **Nada de esta carpeta genera CSS por sí solo**: son solo variables, funciones y mixins que usan los demás.

- `_variables.scss`: las variables de SASS del sistema, los mapas y listas `$colores`, `$font-sizes`, `$margins`, `$paddings`, `$breakpoints`… de los que salen [los tokens](tokens.md) y [las globales](globales.md). **Cambiar el tema toca solo este fichero.**
- `_functions.scss`: las funciones de SASS.
- `_mixins.scss`: los mixins de SASS.
- `_index.scss`: los `@forward` de cada fichero de la carpeta:

```scss
@forward "./_variables.scss";
@forward "./_functions.scss";
@forward "./_mixins.scss";
```

### s02_vendor — las librerías de terceros

El CSS de librerías de terceros y su configuración, **cada librería en su subcarpeta**. Con Angular Material se añade la subcarpeta `material/`, que es **la que decide el aspecto de la app**: los componentes los pone Material y aquí se visten, como cuenta [Personalizando Material](material-tokens.md).

```
s02_vendor/
 ├─ material/
 │   ├─ _sistema.scss           los System Tokens --mat-sys-* con nuestros tokens
 │   ├─ _card.scss              mat.card-overrides
 │   ├─ _table.scss             mat.table-overrides
 │   └─ ...                     uno por componente de Material que se use
 └─ _index.scss                 los @forward de material/
```

- `material/_sistema.scss`: el mapa **`$sistema-material`**, que cambia los colores, la tipografía, las esquinas y las sombras de Material por nuestros tokens `var(--mlt-sys-…)`. Lo aplica `styles.scss` con `mat.theme-overrides`.
- `material/_card.scss`, `material/_table.scss`…: un fichero por cada componente de Material que se use, con su `mat.<componente>-overrides`.
- Los ficheros que genera `ng generate @angular/material:theme-color` van también en `material/`, pero **no se cargan**: solo sirven para consultar los System Tokens.

```scss
@forward "./material/sistema";
@forward "./material/card";
@forward "./material/table";
```

Dos cosas que no van aquí: las fuentes del texto y de los iconos las pone `ng add @angular/material` en `index.html`, y Bootstrap (si se usara) se añade en `angular.json`, porque trae JavaScript además del CSS.

### s03_base — la base

Lo que necesitan todas las páginas antes de cualquier componente:

- `_system-tokens.scss`: el `:root` con los **tokens de sistema `--mlt-sys-*`**, generados con bucles SASS desde las variables de `_variables.scss`. Qué son y cómo se usan, en [Tokens](tokens.md).
- `_reset.scss`: el reset que usemos.
- `_typography.scss`: para importar tipos de letra.

### s04_components y s05_layouts — los bloques

- `s04_components/`: un fichero por cada **bloque `c-`** que **no sea de Angular**, como `_c-boton.scss` o `_c-panel.scss`. Cómo se nombran, en [BEM](bem.md).
- `s05_layouts/`: un fichero por cada **bloque de tipo Layout `l-`**, como `_l-flex.scss` o `_l-columns.scss`. Sus reglas, en [Layout](layout.md).

```scss
@forward "./_c-boton.scss";
@forward "./_c-panel.scss";
```

### s06_global — los modificadores globales

Un fichero por cada **tipo** de modificador global `g--`: `_g-caja.scss`, `_g-color.scss`, `_g-espaciado.scss`, `_g-tipografia.scss`… Se generan con bucles SASS desde los mapas de `_variables.scss`. Las **versiones responsivas** (`@tablet`, `@desktop`, `@fulldesktop`) van **en el mismo fichero que la clase base y siempre después de ella**: si van antes, gana la base y no hacen nada. Todo ello, en [Globales](globales.md).

## styles.scss: el orden del CSS final

`styles.scss` carga las carpetas con `@use` **en el orden del CSS final**. `s01_utilities` no se carga sola —no genera CSS—, pero **sí se carga como `u`**: el tema de Material usa sus variables, como la familia tipográfica.

```scss
@use '@angular/material' as mat;
@use 'styles/s01_utilities' as u;
@use 'styles/s02_vendor' as vendor;
@use 'styles/s03_base';
@use 'styles/s04_components';
@use 'styles/s05_layouts';
@use 'styles/s06_global';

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

`mat.theme` obliga a darle una paleta, pero `mat.theme-overrides` reescribe después todos los colores con nuestros tokens, así que **esa paleta no se ve en ningún sitio**: los colores se cambian en `s01_utilities/_variables.scss`.

Con Angular **el CSS lo genera `ng serve` y `ng build`**: no hay que instalar SASS, ni ejecutar `npx sass`, ni enlazar el CSS en el HTML, y **no existe `src/styles.css`**.

Ojo con `ng add @angular/material`: escribe su código al **principio** de `styles.scss`. Si ya estaban nuestros `@use`, se quedan detrás de sus reglas `html` y `body` y el `ng build` falla con `@use rules must be written before any other rules`: hay que **subir los `@use` propios arriba del todo**.

## El .scss de un componente

Cada componente de Angular tiene su propio `.scss`, escrito igual que un fichero de `s04_components`: con [BEM](bem.md), [tokens](tokens.md) y [globales](globales.md). Si usa algo de `s01_utilities` (variables, funciones o mixins), se importa con `@use` como en `styles/`, pero **con la ruta larga**: desde la carpeta de un componente hay que subir cinco carpetas (`boton`, `componentes`, `ui`, `shared` y `app`) para llegar a `src`.

```scss
@use "../../../../../styles/s01_utilities/index" as utilidades;
```

Y un componente con interfaz se hace **de una de las dos formas, no de las dos**:

| Forma | Dónde va | Cómo se usa |
| --- | --- | --- |
| **Solo CSS** | el fichero `s04_components/_c-boton.scss` (o `s05_layouts/_l-flex.scss`) | con su clase: `<button class="c-boton">` |
| **Componente de Angular** | la carpeta `app/shared/ui/componentes/boton/`, con su `.ts`, `.html` y `.scss` | con su selector: `<button boton>` |

Mantener las dos versiones del mismo componente duplica el estilo; por qué se decidió así está en [el ADR del tema](ADR.md). La carpeta de `app` que elija cada componente —`shared/ui` si es reutilizable, `features/<funcionalidad>/` si solo lo usa una funcionalidad— está en [la arquitectura del front](../arquitectura.md).

---

Fuentes:

- [DIW · Sistema de diseño: Estructura de carpetas](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-estructura-carpetas)
