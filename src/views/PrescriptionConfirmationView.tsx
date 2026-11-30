import React, { useState } from 'react';
import type { AppRoute, ConsultationRecord, Owner, Patient } from '../types/clinical';

interface PrescriptionConfirmationViewProps {
  patient: Patient;
  owner: Owner | undefined;
  consultation: ConsultationRecord;
  onBackToPatient: () => void;
  onNewConsultation: () => void;
  onGoToBilling: () => void;
  onNextWaitingPatient: () => void;
  onNavigate: (route: AppRoute) => void;
  onNotifyToast: (title: string, desc: string) => void;
}

export const PrescriptionConfirmationView: React.FC<PrescriptionConfirmationViewProps> = ({
  patient,
  owner,
  consultation,
  onBackToPatient,
  onNewConsultation,
  onGoToBilling,
  onNextWaitingPatient,
  onNotifyToast,
}) => {
  const [downloadMsg, setDownloadMsg] = useState(false);
  const [whatsappSent, setWhatsappSent] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [printerTarget, setPrinterTarget] = useState('p1');
  const [attachPdf, setAttachPdf] = useState(true);
  const [includeDietGuide, setIncludeDietGuide] = useState(true);

  const rxCode = consultation.prescriptionCode || 'REC-2024-ES-882193-VET';
  const prescriptions =
    consultation.prescriptions && consultation.prescriptions.length > 0
      ? consultation.prescriptions
      : [
          {
            id: 'rx-fallback',
            name: '1. Pauta Terapéutica Prescrita',
            presentation: 'Dispensación Oficial Veterinaria',
            quantityLabel: 'Cant: 1 unidad',
            dosage: consultation.treatment,
            objective: consultation.diagnosis,
          },
        ];

  function handleDownloadOfficialDocument() {
    const content = [
      'VETCARE PRO HOSPITAL CLÍNICO VETERINARIO',
      `RECETA OFICIAL VETERINARIA: ${rxCode}`,
      `Consulta: ${consultation.code} · Fecha: ${consultation.dateLabel} ${consultation.timeLabel}`,
      `Facultativo: ${consultation.vetName} (${consultation.vetLicense})`,
      `Paciente: ${patient.name} (${patient.species} · ${patient.breed} · Chip ${patient.microchip})`,
      `Tutor: ${owner?.fullName || 'Laura Gómez'} · DNI ${owner?.dni || '45892147X'}`,
      `Diagnóstico (${consultation.cieVetCode}): ${consultation.diagnosis}`,
      '',
      'PRESCRIPCIÓN (Rp.):',
      ...prescriptions.map((rx) => `- ${rx.name}: ${rx.dosage}`),
      '',
      'Firma Electrónica Avanzada ACAVET/FNMT · RD 666/2023',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rxCode}_${patient.name}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    setDownloadMsg(true);
    setTimeout(() => setDownloadMsg(false), 4000);
  }

  return (
    <div className="flex flex-col w-full">
      {/* Dynamic Success Notification Anchor Strip */}
      <div className="no-print w-full bg-primary text-on-primary px-4 sm:px-8 py-4 shadow-sm">
        <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-surface-container-lowest/20 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[26px] text-primary-fixed">
                verified
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-on-primary">
                  Consulta Registrada con Éxito en Historial Clínico
                </h1>
                <span className="font-mono text-xs font-bold text-primary-fixed">
                  {consultation.code}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-primary-fixed-dim">
                {patient.name} ({patient.hcCode}) · {patient.species} {patient.breed} · Registro
                médico consolidado y receta oficial RD 666/2023 homologada.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onBackToPatient}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-lowest/15 hover:bg-surface-container-lowest/25 text-on-primary text-xs sm:text-sm font-semibold transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">folder_shared</span>
              <span>Ver Ficha de {patient.name}</span>
            </button>
            <button
              type="button"
              onClick={onGoToBilling}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary-fixed text-on-primary-fixed text-xs sm:text-sm font-bold shadow-xs hover:brightness-105 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">point_of_sale</span>
              <span>Cobrar Consulta & Farmacia</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Canvas Content Area */}
      <div className="w-full px-4 sm:px-8 py-6 flex flex-col gap-6 max-w-[1600px] mx-auto">
        <div className="no-print flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-tertiary font-bold uppercase tracking-wider">
                Firma Electrónica Criptográfica Activa
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-on-surface-variant">RD 666/2023 Prescripción Oficial</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
              Emisión de Receta Oficial & Certificación Digital
            </h2>
            <p className="text-sm text-on-surface-variant">
              Documento timbrado generado con identificador unívoco nacional para dispensación en
              farmacias comunitarias y centros veterinarios.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-on-surface bg-surface-container-lowest px-3 py-2 rounded-lg border border-surface-container">
              Validación ACAVET: <strong className="text-primary">OK</strong>
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 bg-primary text-on-primary px-4 py-2 rounded-lg hover:bg-primary-container shadow-xs transition-all text-sm font-semibold cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">print</span>
              <span>Impresión Rápida</span>
            </button>
          </div>
        </div>

        {/* Split Screen: Left A4 Sheet vs Right Multichannel Actions */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT: Official Interactive A4 Prescription Preview */}
          <div className="xl:col-span-7 flex flex-col gap-3">
            <div className="no-print flex items-center justify-between px-1 text-xs text-on-surface-variant">
              <div className="flex items-center gap-1.5 font-medium">
                <span className="material-symbols-outlined text-primary text-[18px]">
                  picture_as_pdf
                </span>
                <span>Vista Previa de Documento Auténtico (A4 Médico)</span>
              </div>
              <span className="font-mono">Página 1 de 1 · Formato Colegial Estándar</span>
            </div>

            <div className="print-area w-full bg-surface-container-lowest rounded-2xl shadow-lg border border-surface-container p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
              <div className="flex flex-col gap-5 relative z-10">
                {/* Official Letterhead */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-surface-container">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-on-primary shadow-sm shrink-0">
                      <span className="material-symbols-outlined text-[28px]">medication</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-display text-lg font-bold tracking-tight text-primary leading-tight">
                        VetCare Pro Hospital Clínico
                      </span>
                      <span className="text-xs text-on-surface-variant">
                        Servicio de Medicina Interna & Cuidados Digestivos
                      </span>
                      <span className="text-[11px] text-outline font-mono">
                        Registro Sanitario Autonómico: CS-MAD-99124
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end sm:text-right bg-surface-container-low/70 p-3 rounded-xl">
                    <span className="text-[11px] text-secondary uppercase font-bold tracking-wider">
                      Receta Oficial Veterinaria
                    </span>
                    <span className="font-mono font-bold text-on-surface text-sm">{rxCode}</span>
                    <span className="text-[11px] text-on-surface-variant mt-0.5 tabular-nums">
                      Emisión: <strong className="text-on-surface">{consultation.dateLabel}</strong>
                    </span>
                    <span className="text-[11px] text-error font-medium">
                      Dispensación única válida 10 días
                    </span>
                  </div>
                </div>

                {/* Prescriber & Patient Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-surface-container-low/50 rounded-xl p-3.5 flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase text-primary tracking-wider">
                        1. Veterinario Prescriptor
                      </span>
                      <span className="material-symbols-outlined text-[16px] text-primary">
                        clinical_notes
                      </span>
                    </div>
                    <span className="text-sm font-bold text-on-surface">
                      {consultation.vetName}
                    </span>
                    <div className="text-xs text-on-surface-variant leading-snug">
                      Colegiado Oficial de Veterinarios de Madrid (COLVEMA)
                      <br />
                      <strong className="text-on-surface">{consultation.vetLicense}</strong> · C/
                      Príncipe de Vergara 124, Madrid
                    </div>
                  </div>

                  <div className="bg-surface-container-low/50 rounded-xl p-3.5 flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase text-primary tracking-wider">
                        2. Paciente & Tutor Titular
                      </span>
                      <span className="material-symbols-outlined text-[16px] text-primary">
                        pets
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm font-bold text-on-surface">
                        {patient.name}{' '}
                        <span className="font-normal text-on-surface-variant">
                          ({patient.species} · {patient.breed})
                        </span>
                      </span>
                      <span className="font-mono text-primary font-bold text-xs tabular-nums">
                        {consultation.vitals.weightKg.toFixed(2)} kg
                      </span>
                    </div>
                    <div className="text-xs text-on-surface-variant leading-snug">
                      Microchip: <span className="font-mono text-on-surface">{patient.microchip}</span>
                      <br />
                      Tutor: <strong className="text-on-surface">{owner?.fullName || 'Laura Gómez'}</strong> ·
                      DNI {owner?.dni || '45892147X'}
                    </div>
                  </div>
                </div>

                {/* Diagnosis Row */}
                <div className="bg-secondary/5 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-on-surface font-medium">
                    <span className="material-symbols-outlined text-secondary text-[18px]">
                      verified_user
                    </span>
                    <span>
                      Diagnóstico Justificativo:{' '}
                      <strong className="text-primary">{consultation.diagnosis}</strong>
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-bold bg-surface-container-lowest text-secondary px-2 py-0.5 rounded">
                    {consultation.cieVetCode}
                  </span>
                </div>

                {/* Prescription Details (Rp.) */}
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider">
                    <span className="material-symbols-outlined text-[18px]">prescriptions</span>
                    <span>3. Prescripción Médica y Posología (Rp.)</span>
                  </div>

                  {prescriptions.map((rx) => (
                    <div
                      key={rx.id}
                      className="bg-surface-container-low/60 rounded-xl p-3.5 flex flex-col gap-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-on-surface">{rx.name}</span>
                        <span className="text-xs font-semibold text-primary">
                          {rx.quantityLabel}
                        </span>
                      </div>
                      <div className="text-[11px] text-on-surface-variant">{rx.presentation}</div>
                      <p className="text-xs text-on-surface mt-1 leading-relaxed">
                        <strong>Posología:</strong> {rx.dosage}
                      </p>
                      <div className="text-[11px] text-secondary font-medium">
                        Objetivo: {rx.objective}
                      </div>
                    </div>
                  ))}

                  {consultation.additionalNote && (
                    <div className="bg-surface-container-low/40 rounded-xl p-3 flex items-start gap-2 text-xs text-on-surface-variant">
                      <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
                        info
                      </span>
                      <div>
                        <strong className="text-on-surface">Pauta complementaria:</strong>{' '}
                        {consultation.additionalNote}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* QR Code + Digital Signature */}
              <div className="mt-6 pt-4 border-t border-surface-container flex flex-col gap-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-surface-container-low/50 p-3.5 rounded-xl">
                  <div className="md:col-span-5 flex items-center gap-3">
                    <div className="w-20 h-20 bg-surface-container-lowest p-1.5 rounded-xl shadow-xs shrink-0 flex items-center justify-center">
                      <svg
                        className="w-full h-full text-on-surface"
                        fill="currentColor"
                        viewBox="0 0 100 100"
                        aria-label="Código QR de verificación criptográfica"
                      >
                        <rect height="30" width="30" x="0" y="0" />
                        <rect fill="#ffffff" height="22" width="22" x="4" y="4" />
                        <rect height="14" width="14" x="8" y="8" />
                        <rect height="30" width="30" x="70" y="0" />
                        <rect fill="#ffffff" height="22" width="22" x="74" y="4" />
                        <rect height="14" width="14" x="78" y="8" />
                        <rect height="30" width="30" x="0" y="70" />
                        <rect fill="#ffffff" height="22" width="22" x="4" y="74" />
                        <rect height="14" width="14" x="8" y="78" />
                        <rect height="6" width="6" x="36" y="8" />
                        <rect height="6" width="6" x="46" y="8" />
                        <rect height="6" width="6" x="56" y="14" />
                        <rect height="6" width="6" x="36" y="24" />
                        <rect height="6" width="6" x="46" y="24" />
                        <rect height="6" width="6" x="12" y="38" />
                        <rect height="6" width="6" x="22" y="46" />
                        <rect height="8" width="8" x="38" y="38" />
                        <rect height="6" width="6" x="52" y="38" />
                        <rect height="6" width="6" x="64" y="38" />
                        <rect height="8" width="8" x="80" y="40" />
                        <rect height="6" width="6" x="38" y="52" />
                        <rect height="8" width="8" x="48" y="58" />
                        <rect height="6" width="6" x="62" y="52" />
                        <rect height="6" width="6" x="78" y="58" />
                        <rect height="8" width="8" x="38" y="72" />
                        <rect height="6" width="6" x="54" y="74" />
                        <rect height="6" width="6" x="68" y="72" />
                        <rect height="8" width="8" x="82" y="78" />
                      </svg>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-on-surface">
                        Verificación Criptográfica
                      </span>
                      <span className="text-[11px] text-on-surface-variant leading-snug mt-0.5">
                        Autenticar en el Consejo General Veterinario (COLVET).
                      </span>
                      <span className="font-mono text-[10px] text-primary truncate mt-1">
                        SHA-256: 4f8b91a27e01dc33
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-7 flex flex-col justify-center bg-surface-container-lowest p-3 rounded-xl">
                    <div className="flex items-center gap-1.5 text-primary mb-1">
                      <span className="material-symbols-outlined text-[16px]">verified</span>
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        Firma Electrónica Avanzada Colegial
                      </span>
                    </div>
                    <p className="text-xs text-on-surface">
                      Firmado digitalmente con certificado calificado ACAVET / FNMT por:
                    </p>
                    <div className="flex flex-wrap items-baseline gap-2 mt-1">
                      <span className="text-xs font-bold text-primary">{consultation.vetName}</span>
                      <span className="text-[11px] text-on-surface-variant">
                        {consultation.vetLicense} (Madrid)
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-outline mt-1">
                      CAdES-BES: 9f72b810-e41c-4b53-a8d9-29188bf0a012
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-on-surface-variant">
                  <span>
                    Receta homologada bajo el Real Decreto 666/2023 de medicamentos veterinarios.
                  </span>
                  <span className="font-mono">Ejemplar válido para dispensación única</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Multichannel Distribution & Dispatch Center */}
          <div className="no-print xl:col-span-5 flex flex-col gap-5">
            {/* Download Card */}
            <div className="bg-surface-container-lowest rounded-2xl border border-surface-container/80 shadow-xs p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[24px]">download</span>
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-on-surface">
                      Descarga Inmediata
                    </h3>
                    <span className="text-xs text-on-surface-variant">
                      Documento sellado con metadatos de interoperabilidad
                    </span>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-primary">245 KB</span>
              </div>

              <button
                type="button"
                onClick={handleDownloadOfficialDocument}
                className="w-full bg-primary hover:bg-primary-container text-on-primary py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">download_for_offline</span>
                <span>Descargar Receta Oficial</span>
              </button>

              {downloadMsg && (
                <div className="p-2.5 rounded-lg bg-secondary/15 text-primary text-center text-xs font-semibold">
                  ¡Descarga generada con firma criptográfica válida!
                </div>
              )}
            </div>

            {/* Multichannel Distribution Hub */}
            <div className="bg-surface-container-lowest rounded-2xl border border-surface-container/80 shadow-xs p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    send_to_mobile
                  </span>
                  <h3 className="font-display text-sm font-bold text-on-surface">
                    Entrega Digital a Tutor
                  </h3>
                </div>
                <span className="text-xs font-semibold text-secondary">Multicanal</span>
              </div>

              {/* WhatsApp */}
              <div className="bg-surface-container-low/60 rounded-xl p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[16px]">chat</span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-on-surface">WhatsApp al Tutor</div>
                      <div className="font-mono text-[11px] text-on-surface-variant">
                        {owner?.phone || '+34 600 112 233'} ({owner?.shortName || 'Laura Gómez'})
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] text-primary font-bold">Verificado</span>
                </div>
                <p className="text-xs text-on-surface-variant">
                  Envía enlace cifrado a la receta oficial descargable junto con recordatorio de
                  posología para {patient.name}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setWhatsappSent(true);
                    onNotifyToast(
                      'Receta Enviada por WhatsApp',
                      `Enlace seguro y QR remitido a ${owner?.shortName || 'tutor'}.`
                    );
                  }}
                  className="w-full bg-surface-container-lowest hover:bg-surface-container text-primary py-2 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border border-surface-container transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    {whatsappSent ? 'check_circle' : 'send'}
                  </span>
                  <span>
                    {whatsappSent
                      ? 'Enlace Enviado con Éxito'
                      : 'Enviar por WhatsApp con enlace QR'}
                  </span>
                </button>
              </div>

              {/* Email */}
              <div className="bg-surface-container-low/60 rounded-xl p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-surface-container-highest text-on-surface flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[16px]">mail</span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-on-surface">Correo Electrónico</div>
                      <div className="font-mono text-[11px] text-on-surface-variant">
                        {owner?.email || 'laura.gomez@example.com'}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 text-xs text-on-surface">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={attachPdf}
                      onChange={(e) => setAttachPdf(e.target.checked)}
                      className="w-4 h-4 accent-primary"
                    />
                    <span>Adjuntar PDF oficial firmado criptográficamente</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeDietGuide}
                      onChange={(e) => setIncludeDietGuide(e.target.checked)}
                      className="w-4 h-4 accent-primary"
                    />
                    <span>Incluir guía explicativa de pauta y seguimiento</span>
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmailSent(true);
                    onNotifyToast(
                      'Email Remitido',
                      `Copia oficial enviada a ${owner?.email || 'correo del tutor'}.`
                    );
                  }}
                  className="w-full bg-surface-container-lowest hover:bg-surface-container text-on-surface py-2 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border border-surface-container transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    {emailSent ? 'check_circle' : 'forward_to_inbox'}
                  </span>
                  <span>
                    {emailSent ? 'Copia Reenviada con Éxito' : 'Enviar Email con Copia al Tutor'}
                  </span>
                </button>
              </div>

              {/* Physical Print */}
              <div className="bg-surface-container-low/60 rounded-xl p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-surface-container-highest text-on-surface flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[16px]">print</span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-on-surface">
                        Impresora en Consulta 02
                      </div>
                      <div className="text-[11px] text-on-surface-variant">
                        HP LaserJet Enterprise M507 · Bandeja Papel Timbrado
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <select
                    value={printerTarget}
                    onChange={(e) => setPrinterTarget(e.target.value)}
                    className="flex-1 bg-surface-container-lowest px-3 py-2 rounded-lg text-xs text-on-surface border border-surface-container focus:outline-none"
                  >
                    <option value="p1">Impresora Consulta 2 (Papel Timbrado)</option>
                    <option value="p2">Recepción Central - Multifunción</option>
                    <option value="p3">Archivo Clínico Digital</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">print</span>
                    <span>Imprimir</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Workflow Progression */}
            <div className="bg-surface-container-lowest rounded-2xl border border-surface-container/80 shadow-xs p-4 flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={onNewConsultation}
                className="w-full sm:w-auto px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[17px]">add_circle</span>
                <span>Nueva Consulta</span>
              </button>
              <button
                type="button"
                onClick={onNextWaitingPatient}
                className="w-full sm:w-auto px-4 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Sala de Espera (Siguiente: Luna)</span>
                <span className="material-symbols-outlined text-[17px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
