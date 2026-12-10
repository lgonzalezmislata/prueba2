---
description: Estructura de carpetas de la wiki del proyecto con las arquitecturas de servidor, cliente y diseño, en tres fases.
---

# Plan · Wiki con la arquitectura del proyecto (servidor, cliente y diseño)

Crear la wiki del proyecto (`agents_wiki/`) que define la arquitectura que el proyecto de clase debe seguir según los apuntes de los profesores, con tres bloques: servidor (monolito modular), cliente (Angular + Material) y sistema de diseño (dentro del cliente).

## Intención

El proyecto de clase (repositorio `prueba2`) está vacío: solo hay `README.md` y `agents.config.json`. No hay wiki, no hay código y no hay planes anteriores. Antes de programar, el proyecto necesita su arquitectura definida según los apuntes de los profesores, y esa definición tiene que quedar documentada en la wiki del proyecto para que tanto el alumno como los agentes que programen el proyecto la consulten y la sigan.

Al acabar el plan, `agents_wiki/` existe con su `index.md`, la visión general de las dos partes (`comun/arquitectura.md`), la arquitectura del servidor (`back/`), la del cliente (`front/`) y el sistema de diseño como tema dentro del cliente (`front/sistema-diseno/`), todo con el formato de la wiki (frontmatter con `description`, glosarios, ADR y temas con `TEMA.md`).

## Contexto

- Estado del repositorio: vacío (solo `README.md` y `agents.config.json`, que fija `wiki: agents_wiki`, `planes: agents_plans` y rama principal `master`).
- Tecnologías confirmadas por el usuario: back en Java + Spring Boot con monolito modular (Spring Modulith); front en Angular + Angular Material con SASS.
- Los apuntes de los profesores leídos para este plan (cada página de la wiki cita el suyo como fuente):
  - DWS · Monolito modular: https://cesguiro.es/doku.php/clase/daw/dws/modulith
  - DIW · Angular: Estructura de carpetas: https://logongas.es/doku.php?id=clase:daw:diw:angular-estructura-carpetas
  - DIW · Angular: Diálogos: https://logongas.es/doku.php?id=clase:daw:diw:angular-dialogos
  - DIW · Sistema de diseño: Estructura de carpetas: https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-estructura-carpetas
  - DIW · Sistema de diseño: Tokens: https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-tokens
  - DIW · Sistema de diseño: Globales: https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-globales
  - DIW · Sistema de diseño: Layout: https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-layout
  - DIW · Sistema de diseño: BEM (referenciado por los anteriores): https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-bem
  - DIW · Angular: Personalizando Material (referenciado por los anteriores): https://logongas.es/doku.php?id=clase:daw:diw:angular-material-tokens
- La wiki no existe: este plan la crea. Las páginas siguen el formato acordado del kit (frontmatter solo con `description`, `index.md` como entrada, un `glosario.md` y un `ADR.md` por carpeta cuando toca, temas con `TEMA.md` que no se listan en el index).

## Fases

1. [Fase 1 · Servidor](tareas-001.md) — crea la wiki (`index.md`), la visión general (`comun/arquitectura.md`) y la arquitectura del servidor en `back/` (monolito modular con módulos de negocio, API pública e `internal`, casos de uso, relaciones por IDs y verificación con Spring Modulith y ArchUnit).
2. [Fase 2 · Cliente](tareas-002.md) — documenta en `front/` la arquitectura del cliente: estructura de carpetas de `app/` (`api/`, `core/`, `shared/`, `features/`), rutas, reglas de importación, el papel de Angular Material y los diálogos.
3. [Fase 3 · Diseño (dentro de cliente)](tareas-003.md) — crea el tema `front/sistema-diseno/` con las carpetas de SASS, BEM, tokens, globales, layouts y la personalización de Angular Material.

## Decisiones

- Tecnologías: back en Java + Spring Boot con monolito modular (Spring Modulith); front en Angular + Angular Material con SASS. Confirmado por el usuario.
- Carpetas de la wiki `back/` y `front/`, no `servidor/` y `cliente/`: como llaman a las partes los apuntes y la convención de la wiki del kit. Usuario.
- Estructura completa de la wiki: además de las arquitecturas, `index.md`, `comun/arquitectura.md`, y `ADR.md` y `glosario.md` en `back/` y `front/`. Usuario.
- Tres fases, servidor / cliente / diseño: `index.md` y `comun/` se crean en la fase 1 para que la wiki quede usable desde la primera fase. Usuario.
- Los dos apuntes extra referenciados por los dados (BEM y Personalizando Material) se incluyen como páginas del tema de diseño. Usuario.
- Los diálogos van en página propia `front/dialogos.md` (marco `mlt-dialogo`, servicios con `ConfiguracionDialogo`), no dentro de `front/arquitectura.md`. Usuario.
- Los ADR de `back/`, `front/` y `front/sistema-diseno/` recogen las decisiones de los apuntes (monolito modular, relaciones por IDs, dos flujos de entrada, Material pone los componentes, tokens en vez de números mágicos, overrides en vez de clases internas, componente de Angular o solo CSS). No hay ADR en `comun/`: la comunicación front-back se describe en `comun/arquitectura.md` y en los apuntes no hay elección con alternativas a ese nivel.

## Documentación

Este plan crea la wiki desde cero, así que la documentación que se genera es la propia wiki. Al aplicar cada fase se crea o actualiza `agents_wiki/index.md` con las páginas de esa fase (las descripciones del index son las mismas frases que el frontmatter de cada página). No hay páginas previas que actualizar. Queda para más adelante (cuando haya código o funcionalidad): `dominio/`, y las páginas de `comun/` sobre compilar y arrancar, despliegue, git y e2e.

## Dudas pendientes

Ninguna.

## Descartado

- Carpetas `servidor/` y `cliente/` en la wiki: se usa `back/` y `front/`, como los apuntes y la convención del kit.
- Meter los diálogos dentro de `front/arquitectura.md`: es un asunto con entidad propia (marco, servicios, `ConfiguracionDialogo`) y la página de arquitectura queda ligera.
- Una página de introducción al sistema de diseño (el apunte «Diseño Web: Sistema de diseño», que no se dio): el `TEMA.md` ya hace de entrada del tema.
- Documentar otros temas de DWS (API first, validación, JPA, JWT, Spring Security, eventos, logs, concurrencia...): solo se pidió el monolito modular; el resto se documentará cuando se pida o haya código.
- Un `comun/ADR.md`: no hay decisión con alternativas descartadas a nivel común en los apuntes leídos.

## Fuera de alcance

- Crear el código del proyecto (back y front de código): el plan solo crea la wiki.
- La carpeta `dominio/` de la wiki (glosario de negocio, usuarios, conceptos y procesos): no hay funcionalidad definida todavía; se creará cuando la haya.
- Las páginas de `comun/` sobre compilar y arrancar, despliegue, git y e2e: no se han pedido y no hay proyecto que documentar.
- Los demás temas de los apuntes de DIW y DWS que no se dieron ni son referenciados por los dados (Angular: creación y atributos de componentes, instalación de Material, SASS, CSS...).
