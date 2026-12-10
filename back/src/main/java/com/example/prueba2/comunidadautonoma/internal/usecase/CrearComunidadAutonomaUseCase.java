package com.example.prueba2.comunidadautonoma.internal.usecase;

import com.example.prueba2.comunidadautonoma.dto.ComunidadAutonomaDto;
import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonoma;
import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonomaService;
import org.springframework.stereotype.Component;

/**
 * Flujo de persona usuaria: crear una comunidad autónoma.
 */
@Component
public class CrearComunidadAutonomaUseCase {

    private final ComunidadAutonomaService service;

    public CrearComunidadAutonomaUseCase(ComunidadAutonomaService service) {
        this.service = service;
    }

    /** Lanza ComunidadAutonomaInvalidaException si los datos incumplen las reglas del servicio. */
    public ComunidadAutonomaDto ejecutar(ComunidadAutonomaDto comunidadAutonoma) {
        // Aquí irán las políticas de acceso cuando haya login.
        ComunidadAutonoma entrada = comunidadAutonoma == null
                ? null
                : new ComunidadAutonoma(comunidadAutonoma.codigo(), comunidadAutonoma.nombre());
        ComunidadAutonoma creada = service.crear(entrada);
        return new ComunidadAutonomaDto(creada.codigo(), creada.nombre());
    }
}
