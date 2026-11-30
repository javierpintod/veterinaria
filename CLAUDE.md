# VetCare - Clinical & Veterinary Management System

## Tech Stack
- **Backend Principal (Java)**: Java 21+, Spring Boot 3.3.x, Spring Security 6, JWT (`io.jsonwebtoken`), Spring Data JPA, H2 Database (en `backend-spring/`)
- **Frontend Web Integrado**: HTML5, Tailwind CSS, diseño responsivo y moderno (servido en `http://localhost:8080`)
- **Frontend SPA Alternativo (Node/React)**: React 19, TypeScript, Vite, Tailwind CSS v4, Express proxy (en `src/`)
- **Harness / Agent Standard**: ECC (Everything Claude Code) v2.2.3

## Build, Run & Lint Commands

### Backend Java / Spring Boot:
- **Ejecutar servidor**: `cd backend-spring && mvn spring-boot:run`
- **Compilar JAR**: `cd backend-spring && mvn clean package -DskipTests`
- **URL Web + API**: `http://localhost:8080` (con interfaz responsiva y consola H2 en `/h2-console`)

### Frontend React / Vite:
- **Development Server**: `bun run dev` o `npm run dev`
- **Build**: `bun run build` o `npm run build`
- **Lint / Type Check**: `bun run lint` o `npm run lint`

## Project Structure
```
├── server.ts              # Servidor Express y API endpoints (Gemini, clinical proxy)
├── src/
│   ├── main.tsx           # Punto de entrada de la aplicación React
│   ├── App.tsx            # Enrutador principal y vistas
│   ├── components/        # Componentes UI (AppShell, AiCopilotDrawer, Modals)
│   ├── views/             # Vistas principales (Dashboard, ClinicalRecord, Vaccination, etc.)
│   ├── types/             # Definiciones de tipos TypeScript (clinical.ts)
│   ├── data/              # Estado y datos iniciales (initialData.ts)
│   └── index.css          # Estilos globales y Tailwind CSS
├── package.json           # Dependencias y scripts
└── tsconfig.json          # Configuración TypeScript
```

## ECC Workflow & Subagents Recommended
- **UI & React**: `@react-reviewer`, `@react-build-resolver`
- **TypeScript & Tipado**: `@typescript-reviewer`, `@type-design-analyzer`
- **TDD & Calidad**: `@tdd-guide`, `@pr-test-analyzer`, `/tdd-workflow`
- **Seguridad**: `@security-reviewer` (validar API keys y endpoints en `server.ts`)
- **Verificación**: `/verification-loop` antes de commits y releases
