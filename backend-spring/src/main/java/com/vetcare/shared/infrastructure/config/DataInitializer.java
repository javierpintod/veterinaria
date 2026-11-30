package com.vetcare.shared.infrastructure.config;

import com.vetcare.clinical.domain.model.Consultation;
import com.vetcare.clinical.domain.repository.ConsultationRepository;
import com.vetcare.identity.domain.model.Role;
import com.vetcare.identity.domain.model.User;
import com.vetcare.identity.domain.repository.UserRepository;
import com.vetcare.immunization.domain.model.VaccineRecord;
import com.vetcare.immunization.domain.repository.VaccineRecordRepository;
import com.vetcare.patients.domain.model.Patient;
import com.vetcare.patients.domain.repository.PatientRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(UserRepository userRepository,
                                      PatientRepository patientRepository,
                                      ConsultationRepository consultationRepository,
                                      VaccineRecordRepository vaccineRepository,
                                      PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.count() == 0) {
                userRepository.save(new User("vet@vetcare.com", "vet@vetcare.com",
                        passwordEncoder.encode("password123"), "Dra. Camila Morales", Role.ROLE_VET, "MP-84920"));
                userRepository.save(new User("admin@vetcare.com", "admin@vetcare.com",
                        passwordEncoder.encode("admin123"), "Dr. Javier Soto", Role.ROLE_ADMIN, "MP-11234"));
                userRepository.save(new User("asistente@vetcare.com", "asistente@vetcare.com",
                        passwordEncoder.encode("asistente123"), "Sofía Herrera", Role.ROLE_ASSISTANT, "TEC-4021"));
                userRepository.save(new User("tutor@vetcare.com", "tutor@vetcare.com",
                        passwordEncoder.encode("tutor123"), "Valentina Silva", Role.ROLE_OWNER, null));
            }

            if (patientRepository.count() == 0) {
                Patient thor = buildPatient("HC-9482", "Thor", "Canino", "Golden Retriever", "Macho", true,
                        LocalDate.now().minusYears(4).minusMonths(2), 32.4, "981098107654321",
                        "Valentina Silva", "+56 9 8765 4321", "tutor@vetcare.com",
                        "Cefalexina (reacción cutánea moderada)", "En tratamiento",
                        "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=500");
                Patient savedThor = patientRepository.save(thor);

                Patient luna = buildPatient("HC-8301", "Luna", "Felino", "Siamés", "Hembra", true,
                        LocalDate.now().minusYears(2).minusMonths(8), 4.1, "981098103322119",
                        "Carlos Mendoza", "+56 9 9123 4567", "cmendoza@email.com",
                        "Ninguna conocida", "Estable",
                        "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=500");
                Patient savedLuna = patientRepository.save(luna);

                Patient max = buildPatient("HC-7124", "Max", "Canino", "Pastor Alemán", "Macho", false,
                        LocalDate.now().minusYears(5), 36.8, "981098108877665",
                        "Daniela Rojas", "+56 9 7788 9900", "drojas@email.com",
                        "Ninguna conocida", "En observación",
                        "https://images.unsplash.com/photo-1589941013453-ec89f33b5455?auto=format&fit=crop&q=80&w=500");
                Patient savedMax = patientRepository.save(max);

                patientRepository.save(buildPatient("HC-6540", "Bella", "Canino", "Bulldog Francés", "Hembra", true,
                        LocalDate.now().minusYears(3), 11.2, "981098105544332",
                        "Andrés Paredes", "+56 9 6655 4433", "aparedes@email.com",
                        "Pollo (dermatitis alimentaria)", "Estable",
                        "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=500"));

                patientRepository.save(buildPatient("HC-5912", "Milo", "Felino", "Atigrado Europeo", "Macho", true,
                        LocalDate.now().minusYears(1).minusMonths(5), 4.8, "981098109911223",
                        "Valentina Silva", "+56 9 8765 4321", "tutor@vetcare.com",
                        "Ninguna conocida", "Estable",
                        "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=500"));

                Patient savedKiko = patientRepository.save(buildPatient("HC-4410", "Kiko", "Exótico", "Conejo Holandés Enano", "Macho", false,
                        LocalDate.now().minusYears(2), 1.6, "981098104411009",
                        "Lucía Fernández", "+56 9 5432 1987", "lfernandez@email.com",
                        "Amoxicilina (contraindicado en lagomorfos)", "En tratamiento",
                        "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&q=80&w=500"));

                Consultation c1 = new Consultation();
                c1.setCode("CNS-2026-0881");
                c1.setPatientId(savedThor.getId());
                c1.setVetName("Dra. Camila Morales");
                c1.setConsultationType("URGENCIA");
                c1.setTitle("Gastroenteritis aguda y letargia moderada");
                c1.setChiefComplaint("Episodios de vómito bilioso matutino y decaimiento general");
                c1.setAnamnesis("Paciente presenta 3 episodios eméticos en las últimas 12 horas.");
                c1.setTemperatureC(38.8);
                c1.setHeartRateBpm(108);
                c1.setRespiratoryRateRpm(26);
                c1.setWeightKg(32.4);
                c1.setDiagnosis("Gastroenteritis bacteriana / transgresión alimentaria aguda");
                c1.setCieVetCode("K52.9");
                c1.setTreatment("Fluidoterapia SC, Maropitant (Cerenia) 1mg/kg y dieta blanda 5 días.");
                consultationRepository.save(c1);

                Consultation c2 = new Consultation();
                c2.setCode("CNS-2026-0895");
                c2.setPatientId(savedMax.getId());
                c2.setVetName("Dr. Javier Soto");
                c2.setConsultationType("REVISION");
                c2.setTitle("Evaluación ortopédica de cadera");
                c2.setChiefComplaint("Leve claudicación en miembro posterior derecho");
                c2.setAnamnesis("Rigidez al levantarse en las mañanas desde hace 4 días.");
                c2.setTemperatureC(38.4);
                c2.setHeartRateBpm(92);
                c2.setRespiratoryRateRpm(22);
                c2.setWeightKg(36.8);
                c2.setDiagnosis("Inflamación articular coxofemoral leve en observación");
                c2.setCieVetCode("M16.9");
                c2.setTreatment("Reposo relativo 7 días, condroprotector oral y Meloxicam 0.1mg/kg.");
                consultationRepository.save(c2);

                Consultation c3 = new Consultation();
                c3.setCode("CNS-2026-0902");
                c3.setPatientId(savedKiko.getId());
                c3.setVetName("Dra. Camila Morales");
                c3.setConsultationType("GENERAL");
                c3.setTitle("Control dental y desgaste de incisivos");
                c3.setChiefComplaint("Disminución leve en ingesta de heno");
                c3.setAnamnesis("Sobrecrecimiento leve de molares superiores.");
                c3.setTemperatureC(39.1);
                c3.setHeartRateBpm(190);
                c3.setRespiratoryRateRpm(48);
                c3.setWeightKg(1.6);
                c3.setDiagnosis("Maloclusión dental leve grado I");
                c3.setCieVetCode("K07.4");
                c3.setTreatment("Limado dental conservador y heno Timothy ad libitum.");
                consultationRepository.save(c3);

                vaccineRepository.save(buildVaccine(savedThor.getId(), "Sextuple Canina (DHPPi/L)",
                        LocalDate.now().minusMonths(6), LocalDate.now().plusMonths(6), "LT-9948A", "Dra. Camila Morales", "APLICADA"));
                vaccineRepository.save(buildVaccine(savedThor.getId(), "Antirrábica",
                        LocalDate.now().minusMonths(11), LocalDate.now().plusMonths(1), "AR-2025-X", "Dr. Javier Soto", "PENDIENTE"));
                vaccineRepository.save(buildVaccine(savedLuna.getId(), "Triple Felina (FVRCP)",
                        LocalDate.now().minusMonths(3), LocalDate.now().plusMonths(9), "TF-8831", "Dra. Camila Morales", "APLICADA"));
                vaccineRepository.save(buildVaccine(savedMax.getId(), "Bordetella (Tos de las Perreras)",
                        LocalDate.now().minusMonths(11), LocalDate.now().plusDays(12), "BD-7721", "Dra. Camila Morales", "PENDIENTE"));
            }
        };
    }

    private Patient buildPatient(String hcCode, String name, String species, String breed, String sex, boolean neutered,
                                 LocalDate birthDate, double weightKg, String microchip, String ownerName, String ownerPhone,
                                 String ownerEmail, String allergies, String statusLabel, String photoUrl) {
        Patient p = new Patient();
        p.setHcCode(hcCode);
        p.setName(name);
        p.setSpecies(species);
        p.setBreed(breed);
        p.setSex(sex);
        p.setNeutered(neutered);
        p.setBirthDate(birthDate);
        p.setWeightKg(weightKg);
        p.setMicrochip(microchip);
        p.setOwnerName(ownerName);
        p.setOwnerPhone(ownerPhone);
        p.setOwnerEmail(ownerEmail);
        p.setAllergies(allergies);
        p.setStatusLabel(statusLabel);
        p.setPhotoUrl(photoUrl);
        return p;
    }

    private VaccineRecord buildVaccine(Long patientId, String name, LocalDate appDate, LocalDate nextDue,
                                       String batch, String vetName, String status) {
        VaccineRecord v = new VaccineRecord();
        v.setPatientId(patientId);
        v.setVaccineName(name);
        v.setApplicationDate(appDate);
        v.setNextDueDate(nextDue);
        v.setBatchNumber(batch);
        v.setVetName(vetName);
        v.setStatus(status);
        return v;
    }
}
