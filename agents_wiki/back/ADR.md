---
description: Decisiones de la arquitectura del back y por qué.
---

# ADR del back

Las decisiones de arquitectura que toma el back, con su contexto, las alternativas que se descartaron y sus consecuencias. Cómo queda la arquitectura resultante está en [la arquitectura del back](arquitectura.md).

## ADR-01 · El back es un monolito modular organizado en módulos de negocio

### Contexto

El back (Java + Spring Boot) tiene que organizar el código de varias capacidades de negocio: catálogo, pedidos, usuarios, envíos. En un monolito organizado solo por capas técnicas (`controller`, `service`, `repository`...), el código de cada capacidad queda repartido entre los paquetes de cada capa y los límites entre capacidades no son visibles ni verificables: la estructura depende de convenciones y cualquier clase puede acabar dependiendo de cualquier otra.

### Decisión

El back es un **monolito modular**: sigue siendo un único despliegue, pero organizado en **módulos de negocio**, un paquete por capacidad. Cada módulo expone como contrato su **API pública** (el paquete raíz) y sus **DTO públicos**, y guarda todo lo demás en `internal` con sus capas (`application`, `controller`, `usecase`, `domain`, `persistence`). La estructura completa está en [la arquitectura del back](arquitectura.md).

### Alternativas descartadas

- **Organización solo por capas técnicas**: la tabla «Qué cambia y qué permanece» del apunte lo resume. El despliegue único se mantiene igual en ambas, pero por capas no hay límites explícitos entre capacidades de negocio, la colaboración entre ellas no está definida por la estructura y su cumplimiento depende de convenciones en lugar de poder verificarse con tests.

### Consecuencias

- Los límites entre módulos se **verifican automáticamente** con Spring Modulith (`ApplicationModules.of(Application.class).verify()`, que detecta ciclos, accesos a paquetes internos y dependencias no permitidas) y con **ArchUnit** para las reglas finas.
- El **DTO es la única puerta entre módulos**: otro módulo depende del contrato del catálogo —su API pública y sus DTO—, no de `CatalogModuleImpl` ni de `CatalogService`.

## ADR-02 · Las relaciones entre módulos son por identificadores

### Contexto

Los modelos de dominio (`Order`, `Product`, `User`...) son privados de `internal` de cada módulo, y las reglas de arquitectura impiden que otros módulos dependan de ese paquete: esos modelos no salen del módulo. Pero los módulos sí necesitan relacionar sus datos: un pedido debe saber de qué persona usuaria y de qué producto trata.

### Decisión

Las referencias a datos de otro módulo se guardan como **identificadores**: `Order` guarda `userId: UUID` en lugar de un campo de tipo `User`, y `OrderDetail` guarda `productId: UUID` en lugar de un `Product`. Si hace falta más información que el identificador, se pide a **la API pública del módulo propietario**, que devuelve sus DTO.

### Alternativas descartadas

- **Campos tipados con los modelos de otro módulo** (un campo `User user` en `Order`): violaría el límite entre módulos, porque obligaría a `orders` a importar modelos de `users.internal`, un paquete que las reglas de arquitectura le prohíben usar; y exponer el modelo para sortearlo acoplaría el dominio y la persistencia de un módulo a los del otro.

### Consecuencias

- La **API pública y sus DTO son la única vía para cruzar entre módulos**: ni los modelos ni los repositorios ajenos participan en las relaciones.
- Cada módulo mantiene su dominio aislado: los datos relacionados se resuelven en el momento de usarlos (pidiéndolos al módulo propietario), no enlazados en el modelo.

## ADR-03 · Dos flujos de entrada: Controller → UseCase → Service y Module → ModuleImpl → Service

### Contexto

Llegan operaciones por dos caminos distintos: personas usuarias por HTTP y otros módulos por la API pública. Las **políticas de acceso** (ser administradora para crear un libro, estar logueada para consultar el carrito) dependen de quién inicia el flujo y solo tienen sentido cuando lo inicia una persona; las **invariantes del servicio** (las reglas de negocio) deben cumplirse siempre, venga la llamada de donde venga. Hay que decidir dónde se comprueba cada cosa.

### Decisión

Se mantienen **dos flujos de entrada separados**:

- **Persona usuaria, por HTTP**: `Controller → UseCase → Service`. El **caso de uso** coordina el flujo y comprueba las políticas de acceso antes de llamar al servicio.
- **Otro módulo**: `Module → ModuleImpl → Service`. La llamada entra por la API pública y llega directa al servicio, que aplica solo sus reglas e invariantes.

### Alternativas descartadas

- **Comprobar el acceso en el controlador**: se mezclaría con el manejo de HTTP y habría que repetirlo con cada controlador nuevo que dé entrada al mismo flujo.
- **Comprobar el acceso en el servicio**: evaluaría con un contexto de usuario llamadas legítimas entre módulos que no vienen de una persona (por ejemplo, el módulo de envíos cancelando un pedido sin actuar como la persona dueña de ese pedido), con reglas de acceso que no le corresponde aplicar.

### Consecuencias

- Los **casos de uso no se llaman entre sí ni desde otros módulos**: representan flujos de entrada, no operaciones reutilizables; si se llamaran entre sí, un caso acoplaría su flujo y arrastraría las decisiones de acceso del caso invocado.
- Cuando varios flujos necesitan la misma operación, esa **operación baja al servicio**, que es quien la comparte con todos los flujos de entrada.
- El servicio queda con las **invariantes que valen siempre**, sin depender de un contexto de usuario.

## ADR-04 · Los datos viven en memoria, sin base de datos

### Contexto

El back tiene que ofrecer ya el CRUD de comunidades autónomas, pero todavía no hay base de datos. La aplicación definitiva la tendrá, así que lo que se haga ahora no puede obligar a reescribir el módulo cuando llegue.

### Decisión

El repositorio de `comunidadautonoma` guarda los datos en un mapa en memoria (`ConcurrentHashMap`, por código) y arranca con los 19 registros del INE, escritos en la propia clase. Está en `internal/persistence` ([ComunidadAutonomaRepositoryImpl](/back/src/main/java/com/example/prueba2/comunidadautonoma/internal/persistence/ComunidadAutonomaRepositoryImpl.java)) y implementa la interfaz `ComunidadAutonomaRepository` de `internal/domain`: el servicio, los casos de uso y el controller no saben cómo se guardan los datos.

### Alternativas descartadas

- **Empezar ya con base de datos y Flyway para cargar las tablas**: es más de lo que pide este paso y añadiría dependencias, esquema y migraciones antes de que haga falta.

### Consecuencias

- Cuando llegue la base de datos, solo cambia `internal/persistence` y la carga inicial de los datos; el resto del módulo no se toca.
- Los datos se pierden al reiniciar el back: cada arranque vuelve a los 19 registros iniciales.
- La regla «una comunidad solo se borra si no tiene provincias» no puede comprobarse hasta que existan las provincias, así que hoy `ComunidadAutonomaService.borrar` no comprueba nada más.

---

Fuentes:

- [DWS · Monolito modular](https://cesguiro.es/doku.php/clase/daw/dws/modulith)
