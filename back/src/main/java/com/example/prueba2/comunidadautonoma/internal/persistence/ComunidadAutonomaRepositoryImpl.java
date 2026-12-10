package com.example.prueba2.comunidadautonoma.internal.persistence;

import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonoma;
import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonomaRepository;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/**
 * Repositorio en memoria. Arranca con los 19 registros del comunidades.csv del INE.
 */
@Component
public class ComunidadAutonomaRepositoryImpl implements ComunidadAutonomaRepository {

    private static final List<ComunidadAutonoma> DATOS_INICIALES = List.of(
            new ComunidadAutonoma("01", "Andalucía"),
            new ComunidadAutonoma("02", "Aragón"),
            new ComunidadAutonoma("03", "Asturias, Principado de"),
            new ComunidadAutonoma("04", "Balears, Illes"),
            new ComunidadAutonoma("05", "Canarias"),
            new ComunidadAutonoma("06", "Cantabria"),
            new ComunidadAutonoma("07", "Castilla y León"),
            new ComunidadAutonoma("08", "Castilla - La Mancha"),
            new ComunidadAutonoma("09", "Cataluña"),
            new ComunidadAutonoma("10", "Comunitat Valenciana"),
            new ComunidadAutonoma("11", "Extremadura"),
            new ComunidadAutonoma("12", "Galicia"),
            new ComunidadAutonoma("13", "Madrid, Comunidad de"),
            new ComunidadAutonoma("14", "Murcia, Región de"),
            new ComunidadAutonoma("15", "Navarra, Comunidad Foral de"),
            new ComunidadAutonoma("16", "País Vasco"),
            new ComunidadAutonoma("17", "Rioja, La"),
            new ComunidadAutonoma("18", "Ceuta"),
            new ComunidadAutonoma("19", "Melilla"));

    private final Map<String, ComunidadAutonoma> comunidades = new ConcurrentHashMap<>();

    public ComunidadAutonomaRepositoryImpl() {
        DATOS_INICIALES.forEach(c -> comunidades.put(c.codigo(), c));
    }

    @Override
    public List<ComunidadAutonoma> findAll() {
        return comunidades.values().stream()
                .sorted(Comparator.comparing(ComunidadAutonoma::codigo))
                .toList();
    }

    @Override
    public Optional<ComunidadAutonoma> findByCodigo(String codigo) {
        return Optional.ofNullable(comunidades.get(codigo));
    }

    @Override
    public boolean existsByCodigo(String codigo) {
        return comunidades.containsKey(codigo);
    }

    @Override
    public ComunidadAutonoma save(ComunidadAutonoma comunidadAutonoma) {
        comunidades.put(comunidadAutonoma.codigo(), comunidadAutonoma);
        return comunidadAutonoma;
    }

    @Override
    public boolean deleteByCodigo(String codigo) {
        return comunidades.remove(codigo) != null;
    }
}
