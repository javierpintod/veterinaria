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

## 📂 Estructura del Proyecto Spring Boot

```
backend-spring/
├── pom.xml
├── src/main/
│   ├── java/com/vetcare/
│   │   ├── VetCareApplication.java         # Clase Principal Spring Boot
│   │   ├── config/
│   │   │   └── DataInitializer.java        # Semillero de datos iniciales demo
│   │   ├── controller/
│   │   │   ├── AuthController.java         # Login, registro y sesión JWT
│   │   │   ├── PatientController.java      # CRUD de pacientes
│   │   │   ├── ConsultationController.java # Registro clínico e historias
│   │   │   ├── VaccineController.java      # Calendario de vacunas
│   │   │   ├── DashboardController.java    # Métricas y Health check
│   │   │   └── GlobalExceptionHandler.java # Manejo uniforme de errores JSON
│   │   ├── dto/
│   │   │   ├── AuthResponse.java
│   │   │   ├── LoginRequest.java
│   │   │   ├── RegisterRequest.java
│   │   │   ├── PatientRequest.java
│   │   │   └── ConsultationRequest.java
│   │   ├── model/
│   │   │   ├── User.java                   # Entidad de usuario
│   │   │   ├── Role.java                   # Enum de roles
│   │   │   ├── Patient.java                # Entidad de paciente animal
│   │   │   ├── Consultation.java           # Consulta y anamnesis
│   │   │   └── VaccineRecord.java          # Registro de vacunación
│   │   ├── repository/                     # Repositorios Spring Data JPA
│   │   └── security/
│   │       ├── JwtTokenProvider.java       # Generación y validación de tokens
│   │       ├── JwtAuthenticationFilter.java# Filtro OncePerRequestFilter
│   │       ├── JwtAuthenticationEntryPoint.java
│   │       ├── UserDetailsServiceImpl.java
│   │       └── SecurityConfig.java         # Spring Security 6 FilterChain
│   └── resources/
│       ├── application.yml                 # Configuración de puerto, H2 y clave secreta JWT
│       └── static/
│           └── index.html                  # Sitio web amigable y responsivo
```
