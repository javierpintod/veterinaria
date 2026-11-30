package com.vetcare.clinical.application.service;

import com.vetcare.clinical.application.dto.ConsultationRequest;
import com.vetcare.clinical.domain.model.Consultation;
import com.vetcare.clinical.domain.repository.ConsultationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Optional;

@Service
public class ConsultationService {

    private final ConsultationRepository consultationRepository;

    public ConsultationService(ConsultationRepository consultationRepository) {
        this.consultationRepository = consultationRepository;
    }

    @Transactional(readOnly = true)
    public List<Consultation> findConsultations(Long patientId) {
        if (patientId != null) {
            return consultationRepository.findByPatientIdOrderByCreatedAtDesc(patientId);
        }
        return consultationRepository.findTop10ByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public Optional<Consultation> findById(Long id) {
        return consultationRepository.findById(id);
    }

    @Transactional
    public Consultation recordConsultation(ConsultationRequest request, String authenticatedVet) {
        Consultation consultation = new Consultation();
        consultation.setCode(StringUtils.hasText(request.getCode())
                ? request.getCode()
                : "CNS-2026-" + (1000 + (int) (Math.random() * 9000)));
        consultation.setPatientId(request.getPatientId());
        consultation.setVetName(StringUtils.hasText(request.getVetName()) ? request.getVetName() : authenticatedVet);
        consultation.setConsultationType(StringUtils.hasText(request.getConsultationType()) ? request.getConsultationType() : "GENERAL");
        consultation.setTitle(request.getTitle());
        consultation.setChiefComplaint(request.getChiefComplaint());
        consultation.setAnamnesis(request.getAnamnesis());
        consultation.setTemperatureC(request.getTemperatureC());
        consultation.setHeartRateBpm(request.getHeartRateBpm());
        consultation.setRespiratoryRateRpm(request.getRespiratoryRateRpm());
        consultation.setWeightKg(request.getWeightKg());
        consultation.setDiagnosis(request.getDiagnosis());
        consultation.setCieVetCode(request.getCieVetCode());
        consultation.setTreatment(request.getTreatment());
        consultation.setPrescriptionsJson(request.getPrescriptionsJson());
        return consultationRepository.save(consultation);
    }
}
