package com.vetcare.controller;

import com.vetcare.model.Consultation;
import com.vetcare.model.Patient;
import com.vetcare.model.VaccineRecord;
import com.vetcare.repository.ConsultationRepository;
import com.vetcare.repository.PatientRepository;
import com.vetcare.repository.VaccineRecordRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/public")
public class PublicLookupController {

    private final PatientRepository patientRepository;
    private final ConsultationRepository consultationRepository;
    private final VaccineRecordRepository vaccineRepository;

    public PublicLookupController(PatientRepository patientRepository,
                                  ConsultationRepository consultationRepository,
                                  VaccineRecordRepository vaccineRepository) {
        this.patientRepository = patientRepository;
        this.consultationRepository = consultationRepository;
        this.vaccineRepository = vaccineRepository;
    }

    @GetMapping("/lookup")
    public ResponseEntity<?> lookupPatients(@RequestParam(required = false) String query) {
        List<Patient> matches;
        if (!StringUtils.hasText(query)) {
            matches = patientRepository.findAll();
        } else {
            String q = query.trim();
            Optional<Patient> byChip = patientRepository.findByMicrochip(q);
            if (byChip.isPresent()) {
                matches = List.of(byChip.get());
            } else {
                matches = patientRepository.searchPatients(q);
            }
        }

        List<Map<String, Object>> publicResults = matches.stream().map(p -> {
            List<VaccineRecord> vaccines = vaccineRepository.findByPatientIdOrderByApplicationDateDesc(p.getId());
            List<Consultation> consultations = consultationRepository.findByPatientIdOrderByCreatedAtDesc(p.getId());

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", p.getId());
            item.put("hcCode", p.getHcCode());
            item.put("name", p.getName());
            item.put("species", p.getSpecies());
            item.put("breed", p.getBreed());
            item.put("sex", p.getSex());
            item.put("weightKg", p.getWeightKg());
            item.put("microchip", p.getMicrochip());
            item.put("statusLabel", p.getStatusLabel());
            item.put("photoUrl", p.getPhotoUrl());
            item.put("allergies", p.getAllergies());
            // Nombre del tutor parcial por privacidad pública
            item.put("ownerDisplay", maskOwnerName(p.getOwnerName()));
            item.put("vaccines", vaccines);
            item.put("lastConsultation", consultations.isEmpty() ? null : Map.of(
                    "code", consultations.get(0).getCode(),
                    "title", consultations.get(0).getTitle(),
                    "consultationType", consultations.get(0).getConsultationType(),
                    "diagnosis", consultations.get(0).getDiagnosis() != null ? consultations.get(0).getDiagnosis() : "En evaluación",
                    "vetName", consultations.get(0).getVetName() != null ? consultations.get(0).getVetName() : "Equipo VetCare"
            ));
            return item;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(publicResults);
    }

    private String maskOwnerName(String fullName) {
        if (!StringUtils.hasText(fullName)) return "Tutor registrado";
        String[] parts = fullName.trim().split("\\s+");
        if (parts.length == 1) return parts[0];
        return parts[0] + " " + parts[1].charAt(0) + ".";
    }
}
