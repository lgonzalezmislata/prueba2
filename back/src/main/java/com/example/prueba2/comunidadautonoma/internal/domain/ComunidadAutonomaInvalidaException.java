package com.example.prueba2.comunidadautonoma.internal.domain;

/**
 * Los datos de la comunidad autónoma incumplen una regla de negocio. El controller la traduce a 400.
 * El mensaje está en español y se puede mostrar tal cual a la persona usuaria.
 */
public class ComunidadAutonomaInvalidaException extends RuntimeException {

    public ComunidadAutonomaInvalidaException(String mensaje) {
        super(mensaje);
    }
}
