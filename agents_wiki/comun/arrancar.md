---
description: Cómo arrancar el back y el front, ejecutar sus tests y compilarlos, usarlos juntos y probar los endpoints con curl.
---

# Arrancar y probar

El proyecto tiene dos partes que se arrancan por separado: el back, en el puerto 8080, y el front, en el 4200.

## Back

Hace falta JDK 25 y Maven. Desde `back/`:

```bash
mvn spring-boot:run    # arranca el back en http://localhost:8080
mvn test               # ejecuta todos los tests, incluido ApplicationModulesTest, que verifica los límites entre módulos
```

- El puerto es el de `server.port` en [application.properties](/back/src/main/resources/application.properties).
- No hay base de datos: los datos viven en memoria y se pierden al parar el back (ADR-04 de [las decisiones del back](../back/ADR.md)).
- El back acepta peticiones del origen `http://localhost:4200` (el del front en desarrollo; ver [la API](api.md)).

## Front

Hace falta Node `^22.22.3`, `^24.15.0` o `>=26` (lo que pide Angular CLI) con su npm. Desde `front/`:

```bash
npm install            # una sola vez, y cada vez que cambie package.json
npm start              # arranca el front en http://localhost:4200, y recarga al cambiar el código
npm test               # ejecuta todos los tests una sola vez (ng test --no-watch)
npm run build          # compila la app en front/dist, ignorado por git
```

- Los tests son unitarios, con Vitest sobre jsdom: no necesitan navegador ni back.
- El front llama al back en la URL `API_BASE_URL` de [api.ts](/front/src/app/api/api.ts), `http://localhost:8080`.
- `http://localhost:4200` redirige a `/comunidades-autonomas`: el marco de la app —cabecera, menú lateral con la opción «Comunidades autónomas» y pie— con el mantenimiento completo en el contenido (ver [comunidad autónoma](../dominio/comunidad-autonoma.md)). Esa pantalla pide los datos al back, así que hay que tenerlo arrancado (ver [los dos juntos](#los-dos-juntos)); con los tests (`npm test`) no hace falta.
- `npm run build` termina bien pero avisa de que el bundle inicial pasa los 500 kB del presupuesto de aviso de [angular.json](/front/angular.json) (el de error es de 1 MB); viene sobre todo del CSS del sistema de diseño.

## Los dos juntos

En dos terminales: `mvn spring-boot:run` en `back/` y `npm start` en `front/`, y se abre `http://localhost:4200`. El front tiene que servirse en el puerto 4200, porque es el único origen que acepta el back (CORS, ver [la API](api.md)). Si una pantalla pide datos y el back no está arrancado, el front enseña «No se puede conectar con el servidor.» en lugar de los datos.

## Probar con curl

Con el back arrancado. Los endpoints están en [el controller](/back/src/main/java/com/example/prueba2/comunidadautonoma/internal/controller/ComunidadAutonomaController.java); el contrato (estados y errores) en [la API](api.md).

```bash
# Lista de las 19 comunidades
curl http://localhost:8080/comunidades-autonomas

# Una comunidad por su código
curl http://localhost:8080/comunidades-autonomas/10

# Crear (201 con Location); los 19 códigos iniciales ya están en uso, así que se usa uno libre
curl -i -X POST http://localhost:8080/comunidades-autonomas \
  -H 'Content-Type: application/json' \
  -d '{"codigo":"20","nombre":"Prueba"}'

# Modificar: solo cambia el nombre; el código es el de la URL
curl -X PUT http://localhost:8080/comunidades-autonomas/10 \
  -H 'Content-Type: application/json' \
  -d '{"nombre":"Comunitat Valenciana (nuevo)"}'

# Borrar (204; un segundo borrado del mismo código da 404)
curl -i -X DELETE http://localhost:8080/comunidades-autonomas/20

# Un error: código mal formado (400 con {"mensajes": [...]})
curl -i -X POST http://localhost:8080/comunidades-autonomas \
  -H 'Content-Type: application/json' \
  -d '{"codigo":"1","nombre":"Prueba"}'
```
