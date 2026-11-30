export type AppRoute =
  | 'dashboard'
  | 'ficha-clinica'
  | 'vacunacion'
  | 'directorio'
  | 'facturacion'
  | 'confirmacion-receta';

export type TriageLevel = 't1' | 't2' | 't3';

export type QueueStatus = 'en-consulta' | 'en-espera' | 'proximo' | 'finalizada';

export interface VitalSigns {
  temperatureC: number;
  heartRateBpm: number;
  respiratoryRateRpm: number;
  weightKg: number;
  weightDeltaLabel?: string;
}

export interface PrescriptionItem {
  id: string;
  name: string;
  presentation: string;
  quantityLabel: string;
  dosage: string;
  objective: string;
}

export interface ConsultationRecord {
  id: string;
  code: string;
  dateLabel: string;
  timeLabel: string;
  type: 'URGENCIA' | 'REVISION' | 'GENERAL' | 'POSTOPERATORIO';
  title: string;
  vetName: string;
  vetLicense: string;
  vetInitials: string;
  chiefComplaint: string;
  anamnesis: string;
  vitals: VitalSigns;
  diagnosis: string;
  cieVetCode: string;
  treatment: string;
  followUpSummary: string;
  prescriptionCode?: string;
  prescriptions?: PrescriptionItem[];
  additionalNote?: string;
}

export interface LabResult {
  id: string;
  date: string;
  panelName: string;
  labName: string;
  status: 'Normal' | 'Observación';
  findings: string;
  metrics: { label: string; value: string; range: string; flag?: 'normal' | 'high' | 'low' }[];
}

export interface PatientAiSummary {
  updatedAgo: string;
  providerLabel: string;
  consolidatedStatus: string;
  relevantDiagnoses: { title: string; status: string; detail: string }[];
  alerts: { title: string; detail: string; severity: 'warning' | 'danger' }[];
  recommendations: string[];
}

export interface Patient {
  id: string;
  hcCode: string;
  name: string;
  species: 'Canino' | 'Felino' | 'Exótico';
  speciesKey: 'canine' | 'feline' | 'exotic';
  breed: string;
  sex: 'Macho' | 'Hembra';
  neutered: boolean;
  ageLabel: string;
  birthDate: string;
  weightKg: number;
  microchip: string;
  ownerId: string;
  photoUrl: string;
  allergies: string[];
  insurancePolicy?: string;
  planName?: string;
  statusLabel: string;
  aiSummary: PatientAiSummary;
  consultations: ConsultationRecord[];
  labs: LabResult[];
}

export interface OwnerActivity {
  id: string;
  title: string;
  petName: string;
  dateLabel: string;
  vetName: string;
  invoiceCode: string;
  amountEur: number;
  status: 'Pagado' | 'Pendiente';
  icon: 'medical_services' | 'vaccines';
}

export interface Owner {
  id: string;
  clientCode: string;
  fullName: string;
  shortName: string;
  dni: string;
  phone: string;
  email: string;
  address: string;
  cityShort: string;
  memberSince: string;
  avatarUrl: string;
  verified: boolean;
  status: 'Activo' | 'Vacuna Vencida' | 'Inactivo';
  hasPendingAppointment: boolean;
  lastVisit: string;
  gdprSigned: boolean;
  authorizationsNote: string;
  activities: OwnerActivity[];
}

export interface WaitingQueueItem {
  id: string;
  patientId: string;
  patientName: string;
  breedAge: string;
  photoUrl: string;
  status: QueueStatus;
  boxLabel?: string;
  waitMinutes?: number;
  scheduledTime?: string;
  turnNumber?: string;
  reason: string;
  ownerName: string;
  vetName?: string;
  hasAiSuggestion?: boolean;
  triageLevel: TriageLevel;
}

export interface VaccineRecord {
  id: string;
  patientId: string;
  patientName: string;
  speciesKey: 'canine' | 'feline' | 'exotic';
  speciesBreedWeight: string;
  photoUrl: string;
  ownerName: string;
  ownerPhone: string;
  vaccineName: string;
  antigenKey: 'rabia' | 'polivalente' | 'leucemia' | 'tos';
  labProduct: string;
  batchCode: string;
  route: string;
  appliedDate: string;
  appliedDisplay: string;
  appliedSubLabel: string;
  nextBoosterDate: string;
  nextBoosterDisplay: string;
  status: 'expiring_soon' | 'up_to_date' | 'expired';
  statusBadgeText: string;
  vetName: string;
  vetLicense: string;
  reminderSent: boolean;
  notes?: string;
}

export interface InvoiceLineItem {
  id: string;
  icon: 'stethoscope' | 'medication' | 'nutrition' | 'vaccines';
  title: string;
  subtitle: string;
  quantity: number;
  unitBaseEur: number;
  ivaPercent: 10 | 21;
}

export interface ClinicNotification {
  id: string;
  title: string;
  description: string;
  timeAgo: string;
  severity: 'error' | 'warning' | 'info';
  targetRoute: AppRoute;
  read: boolean;
}
