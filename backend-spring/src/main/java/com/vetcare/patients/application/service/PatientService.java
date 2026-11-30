package com.vetcare.patients.application.service;

import com.vetcare.patients.application.dto.PatientRequest;
import com.vetcare.patients.domain.model.Patient;
import com.vetcare.patients.domain.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    @Transactional(readOnly = true)
    public List<Patient> findAllOrSearch(String query) {
        if (StringUtils.hasText(query)) {
            return patientRepository.searchPatients(query.trim());
        }
        return patientRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Patient> findById(Long id) {
        return patientRepository.findById(id);
    }

    @Transactional
    public Patient registerPatient(PatientRequest request) {
        Patient patient = new Patient();
        patient.setHcCode(StringUtils.hasText(request.getHcCode())
                ? request.getHcCode()
                : "HC-" + (1000 + (int) (Math.random() * 9000)));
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
                : "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=500");

        return patientRepository.save(patient);
    }

    @Transactional
    public Optional<Patient> updatePatient(Long id, PatientRequest request) {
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
            return patientRepository.save(patient);
        });
    }

    @Transactional
    public boolean deletePatient(Long id) {
        return patientRepository.findById(id).map(patient -> {
            patientRepository.delete(patient);
            return true;
        }).orElse(false);
    }
}
