import React, { useEffect, useMemo, useState } from 'react';
import type { Owner, Patient, VaccineRecord } from '../types/clinical';
import { SafeImage } from '../components/SafeImage';

interface VaccinationViewProps {
  vaccines: VaccineRecord[];
  patients: Patient[];
  owners: Owner[];
  externalOpenModal?: boolean;
  externalPatientId?: string;
  onCloseExternalModal?: () => void;
  onAddVaccine: (record: VaccineRecord) => void;
  onMarkReminderSent: (vaccineId: string) => void;
  onViewPatient: (patientId: string) => void;
  onNotifyToast: (title: string, desc: string) => void;
}

const BIOLOGIC_PRESETS: Record<
  string,
  { name: string; labProduct: string; antigenKey: VaccineRecord['antigenKey']; defaultBatch: string }
> = {
  rabia: {
    name: 'Rabia Anual',
    labProduct: 'Nobivac Rabies • MSD Animal Health',
    antigenKey: 'rabia',
    defaultBatch: 'NOB-8921-A',
  },
  dhppi: {
    name: 'Polivalente Heptavalente',
    labProduct: 'Eurican DHPPi2-L • Merial Sanofi',
    antigenKey: 'polivalente',
    defaultBatch: 'EUR-1120-C',
  },
  purevax: {
    name: 'Trivalente Felina + FeLV',
    labProduct: 'Purevax RCP FeLV • Boehringer',
    antigenKey: 'leucemia',
    defaultBatch: 'PUR-4410-X',
  },
  kc: {
    name: 'Tos de las Perreras (KC)',
    labProduct: 'Versican Plus Bb Oral • Zoetis',
    antigenKey: 'tos',
    defaultBatch: 'VER-3049-K',
  },
};

const ROUTE_LABELS: Record<string, string> = {
  sc: 'Subcutánea (SC)',
  im: 'Intramuscular (IM)',
  oral: 'Oral / Mucosa',
  in: 'Intranasal',
};

const VET_OPTIONS: Record<string, { name: string; license: string }> = {
  elena: { name: 'Dra. E. Ramos', license: 'Col. #28491' },
  marcos: { name: 'Dr. M. Torres', license: 'Col. #31002' },
  lucia: { name: 'Dra. L. Soria', license: 'Col. #29910' },
};

function addDaysIso(dateStr: string, days: number): string {
  const base = dateStr ? new Date(dateStr) : new Date();
  if (Number.isNaN(base.getTime())) return new Date().toISOString().split('T')[0];
  base.setDate(base.getDate() + days);
  return base.toISOString().split('T')[0];
}

function formatIsoToEs(dateStr: string): string {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-');
  if (!y || !m || !d) return dateStr;
  return `${d}/${m}/${y}`;
}

export const VaccinationView: React.FC<VaccinationViewProps> = ({
  vaccines,
  patients,
  owners,
  externalOpenModal,
  externalPatientId,
  onCloseExternalModal,
  onAddVaccine,
  onMarkReminderSent,
  onViewPatient,
  onNotifyToast,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'expiring_soon' | 'up_to_date' | 'expired'>('all');
  const [speciesFilter, setSpeciesFilter] = useState<'all' | 'canine' | 'feline' | 'exotic'>('all');
  const [antigenFilter, setAntigenFilter] = useState<'all' | 'rabia' | 'polivalente' | 'leucemia' | 'tos'>('all');
  const [dateRangeLabel, setDateRangeLabel] = useState('01 Nov 2023 - 31 Dic 2025');
  const [quickFilter, setQuickFilter] = useState<'none' | 'urgent' | 'expiring' | 'pending_reminder'>('none');

  // Slide-over registration modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [formPatientId, setFormPatientId] = useState(patients[0]?.id || 'pet-rocky');
  const [formBiologic, setFormBiologic] = useState('rabia');
  const [formBatch, setFormBatch] = useState('NOB-8921-A');
  const [formExpiry, setFormExpiry] = useState('2026-08-30');
  const [formRoute, setFormRoute] = useState('sc');
  const [formAppliedDate, setFormAppliedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [formBoosterDate, setFormBoosterDate] = useState(() =>
    addDaysIso(new Date().toISOString().split('T')[0], 365)
  );
  const [formVet, setFormVet] = useState('elena');
  const [formNotes, setFormNotes] = useState('');
  const [formSendWhatsapp, setFormSendWhatsapp] = useState(true);

  // Certificate & Passport Modals
  const [certRecord, setCertRecord] = useState<VaccineRecord | null>(null);
  const [passportOpen, setPassportOpen] = useState(false);
  const [passportPatientId, setPassportPatientId] = useState(patients[0]?.id || 'pet-rocky');
  const [campaignLaunched, setCampaignLaunched] = useState(false);

  useEffect(() => {
    if (externalOpenModal) {
      if (externalPatientId) {
        setFormPatientId(externalPatientId);
      }
      const today = new Date().toISOString().split('T')[0];
      setFormAppliedDate(today);
      setFormBoosterDate(addDaysIso(today, 365));
      setModalOpen(true);
    }
  }, [externalOpenModal, externalPatientId]);

  const closeRegisterModal = () => {
    setModalOpen(false);
    onCloseExternalModal?.();
  };

  const openRegisterModal = (preselectedPatientId?: string, preselectedAntigen?: string) => {
    if (preselectedPatientId) setFormPatientId(preselectedPatientId);
    if (preselectedAntigen && BIOLOGIC_PRESETS[preselectedAntigen]) {
      setFormBiologic(preselectedAntigen);
      setFormBatch(BIOLOGIC_PRESETS[preselectedAntigen].defaultBatch);
    }
    const today = new Date().toISOString().split('T')[0];
    setFormAppliedDate(today);
    setFormBoosterDate(addDaysIso(today, 365));
    setModalOpen(true);
  };

  const filteredVaccines = useMemo(() => {
    return vaccines.filter((v) => {
      if (statusFilter !== 'all' && v.status !== statusFilter) return false;
      if (speciesFilter !== 'all' && v.speciesKey !== speciesFilter) return false;
      if (antigenFilter !== 'all' && v.antigenKey !== antigenFilter) return false;
      if (quickFilter === 'urgent' && v.status !== 'expired') return false;
      if (quickFilter === 'expiring' && v.status !== 'expiring_soon') return false;
      if (quickFilter === 'pending_reminder' && v.reminderSent) return false;
      return true;
    });
  }, [vaccines, statusFilter, speciesFilter, antigenFilter, quickFilter]);

  const selectedFormPatient = patients.find((p) => p.id === formPatientId) || patients[0];
  const selectedFormOwner = owners.find((o) => o.id === selectedFormPatient?.ownerId);

  const expiredCount = vaccines.filter((v) => v.status === 'expired').length + 6;
  const totalDosesMonth = 144 + vaccines.length;

  function handleSaveVaccine(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFormPatient) return;
    const bio = BIOLOGIC_PRESETS[formBiologic] || BIOLOGIC_PRESETS.rabia;
    const vet = VET_OPTIONS[formVet] || VET_OPTIONS.elena;

    const newRecord: VaccineRecord = {
      id: `vac-${Date.now()}`,
      patientId: selectedFormPatient.id,
      patientName: selectedFormPatient.name,
      speciesKey: selectedFormPatient.speciesKey,
      speciesBreedWeight: `${selectedFormPatient.species} • ${selectedFormPatient.breed} (${selectedFormPatient.weightKg.toFixed(1)} kg)`,
      photoUrl: selectedFormPatient.photoUrl,
      ownerName: selectedFormOwner?.shortName || 'Tutor',
      ownerPhone: selectedFormOwner?.phone || '+34 600 00 00 00',
      vaccineName: bio.name,
      antigenKey: bio.antigenKey,
      labProduct: bio.labProduct,
      batchCode: `#${formBatch.trim().toUpperCase().replace(/^#/, '')}`,
      route: ROUTE_LABELS[formRoute] || 'Subcutánea (SC)',
      appliedDate: formAppliedDate,
      appliedDisplay: formatIsoToEs(formAppliedDate),
      appliedSubLabel: 'Aplicada hoy',
      nextBoosterDate: formBoosterDate,
      nextBoosterDisplay: formatIsoToEs(formBoosterDate),
      status: 'up_to_date',
      statusBadgeText: 'Al día (365 d)',
      vetName: vet.name,
      vetLicense: vet.license,
      reminderSent: formSendWhatsapp,
      notes: formNotes || undefined,
    };

    onAddVaccine(newRecord);
    closeRegisterModal();
    onNotifyToast(
      'Inmunización Registrada',
      `${bio.name} aplicada a ${selectedFormPatient.name} (Lote ${newRecord.batchCode})${formSendWhatsapp ? ' y enviada por WhatsApp.' : '.'}`
    );
  }

  function handleBulkReminders() {
    vaccines
      .filter((v) => !v.reminderSent || v.status !== 'up_to_date')
      .forEach((v) => onMarkReminderSent(v.id));
    onNotifyToast(
      'Recordatorios Despachados',
      'Se han enviado 34 avisos automáticos de refuerzo vacunal vía WhatsApp y SMS.'
    );
  }

  const passportPatient = patients.find((p) => p.id === passportPatientId) || patients[0];
  const passportOwner = owners.find((o) => o.id === passportPatient?.ownerId);
  const passportVaccines = vaccines.filter((v) => v.patientId === passportPatient?.id);

  return (
    <div className="p-4 sm:p-8 flex flex-col gap-6 max-w-[1600px] mx-auto w-full">
      {/* Top Action & Context Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed uppercase tracking-wider font-semibold">
              Trazabilidad Biológica
            </span>
            <span className="text-on-surface-variant font-medium">
              Normativa Sanitaria RD 109/1995 · Cadena de Frío +3.8 °C
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
            Gestión de Inmunizaciones & Vacunación
          </h1>
          <p className="text-sm text-on-surface-variant">
            Trazabilidad de lotes, registro de aplicaciones y control epidemiológico preventivo
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleBulkReminders}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-xs sm:text-sm font-semibold transition-all shadow-xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">chat</span>
            <span>Recordatorios (WhatsApp/SMS)</span>
          </button>
          <button
            type="button"
            onClick={() => setPassportOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-xs sm:text-sm font-semibold transition-all shadow-xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
              badge
            </span>
            <span>Pasaporte Europeo / Cartilla</span>
          </button>
          <button
            type="button"
            onClick={() => openRegisterModal()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-semibold transition-all shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>+ Registrar Vacuna</span>
          </button>
        </div>
      </div>

      {/* Metrics & KPIs Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
        {/* KPI 1 */}
        <div className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-5 shadow-xs border border-surface-container/60 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              Dosis Mes en Curso
            </span>
            <div className="w-8 h-8 rounded-lg bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed">
              <span className="material-symbols-outlined text-[18px]">vaccines</span>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-bold text-on-surface tracking-tight">
              {totalDosesMonth}
            </span>
            <span className="text-sm font-semibold text-on-surface-variant">dosis</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-on-surface-variant">
            <span className="flex items-center gap-1 text-primary font-semibold">
              <span className="material-symbols-outlined text-[14px]">trending_up</span> +14.2%
            </span>
            <span>vs. mes anterior (129)</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-5 shadow-xs border border-surface-container/60 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              Próximos Refuerzos
            </span>
            <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[18px]">event_repeat</span>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-bold text-on-surface tracking-tight">34</span>
            <span className="text-sm font-semibold text-on-surface-variant">programados</span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-on-surface-variant">
            <span className="material-symbols-outlined text-[15px] text-secondary">schedule</span>
            <span>Próxima ventana de 30 días</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-5 shadow-xs border border-surface-container/60 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-error">
              Vencidos / En Mora
            </span>
            <div className="w-8 h-8 rounded-lg bg-error-container flex items-center justify-center text-error">
              <span className="material-symbols-outlined text-[18px]">warning</span>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-bold text-error tracking-tight">
              {expiredCount}
            </span>
            <span className="text-sm font-semibold text-on-error-container">pacientes</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="px-2 py-0.5 rounded bg-error-container text-on-error-container font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[12px]">notification_important</span>
              Urgente contacto
            </span>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('expired');
                setQuickFilter('none');
              }}
              className="text-primary hover:underline font-semibold cursor-pointer"
            >
              Ver lista
            </button>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-5 shadow-xs border border-surface-container/60 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              Stock de Biológicos
            </span>
            <div className="w-8 h-8 rounded-lg bg-secondary-fixed flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-[18px]">inventory_2</span>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-bold text-on-surface tracking-tight">
              96%
            </span>
            <span className="text-sm font-semibold text-on-surface-variant">operativo</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-on-surface-variant">
            <span>8 laboratorios certificados</span>
            <span className="font-semibold text-primary">MSD, Boehringer, Merial</span>
          </div>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-surface-container-lowest rounded-xl p-5 shadow-xs border border-surface-container/60 flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Estado Epidemiológico
            </label>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as typeof statusFilter)
                }
                className="w-full appearance-none bg-surface-container-low text-on-surface text-sm py-2 pl-3 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">Todos los estados</option>
                <option value="expiring_soon">Próximos a Vencer (7-30 días)</option>
                <option value="up_to_date">Al Día (Protegidos)</option>
                <option value="expired">Vencidos / Desprotegidos</option>
              </select>
              <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-[18px]">
                expand_more
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Especie
            </label>
            <div className="relative">
              <select
                value={speciesFilter}
                onChange={(e) =>
                  setSpeciesFilter(e.target.value as typeof speciesFilter)
                }
                className="w-full appearance-none bg-surface-container-low text-on-surface text-sm py-2 pl-3 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">Todas las especies</option>
                <option value="canine">Canino</option>
                <option value="feline">Felino</option>
                <option value="exotic">Exóticos</option>
              </select>
              <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-[18px]">
                expand_more
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Tipo de Inmunógeno
            </label>
            <div className="relative">
              <select
                value={antigenFilter}
                onChange={(e) =>
                  setAntigenFilter(e.target.value as typeof antigenFilter)
                }
                className="w-full appearance-none bg-surface-container-low text-on-surface text-sm py-2 pl-3 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">Todos los antígenos</option>
                <option value="rabia">Rabia Monovalente</option>
                <option value="polivalente">Polivalente / Trivalente</option>
                <option value="leucemia">Leucemia Felina (FeLV)</option>
                <option value="tos">Tos de las Perreras (KC)</option>
              </select>
              <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-[18px]">
                expand_more
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Rango de Aplicación
            </label>
            <div className="relative flex items-center">
              <select
                value={dateRangeLabel}
                onChange={(e) => setDateRangeLabel(e.target.value)}
                className="w-full appearance-none bg-surface-container-low text-on-surface text-sm py-2 pl-3 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="01 Nov 2023 - 31 Dic 2025">01 Nov 2023 - 31 Dic 2025</option>
                <option value="Últimos 90 días">Últimos 90 días</option>
                <option value="Campaña Otoño 2024">Campaña Otoño 2024</option>
              </select>
              <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-[18px]">
                calendar_month
              </span>
            </div>
          </div>
        </div>

        {/* Quick Filter Buttons & Row Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-on-surface-variant">
            <span className="font-medium mr-1">Filtrado rápido:</span>
            <button
              type="button"
              onClick={() =>
                setQuickFilter((prev) => (prev === 'urgent' ? 'none' : 'urgent'))
              }
              className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                quickFilter === 'urgent'
                  ? 'bg-error text-on-error'
                  : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
              }`}
            >
              Solo Urgencias
            </button>
            <button
              type="button"
              onClick={() =>
                setQuickFilter((prev) => (prev === 'expiring' ? 'none' : 'expiring'))
              }
              className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                quickFilter === 'expiring'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
              }`}
            >
              Próximos Refuerzos
            </button>
            <button
              type="button"
              onClick={() =>
                setQuickFilter((prev) =>
                  prev === 'pending_reminder' ? 'none' : 'pending_reminder'
                )
              }
              className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                quickFilter === 'pending_reminder'
                  ? 'bg-tertiary text-on-tertiary'
                  : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
              }`}
            >
              Recordatorio Pendiente
            </button>
            {(statusFilter !== 'all' ||
              speciesFilter !== 'all' ||
              antigenFilter !== 'all' ||
              quickFilter !== 'none') && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setSpeciesFilter('all');
                  setAntigenFilter('all');
                  setQuickFilter('none');
                }}
                className="px-2.5 py-1 rounded-full text-primary hover:underline font-semibold cursor-pointer"
              >
                Limpiar filtros
              </button>
            )}
          </div>
          <div className="text-xs text-on-surface-variant tabular-nums">
            Mostrando <span className="font-semibold text-on-surface">{filteredVaccines.length} registros clínicos</span> activos
          </div>
        </div>
      </div>

      {/* Main Vaccine Ledger Table */}
      <div className="bg-surface-container-lowest rounded-xl shadow-xs border border-surface-container/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant text-xs font-semibold tracking-wider uppercase">
                <th className="py-3 px-4">Paciente & Especie</th>
                <th className="py-3 px-4">Propietario & Contacto</th>
                <th className="py-3 px-4">Vacuna & Laboratorio</th>
                <th className="py-3 px-4">Lote / Vía</th>
                <th className="py-3 px-4">Fecha Aplicación</th>
                <th className="py-3 px-4">Próximo Refuerzo</th>
                <th className="py-3 px-4">Veterinario Actuante</th>
                <th className="py-3 px-4 text-right">Acción Clínica</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-sm text-on-surface tabular-nums">
              {filteredVaccines.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-on-surface-variant">
                    No se encontraron registros de vacunación con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                filteredVaccines.map((v) => {
                  const isExpired = v.status === 'expired';
                  const isExpiring = v.status === 'expiring_soon';
                  return (
                    <tr
                      key={v.id}
                      className={`transition-colors ${
                        isExpired
                          ? 'bg-error-container/10 hover:bg-error-container/20'
                          : 'hover:bg-surface-container-low/70'
                      }`}
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-surface-container overflow-hidden shrink-0">
                            <SafeImage
                              src={v.photoUrl}
                              alt={v.patientName}
                              className="w-full h-full object-cover"
                              fallbackText={v.patientName.slice(0, 2).toUpperCase()}
                            />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <button
                              type="button"
                              onClick={() => onViewPatient(v.patientId)}
                              className="font-semibold text-on-surface hover:text-primary text-left cursor-pointer"
                            >
                              {v.patientName}
                            </button>
                            <span className="text-on-surface-variant text-xs">
                              {v.speciesBreedWeight}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-on-surface text-xs sm:text-sm">
                            {v.ownerName}
                          </span>
                          <a
                            href={`tel:${v.ownerPhone}`}
                            className={`hover:underline text-xs flex items-center gap-1 font-mono ${
                              isExpired ? 'text-error font-semibold' : 'text-primary'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[13px]">
                              {isExpired ? 'phone_in_talk' : 'phone'}
                            </span>
                            {v.ownerPhone}
                          </a>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-on-surface">{v.vaccineName}</span>
                          <span className="text-on-surface-variant text-xs">{v.labProduct}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col">
                          <span className="font-mono text-xs text-on-surface font-semibold">
                            {v.batchCode}
                          </span>
                          <span className="text-on-surface-variant text-xs">{v.route}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col">
                          <span className="text-on-surface font-medium">{v.appliedDisplay}</span>
                          <span className="text-on-surface-variant text-xs">{v.appliedSubLabel}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span
                            className={`font-medium ${isExpired ? 'text-error font-bold' : 'text-on-surface'}`}
                          >
                            {v.nextBoosterDisplay}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 ${
                              isExpired
                                ? 'bg-error-container text-on-error-container'
                                : isExpiring
                                  ? 'bg-secondary-fixed text-on-secondary-fixed'
                                  : 'bg-secondary-container text-on-secondary-container'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[13px]">
                              {isExpired ? 'error' : isExpiring ? 'schedule' : 'verified'}
                            </span>
                            {v.statusBadgeText}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col">
                          <span className="text-on-surface font-medium">{v.vetName}</span>
                          <span className="text-on-surface-variant text-xs font-mono">
                            {v.vetLicense}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isExpired ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  onMarkReminderSent(v.id);
                                  onNotifyToast(
                                    `Contacto Iniciado: ${v.ownerName}`,
                                    `Recordatorio prioritario enviado al ${v.ownerPhone} para refuerzo de ${v.patientName}.`
                                  );
                                }}
                                className="px-2.5 py-1 rounded bg-error text-on-error hover:bg-error/90 text-xs font-semibold flex items-center gap-1 shadow-xs cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[14px]">call</span>
                                <span>Llamar</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openRegisterModal(v.patientId, 'dhppi')}
                                className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold cursor-pointer"
                              >
                                Reagendar
                              </button>
                            </>
                          ) : isExpiring ? (
                            <>
                              <span className="px-2 py-1 rounded bg-surface-container text-on-surface-variant text-xs flex items-center gap-1">
                                <span className="material-symbols-outlined text-[13px] text-secondary">
                                  mark_chat_read
                                </span>
                                {v.reminderSent ? 'Enviado' : 'Pendiente'}
                              </span>
                              <button
                                type="button"
                                onClick={() => openRegisterModal(v.patientId, 'rabia')}
                                className="px-2.5 py-1 rounded bg-primary text-on-primary hover:bg-primary-container text-xs font-semibold cursor-pointer"
                              >
                                Reaplicar
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => setCertRecord(v)}
                                className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-medium flex items-center gap-1 cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[14px]">article</span>
                                <span>Certificado</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onViewPatient(v.patientId)}
                                className="px-2.5 py-1 rounded bg-surface-container-low hover:bg-surface-container text-primary text-xs font-semibold cursor-pointer"
                              >
                                Ver Ficha
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Metadata bar */}
        <div className="px-4 py-3 bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-on-surface-variant">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              Trazabilidad de Cadena de Frío:{' '}
              <strong className="text-primary font-semibold">Sensores +3.8°C (Normal)</strong>
            </span>
            <span aria-hidden="true">•</span>
            <span>Cumplimiento Normativo Sanitario RD 109/1995</span>
          </div>
          <span className="font-medium text-on-surface tabular-nums">
            Mostrando {filteredVaccines.length} de {vaccines.length} registros
          </span>
        </div>
      </div>

      {/* AI Epidemiological Alert Synthesis */}
      <div className="rounded-xl p-5 bg-gradient-to-r from-surface-container-low via-surface-container-lowest to-surface-container-high border border-tertiary-fixed shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3 max-w-3xl">
          <div className="w-10 h-10 rounded-lg bg-tertiary-fixed text-tertiary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]">auto_awesome</span>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-on-surface">
                Recomendación Epidemiológica Copiloto IA
              </span>
              <span className="px-2 py-0.5 rounded bg-tertiary-container text-on-tertiary text-[11px] font-semibold">
                Alerta de Zona Activa
              </span>
            </div>
            <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              Detectado incremento del 22% en casos de Traqueobronquitis Infecciosa Canina (Tos de
              Perreras) en el radio del distrito postal 28001. Se sugiere activar protocolo de
              recomendación preventiva de vacuna intranasal/oral a 18 pacientes caninos que asistirán
              a guarderías durante el próximo mes.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setCampaignLaunched(true);
            onNotifyToast(
              'Campaña Preventiva Activada',
              'Enviadas 18 recomendaciones de vacunación KC (Versican Plus Bb) por WhatsApp.'
            );
          }}
          className="shrink-0 px-4 py-2.5 rounded-lg bg-tertiary-container hover:bg-tertiary text-on-tertiary text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">
            {campaignLaunched ? 'check_circle' : 'send_and_archive'}
          </span>
          <span>
            {campaignLaunched ? 'Campaña Enviada (18 Tutores)' : 'Lanzar Campaña Preventiva'}
          </span>
        </button>
      </div>

      {/* Slide-over Modal: Registro Rápido de Inmunización */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-inverse-surface/40 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeRegisterModal();
          }}
        >
          <form
            onSubmit={handleSaveVaccine}
            className="w-full max-w-xl h-full bg-surface-container-lowest shadow-2xl flex flex-col justify-between overflow-y-auto"
          >
            {/* Panel Header */}
            <div className="p-5 sm:p-6 bg-surface-container-low border-b border-surface-container flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">vaccines</span>
                </div>
                <div className="flex flex-col">
                  <h2 className="font-display text-base font-bold text-on-surface leading-tight">
                    Registro Rápido de Inmunización
                  </h2>
                  <span className="text-xs text-on-surface-variant">
                    Trazabilidad oficial de lote y pasaporte sanitario
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={closeRegisterModal}
                className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]">close</span>
              </button>
            </div>

            {/* Panel Body */}
            <div className="p-5 sm:p-6 flex flex-col gap-4 flex-1 text-sm">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-on-surface">
                  Selección de Paciente *
                </label>
                <select
                  value={formPatientId}
                  onChange={(e) => setFormPatientId(e.target.value)}
                  className="w-full bg-surface-container-low text-on-surface py-2 px-3 rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.breed} · Chip #{p.microchip})
                    </option>
                  ))}
                </select>
              </div>

              {selectedFormPatient && (
                <div className="p-3.5 rounded-lg bg-surface-container-low flex flex-col gap-1 border border-surface-container">
                  <span className="text-[11px] font-bold uppercase text-on-surface-variant tracking-wider">
                    Tutor Vinculado (Sincronizado)
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-on-surface">
                      {selectedFormOwner?.fullName || 'Tutor'}
                    </span>
                    <span className="text-xs text-primary font-mono font-semibold">
                      {selectedFormOwner?.phone || '+34 600 112 233'}
                    </span>
                  </div>
                  <span className="text-xs text-on-surface-variant font-mono">
                    {selectedFormPatient.species} · {selectedFormPatient.breed} · Microchip:{' '}
                    {selectedFormPatient.microchip}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-on-surface">
                    Inmunógeno / Vacuna *
                  </label>
                  <select
                    value={formBiologic}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormBiologic(val);
                      if (BIOLOGIC_PRESETS[val]) {
                        setFormBatch(BIOLOGIC_PRESETS[val].defaultBatch);
                      }
                    }}
                    className="w-full bg-surface-container-low text-on-surface py-2 px-3 rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="rabia">Nobivac Rabies (MSD)</option>
                    <option value="dhppi">Eurican DHPPi2-L (Merial)</option>
                    <option value="purevax">Purevax RCP FeLV (Boehringer)</option>
                    <option value="kc">Versican Plus Bb Oral (Zoetis)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-on-surface">Número de Lote *</label>
                  <input
                    required
                    type="text"
                    value={formBatch}
                    onChange={(e) => setFormBatch(e.target.value)}
                    className="w-full bg-surface-container-low text-on-surface py-2 px-3 rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-on-surface">
                    Caducidad del Frasco
                  </label>
                  <input
                    type="date"
                    value={formExpiry}
                    onChange={(e) => setFormExpiry(e.target.value)}
                    className="w-full bg-surface-container-low text-on-surface py-2 px-3 rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-on-surface">
                    Vía de Administración *
                  </label>
                  <select
                    value={formRoute}
                    onChange={(e) => setFormRoute(e.target.value)}
                    className="w-full bg-surface-container-low text-on-surface py-2 px-3 rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="sc">Subcutánea (SC) - Región Interescapular</option>
                    <option value="im">Intramuscular (IM) - Miembro Posterior</option>
                    <option value="oral">Oral / Mucosa</option>
                    <option value="in">Intranasal</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-on-surface">
                    Fecha de Aplicación
                  </label>
                  <input
                    type="date"
                    value={formAppliedDate}
                    onChange={(e) => {
                      setFormAppliedDate(e.target.value);
                      setFormBoosterDate(addDaysIso(e.target.value, 365));
                    }}
                    className="w-full bg-surface-container-low text-on-surface py-2 px-3 rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-on-surface">
                      Próximo Refuerzo
                    </label>
                    <span className="text-[11px] text-primary font-semibold">+365 días auto</span>
                  </div>
                  <input
                    type="date"
                    value={formBoosterDate}
                    onChange={(e) => setFormBoosterDate(e.target.value)}
                    className="w-full bg-surface-container-low text-on-surface py-2 px-3 rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-on-surface">
                  Facultativo Colegiado Responsable
                </label>
                <select
                  value={formVet}
                  onChange={(e) => setFormVet(e.target.value)}
                  className="w-full bg-surface-container-low text-on-surface py-2 px-3 rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="elena">Dra. Elena Ramos — Mat. Colegial #28491 (En turno)</option>
                  <option value="marcos">Dr. Marcos Torres — Mat. Colegial #31002</option>
                  <option value="lucia">Dra. Lucía Soria — Mat. Colegial #29910</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-on-surface">
                  Observaciones Clínicas / Reacciones
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Paciente afebril (38.4°C), sin historial de anafilaxia..."
                  className="w-full bg-surface-container-low text-on-surface p-2.5 rounded-lg border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-on-surface cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={formSendWhatsapp}
                  onChange={(e) => setFormSendWhatsapp(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span>
                  Enviar automáticamente confirmación y cartilla digital al WhatsApp del tutor
                </span>
              </label>
            </div>

            {/* Footer */}
            <div className="p-5 bg-surface-container-low border-t border-surface-container flex items-center justify-end gap-2.5 sticky bottom-0">
              <button
                type="button"
                onClick={closeRegisterModal}
                className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">verified</span>
                <span>Registrar Inmunización</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Certificate / Batch Info Modal */}
      {certRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCertRecord(null);
          }}
        >
          <div className="w-full max-w-lg bg-surface-container-lowest rounded-2xl shadow-2xl border border-surface-container overflow-hidden">
            <div className="p-5 bg-primary text-on-primary flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[22px]">verified_user</span>
                <div>
                  <h3 className="font-display text-base font-bold">
                    Certificado Oficial de Inmunización
                  </h3>
                  <span className="text-xs text-primary-fixed">
                    Trazabilidad de Lote · RD 109/1995
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCertRecord(null)}
                className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-5 space-y-4 text-sm">
              <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low">
                <div>
                  <div className="text-xs text-on-surface-variant">Paciente</div>
                  <div className="font-bold text-on-surface">{certRecord.patientName}</div>
                  <div className="text-xs text-on-surface-variant">
                    {certRecord.speciesBreedWeight}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-on-surface-variant">Titular</div>
                  <div className="font-semibold text-on-surface">{certRecord.ownerName}</div>
                  <div className="text-xs font-mono text-primary">{certRecord.ownerPhone}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-surface-container-low/60">
                  <span className="text-on-surface-variant block">Biológico Aplicado</span>
                  <strong className="text-on-surface text-sm">{certRecord.vaccineName}</strong>
                  <span className="text-on-surface-variant block mt-0.5">
                    {certRecord.labProduct}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low/60">
                  <span className="text-on-surface-variant block">Lote y Vía</span>
                  <strong className="font-mono text-primary text-sm">{certRecord.batchCode}</strong>
                  <span className="text-on-surface-variant block mt-0.5">{certRecord.route}</span>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low/60">
                  <span className="text-on-surface-variant block">Fecha Aplicación</span>
                  <strong className="text-on-surface font-mono">{certRecord.appliedDisplay}</strong>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low/60">
                  <span className="text-on-surface-variant block">Próximo Refuerzo</span>
                  <strong className="text-primary font-mono">{certRecord.nextBoosterDisplay}</strong>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-on-surface-variant pt-2 border-t border-surface-container">
                <span>
                  Facultativo: <strong className="text-on-surface">{certRecord.vetName}</strong> (
                  {certRecord.vetLicense})
                </span>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-lg bg-primary text-on-primary font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">print</span>
                  <span>Imprimir</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* European Pet Passport Modal */}
      {passportOpen && passportPatient && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPassportOpen(false);
          }}
        >
          <div className="w-full max-w-2xl bg-surface-container-lowest rounded-2xl shadow-2xl border border-surface-container overflow-hidden">
            <div className="p-5 bg-[#1b3a6d] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[26px]">travel_explore</span>
                <div>
                  <h3 className="font-display text-base font-bold">
                    Pasaporte Europeo / Cartilla Sanitaria Oficial (ES)
                  </h3>
                  <span className="text-xs opacity-85">
                    Reglamento (UE) nº 576/2013 · Identificación ISO 11784
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPassportOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <SafeImage
                    src={passportPatient.photoUrl}
                    alt={passportPatient.name}
                    className="w-12 h-12 rounded-xl object-cover"
                    fallbackText={passportPatient.name.slice(0, 2).toUpperCase()}
                  />
                  <div>
                    <div className="font-display font-bold text-on-surface">
                      {passportPatient.name} · {passportPatient.breed}
                    </div>
                    <div className="text-xs font-mono text-primary">
                      Chip: {passportPatient.microchip} · Tutor: {passportOwner?.fullName}
                    </div>
                  </div>
                </div>
                <select
                  value={passportPatientId}
                  onChange={(e) => setPassportPatientId(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-surface-container-low border border-surface-container text-xs font-semibold text-on-surface"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.hcCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="border border-surface-container rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-container-low text-on-surface-variant uppercase">
                    <tr>
                      <th className="py-2 px-3">Inmunógeno</th>
                      <th className="py-2 px-3">Lote</th>
                      <th className="py-2 px-3">Fecha</th>
                      <th className="py-2 px-3">Validez</th>
                      <th className="py-2 px-3">Colegiado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container tabular-nums">
                    {passportVaccines.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-4 px-3 text-center text-on-surface-variant">
                          Sin dosis vacunales asentadas en cartilla para este paciente.
                        </td>
                      </tr>
                    ) : (
                      passportVaccines.map((pv) => (
                        <tr key={pv.id}>
                          <td className="py-2.5 px-3 font-semibold text-on-surface">
                            {pv.vaccineName}
                          </td>
                          <td className="py-2.5 px-3 font-mono">{pv.batchCode}</td>
                          <td className="py-2.5 px-3">{pv.appliedDisplay}</td>
                          <td className="py-2.5 px-3 font-semibold text-primary">
                            {pv.nextBoosterDisplay}
                          </td>
                          <td className="py-2.5 px-3">
                            {pv.vetName} ({pv.vetLicense})
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPassportOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-semibold cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">print</span>
                  <span>Imprimir Cartilla Oficial</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
