---
description: Cómo se crean y se abren los diálogos, con el marco mlt-dialogo, los servicios con ConfiguracionDialogo, lo que devuelve cada tipo de diálogo y dónde va cada fichero.
---

# Los diálogos

Los diálogos son **ventanas modales**: se abren encima de la página y hasta que se cierran no se puede tocar lo de debajo. El trabajo pesado lo hace **`MatDialog`**, el servicio de Angular Material que abre un componente dentro de una ventana modal: pone el fondo oscuro, atrapa el foco, cierra con Escape y se ocupa de la accesibilidad (`aria`). Nosotros solo añadimos dos cosas: el marco común `<mlt-dialogo>` y **un servicio por diálogo**.

La regla que lo resume todo: **el servicio del diálogo es la única entrada**. Para abrir un diálogo se inyecta su servicio y se llama a `open()`; **nunca se inyecta `MatDialog`** en una página o componente. Así el diálogo se abre igual desde cualquier sitio y su API queda en un solo fichero.

Dónde va cada carpeta y quién puede importar a quién lo define [la estructura de carpetas del front](arquitectura.md); aquí va solo lo de los diálogos.

## Crear un diálogo nuevo: dos piezas

Un diálogo nuevo son **dos piezas que van en la misma carpeta**:

- El **componente de contenido**: un componente normal, con su HTML, su CSS y su TS. El HTML es lo que se ve dentro de la ventana, **envuelto en `<mlt-dialogo>`**, que pone el marco: título y botón de cerrar.
- El **servicio**: lo que se llama desde TypeScript. Tiene un único método `open()` cuyo **primer argumento es siempre la `ConfiguracionDialogo`** (el título y, si hace falta, el ancho); detrás van los argumentos propios del diálogo.

La `ConfiguracionDialogo` lleva tres datos:

| Campo | Qué es | Si no se pasa |
| --- | --- | --- |
| `titulo` | El título de la ventana | Obligatorio |
| `width` | El ancho de la ventana | `480px` |
| `maxWidth` | El ancho máximo | `90vw` — **siempre en `vw`, nunca en `%`** |

Y según lo que haga el diálogo, el servicio devuelve una cosa u otra:

- **Si solo muestra información** (avisa de algo, da un detalle): devuelve el **`MatDialogRef`**, por si quien lo llama quiere cerrarlo desde código.
- **Si pregunta** (confirmar antes de borrar): devuelve una **`Promise<boolean>`** con `firstValueFrom(referencia.afterClosed())`, que es `true` **solo si se pulsa Aceptar** (Cancelar, la ×, Escape o el fondo dan `false`).
- **Si recoge datos** (un formulario que guarda lo que se escribe): devuelve una **`Promise<T | null>`** con lo guardado, o `null` si se cierra sin guardar. Hay que acabar el `firstValueFrom(referencia.afterClosed())` con **`|| null`**: la × de `mlt-dialogo` (un `mat-dialog-close` sin valor) y el fondo cierran con `''` o `undefined`, que de otro modo llegarían a quien llama como si fueran datos. Quien llama solo actúa si recibe algo distinto de `null`. El diálogo hace él mismo lo que guarda (la llamada a `api/`) y, si el back rechaza los datos, no se cierra y enseña los mensajes. Un ejemplo real es [DialogoComunidadAutonomaService](/front/src/app/features/comunidad-autonoma/dialogos/dialogo-comunidad-autonoma/dialogo-comunidad-autonoma-service.ts), cuyo diálogo, además, tiene dos modos (lectura y edición) dentro de la misma ventana (ADR-02 de [las decisiones del front](ADR.md)).

## Ejemplo: diálogo de mensaje

El más simple: solo muestra un texto y se cierra con la × o con Escape. Devuelve el `MatDialogRef`, porque no pregunta nada.

El HTML: todo lo nuestro va dentro de `<mlt-dialogo>`; aquí, un párrafo:

```html
<mlt-dialogo [titulo]="data.titulo">
  <p>{{ data.texto }}</p>
</mlt-dialogo>
```

El componente de contenido (`dialogo-mensaje.ts`), que recibe sus datos por `MAT_DIALOG_DATA`:

```typescript
import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

import { Dialogo } from '../../componentes/dialogo/dialogo';

export interface DatosDialogoMensaje {
  titulo: string;
  texto: string;
}

// Muestra un texto en un diálogo. Se abre con DialogoMensajeService.open().
@Component({
  imports: [Dialogo],
  templateUrl: './dialogo-mensaje.html',
})
export class DialogoMensaje {
  readonly data = inject<DatosDialogoMensaje>(MAT_DIALOG_DATA);
}
```

El servicio (`dialogo-mensaje-service.ts`), el único sitio desde el que se abre:

```typescript
import { inject, Injectable } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import { ConfiguracionDialogo } from '../../componentes/dialogo/dialogo';
import { DatosDialogoMensaje, DialogoMensaje } from './dialogo-mensaje';

@Injectable({ providedIn: 'root' })
export class DialogoMensajeService {
  private readonly dialog = inject(MatDialog);

  open(configuracion: ConfiguracionDialogo, texto: string): MatDialogRef<DialogoMensaje> {
    const data: DatosDialogoMensaje = { titulo: configuracion.titulo, texto };
    return this.dialog.open(DialogoMensaje, {
      data,
      width: configuracion.width ?? '480px',
      maxWidth: configuracion.maxWidth ?? '90vw',
      ariaLabel: configuracion.titulo,
      autoFocus: 'dialog',
    });
  }
}
```

Para abrirlo, cualquier página inyecta **el servicio del diálogo** y llama a su `open()`:

```typescript
private readonly dialogoMensajeService = inject(DialogoMensajeService);

guardar(): void {
  this.dialogoMensajeService.open({ titulo: 'Producto guardado' }, 'El producto se ha guardado correctamente.');
}
```

## Ejemplo: diálogo de confirmar

Pregunta antes de una acción que no tiene vuelta atrás. Devuelve una `Promise<boolean>`, `true` solo si se pulsa Aceptar.

El componente de contenido (`dialogo-confirmar.ts`):

```typescript
import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogClose } from '@angular/material/dialog';

import { Dialogo } from '../../componentes/dialogo/dialogo';

export interface DatosDialogoConfirmar {
  titulo: string;
  texto: string;
}

// Pregunta antes de una acción que no tiene vuelta atrás. Se abre con DialogoConfirmarService.open(), que
// devuelve true solo si se pulsa el botón de aceptar.
@Component({
  imports: [Dialogo, MatButton, MatDialogClose],
  templateUrl: './dialogo-confirmar.html',
})
export class DialogoConfirmar {
  readonly data = inject<DatosDialogoConfirmar>(MAT_DIALOG_DATA);
}
```

Su HTML, con los dos botones que cierran el diálogo con `[mat-dialog-close]`:

```html
<mlt-dialogo [titulo]="data.titulo">
  <p>{{ data.texto }}</p>
  <div class="l-flex l-flex--justify-content-flex-end l-flex--gap-3">
    <button matButton type="button" [mat-dialog-close]="false">Cancelar</button>
    <button matButton="filled" type="button" [mat-dialog-close]="true">Aceptar</button>
  </div>
</mlt-dialogo>
```

Su servicio (`dialogo-confirmar-service.ts`), que convierte el cierre del diálogo en una `Promise` con `firstValueFrom(referencia.afterClosed())`:

```typescript
import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';

import { ConfiguracionDialogo } from '../../componentes/dialogo/dialogo';
import { DatosDialogoConfirmar, DialogoConfirmar } from './dialogo-confirmar';

@Injectable({ providedIn: 'root' })
export class DialogoConfirmarService {
  private readonly dialog = inject(MatDialog);

  /** `true` solo si se pulsa el botón de aceptar; Cancelar, la ×, Escape o el fondo dan `false`. */
  async open(configuracion: ConfiguracionDialogo, texto: string): Promise<boolean> {
    const data: DatosDialogoConfirmar = { titulo: configuracion.titulo, texto };
    const referencia = this.dialog.open<DialogoConfirmar, DatosDialogoConfirmar, boolean>(
      DialogoConfirmar,
      {
        data,
        width: configuracion.width ?? '480px',
        maxWidth: configuracion.maxWidth ?? '90vw',
        ariaLabel: configuracion.titulo,
        role: 'alertdialog',
        autoFocus: 'dialog',
      },
    );
    return (await firstValueFrom(referencia.afterClosed())) === true;
  }
}
```

Y para usarlo, un `await` y la respuesta:

```typescript
private readonly dialogoConfirmarService = inject(DialogoConfirmarService);

async borrar(): Promise<void> {
  const aceptado = await this.dialogoConfirmarService.open(
    { titulo: 'Borrar producto' },
    'Se borrará el producto y no se podrá recuperar.',
  );

  if (aceptado) {
    // Pulsó Aceptar: true
  } else {
    // Pulsó Cancelar, la ×, Escape o el fondo: false
  }
}
```

## El marco: mlt-dialogo

Para que todo lo anterior funcione hay que crear **una sola vez** el componente `<mlt-dialogo>`, en `shared/ui/componentes/dialogo/`. Hace dos cosas:

- Darle la **forma de ventana** a cualquier diálogo: cabecera con el título, botón × de cerrar y zona de contenido. Así todos los diálogos se ven igual.
- Definir la clase **`ConfiguracionDialogo`** (título y tamaño), que todos los servicios de diálogo usan como primer argumento de su `open()`.

Sus ficheros **se copian tal cual y no hay que modificarlos**:

```
src/
 ├─ app/
 │  └─ shared/
 │     └─ ui/
 │        └─ componentes/
 │           └─ dialogo/
 │              ├─ dialogo.ts
 │              ├─ dialogo.html
 │              └─ dialogo.scss
 └─ styles/
    └─ s02_vendor/
       └─ material/
          └─ _dialog.scss
```

`dialogo.ts` es el que define la `ConfiguracionDialogo`:

```typescript
import { Component, input, ViewEncapsulation } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatDialogClose } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';

export interface ConfiguracionDialogo {
  titulo: string;
  width?: string;
  maxWidth?: string;
}

@Component({
  selector: 'mlt-dialogo',
  imports: [MatDialogClose, MatIcon, MatIconButton],
  templateUrl: './dialogo.html',
  styleUrl: './dialogo.scss',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'c-dialogo' },
})
export class Dialogo {
  readonly titulo = input.required<string>();
}
```

`dialogo.html` pinta la cabecera —título y ×— y deja el contenido de cada diálogo en un `<ng-content />`:

```html
<header class="c-dialogo__cabecera">
  <h2 class="c-dialogo__titulo">{{ titulo() }}</h2>
  <button matIconButton type="button" mat-dialog-close aria-label="Cerrar">
    <mat-icon>close</mat-icon>
  </button>
</header>
<div class="c-dialogo__contenido"><ng-content /></div>
```

`dialogo.scss` es el aspecto del marco, escrito con los tokens del sistema de diseño. Y `_dialog.scss`, en `src/styles/s02_vendor/material/`, personaliza el **contenedor** de Material —solo el contenedor: la cabecera y el contenido los pinta `mlt-dialogo` con su propio CSS—:

```scss
@use '@angular/material' as mat;

html {
  @include mat.dialog-overrides(
    (
      container-shape: var(--mlt-sys-border-radius-4),
      container-color: var(--mlt-sys-color-blanco-9),
      container-elevation-shadow: var(--mlt-sys-box-shadow-5),
    )
  );
}
```

## Dónde va cada diálogo

Un diálogo son dos piezas en una misma carpeta, con su componente de contenido y su `<nombre>-service.ts`. La carpeta depende de a quién sirve:

| Diálogo | Carpeta |
| --- | --- |
| **Reutilizable** (lo abre cualquier parte de la app) | `shared/ui/dialogos/<nombre>/` |
| **De una funcionalidad** (solo lo usa esa funcionalidad) | `features/<funcionalidad>/dialogos/<nombre>/` |

Los ejemplos de arriba (`dialogo-mensaje` y `dialogo-confirmar`), que sirven a cualquier pantalla, van en `shared/ui/dialogos/`; un diálogo que solo abre el formulario de municipios iría en `features/municipio/dialogos/`, como el real de las comunidades autónomas, en `features/comunidad-autonoma/dialogos/`.

---

Fuentes:

- [DIW · Angular: Diálogos](https://logongas.es/doku.php?id=clase:daw:diw:angular-dialogos)
