package com.vetcare.repository;

import com.vetcare.model.VaccineRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VaccineRecordRepository extends JpaRepository<VaccineRecord, Long> {
    List<VaccineRecord> findByPatientIdOrderByApplicationDateDesc(Long patientId);
    List<VaccineRecord> findByStatusIgnoreCase(String status);
}
