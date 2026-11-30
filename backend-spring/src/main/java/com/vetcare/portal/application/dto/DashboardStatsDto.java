package com.vetcare.portal.application.dto;

import java.util.Map;

public class DashboardStatsDto {
    private long totalPatients;
    private long todayConsultations;
    private long pendingVaccines;
    private long inTreatmentCount;
    private long stableCount;
    private Map<String, Long> speciesBreakdown;

    public DashboardStatsDto() {}

    public DashboardStatsDto(long totalPatients, long todayConsultations, long pendingVaccines,
                             long inTreatmentCount, long stableCount, Map<String, Long> speciesBreakdown) {
        this.totalPatients = totalPatients;
        this.todayConsultations = todayConsultations;
        this.pendingVaccines = pendingVaccines;
        this.inTreatmentCount = inTreatmentCount;
        this.stableCount = stableCount;
        this.speciesBreakdown = speciesBreakdown;
    }

    public long getTotalPatients() { return totalPatients; }
    public void setTotalPatients(long totalPatients) { this.totalPatients = totalPatients; }
    public long getTodayConsultations() { return todayConsultations; }
    public void setTodayConsultations(long todayConsultations) { this.todayConsultations = todayConsultations; }
    public long getPendingVaccines() { return pendingVaccines; }
    public void setPendingVaccines(long pendingVaccines) { this.pendingVaccines = pendingVaccines; }
    public long getInTreatmentCount() { return inTreatmentCount; }
    public void setInTreatmentCount(long inTreatmentCount) { this.inTreatmentCount = inTreatmentCount; }
    public long getStableCount() { return stableCount; }
    public void setStableCount(long stableCount) { this.stableCount = stableCount; }
    public Map<String, Long> getSpeciesBreakdown() { return speciesBreakdown; }
    public void setSpeciesBreakdown(Map<String, Long> speciesBreakdown) { this.speciesBreakdown = speciesBreakdown; }
}
