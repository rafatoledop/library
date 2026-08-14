package com.libraryload.test.library.dto;

import com.libraryload.test.library.domain.Role;

public record AuthResponse(
    String token,
    String email,
    Role role
) {}
