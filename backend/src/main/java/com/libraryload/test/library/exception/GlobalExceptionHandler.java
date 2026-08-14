package com.libraryload.test.library.exception;

import com.libraryload.test.library.dto.ErrorResponse;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ApiResponses(value = @ApiResponse(responseCode = "400", description = "Error de validación en los campos",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class))))
    public ResponseEntity<ErrorResponse> handleValidationExceptions(MethodArgumentNotValidException ex) {
        String errorMsg = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .collect(Collectors.joining(", "));

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse("VALIDATION_ERROR", errorMsg, LocalDateTime.now()));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ApiResponses(value = @ApiResponse(responseCode = "400", description = "Solicitud inválida o parámetros incorrectos",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class))))
    public ResponseEntity<ErrorResponse> handleIllegalArgument(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse("BAD_REQUEST", ex.getMessage(), LocalDateTime.now()));
    }

    @ExceptionHandler(BookNotAvailableException.class)
    @ApiResponses(value = @ApiResponse(responseCode = "409", description = "El libro no se encuentra disponible",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class))))
    public ResponseEntity<ErrorResponse> handleBookNotAvailable(BookNotAvailableException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ErrorResponse("BOOK_NOT_AVAILABLE", ex.getMessage(), LocalDateTime.now()));
    }

    @ExceptionHandler(DuplicateIsbnException.class)
    @ApiResponses(value = @ApiResponse(responseCode = "409", description = "El ISBN ya está registrado",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class))))
    public ResponseEntity<ErrorResponse> handleDuplicateIsbn(DuplicateIsbnException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ErrorResponse("DUPLICATE_ISBN", ex.getMessage(), LocalDateTime.now()));
    }

    @ExceptionHandler(UserBlockedException.class)
    @ApiResponses(value = @ApiResponse(responseCode = "403", description = "Usuario bloqueado para préstamos",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class))))
    public ResponseEntity<ErrorResponse> handleUserBlocked(UserBlockedException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(new ErrorResponse("USER_BLOCKED", ex.getMessage(), LocalDateTime.now()));
    }

    @ExceptionHandler(ExternalBookLookupException.class)
    @ApiResponses(value = @ApiResponse(responseCode = "404", description = "No se encontró el libro en Open Library",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class))))
    public ResponseEntity<ErrorResponse> handleExternalLookup(ExternalBookLookupException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse("EXTERNAL_LOOKUP_ERROR", ex.getMessage(), LocalDateTime.now()));
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    @ApiResponses(value = @ApiResponse(responseCode = "404", description = "Recurso no encontrado",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class))))
    public ResponseEntity<ErrorResponse> handleNotFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse("RESOURCE_NOT_FOUND", ex.getMessage(), LocalDateTime.now()));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneric(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErrorResponse("INTERNAL_ERROR", ex.getMessage(), LocalDateTime.now()));
    }
}
