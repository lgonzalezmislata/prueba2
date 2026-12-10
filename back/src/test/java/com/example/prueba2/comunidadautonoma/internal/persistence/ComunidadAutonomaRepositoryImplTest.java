package com.example.prueba2.comunidadautonoma.internal.persistence;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonoma;
import java.util.List;
import org.junit.jupiter.api.Test;

class ComunidadAutonomaRepositoryImplTest {

    private final ComunidadAutonomaRepositoryImpl repository = new ComunidadAutonomaRepositoryImpl();

    @Test
    void arrancaConLas19ComunidadesOrdenadasPorCodigo() {
        List<ComunidadAutonoma> todas = repository.findAll();

        assertEquals(19, todas.size());
        assertEquals("01", todas.getFirst().codigo());
        assertEquals("19", todas.getLast().codigo());
    }

    @Test
    void cargaLosNombresExactosDelCsv() {
        assertEquals("Andalucía", repository.findByCodigo("01").orElseThrow().nombre());
        assertEquals("Asturias, Principado de", repository.findByCodigo("03").orElseThrow().nombre());
        assertEquals("Balears, Illes", repository.findByCodigo("04").orElseThrow().nombre());
        assertEquals("Castilla - La Mancha", repository.findByCodigo("08").orElseThrow().nombre());
        assertEquals("Rioja, La", repository.findByCodigo("17").orElseThrow().nombre());
        assertEquals("Melilla", repository.findByCodigo("19").orElseThrow().nombre());
    }

    @Test
    void saveCreaYSustituye() {
        assertFalse(repository.existsByCodigo("20"));

        repository.save(new ComunidadAutonoma("20", "Nueva"));
        assertTrue(repository.existsByCodigo("20"));
        assertEquals(20, repository.findAll().size());

        repository.save(new ComunidadAutonoma("20", "Renombrada"));
        assertEquals("Renombrada", repository.findByCodigo("20").orElseThrow().nombre());
        assertEquals(20, repository.findAll().size());
    }

    @Test
    void deleteBorraSoloSiExiste() {
        assertTrue(repository.deleteByCodigo("01"));
        assertFalse(repository.existsByCodigo("01"));
        assertTrue(repository.findByCodigo("01").isEmpty());
        assertFalse(repository.deleteByCodigo("01"));
        assertEquals(18, repository.findAll().size());
    }
}
