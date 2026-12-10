---
description: CRUD en memoria de comunidades autónomas — endpoints Java con tests, componentes shared de Angular y feature con listado y diálogo modal, en tres fases.
sources:
  - resource: /agents_wiki/back/arquitectura.md
  - resource: /agents_wiki/front/arquitectura.md
  - resource: /agents_wiki/front/dialogos.md
  - resource: /agents_wiki/front/sistema-diseno/TEMA.md
---

# CRUD de comunidades autónomas (back en memoria + pantalla Angular)

Primera funcionalidad del proyecto de clase: una pantalla Angular con la tabla de comunidades autónomas y su CRUD completo —borrar con un botón en la tabla; detalle, crear y editar en una ventana modal—, servida por endpoints REST de un back Spring Boot que guarda los datos en memoria, sin base de datos.

## Intención

El repositorio no tiene código: solo el `README.md`, la wiki de arquitectura y los planes. La wiki ya define cómo tienen que estar hechos el back (monolito modular Java + Spring Boot) y el front (Angular + Angular Material con sistema de diseño en SASS), pero no existe ni un proyecto ni otro. Este plan crea los dos desde cero con la primera pantalla real de la aplicación de comunidades, provincias y municipios de los apuntes: el mantenimiento de comunidades autónomas.

El CRUD se pide «en memoria, sin base de datos»: el repositorio del módulo guarda los datos en una colección de Java y arranca con los 19 registros del CSV del INE que da el apunte, para que la tabla no salga vacía. Al acabar, el back pasa sus tests, el front abre `/comunidades-autonomas` con el listado y el CRUD funciona de punta a punta contra el back.

## Contexto

- Estado del repositorio: sin código. Solo `README.md`, `agents.config.json` (`ramaPrincipalDesarrollo: master`, `wiki: agents_wiki`, `planes: agents_plans`), la wiki (`agents_wiki/`) y los planes.
- Modelo de datos, del apunte [Comunidades, provincias y municipios](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:provincias-municipios):
  - `ComunidadAutonoma`: `codigo` (String, el código del INE de 2 cifras, `10`) y `nombre` (`Comunitat Valenciana`).
  - **El código es una cadena, no un número** (lleva ceros delante, `01`), **no se genera** —es el del INE— y **no se cambia** al modificar, porque es la clave.
  - Los 19 registros (01 Andalucía … 19 Melilla) vienen en el `comunidades.csv` del apunte, con sus nombres exactos (`Asturias, Principado de`, `Balears, Illes`, `Rioja, La`…).
  - Reglas de mantenimiento del apunte: el alta lleva código y nombre; la modificación solo cambia el nombre; el borrado solo se permite si no tiene provincias —aquí todavía no hay provincias, así que de momento el borrado no comprueba nada—.
- Arquitectura a seguir (wiki): back monolito modular —módulo `comunidadautonoma` con su API pública, `dto/` e `internal/` en capas (application, controller, usecase, domain, persistence), flujo `Controller → UseCase → Service` y verificación con Spring Modulith—; front con `api/`, `shared/ui`, `shared/common` y `features/`, componentes de Material envueltos en `mlt-*`, `httpResource` para las lecturas y diálogos con el marco `mlt-dialogo` y un servicio por diálogo.
- Comunicación: REST con JSON; front en `http://localhost:4200` (`npm start`) y back en `http://localhost:8080` (`mvn spring-boot:run`), con CORS en el back para el origen del front.
- Este plan es un **proyecto nuevo** de plan: no continúa el plan de la wiki de arquitectura; sus sources apuntan a las páginas de la wiki en las que se apoya.

## Fases

1. [Fase 1 · Back Java](tareas-001.md) — proyecto Spring Boot desde cero (Maven + Java 25, Spring Modulith) con el módulo `comunidadautonoma`, su repositorio en memoria con los 19 registros, los endpoints REST y sus tests. Deja `mvn test` en verde en `back/`.
2. [Fase 2 · Front shared](tareas-002.md) — app Angular desde cero con Material y SASS, sistema de diseño completo, `api/api.ts`, los componentes `mlt-*` de `shared/ui`, el diálogo de confirmación y el marco `main-layout` con su menú. Deja `npm test` y `npm run build` en verde en `front/` y el marco visible.
3. [Fase 3 · Feature comunidad-autonoma](tareas-003.md) — el servicio `api/comunidad-autonoma`, la página de listado con borrado confirmado y el diálogo único de dos modos (detalle y edición) para ver, crear y editar. Deja el CRUD completo funcionando de punta a punta.

## Decisiones

Todas confirmadas por el usuario:

- Proyecto nuevo de plan: no continúa el plan de la wiki de arquitectura; los sources van a las páginas de la wiki. Usuario.
- La fase 1 crea el proyecto Spring Boot desde cero (en el repo no había nada) con **Maven + Java 25**. Usuario.
- La fase 2 crea la app Angular desde cero e incluye el arranque completo (Material, sistema de diseño, `main-layout` y menú) para que la pantalla sea navegable; el sistema de diseño se hace **completo según la wiki**, no mínimo. Usuario.
- Un **único diálogo con dos modos** (lectura y edición) para detalle, crear y editar: el detalle abre en modo lectura con un botón «Editar» que pasa a edición; «Nuevo» y el botón de editar de la fila abren directamente el modo edición. Usuario.
- El **borrado pide confirmación** con el diálogo reutilizable de `shared/ui/dialogos` (`Promise<boolean>`, true solo con Aceptar). Usuario.
- Campos: `codigo` (String, clave del INE, no generado ni modificable) y `nombre`; **datos iniciales: los 19 del CSV**, cargados al arrancar el back. Usuario.
- **Tests también en el front** (básicos: servicios de `api/`, componentes shared y de la feature), además de los del back. Usuario.
- Paquete base `com.example.prueba2` y módulo de negocio `comunidadautonoma` (singular, como la feature del front). Usuario.
- El diálogo de comunidad autónoma va en `features/comunidad-autonoma/dialogos/` porque conoce el modelo; el de confirmación, que es genérico, en `shared/ui/dialogos/`. Wiki.
- Escrituras HTTP (POST/PUT/DELETE) con métodos de `HttpClient` que devuelven `Observable`; las lecturas con `httpResource`; tras escribir, la página refresca el listado recargando el recurso. Derivado de la wiki: los `httpResource` son de lectura.
- **Candidatas a ADR** (textos propuestos en Documentación):
  - `agents_wiki/back/ADR.md` — «En esta fase los datos viven en memoria, sin base de datos» (ADR-04).
  - `agents_wiki/front/ADR.md` — «Las pantallas de mantenimiento siguen el patrón listado + diálogo modal» (ADR-02).

## Documentación

Qué actualizar en la wiki al aplicar (lo hace `/do-plan-aplicar` en el mismo cambio que modifica el proyecto):

- `agents_wiki/back/ADR.md`, nuevo ADR-04:

  > **ADR-04 · En esta fase los datos viven en memoria, sin base de datos**
  >
  > **Contexto:** el proyecto de clase pide ahora el CRUD de comunidades autónomas sin base de datos, pero la aplicación definitiva la tendrá (el apunte carga las tablas con Flyway).
  > **Decisión:** el `persistence` del módulo `comunidadautonoma` guarda los datos en un mapa en memoria y arranca con los 19 registros del CSV del INE; el resto del módulo no sabe cómo se guardan.
  > **Alternativas descartadas:** empezar ya con base de datos y Flyway, más de lo que pide este paso.
  > **Consecuencias:** al llegar la BD solo cambia `internal/persistence` y la carga inicial; los datos se pierden al reiniciar; la regla de «una comunidad solo se borra si no tiene provincias» llega con la tabla de provincias.

- `agents_wiki/front/ADR.md`, nuevo ADR-02:

  > **ADR-02 · Las pantallas de mantenimiento siguen el patrón listado + diálogo modal**
  >
  > **Contexto:** primera pantalla de mantenimiento (comunidades autónomas); había que decidir dónde van el detalle y el formulario: en páginas propias o en una ventana modal.
  > **Decisión:** tabla con borrado confirmado en la fila, y un único diálogo de dos modos (lectura y edición) para detalle, crear y editar, que solo se abre desde su servicio.
  > **Alternativas descartadas:** formulario en página propia (el de los ejemplos del apunte de estructura de carpetas) y dos diálogos separados (uno de detalle y otro de formulario).
  > **Consecuencias:** provincias y municipios repetirán el patrón; las URLs solo llevan al listado de cada funcionalidad, sin rutas de formulario.

- `agents_wiki/dominio/`: primera funcionalidad de negocio → crear la carpeta con su `glosario.md` (**comunidad autónoma** (código del INE de 2 cifras y nombre), **código del INE** (cadena con ceros delante, clave, no generada)) y actualizar `agents_wiki/index.md` con ella.
- `agents_wiki/comun/arrancar.md`: crearla con cómo arrancar y probar las dos partes (`mvn spring-boot:run` en `back/`, `npm start` en `front/`, puertos 8080 y 4200) y añadirla al `agents_wiki/index.md`.
- `agents_wiki/back/arquitectura.md`, `agents_wiki/front/arquitectura.md` y `agents_wiki/front/dialogos.md`: nada — el código sigue lo que ya dicen.

## Dudas pendientes

Ninguna.

## Descartado

- Dos diálogos (uno de detalle solo lectura y otro de formulario): se elige un único diálogo con dos modos.
- Borrado directo desde la tabla sin confirmar: se pide confirmación siempre.
- Identificador numérico o UUID generados: el código del INE es la clave natural que fija el apunte (String con ceros delante, no generado, no modificable).
- Gradle y Java 21: Maven + Java 25, elección del usuario.
- Sistema de diseño mínimo (solo lo que pide esta pantalla): se hace completo según la wiki, porque todos los `mlt-*` dependen de sus tokens y layouts.
- Dejar la tabla vacía al arrancar: se cargan los 19 registros del CSV para que la pantalla muestre datos reales desde el primer momento.
- Semilla de datos en el front: los datos iniciales viven en el back; el front solo los lee.
- Validación de código duplicado solo en el front: la valida el servicio del back (es una invariante), y el front se limita a mostrar el error que devuelve.

## Fuera de alcance

- **Login y auth**: sin `core/auth`, guards ni pantalla de login; las rutas van directas. Se añadirá cuando toque.
- **Provincias y municipios**: solo comunidades autónomas; con ellos llegará también la comprobación de «una comunidad solo se borra si no tiene provincias».
- **Paginación, orden y búsqueda en la tabla**: la tabla muestra siempre la lista completa.
