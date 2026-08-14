package com.libraryload.test.library.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record AuthRequest(
    @NotBlank(message = "El correo electrónico es obligatorio")
    @Email(message = "El formato del correo electrónico es inválido")
    String email,

    @NotBlank(message = "La contraseña es obligatoria")
    String password
) {}
