package com.libraryload.test.library.service;

import com.libraryload.test.library.config.JwtService;
import com.libraryload.test.library.domain.AppUser;
import com.libraryload.test.library.domain.Role;
import com.libraryload.test.library.dto.AuthRequest;
import com.libraryload.test.library.dto.AuthResponse;
import com.libraryload.test.library.dto.UserRegisterRequest;
import com.libraryload.test.library.dto.UserResponse;
import com.libraryload.test.library.exception.ResourceNotFoundException;
import com.libraryload.test.library.repository.AppUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public UserResponse register(UserRegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("El email ya se encuentra registrado: " + request.email());
        }

        if (request.role() == Role.ADMIN) {
            throw new IllegalArgumentException("No está permitido registrarse con rol ADMIN de forma pública.");
        }

        AppUser user = new AppUser();
        user.setName(request.name());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(request.role() != null ? request.role() : Role.BIBLIOTECARIO);

        AppUser saved = userRepository.save(user);
        return new UserResponse(saved.getId(), saved.getName(), saved.getEmail(), saved.getRole(), saved.isBlocked(), saved.getBlockedUntil(), saved.getLateReturnsCount());
    }

    public AuthResponse login(AuthRequest request) {
        AppUser user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new IllegalArgumentException("Credenciales inválidas");
        }

        String jwtToken = jwtService.generateToken(user.getEmail(), user.getRole());
        return new AuthResponse(jwtToken, user.getEmail(), user.getRole());
    }
}
