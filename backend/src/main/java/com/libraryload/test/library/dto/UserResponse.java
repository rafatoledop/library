package com.libraryload.test.library.dto;

import com.libraryload.test.library.domain.Role;

import java.time.LocalDateTime;

public record UserResponse(
    Long id,
    String name,
    String email,
    Role role,
    boolean blocked,
    LocalDateTime blockedUntil,
    Integer lateReturnsCount
) {}
