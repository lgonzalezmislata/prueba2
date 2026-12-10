package com.example.prueba2.comunidadautonoma.internal.application;

import com.example.prueba2.comunidadautonoma.ComunidadAutonomaModule;
import com.example.prueba2.comunidadautonoma.dto.ComunidadAutonomaDto;
import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonoma;
import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonomaNoEncontradaException;
import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonomaService;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Component;

/**
 * Implementación de la API pública del módulo para el resto de módulos (flujo Module, ModuleImpl, Service).
 * Delega directamente en el servicio, sin pasar por los casos de uso.
 */
@Component
public class ComunidadAutonomaModuleImpl implements ComunidadAutonomaModule {

    private final ComunidadAutonomaService service;

    public ComunidadAutonomaModuleImpl(ComunidadAutonomaService service) {
        this.service = service;
    }

    @Override
    public List<ComunidadAutonomaDto> listar() {
        return service.listar().stream().map(ComunidadAutonomaModuleImpl::aDto).toList();
    }

    @Override
    public Optional<ComunidadAutonomaDto> obtenerPorCodigo(String codigo) {
        try {
            return Optional.of(aDto(service.obtener(codigo)));
        } catch (ComunidadAutonomaNoEncontradaException e) {
            return Optional.empty();
        }
    }

    @Override
    public ComunidadAutonomaDto crear(ComunidadAutonomaDto comunidadAutonoma) {
        ComunidadAutonoma entrada = comunidadAutonoma == null
                ? null
                : new ComunidadAutonoma(comunidadAutonoma.codigo(), comunidadAutonoma.nombre());
        return aDto(service.crear(entrada));
    }

    @Override
    public ComunidadAutonomaDto modificar(String codigo, ComunidadAutonomaDto comunidadAutonoma) {
        String nombre = comunidadAutonoma == null ? null : comunidadAutonoma.nombre();
        return aDto(service.modificar(codigo, nombre));
    }

    @Override
    public void borrar(String codigo) {
        service.borrar(codigo);
    }

    private static ComunidadAutonomaDto aDto(ComunidadAutonoma c) {
        return new ComunidadAutonomaDto(c.codigo(), c.nombre());
    }
}
