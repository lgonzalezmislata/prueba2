# Wiki de prueba2

Wiki del proyecto de clase (DAW). El proyecto tiene dos partes: el back, en Java + Spring Boot organizado como monolito modular, y el front, en Angular con Angular Material y SASS. El dominio funcional (qué hace el proyecto: usuarios, conceptos y procesos) se definirá más adelante, cuando haya funcionalidad.

Esta wiki recoge la arquitectura que el proyecto debe seguir: qué es cada parte, cómo está organizada y cómo se comunican entre ellas. Es la referencia tanto para quien programa como para los agentes que trabajen en el proyecto. La wiki crecerá con el proyecto: documentará el dominio funcional cuando se defina.

## Común

- [Arquitectura](comun/arquitectura.md) — Visión general de la arquitectura, las dos partes del sistema y cómo se comunican.

## Back

- [Arquitectura del back](back/arquitectura.md) — Monolito modular, módulos de negocio con API pública e internal, capas, dos flujos de entrada y verificación con Spring Modulith y ArchUnit.
- [Glosario del back](back/glosario.md) — Las palabras propias del back y qué significan.

## Front

- [Arquitectura del front](front/arquitectura.md) — Estructura de carpetas del front en Angular, con api, core, shared y features, rutas y reglas de importación.
- [Los diálogos](front/dialogos.md) — Cómo se crean y se abren los diálogos, con el marco mlt-dialogo, los servicios con ConfiguracionDialogo y dónde va cada fichero.
- [Glosario del front](front/glosario.md) — Las palabras propias del front y qué significan.
- [El sistema de diseño](front/sistema-diseno/TEMA.md) — El sistema de diseño propio, con las carpetas de SASS, BEM, tokens, globales, layouts y la personalización de Angular Material.
