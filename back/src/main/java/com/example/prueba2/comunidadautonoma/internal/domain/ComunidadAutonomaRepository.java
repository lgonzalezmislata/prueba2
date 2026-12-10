package com.example.prueba2.comunidadautonoma.internal.domain;

import java.util.List;
import java.util.Optional;

/**
 * Repositorio de comunidades autónomas.
 */
public interface ComunidadAutonomaRepository {

    /** Todas las comunidades, ordenadas por código. */
    List<ComunidadAutonoma> findAll();

    Optional<ComunidadAutonoma> findByCodigo(String codigo);

    boolean existsByCodigo(String codigo);

    /** Crea o sustituye la comunidad con ese código y devuelve la guardada. */
    ComunidadAutonoma save(ComunidadAutonoma comunidadAutonoma);

    /** Borra la comunidad con ese código; devuelve true si existía. */
    boolean deleteByCodigo(String codigo);
}
