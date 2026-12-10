---
description: Decisiones de la arquitectura del front y por qué.
---

# ADR del front

Las decisiones de arquitectura que toma el front, con su contexto, las alternativas que se descartaron y sus consecuencias. Cómo queda la arquitectura resultante está en [la arquitectura del front](arquitectura.md).

## ADR-01 · Los componentes los pone Angular Material, y los mlt-* solo cuando aportan

### Contexto

El front (Angular + Angular Material) tiene que pintar tablas, tarjetas, campos de formulario, menús o diálogos. Programar esos componentes propios duplica lo que Material ya ofrece y obliga a mantener dos APIs para lo mismo: la de Material por dentro y la propia por fuera. Pero tampoco conviene envolver cada componente de Material en uno propio sin más: una capa que no aporta nada es una capa más que mantener y que leer.

### Decisión

**Los componentes los pone Angular Material**: en las plantillas se usan los `mat-*` directamente. Se crea un componente propio (`mlt-*`, en `shared/ui/componentes/`) solo cuando:

- **Material no lo tiene**: el título de una página, un texto, los mensajes de error o un campo de solo lectura (`mlt-titulo`, `mlt-texto`, `mlt-mensajes`, `mlt-campo-lectura`).
- **El mismo código de Material se repite en muchas páginas**: la tabla, la tarjeta, el campo de edición, la carga o el marco del diálogo (`mlt-tabla`, `mlt-tarjeta`, `mlt-campo-edicion`, `mlt-cargando`, `mlt-recurso`, `mlt-dialogo`). El criterio es que envolverlo quita trabajo, como `mlt-tabla`, que convierte un `matColumnDef` por columna en una línea por columna.

### Alternativas descartadas

- **Un componente propio por cada componente de Material** (un `mlt-icono` que por dentro sea un `mat-icon`): no aporta nada —esconde la API de Material sin facilitar su uso— y multiplica el código que mantener: cada componente nuevo de Material tendría su envoltorio, su test y su documentación para seguir haciendo lo mismo.

### Consecuencias

- `shared/ui/componentes/` queda **casi vacía**: solo hay `mlt-*` donde Material no llega o donde se quita repetición.
- En las plantillas de `features/` casi no aparecen etiquetas de Material: solo `mat-icon` y `mat-progress-bar`; todo lo demás llega ya envuelto en un `mlt-*`.
- El conocimiento de Material se concentra en `shared/`: una página solo compone `mlt-*` y no sabe qué componente de Material hay debajo, así que cambiar ese componente no toca las páginas.

---

Fuentes:

- [DIW · Angular: Estructura de carpetas](https://logongas.es/doku.php?id=clase:daw:diw:angular-estructura-carpetas)
