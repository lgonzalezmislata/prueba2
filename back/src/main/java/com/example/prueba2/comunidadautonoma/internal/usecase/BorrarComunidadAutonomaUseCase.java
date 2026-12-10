package com.example.prueba2.comunidadautonoma.internal.usecase;

import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonomaService;
import org.springframework.stereotype.Component;

/**
 * Flujo de persona usuaria: borrar una comunidad autónoma.
 */
@Component
public class BorrarComunidadAutonomaUseCase {

    private final ComunidadAutonomaService service;

    public BorrarComunidadAutonomaUseCase(ComunidadAutonomaService service) {
        this.service = service;
    }

    /** Lanza ComunidadAutonomaNoEncontradaException si no existe. */
    public void ejecutar(String codigo) {
        // Aquí irán las políticas de acceso cuando haya login.
        service.borrar(codigo);
    }
}
