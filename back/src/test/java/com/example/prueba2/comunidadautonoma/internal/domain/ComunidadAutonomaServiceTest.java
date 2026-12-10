package com.example.prueba2.comunidadautonoma.internal.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.example.prueba2.comunidadautonoma.internal.persistence.ComunidadAutonomaRepositoryImpl;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class ComunidadAutonomaServiceTest {

    private final ComunidadAutonomaRepository repository = new ComunidadAutonomaRepositoryImpl();
    private final ComunidadAutonomaService service = new ComunidadAutonomaService(repository);

    @Test
    void crearGuardaLaComunidad() {
        ComunidadAutonoma creada = service.crear(new ComunidadAutonoma("20", "Nueva"));

        assertEquals(new ComunidadAutonoma("20", "Nueva"), creada);
        assertEquals(creada, service.obtener("20"));
    }

    @Test
    void crearGuardaElNombreSinEspaciosSobrantes() {
        ComunidadAutonoma creada = service.crear(new ComunidadAutonoma("20", "  Nueva Comunidad \t"));

        assertEquals("Nueva Comunidad", creada.nombre());
        assertEquals("Nueva Comunidad", service.obtener("20").nombre());
    }

    @Test
    void crearConCodigoRepetidoFalla() {
        ComunidadAutonomaInvalidaException e = assertThrows(ComunidadAutonomaInvalidaException.class,
                () -> service.crear(new ComunidadAutonoma("01", "Otra")));

        assertTrue(e.getMessage().contains("01"));
        assertEquals("Andalucía", service.obtener("01").nombre());
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", "1", "123", "ab", "1a", "a1", " 1", "1 ", "١٢"})
    void crearConCodigoMalFormadoFalla(String codigo) {
        assertThrows(ComunidadAutonomaInvalidaException.class,
                () -> service.crear(new ComunidadAutonoma(codigo, "Nueva")));
        assertEquals(19, service.listar().size());
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", " ", "   ", "\t\n"})
    void crearConNombreVacioOEnBlancoFalla(String nombre) {
        assertThrows(ComunidadAutonomaInvalidaException.class,
                () -> service.crear(new ComunidadAutonoma("20", nombre)));
        assertFalse(repository.existsByCodigo("20"));
    }

    @Test
    void crearSinDatosFalla() {
        assertThrows(ComunidadAutonomaInvalidaException.class, () -> service.crear(null));
    }

    @Test
    void obtenerDevuelveLaComunidad() {
        assertEquals(new ComunidadAutonoma("09", "Cataluña"), service.obtener("09"));
    }

    @Test
    void obtenerInexistenteFalla() {
        ComunidadAutonomaNoEncontradaException e = assertThrows(ComunidadAutonomaNoEncontradaException.class,
                () -> service.obtener("99"));

        assertTrue(e.getMessage().contains("99"));
    }

    @Test
    void modificarSoloCambiaElNombreYNoElCodigo() {
        ComunidadAutonoma modificada = service.modificar("01", "Andalucía (nuevo)");

        assertEquals(new ComunidadAutonoma("01", "Andalucía (nuevo)"), modificada);
        assertEquals(modificada, service.obtener("01"));
        assertEquals(19, service.listar().size());
        assertEquals("Aragón", service.obtener("02").nombre());
    }

    @Test
    void modificarGuardaElNombreSinEspaciosSobrantes() {
        assertEquals("Nombre", service.modificar("01", "  Nombre  ").nombre());
    }

    @Test
    void modificarInexistenteFalla() {
        assertThrows(ComunidadAutonomaNoEncontradaException.class, () -> service.modificar("99", "Nombre"));
        assertFalse(repository.existsByCodigo("99"));
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", "   "})
    void modificarConNombreVacioOEnBlancoFallaYNoCambiaNada(String nombre) {
        assertThrows(ComunidadAutonomaInvalidaException.class, () -> service.modificar("01", nombre));
        assertEquals("Andalucía", service.obtener("01").nombre());
    }

    @Test
    void listarDevuelveLas19OrdenadasPorCodigo() {
        List<ComunidadAutonoma> todas = service.listar();

        assertEquals(19, todas.size());
        assertEquals("01", todas.getFirst().codigo());
        assertEquals("19", todas.getLast().codigo());
    }

    @Test
    void listarOrdenaPorCodigoAunqueElRepositorioNoLoHaga() {
        List<ComunidadAutonoma> desordenadas = new ArrayList<>(List.of(
                new ComunidadAutonoma("30", "C"),
                new ComunidadAutonoma("10", "A"),
                new ComunidadAutonoma("20", "B")));
        ComunidadAutonomaRepository desordenado = new ComunidadAutonomaRepositoryImpl() {
            @Override
            public List<ComunidadAutonoma> findAll() {
                return desordenadas;
            }
        };

        List<ComunidadAutonoma> listadas = new ComunidadAutonomaService(desordenado).listar();

        assertEquals(List.of("10", "20", "30"), listadas.stream().map(ComunidadAutonoma::codigo).toList());
        assertEquals(listadas, listadas.stream().sorted(Comparator.comparing(ComunidadAutonoma::codigo)).toList());
    }

    @Test
    void listarIncluyeLasCreadasEnSuSitio() {
        service.crear(new ComunidadAutonoma("00", "Cero"));
        service.crear(new ComunidadAutonoma("20", "Veinte"));

        List<ComunidadAutonoma> todas = service.listar();

        assertEquals(21, todas.size());
        assertEquals("00", todas.getFirst().codigo());
        assertEquals("20", todas.getLast().codigo());
    }

    @Test
    void borrarEliminaLaComunidadYUnSegundoBorradoFalla() {
        service.borrar("19");

        assertFalse(repository.existsByCodigo("19"));
        assertEquals(18, service.listar().size());
        assertThrows(ComunidadAutonomaNoEncontradaException.class, () -> service.borrar("19"));
        assertThrows(ComunidadAutonomaNoEncontradaException.class, () -> service.obtener("19"));
    }

    @Test
    void borrarInexistenteFalla() {
        assertThrows(ComunidadAutonomaNoEncontradaException.class, () -> service.borrar("99"));
    }
}
