---
description: El contrato REST entre el front y el back - URLs, estados HTTP, formato JSON de los errores y CORS.
---

# La API REST

Cómo hablan el front y el back, y lo que el front puede suponer de las respuestas. Los endpoints concretos están en los controllers del back; aquí solo van las reglas comunes. Para arrancar y probar, ver [arrancar y probar](arrancar.md).

## URLs y datos

- Un recurso por módulo de negocio, en plural y kebab-case (`/comunidades-autonomas`), y el elemento por su clave (`/comunidades-autonomas/{codigo}`).
- Las peticiones y las respuestas son JSON. Lo que viaja son los DTO públicos del módulo (ver [la arquitectura del back](../back/arquitectura.md)).
- Operaciones: `GET` de la colección y del elemento, `POST` para crear, `PUT` para modificar y `DELETE` para borrar.

## Estados

| Estado | Cuándo |
|--------|--------|
| 200 | Lectura o modificación correcta, con el DTO |
| 201 | Creación correcta: el cuerpo es el DTO creado y la cabecera `Location` apunta a su URL |
| 204 | Borrado correcto, sin cuerpo |
| 400 | Datos que incumplen una regla del dominio, o cuerpo ausente o que no es un JSON válido |
| 404 | El elemento pedido no existe |

## Formato de los errores

Toda respuesta de error (400 y 404) lleva el mismo cuerpo, con al menos un mensaje:

```json
{"mensajes": ["El código debe tener exactamente 2 dígitos."]}
```

Los mensajes están en español y están pensados para mostrarse tal cual a la persona usuaria: el front no los reinterpreta ni los traduce, solo los pinta. El estado HTTP dice el tipo de error y `mensajes` dice qué ha pasado. Lo produce [ComunidadAutonomaExceptionHandler](/back/src/main/java/com/example/prueba2/comunidadautonoma/internal/controller/ComunidadAutonomaExceptionHandler.java), que traduce las excepciones del dominio.

## CORS

El back solo acepta peticiones desde el origen del front en desarrollo, `http://localhost:4200`, con los métodos `GET`, `POST`, `PUT`, `DELETE` y `OPTIONS`, y expone la cabecera `Location`. Se configura en [CorsConfig](/back/src/main/java/com/example/prueba2/comunidadautonoma/internal/controller/CorsConfig.java).

## Autenticación

Hoy no hay: ningún endpoint pide login y los casos de uso aún no comprueban políticas de acceso.
