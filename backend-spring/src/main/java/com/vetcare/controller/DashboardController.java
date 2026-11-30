package com.vetcare.controller;

import com.vetcare.dto.DashboardStatsDto;
import com.vetcare.repository.ConsultationRepository;
import com.vetcare.repository.PatientRepository;
import com.vetcare.repository.VaccineRecordRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class DashboardController {

    private final PatientRepository patientRepository;
    private final ConsultationRepository consultationRepository;
    private final VaccineRecordRepository vaccineRecordRepository;

    public DashboardController(PatientRepository patientRepository,
                               ConsultationRepository consultationRepository,
                               VaccineRecordRepository vaccineRecordRepository) {
        this.patientRepository = patientRepository;
        this.consultationRepository = consultationRepository;
        this.vaccineRecordRepository = vaccineRecordRepository;
    }

    @GetMapping("/health")
    public ResponseEntity<?> healthCheck() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "service", "VetCare Pro Spring Boot API",
                "version", "1.0.0",
                "auth", "JWT Bearer Token"
        ));
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStatsDto> getStats() {
        long totalPatients = patientRepository.count();
        long todayConsultations = consultationRepository.count();
        long pendingVaccines = vaccineRecordRepository.findByStatusIgnoreCase("PENDIENTE").size();
        long inTreatmentCount = patientRepository.findAll().stream()
                .filter(p -> "En tratamiento".equalsIgnoreCase(p.getStatusLabel()) || "En observación".equalsIgnoreCase(p.getStatusLabel()))
                .count();

        return ResponseEntity.ok(new DashboardStatsDto(
                totalPatients,
                todayConsultations,
                pendingVaccines,
                inTreatmentCount
        ));
    }
}
