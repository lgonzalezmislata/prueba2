---
description: Campo «Buscar» en el listado de comunidades autónomas (filtra por nombre, sin mayúsculas ni tildes, con mensaje sin resultados y botón para borrar la búsqueda), lanzando la app para verlo funcionar, y sus 4 tests e2e; en tres fases.
sources:
  - resource: /agents_wiki/front/arquitectura.md
  - resource: /agents_wiki/front/recurso-y-tabla.md
  - resource: /agents_wiki/front/test-e2e.md
---

# Buscar comunidades autónomas por nombre

Un campo «Buscar» encima de la tabla de «Comunidades autónomas» que deja ver solo las comunidades cuyo nombre contiene lo escrito, sin distinguir mayúsculas ni tildes. Si no coincide ninguna, sale un mensaje; un botón «Borrar búsqueda» vacía el campo y vuelve a enseñar todas.

## Intención

Con 19 comunidades la tabla ya no cabe en la pantalla, y con las provincias y los municipios será peor. La búsqueda es solo del front: el listado ya trae todas las comunidades y se filtra en el navegador, sin tocar el back.

El plan sirve también para probar que un plan entero (programar, **lanzar la app y verla funcionar**, depurar los escenarios y crear los tests e2e) se puede aplicar solo, dentro de una VM de `agent-sandbox.sh`. Por eso la primera fase empieza dejando el entorno listo para compilar y pasar los e2e en una máquina que no es la de la persona.

## Contexto

- La pantalla es `features/comunidad-autonoma/paginas/comunidad-autonoma-listado/`: `mlt-pagina` con el título, el botón «Nueva comunidad», `mlt-mensajes` y `mlt-recurso` con `mlt-tabla` (columnas «Código» y «Nombre» y el botón «Borrar <nombre>» de cada fila). El listado sale de `recursoListado` (`httpResource`), que se recarga tras crear, editar o borrar.
- Los componentes de `shared/ui` y cómo se usan `mlt-recurso` y `mlt-tabla` están en [recurso y tabla](../../agents_wiki/front/recurso-y-tabla.md).
- La app se compila, arranca y prueba con `just` (skill `k-just`): `just build`, `just start`, `just info`, `just test-offline-fast` y `just test-online-slow`. El proyecto ya tiene e2e: `front/playwright.config.ts`, `front/e2e/seed.spec.ts`, `front/e2e/fixtures.ts` y 5 tests en `front/e2e/comunidades-autonomas/` (ver [tests e2e](../../agents_wiki/front/test-e2e.md)).
- Los escenarios están en [`spec/escenarios.md`](spec/escenarios.md), un fichero suelto de escenarios.
- En una VM de agent-sandbox el JDK 25 que pide el back está en `/usr/lib/jvm/java-25-openjdk-amd64` (el `java` del `PATH` es el 21) y los navegadores de Playwright de `/opt/ms-playwright` pueden no ser los de la versión de `@playwright/test` del proyecto.

## Fases

1. [Fase 1 · Entorno y funcionalidad](tareas-001.md) — que el proyecto compile y pase los e2e en cualquier máquina con JDK 25 instalado, el campo «Buscar» con sus tests unitarios, y lanzar la app para verlo funcionar en el navegador.
2. [Fase 2 · Depurar la app](tareas-002.md) — un check por escenario con `do-test-e2e-depurar`, que deja su `.guion.md`.
3. [Fase 3 · Crear los tests](tareas-003.md) — un check por escenario con `do-test-e2e-crear`, que deja su `.spec.ts`, y la suite entera.

## Decisiones

- **Filtrar en el front**: el listado ya trae todo; no hace falta un endpoint de búsqueda con tan pocos datos.
- **Sin mayúsculas ni tildes**: se compara el nombre y lo escrito en minúsculas y sin diacríticos (`normalize('NFD')` quitando las marcas), para que «andalucia» encuentre «Andalucía».
- **Se filtra al escribir**, sin botón de buscar; la búsqueda no va en la URL.
- **El mensaje sin resultados** es «Ninguna comunidad coincide con «<texto>».» y sustituye a la tabla.
- **Los escenarios leen las comunidades iniciales**: no las cambian, así que no chocan con otros tests ni dependen del orden.
- **Los tests van en `front/e2e/buscar-comunidades/`**, una subcarpeta para este fichero de escenarios.
- **Preparar el entorno es parte del plan** y cambia `scripts/lib/comun.sh` (la tarea lo pide expresamente, como exige `k-just`).

## Descartado

- Buscar también por código: con dos cifras se ve a simple vista.
- Un endpoint `GET /comunidades-autonomas?nombre=`: más trabajo y sin ventaja con 19 filas.

## Fuera de alcance

- Paginar u ordenar la tabla.
- Guardar la búsqueda al recargar o al volver a la pantalla.

## Documentación

- `agents_wiki/front/recurso-y-tabla.md`: cómo se filtra en el front lo que trae un `httpResource` (un `computed` sobre su valor), si el patrón queda reutilizable.
- `agents_wiki/front/test-e2e.md`: nada nuevo, salvo que haga falta decir algo de la carpeta `buscar-comunidades/`.
- `agents_wiki/comun/arrancar.md`: que el `justfile` busca el JDK que pide el back también en `/usr/lib/jvm`.
