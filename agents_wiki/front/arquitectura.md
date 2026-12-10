---
description: Estructura de carpetas del front en Angular, con api, core, shared y features, rutas y reglas de importación.
---

# Arquitectura del front

El front es una app de Angular + Angular Material. La idea que lo explica todo: **los componentes los pone Angular Material** —no se programan tablas, tarjetas, campos, menús ni diálogos propios— y el aspecto de la app lo decide el **sistema de diseño**, escrito en SASS en `src/styles/`. Por eso hay carpetas que, mirando el árbol, parecería que van a estar llenas y están casi vacías.

El árbol dice dónde va cada cosa y las reglas de importación dicen quién puede usar a quién: si una importación va al revés, el código está en la carpeta equivocada. La visión de conjunto de las dos partes del sistema está en [la arquitectura común](../comun/arquitectura.md).

Los ejemplos son de una app de **mantenimiento de comunidades autónomas y municipios**: su API Java tiene `ComunidadAutonomaController` y `MunicipioController`, y su menú tiene **Comunidades autónomas** y **Municipios**.

El front real del proyecto está en [/front](/front) y sigue esta estructura, pero sin sesión: no tiene `core/` ni pantalla de login, y el `app.config.ts` y el `app.routes.ts` reales no llevan `authInterceptor` ni guards. Tampoco hay municipios todavía, y su única funcionalidad, `comunidad-autonoma`, sigue el [ADR-02](ADR.md): una sola página, el listado, con el detalle, el alta y la edición en un diálogo, así que no tiene páginas de formulario ni de ficha como las del árbol de ejemplo.

## El árbol de front/src

Los nombres entre `<>` son huecos: `<funcionalidad>` es el nombre de la funcionalidad, `<controller>` el del controller Java y `<nombre>` el del componente.

```
front/src/
├─ styles/                        todo el SASS global del sistema de diseño
├─ styles.scss                    los @use de styles/ y el tema de Material
├─ index.html                     solo <mlt-app> y las fuentes
├─ main.ts                        arranca App con appConfig
└─ app/
   ├─ app.ts                      el componente raíz, mlt-app
   ├─ app.html                    solo <router-outlet />
   ├─ app.config.ts               los providers de toda la app
   ├─ app.routes.ts               una ruta por funcionalidad
   ├─ api/                        todo lo que habla con el servidor
   │  ├─ api.ts                   API_BASE_URL, apiUrl() y mensajesError()
   │  ├─ <controller>/            un servicio por controller Java, con sus modelos
   │  └─ views/                   modelos que devuelven varios controllers
   ├─ core/
   │  └─ <tema>/                  servicio sin interfaz común a toda la app
   │     └─ auth/                 Sesion, authGuard, loginGuard y authInterceptor
   ├─ shared/
   │  ├─ ui/                      genéricos: no saben nada de esta app
   │  │  ├─ componentes/<nombre>/ componente de interfaz reutilizable, selector mlt-*
   │  │  ├─ dialogos/<nombre>/    diálogo reutilizable, con su -service.ts
   │  │  └─ layout/<nombre>/      contenedor que coloca a otros componentes
   │  └─ common/<nombre>/         propio de esta app: main-layout, cabecera, menu-lateral, pie, login
   └─ features/
      └─ <funcionalidad>/         una funcionalidad del menú, en singular
         ├─ paginas/              las páginas del router y <funcionalidad>.routes.ts
         │  └─ <nombre>/          página: sin selector y sin .scss
         ├─ dialogos/<nombre>/    diálogo de la funcionalidad, con su -service.ts
         ├─ componentes/<nombre>/ componente de negocio reutilizable, selector mlt-* y .scss propio
         └─ <subfuncionalidad>/   parte con su propia opción de menú; dentro, las mismas carpetas
```

## styles/: el SASS global

En `src/styles/` va todo el SASS global: las escalas y tokens, los overrides de Material, los layouts y las utilidades. Se referencia desde `styles.scss`. Qué hay dentro y cómo se organiza lo define [el tema del sistema de diseño](sistema-diseno/TEMA.md); aquí no se toca.

## La raíz: dónde arranca la app

- **`app.ts` y `app.html`**: el componente raíz (`mlt-app`) **no pinta nada**, solo tiene el `<router-outlet />`. El marco —cabecera, menú lateral y pie— no va aquí sino en `shared/common/main-layout`, para que el login salga sin él.
- **`app.config.ts`**: lo que vale para toda la app. Aquí se conectan las piezas de las otras carpetas: las rutas de `app.routes.ts` y el interceptor de `core/auth`, y se fija el idioma (`es-ES`) y la moneda (`EUR`) para que los pipes y los componentes de Material formateen igual en toda la app:

  ```typescript
  import { registerLocaleData } from '@angular/common';
  import { provideHttpClient, withInterceptors } from '@angular/common/http';
  import localeEs from '@angular/common/locales/es';
  import {
    ApplicationConfig,
    DEFAULT_CURRENCY_CODE,
    LOCALE_ID,
    provideBrowserGlobalErrorListeners,
  } from '@angular/core';
  import { provideRouter } from '@angular/router';

  import { routes } from './app.routes';
  import { authInterceptor } from './core/auth/auth-interceptor';

  registerLocaleData(localeEs);

  export const appConfig: ApplicationConfig = {
    providers: [
      provideBrowserGlobalErrorListeners(),
      provideRouter(routes),
      provideHttpClient(withInterceptors([authInterceptor])),
      { provide: LOCALE_ID, useValue: 'es-ES' },
      { provide: DEFAULT_CURRENCY_CODE, useValue: 'EUR' },
    ],
  };
  ```

- **`index.html`**: solo `<mlt-app>` y las fuentes del texto y de los iconos. No hay nada más de la app fuera de Angular.

## api/: todo lo que habla con el servidor

Refleja el API Java: **una carpeta por controller**, en kebab-case y sin el sufijo `Controller` (`ComunidadAutonomaController` → `api/comunidad-autonoma/`).

```
api/
├─ api.ts                        Datos comunes a toda la API
├─ comunidad-autonoma/           ComunidadAutonomaController
│  ├─ comunidad-autonoma-api.ts
│  ├─ comunidad-autonoma-api.spec.ts
│  └─ comunidad-autonoma.model.ts
├─ municipio/                    MunicipioController
│  ├─ municipio-api.ts
│  ├─ municipio-api.spec.ts
│  └─ municipio.model.ts
└─ views/
   └─ estadisticas.model.ts      Modelos comunes a varios endpoints
```

- **`api.ts`**: la URL base `API_BASE_URL`, la función `apiUrl()`, que monta todas las URL de la API, y `mensajesError()`, que saca los mensajes de una respuesta de error. Los servicios de `api/` no escriben URLs a mano.
- **Cada carpeta de controller** tiene el servicio `<controller>-api.ts`, su test `<controller>-api.spec.ts` y los `.model.ts` de lo que devuelve. Las **lecturas** del servicio devuelven un **`httpResource`**, que es lo que recibe `mlt-recurso` en la página; las **escrituras** (crear, modificar, borrar) usan `HttpClient` y devuelven un `Observable`, porque un `httpResource` es solo de lectura. Tras escribir, la página recarga el recurso con `reload()`:

  ```typescript
  // MunicipioController
  @Injectable({ providedIn: 'root' })
  export class MunicipioApi {
    getMunicipios() {
      return httpResource<Municipio[] | null>(() => apiUrl('Municipio'));
    }

    getMunicipio(id: Signal<number>) {
      return httpResource<Municipio | null>(() => apiUrl('Municipio', id()));
    }
  }
  ```

- **`views/`**: los modelos que devuelven varios controllers, para que **ninguna carpeta de controller dependa de otra**.

## core/: servicios sin interfaz

Servicios **sin interfaz** comunes a toda la app, cada uno en la carpeta de su tema. El tema que siempre hay es la sesión, `core/auth/`:

- `Sesion` guarda quién ha entrado.
- Los guards controlan el acceso a las rutas: `authGuard` manda al login si no hay sesión y `loginGuard` saca del login si ya la hay.
- `authInterceptor` acompaña cada petición HTTP; cuando el servidor dice que la sesión ha caducado, manda a la persona usuaria al login.

## shared/: lo que no es una funcionalidad

- **`shared/ui/`** es lo **genérico**: no conoce esta app y podría llevarse a otra tal cual.
  - `componentes/`: componentes de interfaz, **uno por carpeta**, con selector `mlt-*` (`mlt-tabla`, `mlt-titulo`...).
  - `dialogos/`: diálogos reutilizables, uno por carpeta con su componente y su `-service.ts`.
  - `layout/`: contenedores que colocan a otros componentes (`mlt-pagina`, `mlt-layout-formulario`).
- **`shared/common/`** es lo **propio de esta app que no es una funcionalidad**: el marco y el login.
  - `main-layout/`: el marco —cabecera, menú lateral, contenido y pie— donde van las páginas.
  - `cabecera/`, `menu-lateral/` y `pie/`: las piezas del marco.
  - `login/`: la pantalla de entrada, fuera del marco.

Los diálogos —el marco `mlt-dialogo`, los servicios con `ConfiguracionDialogo` y dónde va cada uno— se detallan en [cómo se trabajan los diálogos](dialogos.md).

## features/: una carpeta por funcionalidad del menú

**En singular** (`producto`, no `productos`), aunque la URL vaya en plural. Dentro van hasta tres carpetas, cada una con una subcarpeta por componente y solo si tiene algo:

| Carpeta | Qué va | Selector | `.scss` |
| --- | --- | --- | --- |
| `paginas/` | Las que crea el router, y junto a ellas el fichero de rutas `<funcionalidad>.routes.ts` | No | No |
| `dialogos/` | Los que se abren con su servicio, cada uno con su `-service.ts` | No | No |
| `componentes/` | Componentes de negocio reutilizables (fichas, tablas propias de la app) | `mlt-*` | Sí, propio |

```
features/
├─ comunidad-autonoma/
│  ├─ paginas/
│  │  ├─ comunidad-autonoma.routes.ts
│  │  ├─ comunidad-autonoma-listado/
│  │  │  ├─ comunidad-autonoma-listado.ts
│  │  │  ├─ comunidad-autonoma-listado.html
│  │  │  └─ comunidad-autonoma-listado.spec.ts
│  │  └─ comunidad-autonoma-formulario/
│  └─ componentes/
│     └─ comunidad-autonoma-ficha/          mlt-comunidad-autonoma-ficha
└─ municipio/
   ├─ paginas/
   │  ├─ municipio.routes.ts
   │  ├─ municipio-listado/
   │  └─ municipio-formulario/
   ├─ dialogos/
   │  └─ dialogo-municipio-ficha/           con su dialogo-municipio-ficha-service.ts
   └─ componentes/
      ├─ municipio-ficha/                   mlt-municipio-ficha
      └─ municipio-tabla/                   mlt-municipio-tabla, también la usa comunidad-autonoma
```

- **Las `paginas/`** son lo que más hay y lo más sencillo: un `.ts` que pide los datos a `api/` y un `.html` que coloca componentes de `shared/`. **Ninguna página tiene `.scss`.**
- **Los `componentes/`** son la parte de la pantalla que es solo de esta app y Material no tiene nada parecido: por eso son los únicos de `features/` con `.scss` propio.
- **Subfuncionalidades**: una funcionalidad con varias partes que tienen su propia opción en el menú lleva **una carpeta por parte**, cada una con sus propias `paginas/`, `dialogos/` y `componentes/`.
- Una funcionalidad puede usar los `componentes/` y los `dialogos/` de otra (la ficha de una comunidad autónoma usa `mlt-municipio-tabla` y abre `DialogoMunicipioFicha`). Las `paginas/` de otra **no se importan nunca**: se llega a ellas navegando con el router.

## Las rutas: un fichero por funcionalidad

Las rutas de las páginas de una funcionalidad van en su `paginas/<funcionalidad>.routes.ts`, relativas a la ruta de la funcionalidad. Cada página se carga con `loadComponent` cuando se entra en ella:

```typescript
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./municipio-listado/municipio-listado').then((m) => m.MunicipioListado),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./municipio-formulario/municipio-formulario').then((m) => m.MunicipioFormulario),
  },
];
```

`app.routes.ts`, en la raíz de `app/`, **no conoce las páginas**: tiene una ruta por funcionalidad que carga su fichero con `loadChildren`. Así `/municipios` abre el listado y `/municipios/7` el formulario del municipio 7. Todas son hijas de `main-layout`, que pinta el marco y pone la página en su `<router-outlet>`; el login va fuera, porque no lleva marco:

```typescript
import { Routes } from '@angular/router';

import { authGuard, loginGuard } from './core/auth/auth-guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [loginGuard],
    loadComponent: () => import('./shared/common/login/login').then((m) => m.Login),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./shared/common/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'municipios' },
      {
        path: 'comunidades-autonomas',
        loadChildren: () =>
          import('./features/comunidad-autonoma/paginas/comunidad-autonoma.routes').then(
            (m) => m.routes,
          ),
      },
      {
        path: 'municipios',
        loadChildren: () =>
          import('./features/municipio/paginas/municipio.routes').then((m) => m.routes),
      },
    ],
  },
  { path: '**', redirectTo: 'municipios' },
];
```

- **Las URL van en plural y en kebab-case** (`/municipios`, `/comunidades-autonomas/:id`), aunque las carpetas vayan en singular.
- **Las subfuncionalidades cuelgan de una ruta sin página** (`administracion`) que solo agrupa sus `children`: dentro, cada opción de menú lleva su propio `loadChildren` a las rutas de su carpeta.

## Los componentes los pone Angular Material

No hay un componente propio por cada componente de Material. Se crea un `mlt-*` solo en dos casos:

- **Material no lo tiene**: el título de una página, los mensajes de error, un campo de solo lectura → `mlt-titulo`, `mlt-texto`, `mlt-mensajes`, `mlt-campo-lectura`.
- **El mismo código de Material se repite en muchas páginas**: una tabla de Material es un `matColumnDef`, un `matHeaderCellDef` y un `matCellDef` por columna, más las filas; con `mlt-tabla` es una línea por columna → `mlt-tabla`, `mlt-tarjeta`, `mlt-campo-edicion`, `mlt-cargando`, `mlt-recurso`, `mlt-dialogo`.

| Componente | Por dentro | Qué aporta |
| --- | --- | --- |
| `mlt-tabla` | `mat-card` y `mat-table` | Las columnas con `<mlt-columna>` |
| `mlt-tarjeta` | `mat-card` | El título con icono y que se pueda plegar |
| `mlt-campo-edicion` | `mat-form-field` y `matInput` | Etiqueta, campo y el botón de ver la contraseña |
| `mlt-cargando` | `mat-progress-bar` | La barra mientras carga, los errores si falla y el contenido al terminar |
| `mlt-recurso` | `mlt-cargando` | Recibe un `httpResource` de `api/` y pasa sus datos a la tabla o la ficha de dentro |
| `mlt-dialogo` | `mat-dialog-close` | El marco de todos los diálogos: título y botón de cerrar |
| `mlt-titulo`, `mlt-texto`, `mlt-mensajes`, `mlt-campo-lectura` | HTML propio | Material no tiene nada parecido |

**Nunca se envuelve sin aportar**: un `mlt-icono` que por dentro es un `mat-icon` solo esconde la API de Material. Por eso `mat-icon` se usa directamente en todas las plantillas. La excepción que sí se programa es el **botón**: no usa `matButton`, tiene su propio CSS con BEM y tokens, porque es el bloque con el que se construye el sistema de diseño; cómo se hace, en [los tokens del sistema de diseño](sistema-diseno/tokens.md). En el front real es solo CSS, el bloque `c-boton` (`<button class="c-boton">`, en `src/styles/s04_components/_c-boton.scss`), y es el que usan los botones de `features/`.

En las plantillas de `features/` solo aparecen dos etiquetas de Material: **`mat-icon` y `mat-progress-bar`**. Todo lo demás llega ya envuelto en un `mlt-*`. Esta es la página entera del listado de municipios:

```html
<mlt-pagina>
  <mlt-titulo tamanyo-xl titulo="Municipios" icono="location_city" descripcion="Los municipios de cada comunidad autónoma." />

  <mlt-recurso [recurso]="recursoListado">
    <mlt-tabla pulsable (filaPulsada)="abrir($event)">
      <mlt-columna campo="nombre" titulo="Nombre" destacada />
      <mlt-columna campo="comunidadAutonoma" titulo="Comunidad autónoma" secundaria />
    </mlt-tabla>
  </mlt-recurso>
</mlt-pagina>
```

Cómo le llegan los datos a la tabla desde `mlt-recurso`, y cómo se hace una columna de acciones, en [mlt-recurso y mlt-tabla](recurso-y-tabla.md).

## Quién usa a quién

Cada carpeta solo importa de las que tiene por debajo. Si una importación va al revés, el código está en la carpeta equivocada.

| Carpeta | Puede importar de |
| --- | --- |
| `features/` | `shared/`, `api/` y los `componentes/` y `dialogos/` de otra funcionalidad |
| `shared/common/` | `shared/ui/`, `core/` y `api/` |
| `core/` | `api/` |
| `shared/ui/` | Solo de `shared/ui/` |
| `api/` | Solo de `api/` |

Nunca de las `paginas/` de otra funcionalidad: a ellas se llega navegando con el router.

El error típico es un componente de `shared/ui/` que importa un modelo de `api/`: una tabla que recibe `Municipio[]` en vez de una lista de cualquier cosa. En cuanto conoce la app ya no es genérico, y su sitio es `features/<funcionalidad>/componentes/`.

---

Fuentes:

- [DIW · Angular: Estructura de carpetas](https://logongas.es/doku.php?id=clase:daw:diw:angular-estructura-carpetas)
