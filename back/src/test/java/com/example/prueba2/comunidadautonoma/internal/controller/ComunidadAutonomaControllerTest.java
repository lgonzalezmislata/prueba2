package com.example.prueba2.comunidadautonoma.internal.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.endsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonomaService;
import com.example.prueba2.comunidadautonoma.internal.persistence.ComunidadAutonomaRepositoryImpl;
import com.example.prueba2.comunidadautonoma.internal.usecase.BorrarComunidadAutonomaUseCase;
import com.example.prueba2.comunidadautonoma.internal.usecase.CrearComunidadAutonomaUseCase;
import com.example.prueba2.comunidadautonoma.internal.usecase.ListarComunidadesAutonomasUseCase;
import com.example.prueba2.comunidadautonoma.internal.usecase.ModificarComunidadAutonomaUseCase;
import com.example.prueba2.comunidadautonoma.internal.usecase.ObtenerComunidadAutonomaUseCase;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Slice web del controller con el handler de errores, CORS y la cadena real de casos de uso, servicio y
 * repositorio en memoria. El repositorio es un singleton del contexto, así que cada test usa un contexto nuevo.
 */
@WebMvcTest(ComunidadAutonomaController.class)
@Import({
    ComunidadAutonomaExceptionHandler.class,
    CorsConfig.class,
    ListarComunidadesAutonomasUseCase.class,
    ObtenerComunidadAutonomaUseCase.class,
    CrearComunidadAutonomaUseCase.class,
    ModificarComunidadAutonomaUseCase.class,
    BorrarComunidadAutonomaUseCase.class,
    ComunidadAutonomaService.class,
    ComunidadAutonomaRepositoryImpl.class
})
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class ComunidadAutonomaControllerTest {

    private static final String URL = "/comunidades-autonomas";

    @Autowired
    private MockMvc mockMvc;

    @Test
    void listarDevuelveLas19OrdenadasPorCodigo() throws Exception {
        mockMvc.perform(get(URL))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(19)))
                .andExpect(jsonPath("$[0].codigo").value("01"))
                .andExpect(jsonPath("$[0].nombre").value("Andalucía"))
                .andExpect(jsonPath("$[18].codigo").value("19"))
                .andExpect(jsonPath("$[18].nombre").value("Melilla"));
    }

    @Test
    void obtenerExistenteDevuelve200() throws Exception {
        mockMvc.perform(get(URL + "/09"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.codigo").value("09"))
                .andExpect(jsonPath("$.nombre").value("Cataluña"));
    }

    @Test
    void obtenerInexistenteDevuelve404ConMensajes() throws Exception {
        mockMvc.perform(get(URL + "/99"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.mensajes", hasSize(1)))
                .andExpect(jsonPath("$.mensajes[0]").value("No existe ninguna comunidad autónoma con el código '99'."));
    }

    @Test
    void crearDevuelve201ConLocationYCuerpo() throws Exception {
        mockMvc.perform(post(URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"codigo\":\"20\",\"nombre\":\"  Nueva  \"}"))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", endsWith(URL + "/20")))
                .andExpect(jsonPath("$.codigo").value("20"))
                .andExpect(jsonPath("$.nombre").value("Nueva"));

        mockMvc.perform(get(URL + "/20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Nueva"));
        mockMvc.perform(get(URL)).andExpect(jsonPath("$", hasSize(20)));
    }

    @Test
    void crearConCodigoMalFormadoDevuelve400() throws Exception {
        for (String codigo : new String[] {"1", "123", "ab"}) {
            mockMvc.perform(post(URL)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"codigo\":\"" + codigo + "\",\"nombre\":\"Nueva\"}"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.mensajes", hasSize(1)))
                    .andExpect(jsonPath("$.mensajes[0]").value("El código debe tener exactamente 2 dígitos."));
        }
        mockMvc.perform(post(URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Nueva\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensajes[0]").value("El código debe tener exactamente 2 dígitos."));
    }

    @Test
    void crearConCodigoRepetidoDevuelve400() throws Exception {
        mockMvc.perform(post(URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"codigo\":\"01\",\"nombre\":\"Otra\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensajes", hasSize(1)))
                .andExpect(jsonPath("$.mensajes[0]").value("Ya existe una comunidad autónoma con el código '01'."));

        mockMvc.perform(get(URL + "/01")).andExpect(jsonPath("$.nombre").value("Andalucía"));
    }

    @Test
    void crearConNombreEnBlancoDevuelve400() throws Exception {
        mockMvc.perform(post(URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"codigo\":\"20\",\"nombre\":\"   \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensajes[0]").value("El nombre es obligatorio."));
    }

    @Test
    void crearSinCuerpoDevuelve400ConMensajes() throws Exception {
        mockMvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.mensajes", hasSize(1)))
                .andExpect(jsonPath("$.mensajes[0]").isNotEmpty());
    }

    @Test
    void crearConJsonIlegibleDevuelve400ConMensajes() throws Exception {
        mockMvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content("{no es json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensajes", hasSize(1)));
    }

    @Test
    void modificarCambiaElNombreYDejaElCodigoIntacto() throws Exception {
        mockMvc.perform(put(URL + "/01")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"codigo\":\"01\",\"nombre\":\" Andalucía nueva \"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.codigo").value("01"))
                .andExpect(jsonPath("$.nombre").value("Andalucía nueva"));

        mockMvc.perform(get(URL + "/01")).andExpect(jsonPath("$.nombre").value("Andalucía nueva"));
        mockMvc.perform(get(URL)).andExpect(jsonPath("$", hasSize(19)));
    }

    @Test
    void modificarIgnoraUnCodigoDistintoEnElCuerpo() throws Exception {
        mockMvc.perform(put(URL + "/01")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"codigo\":\"77\",\"nombre\":\"Otro nombre\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.codigo").value("01"))
                .andExpect(jsonPath("$.nombre").value("Otro nombre"));

        mockMvc.perform(get(URL + "/77")).andExpect(status().isNotFound());
    }

    @Test
    void modificarInexistenteDevuelve404() throws Exception {
        mockMvc.perform(put(URL + "/99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Nombre\"}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.mensajes", hasSize(1)));
    }

    @Test
    void modificarConNombreVacioDevuelve400() throws Exception {
        mockMvc.perform(put(URL + "/01")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensajes", hasSize(1)))
                .andExpect(jsonPath("$.mensajes[0]").value("El nombre es obligatorio."));

        mockMvc.perform(get(URL + "/01")).andExpect(jsonPath("$.nombre").value("Andalucía"));
    }

    @Test
    void modificarSinCuerpoDevuelve400() throws Exception {
        mockMvc.perform(put(URL + "/01").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensajes", hasSize(1)));
    }

    @Test
    void borrarDevuelve204YLuegoLaComunidadNoExiste() throws Exception {
        mockMvc.perform(delete(URL + "/19"))
                .andExpect(status().isNoContent())
                .andExpect(content().string(""));

        mockMvc.perform(get(URL + "/19")).andExpect(status().isNotFound());
        mockMvc.perform(get(URL)).andExpect(jsonPath("$", hasSize(18)));
    }

    @Test
    void borrarInexistenteDevuelve404() throws Exception {
        mockMvc.perform(delete(URL + "/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.mensajes", hasSize(1)));
    }

    @Test
    void segundoBorradoDevuelve404() throws Exception {
        mockMvc.perform(delete(URL + "/18")).andExpect(status().isNoContent());
        mockMvc.perform(delete(URL + "/18")).andExpect(status().isNotFound());
    }

    @Test
    void preflightCorsDeLocalhost4200EsPermitido() throws Exception {
        for (String metodo : new String[] {"GET", "POST", "PUT", "DELETE"}) {
            mockMvc.perform(options(URL + "/01")
                            .header("Origin", "http://localhost:4200")
                            .header("Access-Control-Request-Method", metodo)
                            .header("Access-Control-Request-Headers", "content-type"))
                    .andExpect(status().isOk())
                    .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4200"))
                    .andExpect(header().string("Access-Control-Allow-Methods",
                            org.hamcrest.Matchers.containsString(metodo)));
        }
    }

    @Test
    void preflightCorsDeOtroOrigenEsRechazado() throws Exception {
        mockMvc.perform(options(URL)
                        .header("Origin", "http://otro.example.com")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden());
    }

    @Test
    void laRespuestaDeUnOrigenPermitidoLlevaLasCabecerasCors() throws Exception {
        mockMvc.perform(get(URL).header("Origin", "http://localhost:4200"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4200"));
    }
}
