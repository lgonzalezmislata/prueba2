# Wiki de prueba2

Wiki del proyecto de clase (DAW). El proyecto tiene dos partes: el back, en Java + Spring Boot organizado como monolito modular, y el front, en Angular con Angular Material y SASS. El dominio funcional arranca con el mantenimiento de las comunidades autónomas de España (ver, crear, modificar y borrar), servido por el back; el front lo muestra en una pantalla con el listado y un diálogo para el detalle, el alta y la edición, dentro del marco de la app (cabecera, menú lateral y pie).

Esta wiki recoge la arquitectura que el proyecto debe seguir: qué es cada parte, cómo está organizada y cómo se comunican entre ellas. Es la referencia tanto para quien programa como para los agentes que trabajen en el proyecto. La wiki crecerá con el proyecto: documentará el dominio funcional a medida que se defina.

## Dominio

- [Glosario del dominio](dominio/glosario.md) — Las palabras del dominio (comunidad autónoma, código del INE) y qué significan.
- [Comunidad autónoma](dominio/comunidad-autonoma.md) — Qué es una comunidad autónoma en el proyecto, sus datos, sus reglas de mantenimiento, cómo se usa la pantalla y las 19 que hay al empezar.

## Común

- [Arquitectura](comun/arquitectura.md) — Visión general de la arquitectura, las dos partes del sistema y cómo se comunican.
- [La API REST](comun/api.md) — El contrato REST entre el front y el back - URLs, estados HTTP, formato JSON de los errores y CORS.
- [Arrancar y probar](comun/arrancar.md) — Cómo arrancar el back y el front, ejecutar sus tests y compilarlos, usarlos juntos y probar los endpoints con curl.

## Back

- [Arquitectura del back](back/arquitectura.md) — Monolito modular, módulos de negocio con API pública e internal, capas, dos flujos de entrada y verificación con Spring Modulith y ArchUnit.
- [Glosario del back](back/glosario.md) — Las palabras propias del back y qué significan.

## Front

- [Arquitectura del front](front/arquitectura.md) — Estructura de carpetas del front en Angular, con api, core, shared y features, rutas y reglas de importación.
- [Los diálogos](front/dialogos.md) — Cómo se crean y se abren los diálogos, con el marco mlt-dialogo, los servicios con ConfiguracionDialogo, lo que devuelve cada tipo de diálogo y dónde va cada fichero.
- [mlt-recurso y mlt-tabla](front/recurso-y-tabla.md) — Cómo se pasan los datos de un httpResource a la tabla o a una ficha con mlt-recurso, el contrato RecursoLectura, las columnas de acciones de mlt-tabla y de dónde salen los mensajes de error.
- [Glosario del front](front/glosario.md) — Las palabras propias del front y qué significan.
- [El sistema de diseño](front/sistema-diseno/TEMA.md) — El sistema de diseño propio, con las carpetas de SASS, BEM, tokens, globales, layouts y la personalización de Angular Material.
