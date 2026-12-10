---
description: Visión general de la arquitectura, las dos partes del sistema y cómo se comunican.
---

# Arquitectura

El proyecto tiene dos partes, cada una en su propio lenguaje y con su propia estructura de carpetas:

- **El back**, en Java + Spring Boot: un **monolito modular**, es decir, un único despliegue organizado en **módulos de negocio** (`catalog`, `orders`, `users`, `shipping`...) con límites explícitos y verificables. Cada módulo expone una **API pública** y sus **DTO**; el resto de su código queda en `internal`, con sus capas. En detalle en [la arquitectura del back](../back/arquitectura.md).
- **El front**, en Angular + Angular Material: los componentes los pone Material y el aspecto de la app lo decide el **sistema de diseño**, escrito en SASS en `src/styles/`. La estructura de carpetas de `src/app/` y las reglas de importación están en [la arquitectura del front](../front/arquitectura.md).

## Esquema de las dos partes

```
back/  (Java + Spring Boot, un único despliegue)
└─ src/main/java/.../store/              paquete base de la aplicación
   ├─ catalog/                           un módulo por capacidad de negocio
   │  ├─ CatalogModule                   API pública del módulo (raíz del paquete)
   │  ├─ dto/                            DTO públicos: el contrato con el exterior
   │  └─ internal/                       implementación privada del módulo
   │     ├─ application/                 CatalogModuleImpl
   │     ├─ controller/                  CatalogController
   │     ├─ usecase/                     flujo iniciado por una persona usuaria
   │     ├─ domain/                      CatalogService y los modelos
   │     └─ persistence/                 CatalogRepositoryImpl
   ├─ orders/                            otros módulos de negocio, igual que catalog
   ├─ users/
   └─ shipping/

front/
└─ src/
   ├─ styles/                            SASS del sistema de diseño (tokens, overrides de Material)
   └─ app/
      ├─ api/                            todo lo que habla con el servidor
      │  ├─ api.ts                       API_BASE_URL y apiUrl()
      │  ├─ <controller>/                un servicio por controller Java, con sus modelos
      │  └─ views/                       modelos que devuelven varios controllers
      ├─ core/
      │  └─ auth/                        la sesión: Sesion, guards y authInterceptor
      ├─ shared/
      │  ├─ ui/                          genéricos: componentes, diálogos y layout reutilizables
      │  └─ common/                      propio de esta app: el marco (main-layout) y el login
      └─ features/
         └─ <funcionalidad>/             paginas/, dialogos/ y componentes/ de la funcionalidad
```

## Cómo se comunican: REST

El front y el back se comunican por HTTP con JSON. La comunicación es siempre la misma cadena:

```
Persona usuaria → features/ → api/ → HTTP (REST) → Controller → UseCase → Service
```

- **`app/api/` refleja los controllers Java del back**: una carpeta por controller, en kebab-case y sin el sufijo `Controller` (`ComunidadAutonomaController` → `api/comunidad-autonoma/`). Dentro van el servicio `<controller>-api.ts` y los `.model.ts` de lo que devuelve.
- **Las URLs las monta `api/`**: `api.ts` define la URL base `API_BASE_URL` y la función `apiUrl()`, que construye la URL de cada endpoint. Los servicios de `api/` no escriben URLs a mano.
- **Las lecturas de los servicios devuelven `httpResource`**: es lo que reciben las páginas a través de `mlt-recurso`, que muestra la carga, los errores y los datos. Las escrituras (crear, modificar, borrar) devuelven un `Observable` de `HttpClient`.
- **El contrato son los DTO públicos de los módulos**: lo que el back devuelve es lo que los módulos exponen en su API pública; los `.model.ts` de `api/` son su reflejo en TypeScript. El front no conoce nada del `internal` de ningún módulo.
- **Estados, errores y CORS** (el cuerpo `{"mensajes": [...]}` de los errores, por ejemplo) están en [la API REST](api.md).

## La sesión

Hoy no hay sesión: el front no tiene `core/` ni login, y el back no comprueba accesos (ver [la API](api.md)). Lo que sigue es cómo está diseñada la sesión:

La sesión de la persona usuaria la lleva el front, en `core/auth/`:

- `Sesion` guarda quién ha entrado.
- Los guards controlan el acceso a las rutas: `authGuard` manda al login si no hay sesión y `loginGuard` saca del login si ya la hay.
- `authInterceptor` acompaña cada petición HTTP; cuando el servidor dice que la sesión ha caducado, manda a la persona usuaria al login.

---

Fuentes:

- [DIW · Angular: Estructura de carpetas](https://logongas.es/doku.php?id=clase:daw:diw:angular-estructura-carpetas)
- [DWS · Monolito modular](https://cesguiro.es/doku.php/clase/daw/dws/modulith)
