---
description: El sistema de diseño propio, con las carpetas de SASS, BEM, tokens, globales, layouts y la personalización de Angular Material.
---

# El sistema de diseño

El sistema de diseño es el SASS propio del front, todo él en `src/styles/`: decide el **aspecto de la app** —colores, tipografía, tamaños, espaciados— mientras que **los componentes los pone Angular Material**, al que el sistema viste. Una tabla de Material es la misma tabla en todas las apps; lo que cambia de una app a otra es cómo está vestida, y eso lo define este sistema.

Dos piezas lo atraviesan todo y conviene tenerlas presentes en todas las páginas del tema: las clases se nombran con **BEM** (bloques `c-`, layouts `l-`, modificadores globales `g--`) y **todos los valores del CSS van con tokens** (`--mlt-sys-*`), nunca números mágicos ni `style` en el HTML. Dónde encaja este tema en el conjunto del front está en [la arquitectura del front](../arquitectura.md).

## Las páginas del tema

- [Estructura de carpetas](estructura-carpetas.md) — Las seis carpetas de `src/styles`, qué va en cada una y cómo las carga Angular.
- [BEM](bem.md) — Cómo se nombran las clases: bloques, elementos y modificadores, con los prefijos `c-` y `l-` y el modificador global `g--`.
- [Tokens](tokens.md) — Los valores del sistema: tokens de sistema `--mlt-sys-*`, tokens de diseño por componente y estado privado, y quién cambia a quién.
- [Globales](globales.md) — Las utility classes `g--` que cambian una sola cosa usando tokens, con sus versiones responsivas.
- [Layout](layout.md) — Los bloques de layout `l-`, con padre y áreas, `l-flex` y `l-columns` y sus reglas.
- [Personalizando Material](material-tokens.md) — Cómo se personaliza Angular Material: Design Tokens, System Tokens, el tema y las paletas.
- [Glosario](glosario.md) — Las palabras del sistema de diseño y qué significan.
- [ADR](ADR.md) — Las decisiones del sistema de diseño y por qué.

El orden del índice es también el de lectura: primero dónde va cada cosa y cómo se carga, después cómo se nombran las clases y con qué valores se visten, y al final cómo se aplica a Angular Material. El glosario y los ADR son de consulta.
