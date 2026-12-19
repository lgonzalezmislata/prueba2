# Escenarios · Buscar comunidades autónomas

Los escenarios de la búsqueda por nombre en la pantalla «Comunidades autónomas». Cada uno acaba siendo un test e2e en `front/e2e/buscar-comunidades/`.

Las comunidades de la `partida` son de las 19 que trae la aplicación al arrancar: los escenarios solo las leen, no las cambian.

```escenario
ESC-01 · Buscar por una parte del nombre
  tipo: feliz
  partida: la tabla tiene «Comunitat Valenciana» y «Galicia»
  pasos:
    1. En «Comunidades autónomas» escribe «valen» en el campo «Buscar»
  espera:
    - Se ve la fila «Comunitat Valenciana»
    - No se ve la fila «Galicia»
```

```escenario
ESC-02 · Buscar sin mayúsculas ni tildes
  tipo: alternativa
  partida: la tabla tiene «Andalucía»
  pasos:
    1. En «Comunidades autónomas» escribe «ANDALUCIA» en el campo «Buscar»
  espera:
    - Se ve la fila «Andalucía»
```

```escenario
ESC-03 · Búsqueda sin resultados
  tipo: error
  partida: ninguna comunidad tiene «zzz» en el nombre
  pasos:
    1. En «Comunidades autónomas» escribe «zzz» en el campo «Buscar»
  espera:
    - Se ve «Ninguna comunidad coincide con «zzz».»
    - La tabla no tiene ninguna fila de comunidad
```

```escenario
ESC-04 · Borrar la búsqueda
  tipo: alternativa
  partida: la tabla tiene «Comunitat Valenciana» y «Galicia»
  pasos:
    1. En «Comunidades autónomas» escribe «valen» en el campo «Buscar»
    2. Pulsa «Borrar búsqueda»
  espera:
    - El campo «Buscar» está vacío
    - Se ven las filas «Comunitat Valenciana» y «Galicia»
```
