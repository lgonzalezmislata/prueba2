---
description: Monolito modular, módulos de negocio con API pública e internal, capas, dos flujos de entrada y verificación con Spring Modulith y ArchUnit.
---

# Arquitectura del back

El back es un **monolito modular**: un único despliegue organizado en **módulos de negocio** con límites explícitos y verificables. Todas las capacidades de la aplicación se construyen y despliegan como una sola unidad (Java + Spring Boot); el problema que evita esta arquitectura no es el despliegue único, sino que el código de catálogo, pedidos, usuarios o envíos acabe repartido por paquetes compartidos, con dependencias difíciles de reconocer y controlar.

Cada módulo reúne el código de una capacidad concreta y limita cómo pueden utilizarlo los demás: expone una **API pública** y sus **DTO**, y el resto de su código queda en `internal`. La visión de conjunto de las dos partes del sistema está en [la arquitectura común](../comun/arquitectura.md).

## Un módulo de negocio

Hay **un paquete por capacidad de negocio** directamente bajo el paquete base de la aplicación. En una tienda serían `catalog`, `orders`, `users` y `shipping`; con base `com.example.store`, Spring Modulith detecta cada paquete hijo directo (`com.example.store.catalog`, `com.example.store.orders`...) como un módulo.

Los ejemplos de esta página usan una tienda; el módulo real del proyecto es `comunidadautonoma`, en [/back/src/main/java/com/example/prueba2/comunidadautonoma](/back/src/main/java/com/example/prueba2/comunidadautonoma), y sigue esta misma estructura.

La estructura de un módulo, tomando el catálogo como ejemplo:

```
catalog/
├─ CatalogModule                      API pública del módulo (raíz del paquete)
├─ dto/                               DTO públicos: el contrato con el exterior
└─ internal/                          implementación privada del módulo
   ├─ application/                    CatalogModuleImpl
   ├─ controller/                     CatalogController
   ├─ usecase/                        caso de uso: flujo iniciado por una persona usuaria
   ├─ domain/                         CatalogService y los modelos
   └─ persistence/                    CatalogRepositoryImpl
```

- **API pública en la raíz del módulo**: `CatalogModule` es lo que otros módulos conocen y usan. El paquete raíz de cada módulo es su API pública; sus subpaquetes son internos, salvo que se expongan explícitamente.
- **DTO públicos**: forman parte del contrato. Pueden ir en `catalog.dto`, expuesto con un `package-info.java` y `@NamedInterface("dto")`:

  ```java
  @org.springframework.modulith.NamedInterface("dto")
  package com.example.store.catalog.dto;
  ```

  o colocarse directamente en el paquete raíz del módulo, donde son públicos por defecto y no hace falta `@NamedInterface` ni `package-info.java` para exponerlos.
- **El resto del código en `internal`**, organizado en capas:
  - `application`: `CatalogModuleImpl`, la implementación de la API pública, que delega en el servicio.
  - `controller`: `CatalogController`, la entrada por HTTP.
  - `usecase`: los casos de uso, que coordinan los flujos iniciados por una persona usuaria.
  - `domain`: `CatalogService` y los modelos de dominio (aquí vive también la interfaz del repositorio, `CatalogRepository`).
  - `persistence` (o `repository`): `CatalogRepositoryImpl`, la implementación del repositorio.

Así, otro módulo depende del contrato del catálogo —su API pública y sus DTO—, no de `CatalogModuleImpl` ni de `CatalogService`.

## Los dos flujos de entrada

Llegan operaciones por dos caminos distintos, y se mantienen separados:

- **Persona usuaria, por HTTP**: `Controller → UseCase → Service`. El caso de uso coordina el flujo iniciado por la persona usuaria y comprueba las **políticas de acceso** de ese flujo (ser administradora para crear un libro, estar logueada para consultar el carrito) antes de llamar al servicio. Estas comprobaciones no van en el controlador —quedarían mezcladas con HTTP y habría que repetirlas con cada controlador nuevo— ni en el servicio —evaluaría con un contexto de usuario llamadas que no vienen de una persona—.
- **Otro módulo**: `Module → ModuleImpl → Service`. La llamada entra por la API pública y llega directa al servicio, que aplica solo sus **reglas e invariantes**, que deben cumplirse siempre, venga la llamada de una persona usuaria o de otro módulo. Por ejemplo, el módulo de envíos puede pedir cancelar un pedido sin actuar como la persona dueña de ese pedido.

```
Persona usuaria ──HTTP──▶ Controller ──▶ UseCase ──comprueba acceso──▶ Service
Módulo consumidor ──────▶ Module ──────▶ ModuleImpl ─────────────────▶ Service
```

Los casos de uso representan flujos de entrada, no operaciones reutilizables: **no se llaman entre sí** ni desde la API pública. Si un caso de uso llamara a otro, acoplaría ambos flujos y arrastraría las decisiones de acceso del caso invocado. Cuando varios flujos necesitan la misma operación, esa operación baja al servicio, que es quien la comparte.

## Modelos privados y relaciones por identificadores

Cada módulo mantiene sus modelos de dominio dentro de su `internal`, y las reglas de arquitectura impiden que otros módulos dependan de ese paquete: esos modelos **no salen del módulo**.

Por eso, las referencias a otros módulos son **identificadores**, no objetos: `Order` (de `orders`) guarda `userId: UUID` en lugar de un campo de tipo `User` de `users.internal`, y `OrderDetail` guarda `productId: UUID` en lugar de un `Product` de `catalog.internal`. Importar un modelo interno de otro módulo violaría el límite entre ambos; el tipo del identificador (aquí `UUID`) tampoco importa clases internas, y puede ser un tipo definido localmente en el módulo consumidor o incluido en un contrato público.

Si hace falta más datos del usuario o del producto, se piden a **la API pública del módulo propietario**, que devuelve sus DTO.

## Verificación: Spring Modulith y ArchUnit

La estructura expresa los límites, pero no los hace cumplir por sí sola: que una clase esté en un paquete llamado `internal` no la hace inaccesible si es pública. Los límites se verifican con **tests de arquitectura**:

- **Spring Modulith** verifica el modelo modular completo con un test que **no arranca el contexto de Spring** (analiza la estructura de paquetes y sus dependencias), en `src/test/java/com/example/store/ApplicationModulesTest.java`:

  ```java
  package com.example.store;

  import org.junit.jupiter.api.Test;
  import org.springframework.modulith.core.ApplicationModules;

  class ApplicationModulesTest {

      @Test
      void verifiesModuleStructure() {
          ApplicationModules.of(Application.class).verify();
      }
  }
  ```

  Detecta **ciclos entre módulos**, **accesos a paquetes internos** y **dependencias no permitidas**. Las dependencias permitidas se declaran en el `package-info.java` del módulo consumidor; por ejemplo, `orders` puede depender solo de los DTO de `catalog`:

  ```java
  @org.springframework.modulith.ApplicationModule(
      allowedDependencies = "catalog::dto"
  )
  package com.example.store.orders;
  ```

- **ArchUnit** para reglas más finas que Modulith no cubre. Dos ejemplos: prohibir a las clases ajenas a `catalog` depender de su `internal`,

  ```java
  @ArchTest
  static final ArchRule outside_catalog_must_not_use_internal =
      noClasses()
          .that().resideOutsideOfPackage("..catalog..")
          .should().dependOnClassesThat()
          .resideInAPackage("..catalog.internal..");
  ```

  y exigir dentro del módulo que las dependencias sigan el flujo `Controller → UseCase → Service`. ArchUnit también puede comprobar que los casos de uso no se invoquen entre sí y que `CatalogModule` no dependa de ellos.

Esto es **verificación por tests, no protección en tiempo de compilación**: el test falla si hay una dependencia que incumple las reglas, pero no impide escribir la importación ni compilar el código. Spring Modulith usa por debajo el análisis de dependencias de ArchUnit, y ofrece además facilidades para documentar la estructura y probar módulos por separado, sin sustituir todas las reglas de ArchUnit.

## Qué cambia y qué permanece

El monolito modular mantiene un único despliegue, pero organiza el código en módulos de negocio con límites explícitos y verificables. Frente a la organización por capas:

| Dimensión | Organización por capas | Monolito modular |
| --- | --- | --- |
| Despliegue | Una aplicación | Sigue siendo una aplicación y un único despliegue |
| Organización | Las capas organizan por responsabilidad técnica, no por capacidad de negocio | Conserva las capas dentro de cada módulo de negocio |
| Colaboración entre módulos | La estructura no define límites explícitos entre capacidades de negocio | Los módulos se relacionan mediante API pública y DTO |
| Entradas | Los flujos de entrada llegan a los servicios | Separa `Controller → UseCase → Service` de `Module → ModuleImpl → Service` |
| Modelos | Puede haber referencias directas entre modelos de distintas capacidades | Los modelos de otros módulos se relacionan mediante IDs |
| Verificación | La estructura depende principalmente de convenciones | ArchUnit y Spring Modulith ayudan a verificar los límites entre módulos |

---

Fuentes:

- [DWS · Monolito modular](https://cesguiro.es/doku.php/clase/daw/dws/modulith)
