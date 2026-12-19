---
description: Cómo compilar, arrancar, parar y probar el proyecto con el justfile (recetas, .run/, puertos, Java 25), qué cuentan los tests de cada parte y cómo probar los endpoints con curl.
---

# Arrancar y probar

El proyecto tiene dos partes: el back, en el puerto 8080, y el front, en el 4200. Se compilan, arrancan, paran y prueban con el `justfile` de la raíz, nunca con las órdenes de Maven o npm a mano. `just` a secas explica las recetas. El código de cada receta está en `scripts/<receta>.sh` (lo común, en `scripts/lib/comun.sh`) y las recetas propias de una persona van en `justfile.extension`.

## Las recetas

| Receta | Qué hace |
|--------|----------|
| `just build` | Compila el back (jar en `back/target`) y el front (`front/dist`, ignorado por git) |
| `just start` | Arranca el back (el jar) y el front (`ng serve`) en segundo plano y vuelve cuando los dos responden (hasta 180 s cada uno). Hay que haber hecho antes `just build` |
| `just stop` | Para los dos y comprueba que sus puertos quedan libres |
| `just info` | Escribe en JSON la URL de cada servicio y si está arrancado (`running`); sale con 0 aunque estén parados |
| `just test-offline-fast` | Los tests del back y del front, que no necesitan la app arrancada |
| `just test-online-slow` | La suite e2e, que necesita la app arrancada: no la arranca (ver [los tests e2e](../front/test-e2e.md)) |

Las otras recetas del contrato de `k-just` (`test-offline-slow`, `test-offline-long-running`, `test-online-fast` y `test-online-long-running`) existen pero no están implementadas: fallan diciéndolo.

- `.run/` (ignorado por git) guarda de cada servicio su log (`.run/back.log`, `.run/front.log`) y su pid (`.run/back.pid`, `.run/front.pid`). Si un servicio no arranca, el motivo está en su log.
- `just start` falla si el 8080 o el 4200 los está usando otro proceso, o si ese servicio ya está arrancado por `just` (hay que lanzar antes `just stop`).
- Los puertos se pueden cambiar con `BACK_PORT` y `FRONT_PORT` en un `.env` de la raíz (ignorado por git), pero **no valen sin más**: el front llama al back en la `API_BASE_URL` de [api.ts](/front/src/app/api/api.ts), fija en `http://localhost:8080`, y el back solo acepta el origen `http://localhost:4200` ([CorsConfig](/back/src/main/java/com/example/prueba2/comunidadautonoma/internal/controller/CorsConfig.java), ver [la API](api.md)). Mientras no se cambien las dos cosas, hay que dejar los puertos 8080 y 4200.
- El back necesita Java 25 (el `<java.version>` de su `pom.xml`). Si el `java` del `PATH` no es de esa versión, los scripts usan el JDK que encuentren en `/opt/java/jdk-25.*`; si no hay ninguno, fallan diciéndolo. Maven y Node `^22.22.3`, `^24.15.0` o `>=26` (lo que pide Angular CLI) tienen que estar instalados. Si falta `front/node_modules`, los scripts hacen `npm ci`.

## Back

- El puerto es el de `server.port` en [application.properties](/back/src/main/resources/application.properties); `just start` lo cambia con `--server.port` al de `BACK_PORT`.
- No hay base de datos: los datos viven en memoria y se pierden al parar el back (ADR-04 de [las decisiones del back](../back/ADR.md)).
- Sus tests incluyen `ApplicationModulesTest`, que verifica los límites entre módulos. Para pasar solo los del back, `mvn test` desde `back/`.

## Front

- Sus tests son unitarios, con Vitest sobre jsdom: no necesitan navegador ni back. Para pasar solo los del front, `npm test` desde `front/` (ejecuta `ng test --no-watch`).
- `http://localhost:4200` redirige a `/comunidades-autonomas`: el marco de la app —cabecera, menú lateral con la opción «Comunidades autónomas» y pie— con el mantenimiento completo en el contenido (ver [comunidad autónoma](../dominio/comunidad-autonoma.md)). Esa pantalla pide los datos al back, así que hay que tenerlo arrancado; si no lo está, el front enseña «No se puede conectar con el servidor.» en lugar de los datos.
- `just build` termina bien pero avisa de que el bundle inicial pasa los 500 kB del presupuesto de aviso de [angular.json](/front/angular.json) (el de error es de 1 MB); viene sobre todo del CSS del sistema de diseño.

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
