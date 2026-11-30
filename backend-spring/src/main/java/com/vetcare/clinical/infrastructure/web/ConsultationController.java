package com.vetcare.clinical.infrastructure.web;

import com.vetcare.clinical.application.dto.ConsultationRequest;
import com.vetcare.clinical.application.service.ConsultationService;
import com.vetcare.clinical.domain.model.Consultation;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/consultations")
public class ConsultationController {

    private final ConsultationService consultationService;

    public ConsultationController(ConsultationService consultationService) {
        this.consultationService = consultationService;
    }

    @GetMapping
    public List<Consultation> getConsultations(@RequestParam(required = false) Long patientId) {
        return consultationService.findConsultations(patientId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getConsultationById(@PathVariable Long id) {
        return consultationService.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "No encontrado", "message", "Consulta no encontrada")));
    }

    @PostMapping
    public ResponseEntity<Consultation> createConsultation(@Valid @RequestBody ConsultationRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentVet = (auth != null && auth.getName() != null) ? auth.getName() : "Dr. Médico Veterinario";
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(consultationService.recordConsultation(request, currentVet));
    }
}
