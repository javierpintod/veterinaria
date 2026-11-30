package com.vetcare.controller;

import com.vetcare.model.VaccineRecord;
import com.vetcare.repository.VaccineRecordRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vaccinations")
public class VaccineController {

    private final VaccineRecordRepository vaccineRepository;

    public VaccineController(VaccineRecordRepository vaccineRepository) {
        this.vaccineRepository = vaccineRepository;
    }

    @GetMapping
    public List<VaccineRecord> getAllVaccines(@RequestParam(required = false) Long patientId) {
        if (patientId != null) {
            return vaccineRepository.findByPatientIdOrderByApplicationDateDesc(patientId);
        }
        return vaccineRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<VaccineRecord> createVaccineRecord(@RequestBody VaccineRecord record) {
        if (record.getApplicationDate() == null) {
            record.setApplicationDate(LocalDate.now());
        }
        if (record.getStatus() == null) {
            record.setStatus("APLICADA");
        }
        VaccineRecord saved = vaccineRepository.save(record);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String newStatus = body.get("status");
        return vaccineRepository.findById(id).map(record -> {
            record.setStatus(newStatus);
            vaccineRepository.save(record);
            return ResponseEntity.ok(record);
        }).orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "No encontrado")));
    }
}
