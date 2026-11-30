package com.vetcare.dto;

public class DashboardStatsDto {
    private long totalPatients;
    private long todayConsultations;
    private long pendingVaccines;
    private long inTreatmentCount;

    public DashboardStatsDto() {}

    public DashboardStatsDto(long totalPatients, long todayConsultations, long pendingVaccines, long inTreatmentCount) {
        this.totalPatients = totalPatients;
        this.todayConsultations = todayConsultations;
        this.pendingVaccines = pendingVaccines;
        this.inTreatmentCount = inTreatmentCount;
    }

    public long getTotalPatients() { return totalPatients; }
    public void setTotalPatients(long totalPatients) { this.totalPatients = totalPatients; }
    public long getTodayConsultations() { return todayConsultations; }
    public void setTodayConsultations(long todayConsultations) { this.todayConsultations = todayConsultations; }
    public long getPendingVaccines() { return pendingVaccines; }
    public void setPendingVaccines(long pendingVaccines) { this.pendingVaccines = pendingVaccines; }
    public long getInTreatmentCount() { return inTreatmentCount; }
    public void setInTreatmentCount(long inTreatmentCount) { this.inTreatmentCount = inTreatmentCount; }
}
