package com.libraryload.test.library.controller;

import com.libraryload.test.library.dto.AdminStatsResponse;
import com.libraryload.test.library.dto.UnblockUserRequest;
import com.libraryload.test.library.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Administración", description = "Endpoints de administración, estadísticas y desbloqueo de usuarios")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    @Operation(summary = "Obtener estadísticas globales del sistema (ADMIN)")
    public ResponseEntity<AdminStatsResponse> getStats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    @PostMapping("/users/{id}/unblock")
    @Operation(summary = "Desbloquear a un usuario y reiniciar su historial de atrasos (ADMIN)")
    public ResponseEntity<Void> unblockUser(@PathVariable Long id, @Valid @RequestBody UnblockUserRequest request) {
        adminService.unblockUser(id, request);
        return ResponseEntity.noContent().build();
    }
}
