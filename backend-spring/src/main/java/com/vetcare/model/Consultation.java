package com.vetcare.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "consultations")
public class Consultation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "code", length = 30)
    private String code; // Ej: CNS-2026-0881

    @Column(name = "patient_id", nullable = false)
    private Long patientId;

    @Column(name = "vet_name", length = 100)
    private String vetName;

    @Column(name = "consultation_type", length = 30)
    private String consultationType; // URGENCIA, REVISION, GENERAL, POSTOPERATORIO

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "chief_complaint", length = 500)
    private String chiefComplaint; // Motivo principal

    @Column(columnDefinition = "TEXT")
    private String anamnesis;

    // Signos Vitales
    @Column(name = "temperature_c")
    private Double temperatureC;

    @Column(name = "heart_rate_bpm")
    private Integer heartRateBpm;

    @Column(name = "respiratory_rate_rpm")
    private Integer respiratoryRateRpm;

    @Column(name = "weight_kg")
    private Double weightKg;

    @Column(columnDefinition = "TEXT")
    private String diagnosis;

    @Column(name = "cie_vet_code", length = 30)
    private String cieVetCode;

    @Column(columnDefinition = "TEXT")
    private String treatment;

    @Column(name = "prescriptions_json", columnDefinition = "TEXT")
    private String prescriptionsJson;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public Consultation() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public String getVetName() {
        return vetName;
    }

    public void setVetName(String vetName) {
        this.vetName = vetName;
    }

    public String getConsultationType() {
        return consultationType;
    }

    public void setConsultationType(String consultationType) {
        this.consultationType = consultationType;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getChiefComplaint() {
        return chiefComplaint;
    }

    public void setChiefComplaint(String chiefComplaint) {
        this.chiefComplaint = chiefComplaint;
    }

    public String getAnamnesis() {
        return anamnesis;
    }

    public void setAnamnesis(String anamnesis) {
        this.anamnesis = anamnesis;
    }

    public Double getTemperatureC() {
        return temperatureC;
    }

    public void setTemperatureC(Double temperatureC) {
        this.temperatureC = temperatureC;
    }

    public Integer getHeartRateBpm() {
        return heartRateBpm;
    }

    public void setHeartRateBpm(Integer heartRateBpm) {
        this.heartRateBpm = heartRateBpm;
    }

    public Integer getRespiratoryRateRpm() {
        return respiratoryRateRpm;
    }

    public void setRespiratoryRateRpm(Integer respiratoryRateRpm) {
        this.respiratoryRateRpm = respiratoryRateRpm;
    }

    public Double getWeightKg() {
        return weightKg;
    }

    public void setWeightKg(Double weightKg) {
        this.weightKg = weightKg;
    }

    public String getDiagnosis() {
        return diagnosis;
    }

    public void setDiagnosis(String diagnosis) {
        this.diagnosis = diagnosis;
    }

    public String getCieVetCode() {
        return cieVetCode;
    }

    public void setCieVetCode(String cieVetCode) {
        this.cieVetCode = cieVetCode;
    }

    public String getTreatment() {
        return treatment;
    }

    public void setTreatment(String treatment) {
        this.treatment = treatment;
    }

    public String getPrescriptionsJson() {
        return prescriptionsJson;
    }

    public void setPrescriptionsJson(String prescriptionsJson) {
        this.prescriptionsJson = prescriptionsJson;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
