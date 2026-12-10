---
description: Documenta la arquitectura del cliente en Angular con api, core, shared, features, rutas, reglas de importación y diálogos.
---

# Fase 2 · Cliente

Deja documentada la arquitectura del cliente en `front/`: la estructura de carpetas de `app/`, las rutas, las reglas de importación, el papel de Angular Material y los diálogos. Mismas reglas de formato que la fase 1 (frontmatter solo con `description`, título `# `, castellano, sin `[[wikilinks]]`, cita del apunte de origen al final).

- [ ] Crear `/agents_wiki/front/arquitectura.md`, la estructura del front.
  - `description`: Estructura de carpetas del front en Angular, con api, core, shared y features, rutas y reglas de importación.
  - Contenido, del apunte «Angular: Estructura de carpetas»:
    - Árbol de `front/src`: `styles/` con todo el SASS global (se remite al tema `/agents_wiki/front/sistema-diseno/TEMA.md`, que se crea en la fase 3) y `app/` con `api/`, `core/`, `shared/` y `features/`.
    - La raíz: `app.ts` y `app.html` solo con `<router-outlet />` (el componente raíz no pinta nada; el marco va en `shared/common/main-layout` para que el login salga sin él); `app.config.ts` con los providers de toda la app (rutas, interceptor de auth, locale `es-ES` y moneda `EUR`); `index.html` solo con `<mlt-app>` y las fuentes.
    - `api/`: una carpeta por controller Java, en kebab-case y sin `Controller`, con el servicio `<controller>-api.ts` (sus métodos devuelven `httpResource`), su `.spec.ts` y los `.model.ts` de lo que devuelve; `views/` para los modelos comunes a varios controllers, para que ninguna carpeta de controller dependa de otra; `api.ts` con `API_BASE_URL`, `apiUrl()` y `mensajesError()`.
    - `core/`: servicios sin interfaz comunes a toda la app, cada uno en la carpeta de su tema; `auth/` con `Sesion`, los guards `authGuard` y `loginGuard`, y `authInterceptor`.
    - `shared/ui/` (genérico, no sabe nada de esta app): `componentes/` (uno por carpeta, con selector `mlt-*`), `dialogos/` (cada uno con su `-service.ts`) y `layout/` (contenedores que colocan a otros componentes). `shared/common/` (propio de esta app que no es una funcionalidad): `main-layout`, `cabecera`, `menu-lateral`, `pie` y `login`.
    - `features/`: una carpeta por funcionalidad del menú, en singular; `paginas/` (las que crea el router, sin selector y sin `.scss`, junto a `<funcionalidad>.routes.ts`), `dialogos/` (cada uno con su `-service.ts`) y `componentes/` (de negocio reutilizables, con selector `mlt-*` y `.scss` propio). Subfuncionalidades: una carpeta por opción de menú, con las mismas carpetas dentro.
    - Rutas: `app.routes.ts` con una ruta por funcionalidad cargada con `loadChildren`, todas hijas de `main-layout` salvo el login (fuera del marco); `<funcionalidad>.routes.ts` con las páginas en `loadComponent`; las URL en plural y kebab-case aunque las carpetas vayan en singular; la subfuncionalidad cuelga de una ruta sin página que solo agrupa sus children.
    - Reglas de importación (tabla del apunte): `features/` importa de `shared/`, `api/` y los `componentes/` y `dialogos/` de otra funcionalidad (nunca sus `paginas/`, a las que se llega navegando); `shared/common/` de `shared/ui/`, `core/` y `api/`; `core/` de `api/`; `shared/ui/` solo de `shared/ui/`; `api/` solo de `api/`. El error típico: un componente de `shared/ui/` que importa un modelo de `api/` (deja de ser genérico).
    - Los componentes los pone Angular Material: se crea un `mlt-*` solo cuando Material no lo tiene (`mlt-titulo`, `mlt-texto`, `mlt-mensajes`, `mlt-campo-lectura`) o el mismo código se repite en muchas páginas (`mlt-tabla`, `mlt-tarjeta`, `mlt-campo-edicion`, `mlt-cargando`, `mlt-recurso`, `mlt-dialogo`); nunca envolver sin aportar (`mat-icon` se usa directo en las plantillas); la excepción es el botón, que es el bloque con el que se construye el sistema de diseño (remite a `/agents_wiki/front/sistema-diseno/tokens.md`). En las plantillas de `features/` solo aparecen `mat-icon` y `mat-progress-bar`; todo lo demás llega envuelto en un `mlt-*`.
  - Fuente: https://logongas.es/doku.php?id=clase:daw:diw:angular-estructura-carpetas
- [ ] Crear `/agents_wiki/front/dialogos.md`, cómo se trabajan los diálogos.
  - `description`: Cómo se crean y se abren los diálogos, con el marco mlt-dialogo, los servicios con ConfiguracionDialogo y dónde va cada fichero.
  - Contenido, del apunte «Angular: Diálogos»:
    - Qué son: ventanas modales que `MatDialog` abre encima de la página (fondo oscuro, foco atrapado, cierre con Escape y accesibilidad `aria`).
    - Un diálogo nuevo son dos piezas en la misma carpeta: el componente de contenido (HTML envuelto en `<mlt-dialogo>`) y el servicio con un único método `open()` cuyo primer argumento es siempre la `ConfiguracionDialogo` (`titulo`, `width` y `maxWidth`; el `maxWidth` siempre en `vw`, nunca en `%`).
    - El servicio es la única entrada: se inyecta el servicio del diálogo, nunca `MatDialog`. Si solo muestra información devuelve el `MatDialogRef`; si pregunta, devuelve `Promise` con `firstValueFrom(referencia.afterClosed())` (`true` solo si se pulsa Aceptar).
    - El marco `mlt-dialogo` se crea una sola vez en `shared/ui/componentes/dialogo/` (`dialogo.ts`, que define `ConfiguracionDialogo`, `dialogo.html` y `dialogo.scss`); su `_dialog.scss` con `mat.dialog-overrides` va en `src/styles/s02_vendor/material/`. Son ficheros que se copian tal cual y no se modifican.
    - Dónde va cada diálogo: los reutilizables en `shared/ui/dialogos/`, los de una funcionalidad en `features/<funcionalidad>/dialogos/`.
    - Los ejemplos del apunte: diálogo de mensaje y diálogo de confirmar.
  - Fuente: https://logongas.es/doku.php?id=clase:daw:diw:angular-dialogos
- [ ] Crear `/agents_wiki/front/glosario.md`.
  - `description`: Las palabras propias del front y qué significan.
  - Un término por línea, en orden alfabético: **Funcionalidad** (una opción del menú; una carpeta en `features/`, en singular), **Subfuncionalidad** (parte de una funcionalidad con su propia opción de menú), **Página** (la que crea el router; sin selector ni `.scss`), **Diálogo** (ventana modal con su componente de contenido y su servicio `open()`), **Marco** (el `main-layout`: cabecera, menú lateral, contenido y pie).
- [ ] Crear `/agents_wiki/front/ADR.md`.
  - `description`: Decisiones de la arquitectura del front y por qué.
  - ADR-01 · Los componentes los pone Angular Material, y los mlt-* solo cuando aportan. Contexto: programar tablas, campos o menús propios duplica Material y mantener dos APIs. Decisión: se crea un componente propio solo cuando Material no lo tiene o el mismo código de Material se repite en muchas páginas. Alternativas descartadas: un componente propio por cada componente de Material (un `mlt-icono` que envuelve `mat-icon` esconde la API sin aportar nada). Consecuencias: `shared/ui/componentes/` casi vacía y las plantillas de `features/` casi sin etiquetas de Material.
- [ ] Actualizar `/agents_wiki/index.md` con la sección `## Front` y sus páginas (`arquitectura.md`, `dialogos.md` y `glosario.md`), cada una con la frase de su frontmatter. `ADR.md` no se lista en el index: es un fichero reservado de decisiones, como en el resto de carpetas.
- [ ] Comprobar que la wiki sigue correcta: mismas reglas que la fase 1 (index al día con las frases del frontmatter, frontmatter válido, sin `[[wikilinks]]`, glosario alfabético, ADR correlativos); y además que `front/arquitectura.md` remite el SASS al tema `/agents_wiki/front/sistema-diseno/TEMA.md` (se crea en la fase 3) y que ninguna página de `front/` repite lo que dirá ese tema.
