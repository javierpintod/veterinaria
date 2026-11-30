import React, { useState } from 'react';
import type { AppRoute, TriageLevel, WaitingQueueItem } from '../types/clinical';
import { SafeImage } from '../components/SafeImage';

interface DashboardViewProps {
  queue: WaitingQueueItem[];
  onCallToBox: (queueId: string) => void;
  onViewPatient: (patientId: string) => void;
  onOpenVitalsForPatient: (patientId: string) => void;
  onQuickRegisterConsult: (payload: {
    identifier: string;
    species: 'canine' | 'feline' | 'exotic';
    triageLevel: TriageLevel;
    complaint: string;
  }) => void;
  onNavigate: (route: AppRoute) => void;
  onNotifyToast: (title: string, desc: string) => void;
}

type Timeframe = 'hoy' | 'semana' | 'mes';

const TIMEFRAME_DATA: Record<
  Timeframe,
  {
    consultsDone: number;
    consultsTotal: number;
    consultsDelta: string;
    consultsPending: number;
    consultsPct: number;
    vaccinesCount: number;
    vaccinesUnit: string;
    vaccinesPriority: number;
    vaccinesCoord: number;
    vaccinesPct: number;
    loungeCount: number;
    loungeAvgMin: number;
    loungePct: number;
    adherencePct: number;
  }
> = {
  hoy: {
    consultsDone: 18,
    consultsTotal: 24,
    consultsDelta: '+12% vs ayer',
    consultsPending: 6,
    consultsPct: 75,
    vaccinesCount: 14,
    vaccinesUnit: 'esta semana',
    vaccinesPriority: 3,
    vaccinesCoord: 11,
    vaccinesPct: 82,
    loungeCount: 4,
    loungeAvgMin: 12,
    loungePct: 45,
    adherencePct: 92,
  },
  semana: {
    consultsDone: 112,
    consultsTotal: 128,
    consultsDelta: '+8.4% vs sem. ant.',
    consultsPending: 16,
    consultsPct: 87,
    vaccinesCount: 34,
    vaccinesUnit: 'próx. 7 días',
    vaccinesPriority: 7,
    vaccinesCoord: 27,
    vaccinesPct: 79,
    loungeCount: 4,
    loungeAvgMin: 11,
    loungePct: 40,
    adherencePct: 94,
  },
  mes: {
    consultsDone: 468,
    consultsTotal: 510,
    consultsDelta: '+15.1% vs mes ant.',
    consultsPending: 42,
    consultsPct: 91,
    vaccinesCount: 148,
    vaccinesUnit: 'este mes',
    vaccinesPriority: 11,
    vaccinesCoord: 137,
    vaccinesPct: 92,
    loungeCount: 4,
    loungeAvgMin: 10,
    loungePct: 38,
    adherencePct: 95,
  },
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  queue,
  onCallToBox,
  onViewPatient,
  onOpenVitalsForPatient,
  onQuickRegisterConsult,
  onNavigate,
  onNotifyToast,
}) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('hoy');
  const [showAllQueue, setShowAllQueue] = useState(false);

  // AI Executive Report state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSummary, setAiSummary] = useState(
    'Se detecta un incremento del 18% en consultas caninas asociadas a dermatitis atópica estacional en la zona norte durante los últimos 14 días. La tasa de efectividad en esquemas de vacunación preventiva se mantiene sobresaliente en un 94%, con baja tasa de readmisión dentro de las 72 horas.'
  );
  const [aiConfidence, setAiConfidence] = useState('97.4%');
  const [aiDataset, setAiDataset] = useState('1.482 registros clínicos');
  const [aiActions, setAiActions] = useState([
    {
      title: 'Adquirir lote preventivo Polivalente Canina',
      description:
        'Anticipar incremento de demanda primaveral antes del inicio del ciclo de dispersión parasitaria.',
      priority: 'alta',
    },
    {
      title: 'Habilitar franja express sábados 09:00 - 13:00',
      description:
        'Descongestiona el 32% del flujo ambulatorio programado para profilaxis e inmunización.',
      priority: 'media',
    },
  ]);

  // Quick consult form state
  const [quickId, setQuickId] = useState('');
  const [quickSpecies, setQuickSpecies] = useState<'canine' | 'feline' | 'exotic'>('canine');
  const [quickTriage, setQuickTriage] = useState<TriageLevel>('t3');
  const [quickComplaint, setQuickComplaint] = useState('');
  const [quickSuccess, setQuickSuccess] = useState(false);

  // Stock restock state
  const [restockRequested, setRestockRequested] = useState(false);
  const [postOpContacted, setPostOpContacted] = useState(false);

  const metrics = TIMEFRAME_DATA[timeframe];
  const visibleQueue = showAllQueue ? queue : queue.slice(0, 4);

  async function handleRegenerateAi() {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/executive-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timeframe: timeframe === 'hoy' ? 'Hoy' : timeframe === 'semana' ? 'Esta Semana' : 'Mes en Curso',
          stats: metrics,
          recentComplaints: queue.map((q) => `${q.patientName}: ${q.reason}`),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'No se pudo regenerar el reporte con IA.');
      } else {
        if (data.summary) setAiSummary(data.summary);
        if (data.confidence) setAiConfidence(data.confidence);
        if (data.datasetCount) setAiDataset(data.datasetCount);
        if (Array.isArray(data.actions) && data.actions.length > 0) {
          setAiActions(data.actions);
        }
        onNotifyToast('Reporte IA Actualizado', 'Síntesis epidemiológica generada con Gemini.');
      }
    } catch {
      setAiError('Error de red al conectar con el servicio de IA.');
    } finally {
      setAiLoading(false);
    }
  }

  function handleQuickSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!quickId.trim() || !quickComplaint.trim()) return;
    onQuickRegisterConsult({
      identifier: quickId.trim(),
      species: quickSpecies,
      triageLevel: quickTriage,
      complaint: quickComplaint.trim(),
    });
    setQuickId('');
    setQuickComplaint('');
    setQuickSuccess(true);
    setTimeout(() => setQuickSuccess(false), 3500);
  }

  const gaugeDash = `${Math.round((metrics.adherencePct / 100) * 88)}, 100`;

  return (
    <div className="p-4 sm:p-8 flex flex-col gap-6 max-w-[1600px] mx-auto w-full">
      {/* Top Briefing Bar & Operational Temporal Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2 text-on-surface-variant text-xs font-medium">
            <span className="material-symbols-outlined text-[18px] text-primary">
              calendar_today
            </span>
            <span className="font-semibold text-on-surface">Jueves, 24 de Octubre de 2024</span>
            <span aria-hidden="true">·</span>
            <span className="text-secondary font-medium">Turno Matutino · Guardia General</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight text-balance">
            Buenos días, Dra. Elena Ramos
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl">
            Panel de control clínico en tiempo real. Monitoreo epidemiológico, flujo ambulatorio y alertas sanitarias del hospital.
          </p>
        </div>

        {/* Time Interval Segmented Control */}
        <div className="flex items-center bg-surface-container-low p-1 rounded-xl border border-surface-container self-start md:self-auto">
          {(
            [
              { id: 'hoy', label: 'Hoy' },
              { id: 'semana', label: 'Esta Semana' },
              { id: 'mes', label: 'Mes en Curso' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTimeframe(tab.id)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                timeframe === tab.id
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Clinical & Operational Metric Tiles (Bento Strip) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {/* Metric 1 */}
        <div className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                Consultas del Período
              </span>
              <div className="flex items-baseline gap-1.5 mt-1 tabular-nums">
                <span className="font-display text-3xl font-bold text-on-surface">
                  {metrics.consultsDone + Math.max(0, queue.length - 3)}
                </span>
                <span className="text-sm font-semibold text-on-surface-variant">
                  / {metrics.consultsTotal} total
                </span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0">
              <span className="material-symbols-outlined text-[24px]">stethoscope</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1 text-primary font-semibold">
              <span className="material-symbols-outlined text-[16px]">trending_up</span>
              {metrics.consultsDelta}
            </span>
            <span className="text-on-surface-variant tabular-nums">
              {metrics.consultsPending} pendientes
            </span>
          </div>
          <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div
              className="bg-primary h-full rounded-full transition-all duration-500"
              style={{ width: `${metrics.consultsPct}%` }}
            />
          </div>
        </div>

        {/* Metric 2 */}
        <div
          onClick={() => onNavigate('vacunacion')}
          className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container/80 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                Refuerzos de Vacunas
              </span>
              <div className="flex items-baseline gap-1.5 mt-1 tabular-nums">
                <span className="font-display text-3xl font-bold text-on-surface">
                  {metrics.vaccinesCount}
                </span>
                <span className="text-sm font-semibold text-on-surface-variant">
                  {metrics.vaccinesUnit}
                </span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-lg bg-secondary-fixed/40 flex items-center justify-center text-secondary shrink-0">
              <span className="material-symbols-outlined text-[24px]">vaccines</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 text-error font-semibold">
              <span className="material-symbols-outlined text-[15px]">warning</span>
              {metrics.vaccinesPriority} prioritarias
            </span>
            <span className="text-on-surface-variant tabular-nums">
              {metrics.vaccinesCoord} coordinadas
            </span>
          </div>
          <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div
              className="bg-secondary h-full rounded-full transition-all duration-500"
              style={{ width: `${metrics.vaccinesPct}%` }}
            />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                Sala de Espera
              </span>
              <div className="flex items-baseline gap-1.5 mt-1 tabular-nums">
                <span className="font-display text-3xl font-bold text-on-surface">
                  {queue.filter((q) => q.status !== 'finalizada').length}
                </span>
                <span className="text-sm font-semibold text-on-surface-variant">pacientes</span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface shrink-0">
              <span className="material-symbols-outlined text-[24px]">chair</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1 font-medium text-on-surface tabular-nums">
              <span className="material-symbols-outlined text-[16px] text-primary">avg_time</span>
              {metrics.loungeAvgMin} min promedio
            </span>
            <span className="text-on-surface-variant font-medium">Triage Óptimo</span>
          </div>
          <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div
              className="bg-primary-container h-full rounded-full transition-all duration-500"
              style={{ width: `${metrics.loungePct}%` }}
            />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container/80 shadow-xs flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Adherencia Terapéutica
            </span>
            <div className="flex items-baseline gap-1 mt-1 tabular-nums">
              <span className="font-display text-3xl font-bold text-on-surface">
                {metrics.adherencePct}%
              </span>
            </div>
            <span className="text-xs text-primary font-semibold mt-2 flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px]">verified</span>
              Objetivo mensual superado
            </span>
          </div>
          <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle
                className="text-surface-container-high"
                cx="18"
                cy="18"
                fill="none"
                r="14"
                stroke="currentColor"
                strokeWidth="3.5"
              />
              <circle
                className="text-primary transition-all duration-700 ease-out"
                cx="18"
                cy="18"
                fill="none"
                r="14"
                stroke="currentColor"
                strokeDasharray={gaugeDash}
                strokeLinecap="round"
                strokeWidth="3.5"
              />
            </svg>
            <span className="absolute text-xs font-bold text-on-surface tabular-nums">
              {metrics.adherencePct}%
            </span>
          </div>
        </div>
      </div>

      {/* AI Executive & Epidemiological Intelligence Section */}
      <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-surface-container-lowest via-surface-container-low to-tertiary-fixed/30 p-6 shadow-sm border border-tertiary-fixed/60">
        <div className="relative z-10 flex flex-col gap-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/70">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-tertiary-container flex items-center justify-center text-on-tertiary shadow-xs shrink-0">
                <span className="material-symbols-outlined text-[22px]">psychology</span>
              </div>
              <div className="flex flex-col">
                <h2 className="font-display text-lg font-bold text-on-surface">
                  Reporte Ejecutivo & Epidemiológico
                </h2>
                <span className="text-xs text-on-surface-variant">
                  Servicio de Salud Pública Veterinaria · Inteligencia Clínica Gemini
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleRegenerateAi}
                disabled={aiLoading}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-on-surface text-sm font-semibold shadow-xs border border-surface-container transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <span
                  className={`material-symbols-outlined text-[18px] text-tertiary ${
                    aiLoading ? 'animate-spin' : ''
                  }`}
                >
                  sync
                </span>
                <span>{aiLoading ? 'Analizando...' : 'Regenerar Reporte IA'}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-sm font-semibold shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                <span>Exportar PDF Médico</span>
              </button>
            </div>
          </div>

          {aiError && (
            <div className="p-3 rounded-lg bg-error-container text-on-error-container text-xs font-medium flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{aiError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 flex flex-col gap-3 bg-surface-container-lowest/90 p-5 rounded-xl border border-surface-container/60">
              <div className="flex items-center gap-2 text-tertiary">
                <span className="material-symbols-outlined text-[20px]">clinical_notes</span>
                <span className="text-xs font-bold uppercase tracking-wider">
                  Síntesis Clínica del Período
                </span>
              </div>
              <p
                className={`text-sm sm:text-base text-on-surface leading-relaxed transition-opacity ${
                  aiLoading ? 'opacity-50' : ''
                }`}
              >
                “{aiSummary}”
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-on-surface-variant border-t border-surface-container-high/40 tabular-nums">
                <span>Confianza Diagnóstica: {aiConfidence}</span>
                <span aria-hidden="true">·</span>
                <span>Dataset: {aiDataset}</span>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-2.5">
              <span className="text-xs text-on-surface-variant uppercase font-semibold tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-error">
                  priority_high
                </span>
                Acciones Epidemiológicas Recomendadas
              </span>
              <div className="flex flex-col gap-2.5">
                {aiActions.map((act, idx) => (
                  <div
                    key={act.title}
                    className="p-3.5 rounded-lg bg-surface-container-lowest/95 border border-surface-container/60 flex items-start gap-3"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        idx === 0
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-secondary-fixed text-on-secondary-fixed'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[17px]">
                        {idx === 0 ? 'inventory' : 'schedule'}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-on-surface">{act.title}</span>
                      <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                        {act.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Operational Workspace: 60/40 Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols): Active Waiting Lounge & Clinical Agenda */}
        <div className="lg:col-span-7 bg-surface-container-lowest p-6 rounded-xl border border-surface-container/80 shadow-xs flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[24px] text-primary">flowsheet</span>
              <div className="flex flex-col">
                <h3 className="font-display text-lg font-bold text-on-surface">
                  Sala de Espera y Agenda Activa
                </h3>
                <span className="text-xs text-on-surface-variant">
                  Gestión de triage y atención en boxes
                </span>
              </div>
            </div>
            <span className="text-xs text-primary font-semibold tabular-nums">
              {queue.length} turnos en jornada
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {visibleQueue.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  item.status === 'en-consulta'
                    ? 'bg-surface-container-low border-primary/20'
                    : 'bg-surface-container-lowest border-surface-container hover:bg-surface-container-low/60'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <SafeImage
                    src={item.photoUrl}
                    alt={item.patientName}
                    className="w-14 h-14 rounded-xl object-cover shadow-xs shrink-0"
                    fallbackText={item.patientName.slice(0, 2).toUpperCase()}
                  />
                  <div className="flex flex-col min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold text-on-surface">
                        {item.patientName}
                      </span>
                      <span className="text-xs text-on-surface-variant">{item.breedAge}</span>
                      <span aria-hidden="true" className="text-outline-variant">
                        ·
                      </span>
                      {item.status === 'en-consulta' ? (
                        <span className="text-xs font-semibold text-primary">
                          {item.boxLabel || 'En Consulta • Box 2'}
                        </span>
                      ) : item.status === 'en-espera' ? (
                        <span className="text-xs font-semibold text-error tabular-nums">
                          En espera ({item.waitMinutes ?? 5} min)
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-on-surface-variant tabular-nums">
                          Próximo ({item.scheduledTime || '11:30'})
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5 truncate">
                      <strong className="text-on-surface">Motivo:</strong> {item.reason}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant mt-1">
                      <span>{item.ownerName}</span>
                      <span aria-hidden="true">·</span>
                      {item.vetName ? (
                        <span className="text-primary font-medium">{item.vetName}</span>
                      ) : item.turnNumber ? (
                        <span className="font-medium tabular-nums">{item.turnNumber}</span>
                      ) : item.hasAiSuggestion ? (
                        <span className="text-tertiary font-semibold">Sugerencia IA cargada</span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
                  {item.status === 'en-consulta' ? (
                    <button
                      type="button"
                      onClick={() => onViewPatient(item.patientId)}
                      className="px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-surface-container-high text-primary hover:bg-surface-container text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">clinical_notes</span>
                      <span>Ver Ficha</span>
                    </button>
                  ) : item.status === 'en-espera' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onCallToBox(item.id)}
                        className="px-3.5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">campaign</span>
                        <span>Llamar a Box</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenVitalsForPatient(item.patientId)}
                        title="Registrar Signos Vitales Rápidos"
                        className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[20px]">monitor_heart</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenVitalsForPatient(item.patientId)}
                      className="px-3.5 py-2 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">vital_signs</span>
                      <span>Registrar Signos</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-surface-container">
            <span className="text-xs text-on-surface-variant tabular-nums">
              Mostrando {visibleQueue.length} de {queue.length} turnos en su agenda hoy
            </span>
            <button
              type="button"
              onClick={() => setShowAllQueue((prev) => !prev)}
              className="text-primary hover:text-primary-container text-xs font-semibold flex items-center gap-0.5 cursor-pointer"
            >
              <span>{showAllQueue ? 'Mostrar resumen' : 'Ver agenda completa'}</span>
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>

        {/* Right Column (5 cols): Sanitary Alerts, Stock & Quick Actions */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Sanitary Alerts & Critical Batches Card */}
          <div className="bg-surface-container-lowest p-6 rounded-xl border border-surface-container/80 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[22px] text-error">
                  notification_important
                </span>
                <h3 className="font-display text-base font-bold text-on-surface">
                  Alertas Sanitarias y Lotes Críticos
                </h3>
              </div>
              <span className="text-xs font-bold text-error">2 acciones</span>
            </div>

            {/* Alert 1 */}
            <div className="p-4 rounded-xl bg-error-container/30 border border-error/15 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-error text-[20px]">vaccines</span>
                  <span className="text-sm font-bold text-on-surface">Vacuna Rabia Canina</span>
                </div>
                <span className="text-xs font-bold text-error">Stock Crítico</span>
              </div>
              <div className="flex items-center justify-between text-xs text-on-surface-variant tabular-nums">
                <span className="font-mono">Lote: #RB-2024-88</span>
                <span className="text-error font-semibold">12 dosis restantes (Mínimo: 25)</span>
              </div>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                <div className="bg-error h-full rounded-full" style={{ width: '28%' }} />
              </div>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setRestockRequested(true);
                    onNotifyToast(
                      'Pedido Enviado a Droguería',
                      'Solicitud de reposición de 50 dosis de Nobivac Rabies generada.'
                    );
                  }}
                  className="text-primary hover:underline text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <span>
                    {restockRequested
                      ? 'Reabastecimiento Solicitado'
                      : 'Solicitar Reabastecimiento a Droguería'}
                  </span>
                  <span className="material-symbols-outlined text-[15px]">
                    {restockRequested ? 'check_circle' : 'arrow_outward'}
                  </span>
                </button>
              </div>
            </div>

            {/* Alert 2 */}
            <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[20px]">
                    contact_emergency
                  </span>
                  <span className="text-sm font-bold text-on-surface">
                    Seguimiento Post-Cirugía
                  </span>
                </div>
                <span className="text-xs font-semibold text-secondary">3 pacientes</span>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Toby, Milo y Sasha cumplen 48h posoperatorio sin reporte de evolución cargado.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-on-surface-variant">
                  Protocolo WhatsApp disponible
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPostOpContacted(true);
                    onNotifyToast(
                      'Seguimiento Enviado',
                      'Mensajes de control posoperatorio remitidos a tutores de Toby, Milo y Sasha.'
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {postOpContacted ? 'done_all' : 'send'}
                  </span>
                  <span>
                    {postOpContacted ? 'Propietarios Contactados' : 'Contactar Propietarios'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Action Drawer / Emergency Triage Shortcut */}
          <div className="bg-surface-container-lowest p-6 rounded-xl border border-surface-container/80 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[22px] text-primary">bolt</span>
                <h3 className="font-display text-base font-bold text-on-surface">
                  Registro Rápido de Consulta
                </h3>
              </div>
              <span className="text-xs text-on-surface-variant">Atajo de Urgencias</span>
            </div>

            <form onSubmit={handleQuickSubmit} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="inputChipDni"
                  className="text-xs font-semibold text-on-surface-variant"
                >
                  Microchip, DNI o Nombre
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">
                    badge
                  </span>
                  <input
                    id="inputChipDni"
                    type="text"
                    required
                    value={quickId}
                    onChange={(e) => setQuickId(e.target.value)}
                    placeholder="Ej: Max / 981098102391029..."
                    className="w-full pl-9 pr-3 py-2 bg-surface-container-low rounded-lg text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="selectSpecies"
                    className="text-xs font-semibold text-on-surface-variant"
                  >
                    Especie
                  </label>
                  <select
                    id="selectSpecies"
                    value={quickSpecies}
                    onChange={(e) =>
                      setQuickSpecies(e.target.value as 'canine' | 'feline' | 'exotic')
                    }
                    className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="canine">Canino</option>
                    <option value="feline">Felino</option>
                    <option value="exotic">Exótico / Ave</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="selectTriageLevel"
                    className="text-xs font-semibold text-on-surface-variant"
                  >
                    Nivel Triage
                  </label>
                  <select
                    id="selectTriageLevel"
                    value={quickTriage}
                    onChange={(e) => setQuickTriage(e.target.value as TriageLevel)}
                    className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="t3">Verde (Rutina / Control)</option>
                    <option value="t2">Amarillo (Urgente Moderado)</option>
                    <option value="t1">Rojo (Emergencia Vital)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="inputChiefComplaint"
                  className="text-xs font-semibold text-on-surface-variant"
                >
                  Motivo Principal / Síntoma de Ingreso
                </label>
                <input
                  id="inputChiefComplaint"
                  type="text"
                  required
                  value={quickComplaint}
                  onChange={(e) => setQuickComplaint(e.target.value)}
                  placeholder="Ej: Vómitos recurrentes, decaimiento..."
                  className="w-full px-3 py-2 bg-surface-container-low rounded-lg text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <button
                type="submit"
                className="mt-1 w-full py-2.5 rounded-lg bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">add_circle</span>
                <span>Abrir Consulta Express</span>
              </button>
            </form>

            {quickSuccess && (
              <div className="p-3 rounded-lg bg-secondary-fixed/50 text-on-secondary-fixed text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-primary">
                  check_circle
                </span>
                <span>Paciente ingresado en Sala de Espera Activa.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
