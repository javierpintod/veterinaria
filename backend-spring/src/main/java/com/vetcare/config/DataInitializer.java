package com.vetcare.config;

import com.vetcare.model.*;
import com.vetcare.repository.*;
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
            // 1. Usuarios demo
            if (userRepository.count() == 0) {
                User vetUser = new User(
                        "vet@vetcare.com",
                        "vet@vetcare.com",
                        passwordEncoder.encode("password123"),
                        "Dra. Camila Morales",
                        Role.ROLE_VET,
                        "MP-84920"
                );
                userRepository.save(vetUser);

                User adminUser = new User(
                        "admin@vetcare.com",
                        "admin@vetcare.com",
                        passwordEncoder.encode("admin123"),
                        "Dr. Javier Soto",
                        Role.ROLE_ADMIN,
                        "MP-11234"
                );
                userRepository.save(adminUser);
            }

            // 2. Pacientes demo
            if (patientRepository.count() == 0) {
                Patient thor = new Patient();
                thor.setHcCode("HC-9482");
                thor.setName("Thor");
                thor.setSpecies("Canino");
                thor.setBreed("Golden Retriever");
                thor.setSex("Macho");
                thor.setNeutered(true);
                thor.setBirthDate(LocalDate.now().minusYears(4).minusMonths(2));
                thor.setWeightKg(32.4);
                thor.setMicrochip("981098107654321");
                thor.setOwnerName("Valentina Silva");
                thor.setOwnerPhone("+56 9 8765 4321");
                thor.setOwnerEmail("valentina.silva@email.com");
                thor.setAllergies("Cefalexina (reacción cutánea moderada)");
                thor.setStatusLabel("En tratamiento");
                thor.setPhotoUrl("https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=400");
                Patient savedThor = patientRepository.save(thor);

                Patient luna = new Patient();
                luna.setHcCode("HC-8301");
                luna.setName("Luna");
                luna.setSpecies("Felino");
                luna.setBreed("Siamés");
                luna.setSex("Hembra");
                luna.setNeutered(true);
                luna.setBirthDate(LocalDate.now().minusYears(2).minusMonths(8));
                luna.setWeightKg(4.1);
                luna.setMicrochip("981098103322119");
                luna.setOwnerName("Carlos Mendoza");
                luna.setOwnerPhone("+56 9 9123 4567");
                luna.setOwnerEmail("cmendoza@email.com");
                luna.setAllergies("Ninguna conocida");
                luna.setStatusLabel("Estable");
                luna.setPhotoUrl("https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=400");
                Patient savedLuna = patientRepository.save(luna);

                Patient max = new Patient();
                max.setHcCode("HC-7124");
                max.setName("Max");
                max.setSpecies("Canino");
                max.setBreed("Pastor Alemán");
                max.setSex("Macho");
                max.setNeutered(false);
                max.setBirthDate(LocalDate.now().minusYears(5));
                max.setWeightKg(36.8);
                max.setMicrochip("981098108877665");
                max.setOwnerName("Daniela Rojas");
                max.setOwnerPhone("+56 9 7788 9900");
                max.setOwnerEmail("drojas@email.com");
                max.setAllergies("Ninguna conocida");
                max.setStatusLabel("En observación");
                max.setPhotoUrl("https://images.unsplash.com/photo-1589941013453-ec89f33b5455?auto=format&fit=crop&q=80&w=400");
                patientRepository.save(max);

                // 3. Consultas clínicas demo para Thor
                Consultation c1 = new Consultation();
                c1.setCode("CNS-2026-0881");
                c1.setPatientId(savedThor.getId());
                c1.setVetName("Dra. Camila Morales");
                c1.setConsultationType("URGENCIA");
                c1.setTitle("Gastroenteritis aguda y letargia moderada");
                c1.setChiefComplaint("Episodios de vómito bilioso matutino y decaimiento general");
                c1.setAnamnesis("Paciente presenta 3 episodios eméticos en las últimas 12 horas. Ingesta accidental sospechada en parque.");
                c1.setTemperatureC(38.8);
                c1.setHeartRateBpm(108);
                c1.setRespiratoryRateRpm(26);
                c1.setWeightKg(32.4);
                c1.setDiagnosis("Gastroenteritis bacteriana / transgresión alimentaria aguda");
                c1.setCieVetCode("K52.9");
                c1.setTreatment("Fluidoterapia SC, Maropitant (Cerenia) 1mg/kg, Ranitidina y dieta blanda gastrointestinal 5 días.");
                c1.setPrescriptionsJson("[{\"name\":\"Cerenia (Maropitant)\",\"dosage\":\"1 mg/kg SC dosis única\"},{\"name\":\"Probióticos Caninos\",\"dosage\":\"1 sachet cada 24h por 7 días\"}]");
                consultationRepository.save(c1);

                // 4. Vacunas demo
                VaccineRecord v1 = new VaccineRecord();
                v1.setPatientId(savedThor.getId());
                v1.setVaccineName("Sextuple Canina (DHPPi/L)");
                v1.setApplicationDate(LocalDate.now().minusMonths(6));
                v1.setNextDueDate(LocalDate.now().plusMonths(6));
                v1.setBatchNumber("LT-9948A");
                v1.setVetName("Dra. Camila Morales");
                v1.setStatus("APLICADA");
                vaccineRepository.save(v1);

                VaccineRecord v2 = new VaccineRecord();
                v2.setPatientId(savedThor.getId());
                v2.setVaccineName("Antirrábica");
                v2.setApplicationDate(LocalDate.now().minusMonths(11));
                v2.setNextDueDate(LocalDate.now().plusMonths(1));
                v2.setBatchNumber("AR-2025-X");
                v2.setVetName("Dr. Javier Soto");
                v2.setStatus("PENDIENTE");
                vaccineRepository.save(v2);

                VaccineRecord v3 = new VaccineRecord();
                v3.setPatientId(savedLuna.getId());
                v3.setVaccineName("Triple Felina (FVRCP)");
                v3.setApplicationDate(LocalDate.now().minusMonths(3));
                v3.setNextDueDate(LocalDate.now().plusMonths(9));
                v3.setBatchNumber("TF-8831");
                v3.setVetName("Dra. Camila Morales");
                v3.setStatus("APLICADA");
                vaccineRepository.save(v3);
            }
        };
    }
}
