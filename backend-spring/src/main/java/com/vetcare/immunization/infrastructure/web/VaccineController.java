package com.vetcare.immunization.infrastructure.web;

import com.vetcare.immunization.application.service.ImmunizationService;
import com.vetcare.immunization.domain.model.VaccineRecord;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vaccinations")
public class VaccineController {

    private final ImmunizationService immunizationService;

    public VaccineController(ImmunizationService immunizationService) {
        this.immunizationService = immunizationService;
    }

    @GetMapping
    public List<VaccineRecord> getAllVaccines(@RequestParam(required = false) Long patientId) {
        return immunizationService.findVaccines(patientId);
    }

    @PostMapping
    public ResponseEntity<VaccineRecord> createVaccineRecord(@RequestBody VaccineRecord record) {
        return ResponseEntity.status(HttpStatus.CREATED).body(immunizationService.registerVaccine(record));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return immunizationService.updateStatus(id, body.get("status"))
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "No encontrado")));
    }
}
