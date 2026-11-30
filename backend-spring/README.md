# VetCare Pro - Backend Spring Boot 3 con JWT & Web Responsiva

Implementación completa en **Java con Spring Boot 3**, **Spring Security 6**, autenticación con **JWT (JSON Web Token)** y una **interfaz web moderna, responsiva y amigable**.

---

## 🚀 Características Principales

1. **Autenticación y Seguridad JWT:**
   - Tokens Bearer con algoritmo HMAC-SHA256 (`io.jsonwebtoken:jjwt`).
   - Endpoints públicos de login y registro: `/api/auth/login`, `/api/auth/register`.
   - Consulta del usuario actual: `/api/auth/me`.
   - Roles definidos: `ROLE_VET` (Médico Veterinario) y `ROLE_ADMIN` (Administrador).
   - Encriptación de contraseñas con **BCrypt**.
   - Filtro `JwtAuthenticationFilter` y punto de entrada seguro `JwtAuthenticationEntryPoint`.

2. **Gestión Clínica Veterinaria (REST API):**
   - **Pacientes:** `GET /api/patients` (con búsqueda por nombre, HC, raza o tutor), `POST`, `PUT`, `DELETE`.
   - **Consultas Médicas:** `GET /api/consultations`, `POST /api/consultations`.
   - **Vacunación:** `GET /api/vaccinations`, `POST /api/vaccinations`, `PATCH /api/vaccinations/{id}/status`.
   - **Dashboard:** `GET /api/dashboard/stats` (KPIs en tiempo real).
   - **Base de datos en memoria H2:** lista para usar sin necesidad de configurar bases externas (`jdbc:h2:mem:vetcaredb`).
   - Consola web H2 disponible en: `http://localhost:8080/h2-console`.

3. **Interfaz Web Responsiva y Amigable:**
   - Servida directamente por Spring Boot desde `src/main/resources/static/index.html` en `http://localhost:8080`.
   - Diseño moderno con **Tailwind CSS**, tipografía *Plus Jakarta Sans* y paleta clínica esmeralda/teal.
   - 100% responsiva (móviles, tablets y desktop).
   - Credenciales Demo precargadas con 1 clic (`vet@vetcare.com` / `password123`).
   - Gestión reactiva del token JWT en `localStorage` y cabeceras de autorización automáticas.
   - Notificaciones Toast amigables para feedback instantáneo de acciones.

---

## 📋 Credenciales Demo Iniciales

| Usuario | Contraseña | Rol | Nombre |
|---|---|---|---|
| `vet@vetcare.com` | `password123` | `ROLE_VET` | Dra. Camila Morales (MP-84920) |
| `admin@vetcare.com` | `admin123` | `ROLE_ADMIN` | Dr. Javier Soto |

---

## 🛠️ Cómo Ejecutar el Proyecto

### Opción 1: Con Maven instalado (o Homebrew)
```bash
cd backend-spring
mvn spring-boot:run
```

### Opción 2: Compilar y empaquetar en JAR
```bash
cd backend-spring
mvn clean package -DskipTests
java -jar target/vetcare-server-1.0.0.jar
```

Una vez iniciado, abre tu navegador en:
👉 **`http://localhost:8080`**

---

## 📂 Arquitectura Orientada por Dominios (DDD — Bounded Contexts)

El proyecto sigue **Domain-Driven Design (DDD)**, agrupado por dominios de negocio (*Bounded Contexts*) con separación interna en capas `domain/`, `application/` e `infrastructure/`:

```
backend-spring/
├── pom.xml
├── src/main/
│   ├── java/com/vetcare/
│   │   ├── VetCareApplication.java
│   │   ├── identity/                       # Dominio de Identidad, JWT y Sesión Única Singleton
│   │   │   ├── domain/
│   │   │   │   ├── model/                  # User, Role
│   │   │   │   ├── repository/             # UserRepository
│   │   │   │   └── session/                # UserSessionManager (Singleton)
│   │   │   ├── application/
│   │   │   │   ├── dto/                    # LoginRequest, RegisterRequest, AuthResponse, UserDto
│   │   │   │   └── service/                # AuthService
│   │   │   └── infrastructure/
│   │   │       ├── security/               # SecurityConfig, JwtTokenProvider, JwtAuthenticationFilter
│   │   │       └── web/                    # AuthController
│   │   ├── patients/                       # Dominio de Pacientes y Mascotas (con foto)
│   │   │   ├── domain/                     # Patient, PatientRepository
│   │   │   ├── application/                # PatientRequest, PatientService
│   │   │   └── infrastructure/web/         # PatientController
│   │   ├── clinical/                       # Dominio de Atención Clínica y Consultas
│   │   │   ├── domain/                     # Consultation, ConsultationRepository
│   │   │   ├── application/                # ConsultationRequest, ConsultationService
│   │   │   └── infrastructure/web/         # ConsultationController
│   │   ├── immunization/                   # Dominio de Vacunación e Inmunización
│   │   │   ├── domain/                     # VaccineRecord, VaccineRecordRepository
│   │   │   ├── application/                # ImmunizationService
│   │   │   └── infrastructure/web/         # VaccineController
│   │   ├── portal/                         # Dominio de Consulta Pública (Sin Login) y Dashboard
│   │   │   ├── application/                # DashboardStatsDto, PortalQueryService
│   │   │   └── infrastructure/web/         # PublicLookupController, DashboardController
│   │   └── shared/                         # Shared Kernel
│   │       └── infrastructure/
│   │           ├── config/                 # DataInitializer
│   │           └── web/                    # GlobalExceptionHandler
│   └── resources/
│       ├── application.yml
│       └── static/index.html               # Sitio web responsivo y amigable
```
