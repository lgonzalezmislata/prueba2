---
description: Las palabras propias del back y qué significan.
---

# Glosario del back

Las palabras que el monolito modular usa con sentido propio en este proyecto, en orden alfabético. Cómo se organiza todo esto está en [la arquitectura del back](arquitectura.md).

- **API pública de un módulo**: su paquete raíz (p. ej. `CatalogModule`) y sus DTO; lo único que otros módulos pueden usar.
- **Caso de uso**: flujo de entrada iniciado por una persona usuaria; comprueba el acceso antes de llamar al servicio.
- **DTO público**: el dato que un módulo expone en su contrato.
- **Internal**: la implementación privada de un módulo, inaccesible para los demás según las reglas de arquitectura.
- **Módulo**: capacidad de negocio con límites verificables: API pública y DTO fuera, implementación en `internal`.

---

Fuentes:

- [DWS · Monolito modular](https://cesguiro.es/doku.php/clase/daw/dws/modulith)
