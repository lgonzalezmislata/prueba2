---
description: Las palabras del sistema de diseño y qué significan.
---

# Glosario del sistema de diseño

Las palabras que el sistema de diseño usa con sentido propio en este proyecto, en orden alfabético. Cómo se nombran las clases está en [BEM](bem.md) y de dónde sacan sus valores, en [los tokens](tokens.md).

- **Área**: cada hijo de un bloque de layout, el elemento `__area` o `__area-YYYY`; un hueco del layout donde va otro bloque o un componente. Cómo se usan, en [Layout](layout.md).
- **Bloque**: la clase BEM de un componente o de un layout, con prefijo `c-` o `l-`.
- **Breakpoint**: el ancho de pantalla a partir del que se aplican las versiones responsivas de [las globales](globales.md): tablet 576px, desktop 768px y fulldesktop 992px, los del mapa `$breakpoints`.
- **Elemento**: la parte de un bloque, con la clase `bloque__elemento`; solo existe dentro de un tag de tipo bloque.
- **Estado privado**: las variables `--<c>-privateState-*` con cómo está el componente ahora; su valor depende de los modificadores y solo ellos lo cambian, nunca las propiedades CSS ni quien personaliza. En [Tokens](tokens.md).
- **Modificador**: la clase `--x` que cambia un bloque o un elemento; solo cambia el estado privado del componente, nunca sus tokens.
- **Modificador global**: la clase `g--` que se puede usar con cualquier componente y cambia una sola cosa usando tokens de sistema. Cómo se generan, en [Globales](globales.md).
- **Token de diseño**: la decisión del diseñador sobre un componente, la variable `--<c>-*`; cada uno tiene un único valor, por defecto un token de sistema. En [Tokens](tokens.md).
- **Token de sistema**: la variable global `--mlt-sys-*` con los valores que puede usar cualquier componente: colores, fuentes, tamaños, espaciados… En [Tokens](tokens.md).
- **Utility class**: sinónimo de modificador global.

---

Fuentes:

- [DIW · Sistema de diseño: Tokens](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-tokens)
