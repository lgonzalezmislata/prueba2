package com.example.prueba2.comunidadautonoma.internal.usecase;

import com.example.prueba2.comunidadautonoma.dto.ComunidadAutonomaDto;
import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonoma;
import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonomaService;
import org.springframework.stereotype.Component;

/**
 * Flujo de persona usuaria: obtener una comunidad autónoma por su código.
 */
@Component
public class ObtenerComunidadAutonomaUseCase {

    private final ComunidadAutonomaService service;

    public ObtenerComunidadAutonomaUseCase(ComunidadAutonomaService service) {
        this.service = service;
    }

    /** Lanza ComunidadAutonomaNoEncontradaException si no existe. */
    public ComunidadAutonomaDto ejecutar(String codigo) {
        // Aquí irán las políticas de acceso cuando haya login.
        ComunidadAutonoma comunidadAutonoma = service.obtener(codigo);
        return new ComunidadAutonomaDto(comunidadAutonoma.codigo(), comunidadAutonoma.nombre());
    }
}
