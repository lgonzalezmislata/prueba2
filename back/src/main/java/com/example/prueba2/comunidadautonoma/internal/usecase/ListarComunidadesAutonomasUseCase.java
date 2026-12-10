package com.example.prueba2.comunidadautonoma.internal.usecase;

import com.example.prueba2.comunidadautonoma.dto.ComunidadAutonomaDto;
import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonomaService;
import java.util.List;
import org.springframework.stereotype.Component;

/**
 * Flujo de persona usuaria: listar las comunidades autónomas.
 */
@Component
public class ListarComunidadesAutonomasUseCase {

    private final ComunidadAutonomaService service;

    public ListarComunidadesAutonomasUseCase(ComunidadAutonomaService service) {
        this.service = service;
    }

    public List<ComunidadAutonomaDto> ejecutar() {
        // Aquí irán las políticas de acceso cuando haya login.
        return service.listar().stream()
                .map(c -> new ComunidadAutonomaDto(c.codigo(), c.nombre()))
                .toList();
    }
}
