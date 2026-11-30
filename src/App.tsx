import { useMemo, useState } from 'react';
import {
  INITIAL_INVOICE_ITEMS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OWNERS,
  INITIAL_PATIENTS,
  INITIAL_QUEUE,
  INITIAL_VACCINES,
} from './data/initialData';
import type {
  AppRoute,
  ClinicNotification,
  ConsultationRecord,
  InvoiceLineItem,
  Owner,
  Patient,
  TriageLevel,
  VaccineRecord,
  WaitingQueueItem,
} from './types/clinical';
import { AppShell } from './components/AppShell';
import { AiCopilotDrawer } from './components/AiCopilotDrawer';
import { NewConsultationModal } from './components/NewConsultationModal';
import { DashboardView } from './views/DashboardView';
import { ClinicalRecordView } from './views/ClinicalRecordView';
import { PrescriptionConfirmationView } from './views/PrescriptionConfirmationView';
import { VaccinationView } from './views/VaccinationView';
import { OwnersDirectoryView } from './views/OwnersDirectoryView';
import { BillingView } from './views/BillingView';

export default function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>('dashboard');

  // Core clinical state
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [owners, setOwners] = useState<Owner[]>(INITIAL_OWNERS);
  const [queue, setQueue] = useState<WaitingQueueItem[]>(INITIAL_QUEUE);
  const [vaccines, setVaccines] = useState<VaccineRecord[]>(INITIAL_VACCINES);
  const [invoiceItems, setInvoiceItems] = useState<InvoiceLineItem[]>(INITIAL_INVOICE_ITEMS);
  const [notifications, setNotifications] = useState<ClinicNotification[]>(INITIAL_NOTIFICATIONS);

  // Selection state
  const [activePatientId, setActivePatientId] = useState<string>('pet-rocky');
  const [activeOwnerId, setActiveOwnerId] = useState<string>('owner-laura');
  const [selectedConsultationId, setSelectedConsultationId] = useState<string>('cons-rocky-1');

  // Modals & drawers
  const [consultModalOpen, setConsultModalOpen] = useState(false);
  const [consultModalPatientId, setConsultModalPatientId] = useState<string>('pet-rocky');
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [vaccineSlideOverOpen, setVaccineSlideOverOpen] = useState(false);
  const [vaccinePreselectedPatientId, setVaccinePreselectedPatientId] = useState<string>('pet-rocky');

  // Toast feedback
  const [toast, setToast] = useState<{ title: string; desc: string } | null>(null);

  function showToast(title: string, desc: string) {
    setToast({ title, desc });
    setTimeout(() => {
      setToast((curr) => (curr?.title === title ? null : curr));
    }, 3800);
  }

  const activePatient = useMemo(
    () => patients.find((p) => p.id === activePatientId) || patients[0],
    [patients, activePatientId]
  );

  const activeOwner = useMemo(
    () => owners.find((o) => o.id === activePatient?.ownerId),
    [owners, activePatient?.ownerId]
  );

  const activeConsultation: ConsultationRecord = useMemo(() => {
    const found = activePatient.consultations.find((c) => c.id === selectedConsultationId);
    if (found) return found;
    if (activePatient.consultations.length > 0) return activePatient.consultations[0];
    return {
      id: 'cons-default',
      code: '#CS-2024-1082',
      dateLabel: new Date().toLocaleDateString('es-ES'),
      timeLabel: '12:00 h',
      type: 'GENERAL',
      title: 'Consulta Clínica Ambulatoria',
      vetName: 'Dra. Elena Ramos',
      vetLicense: 'Mat. #28491',
      vetInitials: 'ER',
      chiefComplaint: 'Valoración clínica general.',
      anamnesis: 'Paciente estable en revisión preventiva.',
      vitals: {
        temperatureC: 38.5,
        heartRateBpm: 94,
        respiratoryRateRpm: 22,
        weightKg: activePatient.weightKg,
      },
      diagnosis: 'Apto sin hallazgos agudos.',
      cieVetCode: 'CIE-Vet: Z00.0',
      treatment: 'Control nutricional y pauta preventiva habitual.',
      followUpSummary: 'Revisión semestral programada.',
      prescriptionCode: 'REC-2024-ES-882193-VET',
    };
  }, [activePatient, selectedConsultationId]);

  function handleCallToBox(queueId: string) {
    const target = queue.find((q) => q.id === queueId);
    setQueue((prev) =>
      prev.map((item) =>
        item.id === queueId
          ? {
              ...item,
              status: 'en-consulta',
              boxLabel: 'En Consulta • Box 1',
              vetName: 'Dra. Elena Ramos',
            }
          : item
      )
    );
    if (target) {
      setActivePatientId(target.patientId);
      showToast(
        `${target.patientName} llamado a Box 1`,
        `Notificación enviada a sala de espera para ${target.ownerName}.`
      );
    }
  }

  function handleViewPatient(patientId: string) {
    setActivePatientId(patientId);
    const p = patients.find((item) => item.id === patientId);
    if (p) {
      setActiveOwnerId(p.ownerId);
    }
    setActiveRoute('ficha-clinica');
  }

  function handleOpenConsultForPatient(patientId: string) {
    setActivePatientId(patientId);
    setConsultModalPatientId(patientId);
    setConsultModalOpen(true);
  }

  function handleQuickRegisterConsult(payload: {
    identifier: string;
    species: 'canine' | 'feline' | 'exotic';
    triageLevel: TriageLevel;
    complaint: string;
  }) {
    const matched = patients.find((p) =>
      p.name.toLowerCase().includes(payload.identifier.trim().toLowerCase()) ||
      p.microchip.includes(payload.identifier.trim())
    );
    const newItem: WaitingQueueItem = {
      id: `q-${Date.now()}`,
      patientId: matched?.id || 'pet-rocky',
      patientName: matched?.name || payload.identifier.trim(),
      breedAge: matched
        ? `${matched.breed} • ${matched.ageLabel}`
        : payload.species === 'canine'
          ? 'Canino • Triaje Express'
          : payload.species === 'feline'
            ? 'Felino • Triaje Express'
            : 'Exótico • Triaje Express',
      photoUrl: matched?.photoUrl || '',
      status: 'en-espera',
      waitMinutes: 1,
      turnNumber: `Turno #0${queue.length + 3}`,
      reason: payload.complaint,
      ownerName: matched
        ? owners.find((o) => o.id === matched.ownerId)?.shortName || 'Tutor'
        : 'Recepción Directa',
      triageLevel: payload.triageLevel,
    };
    setQueue((prev) => [...prev, newItem]);
    showToast(
      'Ingreso Rápido Registrado',
      `${newItem.patientName} añadido a sala de espera (${newItem.turnNumber}).`
    );
  }

  function handleSaveConsultation(patientId: string, newConsult: ConsultationRecord) {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              weightKg: newConsult.vitals.weightKg,
              consultations: [newConsult, ...p.consultations],
            }
          : p
      )
    );
    setActivePatientId(patientId);
    setSelectedConsultationId(newConsult.id);
    setConsultModalOpen(false);
    setActiveRoute('confirmacion-receta');
    showToast(
      'Consulta Guardada y Homologada',
      `Receta oficial ${newConsult.prescriptionCode} emitida correctamente.`
    );
  }

  function handleUpdatePatientSummary(patientId: string, summary: Patient['aiSummary']) {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, aiSummary: summary } : p))
    );
  }

  function handleUpdatePatientWeight(patientId: string, weightKg: number) {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, weightKg } : p))
    );
  }

  function handleAddVaccine(record: VaccineRecord) {
    setVaccines((prev) => [record, ...prev]);
  }

  function handleMarkReminderSent(vaccineId: string) {
    setVaccines((prev) =>
      prev.map((v) => (v.id === vaccineId ? { ...v, reminderSent: true } : v))
    );
  }

  function handleApplyVaccineFromPatient(patientId: string) {
    setVaccinePreselectedPatientId(patientId);
    setVaccineSlideOverOpen(true);
    setActiveRoute('vacunacion');
  }

  return (
    <>
      <AppShell
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
        onOpenNewConsultation={() => {
          setConsultModalPatientId(activePatient.id);
          setConsultModalOpen(true);
        }}
        onOpenCopilot={() => setCopilotOpen(true)}
        patients={patients}
        owners={owners}
        onSelectPatient={handleViewPatient}
        onSelectOwner={(ownerId) => setActiveOwnerId(ownerId)}
        notifications={notifications}
        onMarkNotificationRead={(id) =>
          setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
        }
      >
        {activeRoute === 'dashboard' && (
          <DashboardView
            queue={queue}
            onCallToBox={handleCallToBox}
            onViewPatient={handleViewPatient}
            onOpenVitalsForPatient={handleOpenConsultForPatient}
            onQuickRegisterConsult={handleQuickRegisterConsult}
            onNavigate={setActiveRoute}
            onNotifyToast={showToast}
          />
        )}

        {activeRoute === 'ficha-clinica' && (
          <ClinicalRecordView
            patients={patients}
            activePatient={activePatient}
            owner={activeOwner}
            vaccines={vaccines}
            onSelectPatient={setActivePatientId}
            onStartConsultation={handleOpenConsultForPatient}
            onApplyVaccine={handleApplyVaccineFromPatient}
            onViewPrescription={(cons) => {
              setSelectedConsultationId(cons.id);
              setActiveRoute('confirmacion-receta');
            }}
            onNavigate={setActiveRoute}
            onUpdatePatientSummary={handleUpdatePatientSummary}
            onUpdatePatientWeight={handleUpdatePatientWeight}
            onNotifyToast={showToast}
            onOpenAuditCopilot={() => setCopilotOpen(true)}
          />
        )}

        {activeRoute === 'confirmacion-receta' && (
          <PrescriptionConfirmationView
            patient={activePatient}
            owner={activeOwner}
            consultation={activeConsultation}
            onBackToPatient={() => setActiveRoute('ficha-clinica')}
            onNewConsultation={() => {
              setConsultModalPatientId(activePatient.id);
              setConsultModalOpen(true);
            }}
            onGoToBilling={() => setActiveRoute('facturacion')}
            onNextWaitingPatient={() => handleViewPatient('pet-luna')}
            onNavigate={setActiveRoute}
            onNotifyToast={showToast}
          />
        )}

        {activeRoute === 'vacunacion' && (
          <VaccinationView
            vaccines={vaccines}
            patients={patients}
            owners={owners}
            externalOpenModal={vaccineSlideOverOpen}
            externalPatientId={vaccinePreselectedPatientId}
            onCloseExternalModal={() => setVaccineSlideOverOpen(false)}
            onAddVaccine={handleAddVaccine}
            onMarkReminderSent={handleMarkReminderSent}
            onViewPatient={handleViewPatient}
            onNotifyToast={showToast}
          />
        )}

        {activeRoute === 'directorio' && (
          <OwnersDirectoryView
            owners={owners}
            patients={patients}
            activeOwnerId={activeOwnerId}
            onSelectOwner={setActiveOwnerId}
            onAddOwner={(o) => setOwners((prev) => [o, ...prev])}
            onUpdateOwner={(updated) =>
              setOwners((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
            }
            onAddPet={(newPet) => setPatients((prev) => [...prev, newPet])}
            onViewPatient={handleViewPatient}
            onStartConsultation={handleOpenConsultForPatient}
            onNavigate={setActiveRoute}
            onNotifyToast={showToast}
          />
        )}

        {activeRoute === 'facturacion' && (
          <BillingView
            patients={patients}
            owners={owners}
            activePatient={activePatient}
            invoiceItems={invoiceItems}
            onSelectPatient={setActivePatientId}
            onUpdateInvoiceItems={setInvoiceItems}
            onViewPatient={handleViewPatient}
            onNextPatient={() => handleViewPatient('pet-luna')}
            onNotifyToast={showToast}
          />
        )}
      </AppShell>

      <NewConsultationModal
        key={consultModalPatientId + (consultModalOpen ? '-open' : '-closed')}
        open={consultModalOpen}
        patients={patients}
        owners={owners}
        initialPatientId={consultModalPatientId}
        onClose={() => setConsultModalOpen(false)}
        onSaveConsultation={handleSaveConsultation}
        onNotifyToast={showToast}
      />

      <AiCopilotDrawer
        open={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        activePatient={activePatient}
      />

      {/* Global Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-container-lowest text-on-surface shadow-2xl border border-primary/30 max-w-sm">
          <div className="w-8 h-8 rounded-full bg-secondary-fixed text-secondary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]">done_all</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs sm:text-sm font-bold text-on-surface truncate">
              {toast.title}
            </span>
            <span className="text-xs text-on-surface-variant leading-snug">{toast.desc}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-on-surface-variant hover:text-on-surface p-0.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}
    </>
  );
}
