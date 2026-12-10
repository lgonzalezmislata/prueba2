package com.example.prueba2.comunidadautonoma.internal.domain;

/**
 * No existe la comunidad autónoma pedida. El controller la traduce a 404.
 */
public class ComunidadAutonomaNoEncontradaException extends RuntimeException {

    public ComunidadAutonomaNoEncontradaException(String codigo) {
        super("No existe ninguna comunidad autónoma con el código '" + codigo + "'.");
    }
}
