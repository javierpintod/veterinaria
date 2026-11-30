import React, { useMemo, useState } from 'react';
import type {
  AppRoute,
  ConsultationRecord,
  Owner,
  Patient,
  VaccineRecord,
} from '../types/clinical';
import { SafeImage } from '../components/SafeImage';

interface ClinicalRecordViewProps {
  patients: Patient[];
  activePatient: Patient;
  owner: Owner | undefined;
  vaccines: VaccineRecord[];
  onSelectPatient: (id: string) => void;
  onStartConsultation: (patientId: string) => void;
  onApplyVaccine: (patientId: string) => void;
  onViewPrescription: (consultation: ConsultationRecord) => void;
  onNavigate: (route: AppRoute) => void;
  onUpdatePatientSummary: (patientId: string, summary: Patient['aiSummary']) => void;
  onUpdatePatientWeight: (patientId: string, weightKg: number) => void;
  onNotifyToast: (title: string, desc: string) => void;
  onOpenAuditCopilot: () => void;
}

type RecordTab = 'consultations' | 'vaccines' | 'labs' | 'prescriptions';
type ConsultFilter = 'all' | 'URGENCIA' | 'REVISION';

export const ClinicalRecordView: React.FC<ClinicalRecordViewProps> = ({
  patients,
  activePatient,
  owner,
  vaccines,
  onSelectPatient,
  onStartConsultation,
  onApplyVaccine,
  onViewPrescription,
  onNavigate,
  onUpdatePatientSummary,
  onUpdatePatientWeight,
  onNotifyToast,
  onOpenAuditCopilot,
}) => {
  const [activeTab, setActiveTab] = useState<RecordTab>('consultations');
  const [consultFilter, setConsultFilter] = useState<ConsultFilter>('all');
  const [sortDesc, setSortDesc] = useState(true);
  const [copiedChip, setCopiedChip] = useState(false);
  const [aiSyncing, setAiSyncing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [acceptedInHc, setAcceptedInHc] = useState(false);
  const [editingWeight, setEditingWeight] = useState(false);
  const [weightInput, setWeightInput] = useState(String(activePatient.weightKg));

  const patientVaccines = useMemo(
    () => vaccines.filter((v) => v.patientId === activePatient.id),
    [vaccines, activePatient.id]
  );

  const filteredConsults = useMemo(() => {
    const list =
      consultFilter === 'all'
        ? activePatient.consultations
        : activePatient.consultations.filter((c) => c.type === consultFilter);
    return sortDesc ? list : [...list].reverse();
  }, [activePatient.consultations, consultFilter, sortDesc]);

  const activePrescriptions = useMemo(
    () =>
      activePatient.consultations.flatMap((c) =>
        (c.prescriptions || []).map((rx) => ({ ...rx, consultation: c }))
      ),
    [activePatient.consultations]
  );

  function handleCopyChip() {
    navigator.clipboard?.writeText(activePatient.microchip);
    setCopiedChip(true);
    setTimeout(() => setCopiedChip(false), 1800);
  }

  async function handleRegeneratePatientAi() {
    setAiSyncing(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/patient-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient: {
            name: activePatient.name,
            species: activePatient.species,
            breed: activePatient.breed,
            age: activePatient.ageLabel,
            weightKg: activePatient.weightKg,
            allergies: activePatient.allergies,
            consultations: activePatient.consultations.slice(0, 3),
            vaccines: patientVaccines,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'No se pudo regenerar la síntesis clínica.');
      } else {
        onUpdatePatientSummary(activePatient.id, {
          updatedAgo: 'Actualizado ahora mismo',
          providerLabel: 'Generado por IA • Gemini Clinical Adapter',
          consolidatedStatus:
            data.consolidatedStatus || activePatient.aiSummary.consolidatedStatus,
          relevantDiagnoses:
            Array.isArray(data.relevantDiagnoses) && data.relevantDiagnoses.length > 0
              ? data.relevantDiagnoses
              : activePatient.aiSummary.relevantDiagnoses,
          alerts:
            Array.isArray(data.alerts) && data.alerts.length > 0
              ? data.alerts.map((a: { title: string; detail: string; severity?: string }) => ({
                  title: a.title,
                  detail: a.detail,
                  severity: a.severity === 'danger' ? 'danger' : 'warning',
                }))
              : activePatient.aiSummary.alerts,
          recommendations:
            Array.isArray(data.recommendations) && data.recommendations.length > 0
              ? data.recommendations
              : activePatient.aiSummary.recommendations,
        });
        onNotifyToast(
          'Síntesis Actualizada',
          `Resumen clínico de ${activePatient.name} regenerado con Gemini.`
        );
      }
    } catch {
      setAiError('Error de conexión con el servidor.');
    } finally {
      setAiSyncing(false);
    }
  }

  return (
    <div className="p-4 sm:p-8 flex flex-col gap-6 max-w-[1600px] mx-auto w-full">
      {/* Breadcrumb & Patient Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-on-surface-variant text-xs sm:text-sm font-medium">
          <span>Pacientes {activePatient.species}s</span>
          <span className="material-symbols-outlined text-[15px]">chevron_right</span>
          <span>{activePatient.breed}</span>
          <span className="material-symbols-outlined text-[15px]">chevron_right</span>
          <span className="text-on-surface font-semibold font-mono">
            {activePatient.hcCode} ({activePatient.name})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="patientSwitcher"
            className="text-xs font-semibold text-on-surface-variant whitespace-nowrap"
          >
            Cambiar paciente:
          </label>
          <select
            id="patientSwitcher"
            value={activePatient.id}
            onChange={(e) => {
              onSelectPatient(e.target.value);
              const next = patients.find((p) => p.id === e.target.value);
              if (next) setWeightInput(String(next.weightKg));
            }}
            className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-surface-container-high text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.species} · {p.hcCode})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Patient Header Card */}
      <div className="bg-surface-container-lowest rounded-xl border border-surface-container/80 shadow-xs p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative shrink-0">
              <SafeImage
                src={activePatient.photoUrl}
                alt={activePatient.name}
                className="w-24 h-24 rounded-2xl object-cover shadow-md bg-surface-container"
                fallbackText={activePatient.name.slice(0, 2).toUpperCase()}
              />
              {activePatient.neutered && (
                <span
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm"
                  title="Esterilizado"
                >
                  <span className="material-symbols-outlined text-[14px]">verified</span>
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                  {activePatient.name}
                </h1>
                <span className="text-xs font-semibold text-primary">
                  {activePatient.species} · {activePatient.sex}
                  {activePatient.neutered ? ' · Esterilizado' : ''}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-on-surface-variant text-sm">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-primary">badge</span>
                  <strong>Raza:</strong> {activePatient.breed}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-secondary">cake</span>
                  <strong>Edad:</strong> {activePatient.ageLabel} ({activePatient.birthDate})
                </span>
                <span className="flex items-center gap-1.5 tabular-nums">
                  <span className="material-symbols-outlined text-[16px] text-primary">scale</span>
                  <strong>Peso actual:</strong>
                  {editingWeight ? (
                    <span className="inline-flex items-center gap-1">
                      <input
                        type="number"
                        step="0.05"
                        value={weightInput}
                        onChange={(e) => setWeightInput(e.target.value)}
                        className="w-20 px-2 py-0.5 rounded bg-surface-container-low border border-primary text-xs font-bold text-on-surface"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const parsed = parseFloat(weightInput);
                          if (!Number.isNaN(parsed) && parsed > 0) {
                            onUpdatePatientWeight(activePatient.id, parsed);
                            onNotifyToast(
                              'Peso Actualizado',
                              `Nuevo peso registrado para ${activePatient.name}: ${parsed.toFixed(2)} kg.`
                            );
                          }
                          setEditingWeight(false);
                        }}
                        className="text-xs font-bold text-primary hover:underline cursor-pointer"
                      >
                        Guardar
                      </button>
                    </span>
                  ) : (
                    <span className="text-on-surface font-semibold">
                      {activePatient.weightKg.toFixed(2)} kg
                    </span>
                  )}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-on-surface-variant text-sm mt-1 pt-2 border-t border-surface-container">
                <div className="flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1 rounded-lg">
                  <span className="material-symbols-outlined text-[16px] text-primary">memory</span>
                  <span className="font-mono font-medium text-on-surface text-xs">
                    {activePatient.microchip}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyChip}
                    title="Copiar Microchip"
                    className="text-primary hover:text-primary-container p-0.5 rounded transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {copiedChip ? 'check' : 'content_copy'}
                    </span>
                  </button>
                </div>

                {owner && (
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                    <span className="material-symbols-outlined text-[16px] text-secondary">
                      person
                    </span>
                    <span>
                      Tutor: <strong className="text-on-surface">{owner.shortName}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      DNI: <strong className="text-on-surface font-mono">{owner.dni}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <a href={`tel:${owner.phone}`} className="text-primary hover:underline font-medium font-mono">
                      {owner.phone}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Center */}
          <div className="flex flex-wrap lg:flex-col items-stretch lg:items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onStartConsultation(activePatient.id)}
              className="flex items-center justify-center gap-2 bg-primary text-on-primary hover:bg-primary-container px-4 py-2.5 rounded-lg text-sm font-semibold shadow-xs transition-all whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">stethoscope</span>
              <span>Iniciar Nueva Consulta</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onApplyVaccine(activePatient.id)}
                className="flex items-center justify-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-primary px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">vaccines</span>
                <span>Aplicar Vacuna</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setWeightInput(String(activePatient.weightKg));
                  setEditingWeight((prev) => !prev);
                }}
                title="Actualizar peso clínico"
                className="p-2 bg-surface-container-low hover:bg-surface-container text-on-surface-variant rounded-lg transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">edit_note</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('facturacion')}
                title="Cobro en caja y farmacia"
                className="flex items-center gap-1 px-3 py-2 bg-surface-container-low hover:bg-surface-container text-secondary rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">point_of_sale</span>
                <span>Caja</span>
              </button>
            </div>
          </div>
        </div>

        {/* Medical Status Strip */}
        <div className="flex flex-wrap items-center gap-3 mt-5 pt-4 border-t border-surface-container text-xs">
          {activePatient.allergies.length > 0 ? (
            <div className="flex items-center gap-1.5 bg-error-container text-on-error-container px-3 py-1.5 rounded-md font-bold">
              <span className="material-symbols-outlined text-[17px] text-error">warning</span>
              <span>ALERGIA: {activePatient.allergies.join(' · ')}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 bg-surface-container-low text-on-surface-variant px-3 py-1.5 rounded-md font-medium">
              <span className="material-symbols-outlined text-[17px] text-secondary">
                check_circle
              </span>
              <span>Sin alergias farmacológicas conocidas</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 bg-secondary-fixed/50 text-on-secondary-fixed-variant px-3 py-1.5 rounded-md font-semibold">
            <span className="material-symbols-outlined text-[17px] text-secondary">
              verified_user
            </span>
            <span>Microchip Verificado (ISO 11784)</span>
          </div>

          {activePatient.insurancePolicy && (
            <div className="flex items-center gap-1.5 bg-surface-container-high text-on-surface px-3 py-1.5 rounded-md font-semibold">
              <span className="material-symbols-outlined text-[17px] text-tertiary">shield</span>
              <span>{activePatient.insurancePolicy}</span>
            </div>
          )}

          <span className="ml-auto text-primary font-semibold">{activePatient.statusLabel}</span>
        </div>
      </div>

      {/* AI Synthesis & Copilot Engine Card */}
      <section className="relative rounded-2xl p-6 bg-gradient-to-br from-[#faf5ff] via-surface-container-lowest to-[#f0fdfa] shadow-sm border border-tertiary-fixed">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-tertiary-fixed">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-tertiary text-on-tertiary flex items-center justify-center shadow-xs shrink-0">
                <span className="material-symbols-outlined text-[21px]">auto_awesome</span>
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-on-surface">
                  Síntesis Clínica Inteligente
                </h2>
                <span className="text-xs text-on-surface-variant">
                  {activePatient.aiSummary.providerLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-on-surface-variant">
                {activePatient.aiSummary.updatedAgo}
              </span>
              <button
                type="button"
                onClick={handleRegeneratePatientAi}
                disabled={aiSyncing}
                title="Regenerar síntesis con datos recientes"
                className="p-1.5 text-primary hover:bg-surface-container rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <span
                  className={`material-symbols-outlined text-[18px] ${
                    aiSyncing ? 'animate-spin' : ''
                  }`}
                >
                  sync
                </span>
              </button>
            </div>
          </div>

          {aiError && (
            <div className="p-3 rounded-lg bg-error-container text-on-error-container text-xs font-medium">
              {aiError}
            </div>
          )}

          <div className="bg-surface-container-lowest/90 rounded-xl p-4 border border-surface-container/60">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-[22px] mt-0.5">
                health_metrics
              </span>
              <div>
                <span className="text-xs font-bold uppercase text-primary tracking-wider">
                  Estado General Consolidado
                </span>
                <p className="text-sm sm:text-base text-on-surface mt-1 leading-relaxed">
                  {activePatient.aiSummary.consolidatedStatus}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Diagnósticos Relevantes */}
            <div className="bg-surface-container-lowest/90 rounded-xl p-4 border border-surface-container/60 flex flex-col gap-2.5">
              <div className="flex items-center gap-1.5 text-primary">
                <span className="material-symbols-outlined text-[18px]">clinical_notes</span>
                <span className="text-sm font-bold">Diagnósticos Relevantes</span>
              </div>
              <div className="flex flex-col gap-2">
                {activePatient.aiSummary.relevantDiagnoses.map((d) => (
                  <div
                    key={d.title}
                    className="p-2.5 rounded-lg bg-surface-container-low/70 flex flex-col gap-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-on-surface">{d.title}</span>
                      <span className="text-[11px] font-bold text-primary">{d.status}</span>
                    </div>
                    <span className="text-[11px] text-on-surface-variant">{d.detail}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Alertas Clínicas Detectadas por IA */}
            <div className="bg-surface-container-lowest/90 rounded-xl p-4 border border-surface-container/60 flex flex-col gap-2.5">
              <div className="flex items-center gap-1.5 text-tertiary">
                <span className="material-symbols-outlined text-[18px]">crisis_alert</span>
                <span className="text-sm font-bold">Alertas Detectadas por IA</span>
              </div>
              <div className="flex flex-col gap-2">
                {activePatient.aiSummary.alerts.length === 0 ? (
                  <div className="p-2.5 rounded-lg bg-surface-container-low/70 text-xs text-on-surface-variant">
                    Sin alertas clínicas activas para este paciente.
                  </div>
                ) : (
                  activePatient.aiSummary.alerts.map((al) => (
                    <div
                      key={al.title}
                      className={`p-2.5 rounded-lg ${
                        al.severity === 'danger' ? 'bg-red-50/90' : 'bg-amber-50/90'
                      }`}
                    >
                      <div
                        className={`flex items-center gap-1.5 text-xs font-semibold ${
                          al.severity === 'danger' ? 'text-red-900' : 'text-amber-900'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-[16px] ${
                            al.severity === 'danger' ? 'text-error' : 'text-amber-700'
                          }`}
                        >
                          {al.severity === 'danger' ? 'notification_important' : 'schedule'}
                        </span>
                        <span>{al.title}</span>
                      </div>
                      <span
                        className={`text-[11px] block mt-0.5 ${
                          al.severity === 'danger' ? 'text-red-800' : 'text-amber-800'
                        }`}
                      >
                        {al.detail}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Recomendaciones del Modelo */}
            <div className="bg-surface-container-lowest/90 rounded-xl p-4 border border-surface-container/60 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-secondary">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">lightbulb</span>
                  <span className="text-sm font-bold">Recomendaciones</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAcceptedInHc(true);
                    onNotifyToast(
                      'Recomendaciones Incorporadas',
                      `Plan preventivo añadido a la historia clínica de ${activePatient.name}.`
                    );
                  }}
                  className="text-xs text-tertiary font-bold hover:underline cursor-pointer"
                >
                  {acceptedInHc ? 'Incorporado' : 'Aceptar en HC'}
                </button>
              </div>
              <div className="flex flex-col gap-2">
                {activePatient.aiSummary.recommendations.map((rec) => (
                  <div key={rec} className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[16px] text-primary mt-0.5 shrink-0">
                      check_circle
                    </span>
                    <p className="text-xs text-on-surface leading-relaxed">{rec}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Medical Tabs & Clinical Timeline Section */}
      <div className="bg-surface-container-lowest rounded-xl border border-surface-container/80 shadow-xs overflow-hidden">
        <div className="flex items-center overflow-x-auto bg-surface-container-low px-4 pt-2 gap-1 border-b border-surface-container">
          {(
            [
              {
                id: 'consultations',
                icon: 'history_edu',
                label: 'Historial de Consultas Médicas',
                count: activePatient.consultations.length,
              },
              {
                id: 'vaccines',
                icon: 'vaccines',
                label: 'Vacunas & Inmunizaciones',
                count: patientVaccines.length,
              },
              {
                id: 'labs',
                icon: 'biotech',
                label: 'Analíticas & Laboratorio',
                count: activePatient.labs.length,
              },
              {
                id: 'prescriptions',
                icon: 'medication',
                label: 'Prescripciones Activas',
                count: activePrescriptions.length,
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-t-lg text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-surface-container-lowest text-primary font-bold shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/60 font-medium'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
                <span>{tab.label}</span>
                <span className="text-xs font-mono tabular-nums opacity-80">({tab.count})</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Consultations */}
        {activeTab === 'consultations' && (
          <div className="p-5 sm:p-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-low p-2.5 rounded-lg">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-on-surface-variant font-semibold px-1.5">
                  Filtrar por:
                </span>
                {(
                  [
                    { id: 'all', label: 'Todas las consultas' },
                    { id: 'URGENCIA', label: 'Urgencias' },
                    { id: 'REVISION', label: 'Revisiones preventivas' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setConsultFilter(f.id)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      consultFilter === f.id
                        ? 'bg-surface-container-lowest text-primary shadow-xs'
                        : 'text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSortDesc((prev) => !prev)}
                className="flex items-center gap-1 text-on-surface-variant hover:text-on-surface text-xs font-medium cursor-pointer"
              >
                <span>
                  Orden: {sortDesc ? 'Más recientes primero' : 'Más antiguas primero'}
                </span>
                <span className="material-symbols-outlined text-[16px]">
                  {sortDesc ? 'arrow_downward' : 'arrow_upward'}
                </span>
              </button>
            </div>

            {filteredConsults.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-surface-container-low/50 flex flex-col items-center gap-3">
                <span className="material-symbols-outlined text-[36px] text-outline">
                  clinical_notes
                </span>
                <p className="text-sm text-on-surface-variant">
                  No hay consultas registradas con este criterio para {activePatient.name}.
                </p>
                <button
                  type="button"
                  onClick={() => onStartConsultation(activePatient.id)}
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
                >
                  Registrar Primera Consulta
                </button>
              </div>
            ) : (
              <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-2 sm:before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-surface-container-highest">
                {filteredConsults.map((cons, idx) => (
                  <div key={cons.id} className="relative">
                    <div
                      className={`absolute -left-6 sm:-left-8 top-1.5 w-5 h-5 rounded-full ring-4 ring-surface-container-lowest flex items-center justify-center ${
                        idx === 0
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-highest text-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[12px]">
                        {cons.type === 'URGENCIA' ? 'medical_services' : 'event_repeat'}
                      </span>
                    </div>

                    <div className="bg-surface-container-low/40 rounded-xl p-5 border border-surface-container/70 flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-surface-container">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-display text-base font-bold text-on-surface">
                            {cons.title}
                          </span>
                          <span className="text-xs font-semibold text-primary tabular-nums">
                            {cons.dateLabel} · {cons.timeLabel}
                          </span>
                          <span className="font-mono text-xs text-on-surface-variant">
                            {cons.code}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-6 h-6 rounded-full bg-primary-container text-on-primary flex items-center justify-center text-[10px] font-bold">
                            {cons.vetInitials}
                          </div>
                          <span className="font-semibold text-on-surface">{cons.vetName}</span>
                          <span className="text-on-surface-variant">({cons.vetLicense})</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-on-surface-variant font-bold">
                          Motivo de Consulta
                        </span>
                        <p className="text-sm text-on-surface mt-1 leading-relaxed">
                          {cons.chiefComplaint}
                        </p>
                      </div>

                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-on-surface-variant font-bold">
                          Constantes Vitales Registradas
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-1.5 tabular-nums">
                          <div className="bg-surface-container-lowest p-3 rounded-lg border border-surface-container/60 flex items-center gap-2.5">
                            <span className="material-symbols-outlined text-primary text-[20px]">
                              device_thermostat
                            </span>
                            <div>
                              <span className="text-[11px] text-on-surface-variant block">
                                Temperatura
                              </span>
                              <span className="font-display text-sm font-bold text-on-surface">
                                {cons.vitals.temperatureC.toFixed(1)} °C
                              </span>
                            </div>
                          </div>
                          <div className="bg-surface-container-lowest p-3 rounded-lg border border-surface-container/60 flex items-center gap-2.5">
                            <span className="material-symbols-outlined text-primary text-[20px]">
                              cardiology
                            </span>
                            <div>
                              <span className="text-[11px] text-on-surface-variant block">
                                Frec. Cardíaca
                              </span>
                              <span className="font-display text-sm font-bold text-on-surface">
                                {cons.vitals.heartRateBpm} bpm
                              </span>
                            </div>
                          </div>
                          <div className="bg-surface-container-lowest p-3 rounded-lg border border-surface-container/60 flex items-center gap-2.5">
                            <span className="material-symbols-outlined text-primary text-[20px]">
                              air
                            </span>
                            <div>
                              <span className="text-[11px] text-on-surface-variant block">
                                Frec. Respiratoria
                              </span>
                              <span className="font-display text-sm font-bold text-on-surface">
                                {cons.vitals.respiratoryRateRpm} rpm
                              </span>
                            </div>
                          </div>
                          <div className="bg-surface-container-lowest p-3 rounded-lg border border-surface-container/60 flex items-center gap-2.5">
                            <span className="material-symbols-outlined text-primary text-[20px]">
                              weight
                            </span>
                            <div>
                              <span className="text-[11px] text-on-surface-variant block">
                                Peso Clínico
                              </span>
                              <span className="font-display text-sm font-bold text-on-surface">
                                {cons.vitals.weightKg.toFixed(2)} kg
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-surface-container/60">
                          <div className="flex items-center gap-1.5 text-primary mb-1">
                            <span className="material-symbols-outlined text-[18px]">diagnosis</span>
                            <span className="text-xs font-bold">
                              Juicio Diagnóstico ({cons.cieVetCode})
                            </span>
                          </div>
                          <p className="text-sm text-on-surface leading-relaxed">{cons.diagnosis}</p>
                        </div>
                        <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-surface-container/60">
                          <div className="flex items-center gap-1.5 text-secondary mb-1">
                            <span className="material-symbols-outlined text-[18px]">
                              prescriptions
                            </span>
                            <span className="text-xs font-bold">Pauta Terapéutica Aplicada</span>
                          </div>
                          <p className="text-sm text-on-surface leading-relaxed">{cons.treatment}</p>
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-surface-container-high/50 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs text-on-surface">
                          <span className="material-symbols-outlined text-secondary text-[18px]">
                            fact_check
                          </span>
                          <span>
                            <strong>Evolución & Seguimiento:</strong> {cons.followUpSummary}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onViewPrescription(cons)}
                          className="text-primary hover:text-primary-container text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <span>Ver Receta Oficial & QR</span>
                          <span className="material-symbols-outlined text-[16px]">
                            picture_as_pdf
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Vaccines */}
        {activeTab === 'vaccines' && (
          <div className="p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-on-surface">
                Esquema de Inmunización de {activePatient.name}
              </h3>
              <button
                type="button"
                onClick={() => onApplyVaccine(activePatient.id)}
                className="px-3.5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
              >
                + Registrar Nueva Dosis
              </button>
            </div>
            {patientVaccines.length === 0 ? (
              <p className="text-sm text-on-surface-variant p-4 bg-surface-container-low rounded-lg">
                No hay vacunas registradas aún en el libro digital para este paciente.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-surface-container-low text-xs uppercase text-on-surface-variant">
                      <th className="py-2.5 px-4">Vacuna & Laboratorio</th>
                      <th className="py-2.5 px-4">Lote / Vía</th>
                      <th className="py-2.5 px-4">Aplicación</th>
                      <th className="py-2.5 px-4">Próximo Refuerzo</th>
                      <th className="py-2.5 px-4">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container tabular-nums">
                    {patientVaccines.map((v) => (
                      <tr key={v.id}>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-on-surface">{v.vaccineName}</div>
                          <div className="text-xs text-on-surface-variant">{v.labProduct}</div>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs">
                          <div>{v.batchCode}</div>
                          <div className="font-sans text-on-surface-variant">{v.route}</div>
                        </td>
                        <td className="py-3 px-4">{v.appliedDisplay}</td>
                        <td className="py-3 px-4 font-semibold">{v.nextBoosterDisplay}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-xs font-semibold ${
                              v.status === 'expired'
                                ? 'text-error'
                                : v.status === 'expiring_soon'
                                  ? 'text-amber-700'
                                  : 'text-primary'
                            }`}
                          >
                            {v.statusBadgeText}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Labs */}
        {activeTab === 'labs' && (
          <div className="p-5 sm:p-6 flex flex-col gap-4">
            {activePatient.labs.length === 0 ? (
              <div className="p-6 rounded-xl bg-surface-container-low text-sm text-on-surface-variant text-center">
                Sin analíticas de laboratorio cargadas para {activePatient.name}.
              </div>
            ) : (
              activePatient.labs.map((lab) => (
                <div
                  key={lab.id}
                  className="p-4 rounded-xl bg-surface-container-low/50 border border-surface-container flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-display text-base font-bold text-on-surface">
                        {lab.panelName}
                      </h4>
                      <span className="text-xs text-on-surface-variant">
                        {lab.date} · {lab.labName}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-primary">{lab.status}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-on-surface">{lab.findings}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
                    {lab.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="p-2.5 rounded-lg bg-surface-container-lowest border border-surface-container/60"
                      >
                        <div className="text-[11px] text-on-surface-variant">{m.label}</div>
                        <div className="font-mono text-sm font-bold text-on-surface">{m.value}</div>
                        <div className="text-[10px] text-on-surface-variant">Ref: {m.range}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 4: Active Prescriptions */}
        {activeTab === 'prescriptions' && (
          <div className="p-5 sm:p-6 flex flex-col gap-3">
            {activePrescriptions.length === 0 ? (
              <div className="p-6 rounded-xl bg-surface-container-low text-sm text-on-surface-variant text-center">
                No hay prescripciones activas emitidas para {activePatient.name}.
              </div>
            ) : (
              activePrescriptions.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-surface-container-low/60 border border-surface-container flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-sm text-on-surface">{item.name}</div>
                    <div className="text-xs text-on-surface-variant mt-0.5">{item.dosage}</div>
                    <div className="text-[11px] text-secondary font-medium mt-1">
                      Receta {item.consultation.prescriptionCode || 'REC-2024'} · Emitida el{' '}
                      {item.consultation.dateLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewPrescription(item.consultation)}
                    className="px-3.5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Abrir Receta con QR
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Bottom Diagnostic Assist Strip */}
      <div className="bg-surface-container-low rounded-xl p-4 sm:p-5 border border-surface-container flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-surface-container-lowest text-primary flex items-center justify-center shadow-xs shrink-0">
            <span className="material-symbols-outlined text-[20px]">smart_toy</span>
          </div>
          <div>
            <span className="text-sm font-bold text-on-surface">
              ¿Desea iniciar una interconsulta asistida por IA para este paciente?
            </span>
            <p className="text-xs text-on-surface-variant mt-0.5">
              El Copiloto puede cruzar el historial de peso de {activePatient.name} con valores de
              laboratorio recientes para sugerir perfiles nutricionales.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenAuditCopilot}
          className="whitespace-nowrap shrink-0 bg-tertiary-fixed hover:bg-tertiary-fixed-dim text-on-tertiary-fixed px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px] text-tertiary">query_stats</span>
          <span>Lanzar Auditoría Integral</span>
        </button>
      </div>
    </div>
  );
};
