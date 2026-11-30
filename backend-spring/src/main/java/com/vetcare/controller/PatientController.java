package com.vetcare.controller;

import com.vetcare.dto.PatientRequest;
import com.vetcare.model.Patient;
import com.vetcare.repository.PatientRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    private final PatientRepository patientRepository;

    public PatientController(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    @GetMapping
    public List<Patient> getAllPatients(@RequestParam(required = false) String query) {
        if (StringUtils.hasText(query)) {
            return patientRepository.searchPatients(query.trim());
        }
        return patientRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getPatientById(@PathVariable Long id) {
        return patientRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "No encontrado", "message", "Paciente con ID " + id + " no existe")));
    }

    @PostMapping
    public ResponseEntity<?> createPatient(@Valid @RequestBody PatientRequest request) {
        Patient patient = new Patient();
        String hcCode = StringUtils.hasText(request.getHcCode()) 
                ? request.getHcCode() 
                : "HC-" + (1000 + (int)(Math.random() * 9000));

        patient.setHcCode(hcCode);
        patient.setName(request.getName());
        patient.setSpecies(request.getSpecies());
        patient.setBreed(request.getBreed());
        patient.setSex(request.getSex());
        patient.setNeutered(request.isNeutered());
        patient.setBirthDate(request.getBirthDate());
        patient.setWeightKg(request.getWeightKg() != null ? request.getWeightKg() : 0.0);
        patient.setMicrochip(StringUtils.hasText(request.getMicrochip()) 
                ? request.getMicrochip() 
                : "CHIP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        patient.setOwnerName(request.getOwnerName());
        patient.setOwnerPhone(request.getOwnerPhone());
        patient.setOwnerEmail(request.getOwnerEmail());
        patient.setAllergies(request.getAllergies());
        patient.setStatusLabel(StringUtils.hasText(request.getStatusLabel()) ? request.getStatusLabel() : "Estable");
        patient.setPhotoUrl(StringUtils.hasText(request.getPhotoUrl()) 
                ? request.getPhotoUrl() 
                : "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=400");

        Patient saved = patientRepository.save(patient);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updatePatient(@PathVariable Long id, @Valid @RequestBody PatientRequest request) {
        return patientRepository.findById(id).map(patient -> {
            patient.setName(request.getName());
            patient.setSpecies(request.getSpecies());
            patient.setBreed(request.getBreed());
            patient.setSex(request.getSex());
            patient.setNeutered(request.isNeutered());
            patient.setBirthDate(request.getBirthDate());
            if (request.getWeightKg() != null) patient.setWeightKg(request.getWeightKg());
            if (request.getMicrochip() != null) patient.setMicrochip(request.getMicrochip());
            patient.setOwnerName(request.getOwnerName());
            patient.setOwnerPhone(request.getOwnerPhone());
            patient.setOwnerEmail(request.getOwnerEmail());
            patient.setAllergies(request.getAllergies());
            if (request.getStatusLabel() != null) patient.setStatusLabel(request.getStatusLabel());
            if (request.getPhotoUrl() != null) patient.setPhotoUrl(request.getPhotoUrl());

            Patient updated = patientRepository.save(patient);
            return ResponseEntity.ok(updated);
        }).orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "No encontrado", "message", "Paciente no encontrado")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePatient(@PathVariable Long id) {
        return patientRepository.findById(id).map(patient -> {
            patientRepository.delete(patient);
            return ResponseEntity.ok(Map.of("message", "Paciente eliminado correctamente"));
        }).orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "No encontrado", "message", "Paciente no encontrado")));
    }
}
