package com.vetcare.clinical.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ConsultationRequest {

    @NotNull(message = "El ID del paciente es requerido")
    private Long patientId;

    private String code;
    private String vetName;
    private String consultationType;

    @NotBlank(message = "El título de la consulta es obligatorio")
    private String title;

    private String chiefComplaint;
    private String anamnesis;
    private Double temperatureC;
    private Integer heartRateBpm;
    private Integer respiratoryRateRpm;
    private Double weightKg;
    private String diagnosis;
    private String cieVetCode;
    private String treatment;
    private String prescriptionsJson;

    public ConsultationRequest() {}

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getVetName() { return vetName; }
    public void setVetName(String vetName) { this.vetName = vetName; }
    public String getConsultationType() { return consultationType; }
    public void setConsultationType(String consultationType) { this.consultationType = consultationType; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getChiefComplaint() { return chiefComplaint; }
    public void setChiefComplaint(String chiefComplaint) { this.chiefComplaint = chiefComplaint; }
    public String getAnamnesis() { return anamnesis; }
    public void setAnamnesis(String anamnesis) { this.anamnesis = anamnesis; }
    public Double getTemperatureC() { return temperatureC; }
    public void setTemperatureC(Double temperatureC) { this.temperatureC = temperatureC; }
    public Integer getHeartRateBpm() { return heartRateBpm; }
    public void setHeartRateBpm(Integer heartRateBpm) { this.heartRateBpm = heartRateBpm; }
    public Integer getRespiratoryRateRpm() { return respiratoryRateRpm; }
    public void setRespiratoryRateRpm(Integer respiratoryRateRpm) { this.respiratoryRateRpm = respiratoryRateRpm; }
    public Double getWeightKg() { return weightKg; }
    public void setWeightKg(Double weightKg) { this.weightKg = weightKg; }
    public String getDiagnosis() { return diagnosis; }
    public void setDiagnosis(String diagnosis) { this.diagnosis = diagnosis; }
    public String getCieVetCode() { return cieVetCode; }
    public void setCieVetCode(String cieVetCode) { this.cieVetCode = cieVetCode; }
    public String getTreatment() { return treatment; }
    public void setTreatment(String treatment) { this.treatment = treatment; }
    public String getPrescriptionsJson() { return prescriptionsJson; }
    public void setPrescriptionsJson(String prescriptionsJson) { this.prescriptionsJson = prescriptionsJson; }
}
