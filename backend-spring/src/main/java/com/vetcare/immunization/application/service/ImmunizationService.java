package com.vetcare.immunization.application.service;

import com.vetcare.immunization.domain.model.VaccineRecord;
import com.vetcare.immunization.domain.repository.VaccineRecordRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class ImmunizationService {

    private final VaccineRecordRepository vaccineRepository;

    public ImmunizationService(VaccineRecordRepository vaccineRepository) {
        this.vaccineRepository = vaccineRepository;
    }

    @Transactional(readOnly = true)
    public List<VaccineRecord> findVaccines(Long patientId) {
        if (patientId != null) {
            return vaccineRepository.findByPatientIdOrderByApplicationDateDesc(patientId);
        }
        return vaccineRepository.findAll();
    }

    @Transactional
    public VaccineRecord registerVaccine(VaccineRecord record) {
        if (record.getApplicationDate() == null) {
            record.setApplicationDate(LocalDate.now());
        }
        if (record.getStatus() == null) {
            record.setStatus("APLICADA");
        }
        return vaccineRepository.save(record);
    }

    @Transactional
    public Optional<VaccineRecord> updateStatus(Long id, String newStatus) {
        return vaccineRepository.findById(id).map(record -> {
            record.setStatus(newStatus);
            return vaccineRepository.save(record);
        });
    }
}
