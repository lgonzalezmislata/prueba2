package com.example.prueba2.comunidadautonoma.internal.controller;

import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonomaInvalidaException;
import com.example.prueba2.comunidadautonoma.internal.domain.ComunidadAutonomaNoEncontradaException;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Traduce las excepciones del módulo a respuestas JSON de error.
 *
 * <p>Formato de error (estable, lo lee el front con {@code mensajesError()}): el cuerpo es siempre
 * {@code {"mensajes": ["mensaje en español", ...]}}, con al menos un mensaje, aptos para mostrarse tal cual.
 * El estado HTTP indica el tipo de error: 404 comunidad no encontrada, 400 datos inválidos o cuerpo
 * JSON ausente o ilegible.
 */
@RestControllerAdvice(basePackageClasses = ComunidadAutonomaController.class)
public class ComunidadAutonomaExceptionHandler {

    /** Cuerpo de las respuestas de error. */
    public record ErrorRespuesta(List<String> mensajes) {
    }

    @ExceptionHandler(ComunidadAutonomaNoEncontradaException.class)
    public ResponseEntity<ErrorRespuesta> noEncontrada(ComunidadAutonomaNoEncontradaException e) {
        return responder(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(ComunidadAutonomaInvalidaException.class)
    public ResponseEntity<ErrorRespuesta> invalida(ComunidadAutonomaInvalidaException e) {
        return responder(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorRespuesta> cuerpoIlegible(HttpMessageNotReadableException e) {
        return responder(HttpStatus.BAD_REQUEST, "El cuerpo de la petición falta o no es un JSON válido.");
    }

    private static ResponseEntity<ErrorRespuesta> responder(HttpStatus estado, String mensaje) {
        return ResponseEntity.status(estado).body(new ErrorRespuesta(List.of(mensaje)));
    }
}
