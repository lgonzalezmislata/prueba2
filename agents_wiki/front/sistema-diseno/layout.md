---
description: Los bloques de layout l- con padre y áreas, l-flex y l-columns y sus reglas.
---

# Layout

Los **bloques de layout** —prefijo `l-`— son los bloques de [BEM](bem.md) que **solo se dedican a indicar cómo se colocan otros bloques dentro de ellos**: sirven para organizar los `div` de la página con flex y grid, lo que en su día se vio en [CSS: Flex y Grid](https://logongas.es/doku.php?id=clase:daw:diw:css-flex-grid). Sus ficheros van en [`s05_layouts`](estructura-carpetas.md), y su CSS **solo posiciona**: los valores —márgenes, tamaños— ya los ponen [los tokens](tokens.md), aplicados desde fuera con [las globales](globales.md) cuando la página concreta los necesita.

## Siempre dos elementos: el padre y sus áreas

Un bloque de layout está formado siempre por **dos elementos**:

| Elemento | Clase | Qué hace |
| --- | --- | --- |
| **El padre** | la del bloque, `l-` + nombre | El `div` principal: declara el contexto de colocación —el `display: flex` o el `display: grid`— y lleva los modificadores generales del layout. |
| **Las áreas** | la del elemento, `__area` o `__area-YYYY` | Cada `div` hijo: un hueco del layout donde se mete lo que haga falta. |

Las reglas para hacer un bloque de layout:

1. **Siempre con dos elementos**: el padre y sus áreas. El nombre *área* viene de la nomenclatura de grid.
2. **El CSS del bloque solo posiciona** —y a veces da tamaño— las áreas: **nunca cambia colores, fuentes** ni ningún otro aspecto visual. Lo que va dentro de un área es otro bloque —otro layout o un componente—, y el aspecto es cosa suya.
3. **Las clases de las áreas se llaman `__area` o `__area-YYYY`**: cuando cada área tiene un papel claro en el layout, se le da nombre —`__area-izquierda`, `__area-cabecera`, `__area-pie`—.
4. Puede ser **optativo** poner en las áreas la clase del elemento, si no tiene utilidad.
5. **En un área se puede poner otro bloque de layout o un componente**: sus propiedades CSS no van a chocar, porque el layout solo posiciona.

Un ejemplo con áreas con nombre: el layout que deja un botón pegado a la izquierda y otro a la derecha.

```html
<div class="l-extremo">
    <div class="l-extremo__area-izquierda">
        <button class="c-boton">Pulsar Izquierda</button>
    </div>
    <div class="l-extremo__area-derecha">
        <button class="c-boton">Pulsar Derecha</button>
    </div>
</div>
```

```css
.l-extremo {
  display: flex;
}

.l-extremo__area-izquierda {
  margin-right: auto;
}

.l-extremo__area-derecha {
  margin-left: auto;
}
```

El truco del `margin-*: auto` empuja cada área a su extremo. Fíjate en que el CSS del bloque **solo posiciona**: ni un color ni una fuente; los `c-boton` llevan su aspecto ellos mismos.

Y como el layout no va a chocar con el componente, en un área se puede incluso poner el componente directamente, con las dos clases en el mismo tag:

```html
<div class="l-extremo">
    <button class="l-extremo__area-izquierda c-boton">Pulsar Izquierda</button>
    <button class="l-extremo__area-derecha c-boton">Pulsar Derecha</button>
</div>
```

## `l-flex`: colocar en fila o columna

El bloque `l-flex` es un contenedor flex: el padre pone el `display: flex`, y los modificadores del padre deciden la dirección y la distribución; cada hijo es un área `l-flex__area`, que puede crecer más que las demás con su propio modificador `--grow2`:

```html
<div class="l-flex l-flex--direction-row l-flex--justify-content-center">
  <div class="l-flex__area">Item1</div>
  <div class="l-flex__area">Item2</div>
  <div class="l-flex__area l-flex__area--grow2">Item3</div>
  <div class="l-flex__area">Item4</div>
  <div class="l-flex__area">Item5</div>
</div>
```

```css
.l-flex {
  display: flex;
}

.l-flex--direction-row {
  flex-direction: row;
}

.l-flex--justify-content-center {
  justify-content: center;
}

.l-flex__area--grow2 {
  flex-grow: 2;
}
```

Los modificadores siguen [BEM](bem.md): los del padre —`--direction-row`, `--justify-content-center`— cambian cómo se coloca el conjunto entero, y los del área —`__area--grow2`— solo esa área, que aquí ocupa el doble de espacio sobrante que las demás. Para cada valor de `flex-direction` y `justify-content` que haga falta en la app se crea su modificador —`--direction-column`, `--justify-content-space-between`…—.

Un área puede contener **otro bloque de layout**, áreas dentro de áreas:

```html
<div class="l-flex l-flex--direction-row l-flex--justify-content-center">
  <div class="l-flex__area">
    <div class="l-flex l-flex--direction-row l-flex--justify-content-center">
      <div class="l-flex__area"></div>
      <div class="l-flex__area"></div>
    </div>
  </div>
  <div class="l-flex__area">Item2</div>
  <div class="l-flex__area l-flex__area--grow2">Item3</div>
  <div class="l-flex__area">Item4</div>
  <div class="l-flex__area">Item5</div>
</div>
```

## `l-columns`: colocar por columnas

El bloque `l-columns` es un grid de columnas iguales: el padre pone el `display: grid` con `grid-template-columns: repeat(N, 1fr)`, y el modificador `--N` dice cuántas columnas; los hijos van cayendo uno por columna, en el orden del HTML:

```css
.l-columns {
  display: grid;
  grid-template-columns: repeat(1, 1fr);
}

.l-columns--2 {
  grid-template-columns: repeat(2, 1fr);
}
.l-columns--3 {
  grid-template-columns: repeat(3, 1fr);
}
.l-columns--4 {
  grid-template-columns: repeat(4, 1fr);
}
```

```html
<div class="l-columns l-columns--3">
  <div>
    <h2>Column A</h2>
  </div>
  <div>
    <h2>Column B</h2>
  </div>
  <div>
    <h2>Column C</h2>
  </div>
  <div>
    <h2>Column D</h2>
  </div>
  <div>
    <h2>Column E</h2>
  </div>
  <div>
    <h2>Column F</h2>
  </div>
</div>
```

En este ejemplo las columnas no llevan clase de área: si a un área no le va a aplicar CSS propio, la clase del elemento sobra —la regla 4—.

Para que un área ocupe más de una columna está el modificador del elemento `__area--span2`, el `span` de grid que se vio en [CSS: Flex y Grid](https://logongas.es/doku.php?id=clase:daw:diw:css-flex-grid):

```css
.l-columns {
  display: grid;
}

.l-columns--4 {
  grid-template-columns: repeat(4, 1fr);
}

.l-columns__area--span2 {
  grid-column: span 2;
}
```

```html
<div class="l-columns l-columns--4">
  <div class="l-columns__area"></div>
  <div class="l-columns__area"></div>
  <div class="l-columns__area"></div>
  <div class="l-columns__area"></div>
  <div class="l-columns__area"></div>
  <div class="l-columns__area l-columns__area--span2"></div>
  <div class="l-columns__area"></div>
</div>
```

## Escritos con SASS

Como todo bloque de [BEM con SASS](bem.md), cada layout es **un fichero de `s05_layouts` con un único selector de bloque y todo anidado con `&`**, de forma que el nombre del bloque se escribe una sola vez:

```scss
.l-flex {
  display: flex;

  &--direction-row {
    flex-direction: row;
  }

  &--justify-content-center {
    justify-content: center;
  }

  &__area {
    &--grow2 {
      flex-grow: 2;
    }
  }
}

.l-extremo {
  display: flex;

  &__area-izquierda {
    margin-right: auto;
  }

  &__area-derecha {
    margin-left: auto;
  }
}
```

Y en `l-columns` los modificadores de 1 a 12 columnas **no se escriben a mano: los genera un bucle `@for`** — doce modificadores que solo cambian en el número, el caso perfecto para un bucle, igual que [los tokens](tokens.md) y [las globales](globales.md):

```scss
.l-columns {
  display: grid;
  grid-template-columns: repeat(1, 1fr);

  @for $i from 1 through 12 {
    &--#{$i} {
      grid-template-columns: repeat($i, 1fr);
    }
  }

  &__area {
    &--span2 {
      grid-column: span 2;
    }
  }
}
```

Con el bucle, el layout acepta de 1 a 12 columnas —`l-columns--1`…`l-columns--12`— sin repetir una sola línea, y añadir más sería cambiar el `12` del `@for`.

---

Fuentes:

- [DIW · Sistema de diseño: Layout](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-layout)
