package com.vetcare.patients.domain.repository;

import com.vetcare.patients.domain.model.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByHcCode(String hcCode);
    Optional<Patient> findByMicrochip(String microchip);

    @Query("SELECT p FROM Patient p WHERE " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.hcCode) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.ownerName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.breed) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Patient> searchPatients(@Param("query") String query);

    List<Patient> findBySpeciesIgnoreCase(String species);
}
