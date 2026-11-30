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
            // 1. Usuarios demo diferenciados por perfil
            if (userRepository.count() == 0) {
                userRepository.save(new User(
                        "vet@vetcare.com",
                        "vet@vetcare.com",
                        passwordEncoder.encode("password123"),
                        "Dra. Camila Morales",
                        Role.ROLE_VET,
                        "MP-84920"
                ));

                userRepository.save(new User(
                        "admin@vetcare.com",
                        "admin@vetcare.com",
                        passwordEncoder.encode("admin123"),
                        "Dr. Javier Soto",
                        Role.ROLE_ADMIN,
                        "MP-11234"
                ));

                userRepository.save(new User(
                        "asistente@vetcare.com",
                        "asistente@vetcare.com",
                        passwordEncoder.encode("asistente123"),
                        "Sofía Herrera",
                        Role.ROLE_ASSISTANT,
                        "TEC-4021"
                ));

                userRepository.save(new User(
                        "tutor@vetcare.com",
                        "tutor@vetcare.com",
                        passwordEncoder.encode("tutor123"),
                        "Valentina Silva",
                        Role.ROLE_OWNER,
                        null
                ));
            }

            // 2. Pacientes demo con foto individual de alta resolución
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
                thor.setOwnerEmail("tutor@vetcare.com");
                thor.setAllergies("Cefalexina (reacción cutánea moderada)");
                thor.setStatusLabel("En tratamiento");
                thor.setPhotoUrl("https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=500");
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
                luna.setPhotoUrl("https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=500");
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
                max.setPhotoUrl("https://images.unsplash.com/photo-1589941013453-ec89f33b5455?auto=format&fit=crop&q=80&w=500");
                Patient savedMax = patientRepository.save(max);

                Patient bella = new Patient();
                bella.setHcCode("HC-6540");
                bella.setName("Bella");
                bella.setSpecies("Canino");
                bella.setBreed("Bulldog Francés");
                bella.setSex("Hembra");
                bella.setNeutered(true);
                bella.setBirthDate(LocalDate.now().minusYears(3));
                bella.setWeightKg(11.2);
                bella.setMicrochip("981098105544332");
                bella.setOwnerName("Andrés Paredes");
                bella.setOwnerPhone("+56 9 6655 4433");
                bella.setOwnerEmail("aparedes@email.com");
                bella.setAllergies("Pollo (dermatitis alimentaria)");
                bella.setStatusLabel("Estable");
                bella.setPhotoUrl("https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=500");
                patientRepository.save(bella);

                Patient milo = new Patient();
                milo.setHcCode("HC-5912");
                milo.setName("Milo");
                milo.setSpecies("Felino");
                milo.setBreed("Atigrado Europeo");
                milo.setSex("Macho");
                milo.setNeutered(true);
                milo.setBirthDate(LocalDate.now().minusYears(1).minusMonths(5));
                milo.setWeightKg(4.8);
                milo.setMicrochip("981098109911223");
                milo.setOwnerName("Valentina Silva");
                milo.setOwnerPhone("+56 9 8765 4321");
                milo.setOwnerEmail("tutor@vetcare.com");
                milo.setAllergies("Ninguna conocida");
                milo.setStatusLabel("Estable");
                milo.setPhotoUrl("https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=500");
                patientRepository.save(milo);

                Patient kiko = new Patient();
                kiko.setHcCode("HC-4410");
                kiko.setName("Kiko");
                kiko.setSpecies("Exótico");
                kiko.setBreed("Conejo Holandés Enano");
                kiko.setSex("Macho");
                kiko.setNeutered(false);
                kiko.setBirthDate(LocalDate.now().minusYears(2));
                kiko.setWeightKg(1.6);
                kiko.setMicrochip("981098104411009");
                kiko.setOwnerName("Lucía Fernández");
                kiko.setOwnerPhone("+56 9 5432 1987");
                kiko.setOwnerEmail("lfernandez@email.com");
                kiko.setAllergies("Amoxicilina (contraindicado en lagomorfos)");
                kiko.setStatusLabel("En tratamiento");
                kiko.setPhotoUrl("https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&q=80&w=500");
                Patient savedKiko = patientRepository.save(kiko);

                // 3. Consultas clínicas demo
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
                consultationRepository.save(c1);

                Consultation c2 = new Consultation();
                c2.setCode("CNS-2026-0895");
                c2.setPatientId(savedMax.getId());
                c2.setVetName("Dr. Javier Soto");
                c2.setConsultationType("REVISION");
                c2.setTitle("Evaluación ortopédica de cadera");
                c2.setChiefComplaint("Leve claudicación en miembro posterior derecho tras ejercicio");
                c2.setAnamnesis("Propietaria nota rigidez al levantarse en las mañanas desde hace 4 días.");
                c2.setTemperatureC(38.4);
                c2.setHeartRateBpm(92);
                c2.setRespiratoryRateRpm(22);
                c2.setWeightKg(36.8);
                c2.setDiagnosis("Inflamación articular coxofemoral leve en observación");
                c2.setCieVetCode("M16.9");
                c2.setTreatment("Reposo relativo 7 días, condroprotector oral diario y Meloxicam 0.1mg/kg por 4 días.");
                consultationRepository.save(c2);

                Consultation c3 = new Consultation();
                c3.setCode("CNS-2026-0902");
                c3.setPatientId(savedKiko.getId());
                c3.setVetName("Dra. Camila Morales");
                c3.setConsultationType("GENERAL");
                c3.setTitle("Control dental y desgaste de incisivos");
                c3.setChiefComplaint("Disminución leve en ingesta de heno");
                c3.setAnamnesis("Se observa sobrecrecimiento leve de molares superiores.");
                c3.setTemperatureC(39.1);
                c3.setHeartRateBpm(190);
                c3.setRespiratoryRateRpm(48);
                c3.setWeightKg(1.6);
                c3.setDiagnosis("Maloclusión dental leve grado I");
                c3.setCieVetCode("K07.4");
                c3.setTreatment("Limado dental conservador, aumentar fibra con heno Timothy ad libitum y control en 15 días.");
                consultationRepository.save(c3);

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

                VaccineRecord v4 = new VaccineRecord();
                v4.setPatientId(savedMax.getId());
                v4.setVaccineName("Bordetella (Tos de las Perreras)");
                v4.setApplicationDate(LocalDate.now().minusMonths(11));
                v4.setNextDueDate(LocalDate.now().plusDays(12));
                v4.setBatchNumber("BD-7721");
                v4.setVetName("Dra. Camila Morales");
                v4.setStatus("PENDIENTE");
                vaccineRepository.save(v4);
            }
        };
    }
}
