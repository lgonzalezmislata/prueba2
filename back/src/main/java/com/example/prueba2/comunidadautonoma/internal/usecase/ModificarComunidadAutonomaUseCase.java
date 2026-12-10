package com.example.prueba2.comunidadautonoma.internal.usecase;

import com.example.prueba2.comunidadautonoma.dto.ComunidadAutonomaDto;
import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonoma;
import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonomaService;
import org.springframework.stereotype.Component;

/**
 * Flujo de persona usuaria: modificar una comunidad autónoma. Solo cambia el nombre; el código es el de la ruta.
 */
@Component
public class ModificarComunidadAutonomaUseCase {

    private final ComunidadAutonomaService service;

    public ModificarComunidadAutonomaUseCase(ComunidadAutonomaService service) {
        this.service = service;
    }

    /**
     * Lanza ComunidadAutonomaNoEncontradaException si no existe y ComunidadAutonomaInvalidaException
     * si el nombre no es válido.
     */
    public ComunidadAutonomaDto ejecutar(String codigo, ComunidadAutonomaDto comunidadAutonoma) {
        // Aquí irán las políticas de acceso cuando haya login.
        String nombre = comunidadAutonoma == null ? null : comunidadAutonoma.nombre();
        ComunidadAutonoma modificada = service.modificar(codigo, nombre);
        return new ComunidadAutonomaDto(modificada.codigo(), modificada.nombre());
    }
}
