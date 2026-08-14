package com.libraryload.test.library.controller;

import com.libraryload.test.library.dto.LoanCreateRequest;
import com.libraryload.test.library.dto.LoanResponse;
import com.libraryload.test.library.service.LoanService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loans")
@RequiredArgsConstructor
@Tag(name = "Préstamos", description = "Gestión de préstamos y devoluciones de libros")
public class LoanController {

    private final LoanService loanService;

    @PostMapping
    @Operation(summary = "Registrar un nuevo préstamo de libro")
    public ResponseEntity<LoanResponse> createLoan(@Valid @RequestBody LoanCreateRequest request) {
        LoanResponse response = loanService.createLoan(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/mine")
    @Operation(summary = "Obtener préstamos del usuario filtrando por correo electrónico")
    public ResponseEntity<List<LoanResponse>> getMyLoans(@RequestParam String email) {
        return ResponseEntity.ok(loanService.getLoansForUser(email));
    }

    @PutMapping("/{id}/return")
    @Operation(summary = "Devolver un libro prestado")
    public ResponseEntity<LoanResponse> returnBook(@PathVariable Long id) {
        LoanResponse response = loanService.returnBook(id);
        return ResponseEntity.ok(response);
    }
}
