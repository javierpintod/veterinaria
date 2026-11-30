package com.vetcare.portal.application.service;

import com.vetcare.clinical.domain.model.Consultation;
import com.vetcare.clinical.domain.repository.ConsultationRepository;
import com.vetcare.immunization.domain.model.VaccineRecord;
import com.vetcare.immunization.domain.repository.VaccineRecordRepository;
import com.vetcare.patients.domain.model.Patient;
import com.vetcare.patients.domain.repository.PatientRepository;
import com.vetcare.portal.application.dto.DashboardStatsDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class PortalQueryService {

    private final PatientRepository patientRepository;
    private final ConsultationRepository consultationRepository;
    private final VaccineRecordRepository vaccineRepository;

    public PortalQueryService(PatientRepository patientRepository,
                              ConsultationRepository consultationRepository,
                              VaccineRecordRepository vaccineRepository) {
        this.patientRepository = patientRepository;
        this.consultationRepository = consultationRepository;
        this.vaccineRepository = vaccineRepository;
    }

    @Transactional(readOnly = true)
    public DashboardStatsDto getDashboardStats() {
        List<Patient> allPatients = patientRepository.findAll();
        long todayConsultations = consultationRepository.count();
        long pendingVaccines = vaccineRepository.findByStatusIgnoreCase("PENDIENTE").size();

        long inTreatmentCount = allPatients.stream()
                .filter(p -> "En tratamiento".equalsIgnoreCase(p.getStatusLabel()))
                .count();
        long stableCount = allPatients.stream()
                .filter(p -> "Estable".equalsIgnoreCase(p.getStatusLabel()))
                .count();

        Map<String, Long> speciesBreakdown = allPatients.stream()
                .collect(Collectors.groupingBy(Patient::getSpecies, Collectors.counting()));

        return new DashboardStatsDto(
                allPatients.size(),
                todayConsultations,
                pendingVaccines,
                inTreatmentCount,
                stableCount,
                speciesBreakdown
        );
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> lookupPublicPatients(String query) {
        List<Patient> matches;
        if (!StringUtils.hasText(query)) {
            matches = patientRepository.findAll();
        } else {
            String q = query.trim();
            Optional<Patient> byChip = patientRepository.findByMicrochip(q);
            matches = byChip.map(List::of).orElseGet(() -> patientRepository.searchPatients(q));
        }

        return matches.stream().map(p -> {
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
    }

    private String maskOwnerName(String fullName) {
        if (!StringUtils.hasText(fullName)) return "Tutor registrado";
        String[] parts = fullName.trim().split("\\s+");
        return parts.length == 1 ? parts[0] : parts[0] + " " + parts[1].charAt(0) + ".";
    }
}
