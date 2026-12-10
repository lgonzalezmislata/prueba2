package com.example.prueba2.comunidadautonoma.internal.controller;

import com.example.prueba2.comunidadautonoma.dto.ComunidadAutonomaDto;
import com.example.prueba2.comunidadautonoma.internal.usecase.BorrarComunidadAutonomaUseCase;
import com.example.prueba2.comunidadautonoma.internal.usecase.CrearComunidadAutonomaUseCase;
import com.example.prueba2.comunidadautonoma.internal.usecase.ListarComunidadesAutonomasUseCase;
import com.example.prueba2.comunidadautonoma.internal.usecase.ModificarComunidadAutonomaUseCase;
import com.example.prueba2.comunidadautonoma.internal.usecase.ObtenerComunidadAutonomaUseCase;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/**
 * API REST de comunidades autónomas. Usa los casos de uso; los errores los traduce
 * {@link ComunidadAutonomaExceptionHandler}.
 */
@RestController
@RequestMapping("/comunidades-autonomas")
public class ComunidadAutonomaController {

    private final ListarComunidadesAutonomasUseCase listar;
    private final ObtenerComunidadAutonomaUseCase obtener;
    private final CrearComunidadAutonomaUseCase crear;
    private final ModificarComunidadAutonomaUseCase modificar;
    private final BorrarComunidadAutonomaUseCase borrar;

    public ComunidadAutonomaController(
            ListarComunidadesAutonomasUseCase listar,
            ObtenerComunidadAutonomaUseCase obtener,
            CrearComunidadAutonomaUseCase crear,
            ModificarComunidadAutonomaUseCase modificar,
            BorrarComunidadAutonomaUseCase borrar) {
        this.listar = listar;
        this.obtener = obtener;
        this.crear = crear;
        this.modificar = modificar;
        this.borrar = borrar;
    }

    @GetMapping
    public List<ComunidadAutonomaDto> listar() {
        return listar.ejecutar();
    }

    @GetMapping("/{codigo}")
    public ComunidadAutonomaDto obtener(@PathVariable("codigo") String codigo) {
        return obtener.ejecutar(codigo);
    }

    @PostMapping
    public ResponseEntity<ComunidadAutonomaDto> crear(@RequestBody ComunidadAutonomaDto comunidadAutonoma) {
        ComunidadAutonomaDto creada = crear.ejecutar(comunidadAutonoma);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{codigo}")
                .buildAndExpand(creada.codigo())
                .toUri();
        return ResponseEntity.created(location).body(creada);
    }

    @PutMapping("/{codigo}")
    public ComunidadAutonomaDto modificar(
            @PathVariable("codigo") String codigo, @RequestBody ComunidadAutonomaDto comunidadAutonoma) {
        return modificar.ejecutar(codigo, comunidadAutonoma);
    }

    @DeleteMapping("/{codigo}")
    public ResponseEntity<Void> borrar(@PathVariable("codigo") String codigo) {
        borrar.ejecutar(codigo);
        return ResponseEntity.noContent().build();
    }
}
