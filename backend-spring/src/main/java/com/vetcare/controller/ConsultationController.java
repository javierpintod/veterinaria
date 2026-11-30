package com.vetcare.controller;

import com.vetcare.dto.ConsultationRequest;
import com.vetcare.model.Consultation;
import com.vetcare.repository.ConsultationRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/consultations")
public class ConsultationController {

    private final ConsultationRepository consultationRepository;

    public ConsultationController(ConsultationRepository consultationRepository) {
        this.consultationRepository = consultationRepository;
    }

    @GetMapping
    public List<Consultation> getConsultations(@RequestParam(required = false) Long patientId) {
        if (patientId != null) {
            return consultationRepository.findByPatientIdOrderByCreatedAtDesc(patientId);
        }
        return consultationRepository.findTop10ByOrderByCreatedAtDesc();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getConsultationById(@PathVariable Long id) {
        return consultationRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "No encontrado", "message", "Consulta no encontrada")));
    }

    @PostMapping
    public ResponseEntity<?> createConsultation(@Valid @RequestBody ConsultationRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentVet = (auth != null && auth.getName() != null) ? auth.getName() : "Dr. Médico Veterinario";

        Consultation consultation = new Consultation();
        consultation.setCode(StringUtils.hasText(request.getCode()) 
                ? request.getCode() 
                : "CNS-2026-" + (1000 + (int)(Math.random() * 9000)));
        consultation.setPatientId(request.getPatientId());
        consultation.setVetName(StringUtils.hasText(request.getVetName()) ? request.getVetName() : currentVet);
        consultation.setConsultationType(StringUtils.hasText(request.getConsultationType()) ? request.getConsultationType() : "GENERAL");
        consultation.setTitle(request.getTitle());
        consultation.setChiefComplaint(request.getChiefComplaint());
        consultation.setAnamnesis(request.getAnamnesis());
        consultation.setTemperatureC(request.getTemperatureC());
        consultation.setHeartRateBpm(request.getHeartRateBpm());
        consultation.setRespiratoryRateRpm(request.getRespiratoryRateRpm());
        consultation.setWeightKg(request.getWeightKg());
        consultation.setDiagnosis(request.getDiagnosis());
        consultation.setCieVetCode(request.getCieVetCode());
        consultation.setTreatment(request.getTreatment());
        consultation.setPrescriptionsJson(request.getPrescriptionsJson());

        Consultation saved = consultationRepository.save(consultation);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }
}
