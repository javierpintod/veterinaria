# ECC Agent Map: VetCare

Este archivo define la asignación de agentes de ECC (Everything Claude Code) clasificados para este proyecto según la metodología `agent-sort`.

## Clasificación DAILY (Activos por defecto)
Estos agentes y skills están directamente alineados con la pila tecnológica de este repositorio (React 19 + TypeScript + Express + Tailwind CSS):

| Rol / Dominio | Agente ECC | Cuándo Usar |
|---|---|---|
| **React Reviewer** | `react-reviewer` | Revisión de hooks, concurrencia en React 19, re-renders y accesibilidad. |
| **TypeScript Reviewer** | `typescript-reviewer` | Validación de contratos de tipos (`src/types/clinical.ts`), strict mode y type soundness. |
| **Build Resolver** | `react-build-resolver` | Diagnóstico y solución rápida de errores de Vite, esbuild o tsx. |
| **Security Reviewer** | `security-reviewer` | Auditoría de manejo de variables de entorno (`.env`), API keys de Gemini y endpoints Express. |
| **Code Reviewer** | `code-reviewer` | Revisión general de PRs y cambios de código antes de mergear. |

## Clasificación LIBRARY (Bajo demanda)
Accesibles cuando se ejecuten tareas especializadas o flujos de trabajo avanzados:

- `e2e-runner` / `browser-qa`: Pruebas de integración visuales y de flujo completo en navegador.
- `tdd-guide`: Guiado para creación de pruebas unitarias previo al desarrollo de features.
- `performance-optimizer`: Perfilado de renderizado y optimización de carga de datos en vistas clínicas.
- `architect`: Diseño de nuevas vistas, servicios o arquitectura de persistencia.

## Reglas de Codificación ECC Aplicadas
- **React**: Componentes funcionales tipados, hooks customizados limpios, separación entre vistas (`src/views/`) y componentes reusables (`src/components/`).
- **TypeScript**: No uso de `any`, tipos centralizados en `src/types/`, validación rigurosa de respuestas API.
- **Git & Commits**: Formato Conventional Commits (`feat:`, `fix:`, `refactor:`, `chore:`).
