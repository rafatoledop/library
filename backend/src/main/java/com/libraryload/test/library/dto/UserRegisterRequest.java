package com.libraryload.test.library.dto;

import com.libraryload.test.library.domain.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record UserRegisterRequest(
    @NotBlank(message = "El nombre es obligatorio")
    String name,

    @NotBlank(message = "El correo electrónico es obligatorio")
    @Email(message = "El formato del correo electrónico es inválido")
    String email,

    @NotBlank(message = "La contraseña es obligatoria")
    String password,

    Role role
) {}
