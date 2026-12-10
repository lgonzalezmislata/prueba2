package com.example.prueba2.comunidadautonoma.internal.domain;

import java.util.Comparator;
import java.util.List;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

/**
 * Reglas e invariantes de las comunidades autónomas: el código son exactamente 2 dígitos y no se repite,
 * el nombre no está vacío y al modificar solo cambia el nombre.
 */
@Service
public class ComunidadAutonomaService {

    private static final Pattern CODIGO = Pattern.compile("[0-9]{2}");

    private final ComunidadAutonomaRepository repository;

    public ComunidadAutonomaService(ComunidadAutonomaRepository repository) {
        this.repository = repository;
    }

    /** Todas las comunidades, ordenadas por código. */
    public List<ComunidadAutonoma> listar() {
        return repository.findAll().stream()
                .sorted(Comparator.comparing(ComunidadAutonoma::codigo))
                .toList();
    }

    public ComunidadAutonoma obtener(String codigo) {
        return repository.findByCodigo(codigo)
                .orElseThrow(() -> new ComunidadAutonomaNoEncontradaException(codigo));
    }

    public ComunidadAutonoma crear(ComunidadAutonoma comunidadAutonoma) {
        if (comunidadAutonoma == null) {
            throw new ComunidadAutonomaInvalidaException("Faltan los datos de la comunidad autónoma.");
        }
        String codigo = comunidadAutonoma.codigo();
        if (codigo == null || !CODIGO.matcher(codigo).matches()) {
            throw new ComunidadAutonomaInvalidaException("El código debe tener exactamente 2 dígitos.");
        }
        String nombre = validarNombre(comunidadAutonoma.nombre());
        if (repository.existsByCodigo(codigo)) {
            throw new ComunidadAutonomaInvalidaException(
                    "Ya existe una comunidad autónoma con el código '" + codigo + "'.");
        }
        return repository.save(new ComunidadAutonoma(codigo, nombre));
    }

    /** Cambia solo el nombre de la comunidad con ese código; el código no se modifica. */
    public ComunidadAutonoma modificar(String codigo, String nombre) {
        ComunidadAutonoma existente = obtener(codigo);
        return repository.save(new ComunidadAutonoma(existente.codigo(), validarNombre(nombre)));
    }

    public void borrar(String codigo) {
        // Aún no hay provincias: de momento no hay nada más que comprobar antes de borrar.
        if (!repository.deleteByCodigo(codigo)) {
            throw new ComunidadAutonomaNoEncontradaException(codigo);
        }
    }

    private String validarNombre(String nombre) {
        if (nombre == null || nombre.isBlank()) {
            throw new ComunidadAutonomaInvalidaException("El nombre es obligatorio.");
        }
        return nombre.strip();
    }
}
