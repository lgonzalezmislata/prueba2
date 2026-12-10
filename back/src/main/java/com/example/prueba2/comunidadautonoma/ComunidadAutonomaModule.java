package com.example.prueba2.comunidadautonoma;

import com.example.prueba2.comunidadautonoma.dto.ComunidadAutonomaDto;

import java.util.List;
import java.util.Optional;

/**
 * API pública del módulo de comunidades autónomas.
 */
public interface ComunidadAutonomaModule {

    List<ComunidadAutonomaDto> listar();

    Optional<ComunidadAutonomaDto> obtenerPorCodigo(String codigo);

    ComunidadAutonomaDto crear(ComunidadAutonomaDto comunidadAutonoma);

    ComunidadAutonomaDto modificar(String codigo, ComunidadAutonomaDto comunidadAutonoma);

    void borrar(String codigo);
}
