package com.vetcare.immunization.domain.repository;

import com.vetcare.immunization.domain.model.VaccineRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VaccineRecordRepository extends JpaRepository<VaccineRecord, Long> {
    List<VaccineRecord> findByPatientIdOrderByApplicationDateDesc(Long patientId);
    List<VaccineRecord> findByStatusIgnoreCase(String status);
}
