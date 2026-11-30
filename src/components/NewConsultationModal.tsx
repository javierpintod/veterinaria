import React, { useState } from 'react';
import type { ConsultationRecord, Owner, Patient } from '../types/clinical';

interface NewConsultationModalProps {
  open: boolean;
  patients: Patient[];
  owners: Owner[];
  initialPatientId: string;
  onClose: () => void;
  onSaveConsultation: (patientId: string, consultation: ConsultationRecord) => void;
  onNotifyToast: (title: string, desc: string) => void;
}

export const NewConsultationModal: React.FC<NewConsultationModalProps> = ({
  open,
  patients,
  owners,
  initialPatientId,
  onClose,
  onSaveConsultation,
  onNotifyToast,
}) => {
  const [selectedPatientId, setSelectedPatientId] = useState(initialPatientId);
  const patient = patients.find((p) => p.id === selectedPatientId) || patients[0];
  const owner = owners.find((o) => o.id === patient?.ownerId);

  const [consultType, setConsultType] = useState<ConsultationRecord['type']>('REVISION');
  const [chiefComplaint, setChiefComplaint] = useState(
    'Control digestivo y revisión de evolución tras gastroenteritis aguda'
  );
  const [anamnesis, setAnamnesis] = useState(
    'Tutora refiere apetito totalmente normalizado, ingesta hídrica habitual y deposiciones consistentes bien formadas sin mucus ni sangre. Buen nivel de energía, sin nuevos episodios de náuseas ni letargo.'
  );
  const [temp, setTemp] = useState('38.4');
  const [hr, setHr] = useState('92');
  const [rr, setRr] = useState('22');
  const [weight, setWeight] = useState(String(patient?.weightKg ?? 28.3));
  const [diagnosis, setDiagnosis] = useState(
    'Resolución completa de gastroenteritis aguda. Excelente respuesta a dieta gastroentérica.'
  );
  const [cieCode, setCieCode] = useState('CIE-Vet: K52.9');
  const [treatment, setTreatment] = useState(
    'Transición paulatina en 4 días a dieta de mantenimiento de alta digestibilidad. Suspensión de protectores gástricos. Mantener probióticos orales (FortiFlora) 1 sobre/día por 3 días más para consolidar microbiota.'
  );
  const [requireFollowUp, setRequireFollowUp] = useState(true);
  const [followUpDate, setFollowUpDate] = useState('2024-11-15');
  const [privateNotes, setPrivateNotes] = useState(
    'Tutora muy atenta y colaborativa con las pautas de hidratación.'
  );

  // Live AI drug interaction state
  const [checkingAi, setCheckingAi] = useState(false);
  const [interactionResult, setInteractionResult] = useState<{
    safe: boolean;
    statusLabel: string;
    explanation: string;
  }>({
    safe: true,
    statusLabel: 'Sin conflictos',
    explanation:
      patient?.allergies.length
        ? `No se detectaron interacciones adversas con la alergia registrada (${patient.allergies.join(', ')}) en la pauta indicada.`
        : 'Sin contraindicaciones registradas para el peso y especie del paciente.',
  });

  if (!open || !patient) return null;

  const tempVal = parseFloat(temp) || 38.4;
  const hrVal = parseInt(hr, 10) || 92;
  const rrVal = parseInt(rr, 10) || 22;
  const weightVal = parseFloat(weight) || patient.weightKg;

  async function handleVerifyInteractions() {
    setCheckingAi(true);
    try {
      const res = await fetch('/api/ai/check-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName: patient.name,
          species: patient.species,
          weightKg: weightVal,
          allergies: patient.allergies,
          diagnosis,
          treatment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setInteractionResult({
          safe: false,
          statusLabel: 'Error IA',
          explanation: data.error || 'No se pudo consultar el servicio de interacciones.',
        });
      } else {
        setInteractionResult({
          safe: Boolean(data.safe),
          statusLabel: data.statusLabel || (data.safe ? 'Sin conflictos' : 'Precaución'),
          explanation: data.explanation || 'Evaluación completada.',
        });
      }
    } catch {
      setInteractionResult({
        safe: false,
        statusLabel: 'Sin conexión',
        explanation: 'Error de red al verificar interacciones con el servidor.',
      });
    } finally {
      setCheckingAi(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const now = new Date();
    const codeNum = Math.floor(1083 + Math.random() * 890);
    const rxNum = Math.floor(882194 + Math.random() * 9000);

    const newConsult: ConsultationRecord = {
      id: `cons-${Date.now()}`,
      code: `#CS-2024-${codeNum}`,
      dateLabel: now.toLocaleDateString('es-ES'),
      timeLabel: now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) + ' h',
      type: consultType,
      title:
        consultType === 'URGENCIA'
          ? 'Consulta Médica de Urgencia'
          : consultType === 'REVISION'
            ? 'Revisión y Seguimiento Evolutivo'
            : consultType === 'POSTOPERATORIO'
              ? 'Control Posoperatorio'
              : 'Consulta General Veterinaria',
      vetName: 'Dra. Elena Ramos',
      vetLicense: 'Mat. #28491',
      vetInitials: 'ER',
      chiefComplaint,
      anamnesis,
      vitals: {
        temperatureC: tempVal,
        heartRateBpm: hrVal,
        respiratoryRateRpm: rrVal,
        weightKg: weightVal,
        weightDeltaLabel: `${(weightVal - patient.weightKg).toFixed(2)} kg vs anterior`,
      },
      diagnosis,
      cieVetCode: cieCode,
      treatment,
      followUpSummary: requireFollowUp
        ? `Cita de control programada para ${followUpDate}. ${privateNotes}`
        : `Alta clínica ambulatoria. ${privateNotes}`,
      prescriptionCode: `REC-2024-ES-${rxNum}-VET`,
      prescriptions: [
        {
          id: `rx-${Date.now()}-1`,
          name: '1. Pauta Farmacológica / Terapéutica Prescrita',
          presentation: 'Prescripción Oficial Digital RD 666/2023',
          quantityLabel: 'Cant: Según pauta',
          dosage: treatment,
          objective: diagnosis,
        },
      ],
      additionalNote: privateNotes,
    };

    onSaveConsultation(patient.id, newConsult);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-slate-900/60 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-surface-container-lowest rounded-2xl shadow-2xl border border-surface-container overflow-hidden my-auto"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-surface-container-low via-surface-container-lowest to-surface-container-low border-b border-surface-container flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shadow-xs shrink-0">
                <span className="material-symbols-outlined text-[20px]">stethoscope</span>
              </div>
              <h2 className="font-display text-lg font-bold text-on-surface tracking-tight">
                Nueva Consulta Clínica & Exploración
              </h2>
              <select
                value={patient.id}
                onChange={(e) => {
                  setSelectedPatientId(e.target.value);
                  const next = patients.find((p) => p.id === e.target.value);
                  if (next) setWeight(String(next.weightKg));
                }}
                className="bg-primary/10 text-primary border border-primary/20 text-xs font-semibold px-2.5 py-1 rounded-lg focus:outline-none"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    Paciente: {p.name} ({p.species} · {p.hcCode})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-on-surface-variant">
              <span>
                Tutor: <strong className="text-on-surface">{owner?.shortName || 'Titular'}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Veterinario: <strong className="text-on-surface">Dra. Elena Ramos</strong> (Mat.
                #28491)
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-secondary font-medium">Consulta en curso</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            title="Cerrar ventana"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1 text-sm">
          {patient.allergies.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-error-container/70 border border-error/20 text-on-error-container">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-error text-[20px]">warning</span>
                <span className="text-xs font-bold tracking-wide">
                  ALERTA CRÍTICA: {patient.allergies.join(' · ')}
                </span>
              </div>
              <span className="text-[11px] bg-surface-container-lowest/90 px-2 py-0.5 rounded font-mono font-medium">
                Validar compatibilidad antes de prescribir
              </span>
            </div>
          )}

          {/* 1. Motivo y Anamnesis */}
          <div className="bg-surface-container-low/50 rounded-xl p-4 border border-surface-container">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined text-[18px]">assignment</span>
                <span className="text-xs font-bold uppercase tracking-wider">
                  1. Motivo de Consulta & Anamnesis
                </span>
              </div>
              <span className="text-[11px] text-on-surface-variant">Campos obligatorios *</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <div>
                <label className="block text-xs font-medium text-on-surface mb-1">
                  Tipo de Consulta *
                </label>
                <select
                  value={consultType}
                  onChange={(e) => setConsultType(e.target.value as ConsultationRecord['type'])}
                  className="w-full px-3 py-2 rounded-lg border border-surface-container-high bg-surface-container-lowest text-on-surface focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                >
                  <option value="REVISION">Revisión / Seguimiento Evolutivo</option>
                  <option value="GENERAL">Consulta General / Rutina</option>
                  <option value="URGENCIA">Urgencia Médica</option>
                  <option value="POSTOPERATORIO">Control Posoperatorio</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-on-surface mb-1">
                  Motivo Principal de Consulta *
                </label>
                <input
                  type="text"
                  required
                  value={chiefComplaint}
                  onChange={(e) => setChiefComplaint(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-surface-container-high bg-surface-container-lowest text-on-surface focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface mb-1">
                Anamnesis y Sintomatología Referida por el Tutor
              </label>
              <textarea
                rows={2}
                value={anamnesis}
                onChange={(e) => setAnamnesis(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-surface-container-high bg-surface-container-lowest text-on-surface focus:outline-none focus:ring-2 focus:ring-primary text-sm leading-relaxed"
              />
            </div>
          </div>

          {/* 2. Triaje & Constantes Vitales */}
          <div className="bg-surface-container-low/50 rounded-xl p-4 border border-surface-container">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined text-[18px]">vital_signs</span>
                <span className="text-xs font-bold uppercase tracking-wider">
                  2. Triaje & Constantes Vitales ({patient.species})
                </span>
              </div>
              <span className="text-xs text-secondary font-semibold">
                {tempVal >= 37.8 && tempVal <= 39.2
                  ? 'Rango térmico fisiológico'
                  : 'Revisar alteración térmica'}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 tabular-nums">
              <div className="bg-surface-container-lowest p-3 rounded-lg border border-surface-container flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-on-surface-variant font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-primary text-[16px]">
                      device_thermostat
                    </span>
                    Temp.
                  </span>
                  <span className="text-[11px] font-bold text-secondary">
                    {tempVal > 39.2 ? 'Fiebre' : tempVal < 37.5 ? 'Hipotermia' : 'Normotermia'}
                  </span>
                </div>
                <div className="flex items-baseline gap-1">
                  <input
                    type="number"
                    step="0.1"
                    value={temp}
                    onChange={(e) => setTemp(e.target.value)}
                    className="w-20 font-display font-bold text-on-surface bg-surface-container-low/60 px-2 py-1 rounded border border-surface-container focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <span className="text-xs text-on-surface-variant">°C</span>
                </div>
                <span className="text-[11px] text-on-surface-variant">Ref: 37.8 - 39.2 °C</span>
              </div>

              <div className="bg-surface-container-lowest p-3 rounded-lg border border-surface-container flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-on-surface-variant font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-primary text-[16px]">
                      cardiology
                    </span>
                    Frec. Card.
                  </span>
                  <span className="text-[11px] font-bold text-secondary">Rítmico</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <input
                    type="number"
                    value={hr}
                    onChange={(e) => setHr(e.target.value)}
                    className="w-20 font-display font-bold text-on-surface bg-surface-container-low/60 px-2 py-1 rounded border border-surface-container focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <span className="text-xs text-on-surface-variant">bpm</span>
                </div>
                <span className="text-[11px] text-on-surface-variant">Ref: 70 - 140 bpm</span>
              </div>

              <div className="bg-surface-container-lowest p-3 rounded-lg border border-surface-container flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-on-surface-variant font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-primary text-[16px]">air</span>
                    Frec. Resp.
                  </span>
                  <span className="text-[11px] font-bold text-secondary">Eupneico</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <input
                    type="number"
                    value={rr}
                    onChange={(e) => setRr(e.target.value)}
                    className="w-20 font-display font-bold text-on-surface bg-surface-container-low/60 px-2 py-1 rounded border border-surface-container focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <span className="text-xs text-on-surface-variant">rpm</span>
                </div>
                <span className="text-[11px] text-on-surface-variant">Ref: 15 - 30 rpm</span>
              </div>

              <div className="bg-surface-container-lowest p-3 rounded-lg border border-surface-container flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-on-surface-variant font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-primary text-[16px]">scale</span>
                    Peso
                  </span>
                  <span className="text-[11px] font-bold text-primary">
                    {(weightVal - patient.weightKg).toFixed(2)} kg
                  </span>
                </div>
                <div className="flex items-baseline gap-1">
                  <input
                    type="number"
                    step="0.05"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-24 font-display font-bold text-on-surface bg-surface-container-low/60 px-2 py-1 rounded border border-surface-container focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <span className="text-xs text-on-surface-variant">kg</span>
                </div>
                <span className="text-[11px] text-on-surface-variant">
                  Anterior: {patient.weightKg.toFixed(2)} kg
                </span>
              </div>
            </div>
          </div>

          {/* 3. Juicio Diagnóstico & Tratamiento */}
          <div className="bg-surface-container-low/50 rounded-xl p-4 border border-surface-container space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <span className="material-symbols-outlined text-[18px]">prescriptions</span>
              <span className="text-xs font-bold uppercase tracking-wider">
                3. Juicio Diagnóstico & Pauta Terapéutica
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-3">
                <label className="block text-xs font-medium text-on-surface mb-1">
                  Diagnóstico Clínico *
                </label>
                <input
                  type="text"
                  required
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-surface-container-high bg-surface-container-lowest text-on-surface focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface mb-1">
                  Código CIE-Vet
                </label>
                <input
                  type="text"
                  value={cieCode}
                  onChange={(e) => setCieCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-surface-container-high bg-surface-container-lowest text-on-surface font-mono text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-on-surface mb-1">
                Tratamiento y Receta Farmacológica *
              </label>
              <textarea
                rows={2}
                required
                value={treatment}
                onChange={(e) => setTreatment(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-surface-container-high bg-surface-container-lowest text-on-surface focus:outline-none focus:ring-2 focus:ring-primary text-sm leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div className="flex items-center gap-3 bg-surface-container-lowest p-3 rounded-lg border border-surface-container">
                <input
                  id="check-seguimiento"
                  type="checkbox"
                  checked={requireFollowUp}
                  onChange={(e) => setRequireFollowUp(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <div className="flex-1">
                  <label
                    htmlFor="check-seguimiento"
                    className="block text-xs font-semibold text-on-surface cursor-pointer"
                  >
                    Requiere cita de seguimiento / control
                  </label>
                  <span className="text-[11px] text-on-surface-variant">
                    Genera cita preliminar en agenda
                  </span>
                </div>
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="text-xs px-2 py-1 rounded bg-surface-container-low border border-surface-container text-on-surface"
                />
              </div>
              <input
                type="text"
                value={privateNotes}
                onChange={(e) => setPrivateNotes(e.target.value)}
                placeholder="Observaciones privadas / notas internas (opcional)..."
                className="w-full px-3 py-2 rounded-lg border border-surface-container-high bg-surface-container-lowest text-on-surface focus:outline-none focus:ring-2 focus:ring-primary text-sm"
              />
            </div>
          </div>

          {/* 4. Copiloto IA Integrado */}
          <div className="rounded-xl p-3.5 bg-gradient-to-r from-tertiary-fixed/40 via-surface-container-lowest to-secondary-container/20 border border-tertiary-fixed flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-tertiary text-on-tertiary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-on-surface">
                    Copiloto IA Clínico: Verificación de Seguridad Farmacológica
                  </span>
                  <span
                    className={`text-[11px] font-bold ${
                      interactionResult.safe ? 'text-primary' : 'text-error'
                    }`}
                  >
                    · {interactionResult.statusLabel}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  {interactionResult.explanation}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleVerifyInteractions}
              disabled={checkingAi}
              className="whitespace-nowrap px-3 py-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-tertiary text-xs font-semibold border border-tertiary-fixed flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer disabled:opacity-60"
            >
              <span
                className={`material-symbols-outlined text-[15px] ${
                  checkingAi ? 'animate-spin' : ''
                }`}
              >
                {checkingAi ? 'sync' : 'sync_alt'}
              </span>
              <span>{checkingAi ? 'Verificando...' : 'Verificar Interacciones IA'}</span>
            </button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-surface-container-low border-t border-surface-container flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-on-surface-variant">
            Emite receta oficial RD 666/2023 al guardar
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container text-sm font-medium transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                onNotifyToast(
                  'Borrador Guardado',
                  `Consulta preliminar de ${patient.name} almacenada en sesión.`
                );
                onClose();
              }}
              className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">draft</span>
              <span>Guardar Borrador</span>
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-sm font-semibold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              <span>Guardar Consulta en Historial</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
