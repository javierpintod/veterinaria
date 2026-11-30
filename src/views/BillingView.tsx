import React, { useMemo, useState } from 'react';
import type { InvoiceLineItem, Owner, Patient } from '../types/clinical';
import { SafeImage } from '../components/SafeImage';

interface BillingViewProps {
  patients: Patient[];
  owners: Owner[];
  activePatient: Patient;
  invoiceItems: InvoiceLineItem[];
  onSelectPatient: (patientId: string) => void;
  onUpdateInvoiceItems: (items: InvoiceLineItem[]) => void;
  onViewPatient: (patientId: string) => void;
  onNextPatient: () => void;
  onNotifyToast: (title: string, desc: string) => void;
}

type PaymentMethod = 'card' | 'bizum' | 'cash' | 'sepa';

const CATALOG_ADDONS: Omit<InvoiceLineItem, 'id' | 'quantity'>[] = [
  {
    icon: 'vaccines',
    title: 'Vacuna Nobivac Rabies + Certificación Oficial',
    subtitle: 'Inmunización preventiva · Lote #NOB-8921-A',
    unitBaseEur: 28.93,
    ivaPercent: 21,
  },
  {
    icon: 'medication',
    title: 'Pipeta Antiparasitaria Simparica Trio (20-40 kg)',
    subtitle: 'Dispensación Farmacia · Lote #SMP-4102',
    unitBaseEur: 19.5,
    ivaPercent: 10,
  },
  {
    icon: 'stethoscope',
    title: 'Ecografía Abdominal Focalizada (FAST)',
    subtitle: 'Diagnóstico por Imagen en Box 2',
    unitBaseEur: 48.0,
    ivaPercent: 21,
  },
];

function fmtEur(val: number): string {
  return val.toFixed(2).replace('.', ',') + ' €';
}

export const BillingView: React.FC<BillingViewProps> = ({
  patients,
  owners,
  activePatient,
  invoiceItems,
  onSelectPatient,
  onUpdateInvoiceItems,
  onViewPatient,
  onNextPatient,
  onNotifyToast,
}) => {
  const owner = owners.find((o) => o.id === activePatient.ownerId);

  const [couponActive, setCouponActive] = useState(true);
  const [insuranceActive, setInsuranceActive] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [cashTendered, setCashTendered] = useState<number>(100);
  const [customCashInput, setCustomCashInput] = useState('100');
  const [showCustomCash, setShowCustomCash] = useState(false);

  const [emitFullInvoice, setEmitFullInvoice] = useState(true);
  const [autoDigitalSend, setAutoDigitalSend] = useState(true);
  const [thermalDuplicate, setThermalDuplicate] = useState(false);

  const [paidStatus, setPaidStatus] = useState<'pending' | 'paid' | 'deferred'>('pending');
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [tpvRetryState, setTpvRetryState] = useState('Esperando lectura NFC / Chip');

  const financials = useMemo(() => {
    let grossBase = 0;
    let iva10 = 0;
    let iva21 = 0;
    let clinicalServicesGross = 0;

    invoiceItems.forEach((item) => {
      const lineBase = item.unitBaseEur * item.quantity;
      const lineIva = lineBase * (item.ivaPercent / 100);
      grossBase += lineBase;
      if (item.ivaPercent === 10) iva10 += lineIva;
      else iva21 += lineIva;

      if (item.icon === 'stethoscope') {
        clinicalServicesGross += lineBase + lineIva;
      }
    });

    const discount = couponActive ? clinicalServicesGross * 0.15 : 0;
    const totalInvoice = Math.max(0, grossBase + iva10 + iva21 - discount);
    const insuranceCoverage = insuranceActive ? totalInvoice * 0.6 : 0;
    const netToPay = Math.max(0, totalInvoice - insuranceCoverage);

    return {
      grossBase,
      iva10,
      iva21,
      totalIva: iva10 + iva21,
      discount,
      totalInvoice,
      insuranceCoverage,
      netToPay,
    };
  }, [invoiceItems, couponActive, insuranceActive]);

  const cashChange = Math.max(0, cashTendered - financials.netToPay);

  function handleQtyChange(id: string, delta: number) {
    const next = invoiceItems
      .map((it) => (it.id === id ? { ...it, quantity: Math.max(0, it.quantity + delta) } : it))
      .filter((it) => it.quantity > 0);
    onUpdateInvoiceItems(next);
    setPaidStatus('pending');
  }

  function handleAddCatalogItem(template: Omit<InvoiceLineItem, 'id' | 'quantity'>) {
    const next: InvoiceLineItem[] = [
      ...invoiceItems,
      { ...template, id: `inv-${Date.now()}`, quantity: 1 },
    ];
    onUpdateInvoiceItems(next);
    setAddMenuOpen(false);
    setPaidStatus('pending');
    onNotifyToast('Concepto Añadido', `${template.title} incorporado al ticket.`);
  }

  function handleProcessPayment() {
    setPaidStatus('paid');
    const methodLabel =
      paymentMethod === 'card'
        ? 'Tarjeta / TPV'
        : paymentMethod === 'bizum'
          ? 'Bizum'
          : paymentMethod === 'cash'
            ? 'Efectivo'
            : 'Domiciliación SEPA';
    onNotifyToast(
      'Cobro Procesado y Factura Emitida',
      `Factura #FAC-2024-1092 liquidada (${fmtEur(financials.netToPay)}) por ${methodLabel}.`
    );
  }

  return (
    <div className="p-4 sm:p-8 flex flex-col gap-6 max-w-[1600px] mx-auto w-full">
      {/* Breadcrumbs & Context Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
          <div className="flex items-center gap-1.5">
            <span>Facturación & Caja</span>
            <span className="material-symbols-outlined text-[15px]">chevron_right</span>
            <span>Cobro en Box / Recepción</span>
            <span className="material-symbols-outlined text-[15px]">chevron_right</span>
            <span className="text-on-surface font-semibold bg-surface-container-high px-2.5 py-0.5 rounded font-mono">
              Ticket & Factura #FAC-2024-1092
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="billingPatientSelect" className="font-semibold">
              Paciente en caja:
            </label>
            <select
              id="billingPatientSelect"
              value={activePatient.id}
              onChange={(e) => onSelectPatient(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-surface-container-lowest border border-surface-container text-xs font-semibold text-on-surface"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.hcCode})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4 bg-surface-container-lowest p-5 sm:p-6 rounded-xl shadow-xs border border-surface-container/60">
          <div className="flex items-start gap-4">
            <div className="w-13 h-13 rounded-xl bg-surface-container-low flex items-center justify-center text-primary shrink-0">
              <span className="material-symbols-outlined text-[30px]">point_of_sale</span>
            </div>
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface tracking-tight">
                  Liquidación y Cobro de Consulta & Farmacia
                </h1>
                <span
                  className={`flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold ${
                    paidStatus === 'paid'
                      ? 'bg-secondary-fixed text-on-secondary-fixed'
                      : paidStatus === 'deferred'
                        ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                        : 'bg-error-container text-on-error-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {paidStatus === 'paid'
                      ? 'check_circle'
                      : paidStatus === 'deferred'
                        ? 'schedule'
                        : 'pending_actions'}
                  </span>
                  {paidStatus === 'paid'
                    ? 'Factura Pagada y Emitida'
                    : paidStatus === 'deferred'
                      ? 'Cargado a Cuenta del Titular'
                      : 'Pendiente de Cobro'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                Paciente: <strong className="text-on-surface">{activePatient.name}</strong> (
                {activePatient.breed} · {activePatient.species}) · Tutor:{' '}
                <strong className="text-on-surface">{owner?.fullName || 'Laura Gómez'}</strong> (DNI{' '}
                {owner?.dni || '45892147X'}) · Facultativa:{' '}
                <strong className="text-on-surface">Dra. Elena Ramos</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container text-secondary text-xs font-semibold">
              <span className="material-symbols-outlined text-[17px]">sync_saved_locally</span>
              Presupuesto Clínico Vinculado
            </span>
            {insuranceActive && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary-container text-on-secondary-container text-xs font-semibold">
                <span className="material-symbols-outlined text-[17px]">verified_user</span>
                Seguro VetCover Plus (Direct Claim)
              </span>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              title="Imprimir borrador / factura"
              className="p-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface-variant cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">print</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Checkout POS */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (7 Cols) */}
        <div className="xl:col-span-7 flex flex-col gap-5">
          {/* Patient & Tutor Visual Card */}
          <div className="bg-surface-container-lowest p-4 sm:p-5 rounded-xl shadow-xs border border-surface-container/60 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <SafeImage
                src={activePatient.photoUrl}
                alt={activePatient.name}
                className="w-15 h-15 rounded-xl object-cover shadow-xs bg-surface-container shrink-0"
                fallbackText={activePatient.name.slice(0, 2).toUpperCase()}
              />
              <div className="flex flex-col">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewPatient(activePatient.id)}
                    className="font-display text-base font-bold text-on-surface hover:text-primary cursor-pointer"
                  >
                    {activePatient.name}
                  </button>
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-surface-container-high text-on-surface-variant">
                    Chip #{activePatient.microchip}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-secondary-container text-on-secondary-container tabular-nums">
                    {activePatient.weightKg.toFixed(1)} kg
                  </span>
                </div>
                <span className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
                  Tutor: {owner?.fullName} · Tel: <span className="font-mono">{owner?.phone}</span>
                </span>
                <div className="flex items-center gap-2 mt-1 text-xs text-primary font-medium">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">medical_services</span>
                    Alta Box 2 (Medicina Interna)
                  </span>
                  <span aria-hidden="true">•</span>
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">schedule</span>
                    Duración consulta: 35 min
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end">
              <span className="text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold">
                Plan Activo
              </span>
              <span className="text-sm font-bold text-primary flex items-center gap-1">
                <span className="material-symbols-outlined text-[18px]">stars</span>
                {activePatient.planName || 'VetCare Oro'}
              </span>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="bg-surface-container-lowest rounded-xl shadow-xs border border-surface-container/60 overflow-hidden flex flex-col">
            <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2 bg-surface-container-low/50 border-b border-surface-container">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  receipt_long
                </span>
                <span className="font-display text-base font-bold text-on-surface">
                  Desglose de Conceptos Clínicos & Farmacia
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-on-surface-variant tabular-nums">
                  {invoiceItems.reduce((acc, i) => acc + i.quantity, 0)} artículos prescritos
                </span>
                <button
                  type="button"
                  onClick={() => setAddMenuOpen((prev) => !prev)}
                  className="px-2.5 py-1 rounded-lg bg-primary text-on-primary text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">add</span>
                  <span>Añadir Concepto</span>
                </button>
              </div>
            </div>

            {addMenuOpen && (
              <div className="p-3 bg-surface-container-low border-b border-surface-container flex flex-wrap gap-2">
                {CATALOG_ADDONS.map((addon) => (
                  <button
                    key={addon.title}
                    type="button"
                    onClick={() => handleAddCatalogItem(addon)}
                    className="px-3 py-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container border border-surface-container text-xs font-semibold text-on-surface flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px] text-primary">
                      add_circle
                    </span>
                    <span>
                      {addon.title} ({fmtEur(addon.unitBaseEur)})
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface-container text-xs text-on-surface-variant uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">Concepto / Acto Médico</th>
                    <th className="py-3 px-3 text-center">Cant.</th>
                    <th className="py-3 px-3 text-right">Base Imp.</th>
                    <th className="py-3 px-3 text-center">IVA</th>
                    <th className="py-3 px-4 text-right">Importe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-low text-sm text-on-surface tabular-nums">
                  {invoiceItems.map((item) => {
                    const lineTotal =
                      item.unitBaseEur * item.quantity * (1 + item.ivaPercent / 100);
                    return (
                      <tr key={item.id} className="hover:bg-surface-container-low/40">
                        <td className="py-3.5 px-4">
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-surface-container-high text-primary flex items-center justify-center shrink-0 mt-0.5">
                              <span className="material-symbols-outlined text-[18px]">
                                {item.icon}
                              </span>
                            </div>
                            <div className="flex flex-col">
                              <span className="font-semibold text-on-surface">{item.title}</span>
                              <span className="text-xs text-on-surface-variant">
                                {item.subtitle}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <div className="inline-flex items-center gap-1.5 bg-surface-container-low rounded-lg px-1.5 py-0.5">
                            <button
                              type="button"
                              onClick={() => handleQtyChange(item.id, -1)}
                              className="w-5 h-5 rounded hover:bg-surface-container text-xs font-bold cursor-pointer"
                            >
                              -
                            </button>
                            <span className="font-mono font-semibold w-4 text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQtyChange(item.id, 1)}
                              className="w-5 h-5 rounded hover:bg-surface-container text-xs font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-right text-on-surface-variant font-mono">
                          {fmtEur(item.unitBaseEur * item.quantity)}
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-surface-container-high text-on-surface">
                            {item.ivaPercent}%
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-on-surface font-mono">
                          {fmtEur(lineTotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Loyalty Coupon Toggle */}
            <div className="p-4 mx-4 mt-3 rounded-lg bg-surface-container-low flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={couponActive}
                  onChange={(e) => setCouponActive(e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
                <span className="material-symbols-outlined text-secondary text-[22px]">
                  loyalty
                </span>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-on-surface">PLAN-SALUD-PREMIUM</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-secondary text-on-secondary">
                      {couponActive ? 'Cupón Aplicado' : 'Disponible'}
                    </span>
                  </div>
                  <span className="text-xs text-on-surface-variant">
                    Bonificación del 15% sobre honorarios y actos clínicos directos
                  </span>
                </div>
              </label>
              <span className="font-display text-base font-bold text-secondary font-mono tabular-nums">
                -{fmtEur(financials.discount)}
              </span>
            </div>

            {/* Insurance Claim Direct Settlement Toggle */}
            <div className="p-4 mx-4 my-4 rounded-lg bg-tertiary-container/10 flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={insuranceActive}
                  onChange={(e) => setInsuranceActive(e.target.checked)}
                  className="w-4 h-4 accent-tertiary"
                />
                <div className="w-9 h-9 rounded-lg bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">health_and_safety</span>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-on-surface">
                      Póliza VetCover Plus (#VET-98442)
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary-container text-on-primary-container">
                      {insuranceActive ? 'Tele-aprobado' : 'Desactivado'}
                    </span>
                  </div>
                  <span className="text-xs text-on-surface-variant">
                    Liquidación Directa: Aseguradora asume cobertura concertada
                  </span>
                </div>
              </label>
              <div className="flex flex-col items-end tabular-nums">
                <span className="font-display text-base font-bold text-tertiary font-mono">
                  -{fmtEur(financials.insuranceCoverage)}
                </span>
                <span className="text-[11px] text-on-surface-variant">Abono directo a clínica</span>
              </div>
            </div>
          </div>

          {/* Financial Totals Summary */}
          <div className="bg-surface-container-lowest p-5 sm:p-6 rounded-xl shadow-xs border border-surface-container/60 flex flex-col gap-2.5 tabular-nums">
            <h2 className="text-sm font-bold text-on-surface uppercase tracking-wider mb-1">
              Liquidación Financiera Oficial
            </h2>
            <div className="flex justify-between items-center text-sm text-on-surface-variant">
              <span>Subtotal Bruto Imponible (Bases acumuladas)</span>
              <span className="font-semibold text-on-surface font-mono">
                {fmtEur(financials.grossBase)}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm text-secondary">
              <span>Descuento Fidelización (Plan Salud Oro)</span>
              <span className="font-semibold font-mono">-{fmtEur(financials.discount)}</span>
            </div>
            <div className="flex justify-between items-center text-xs sm:text-sm text-on-surface-variant pt-1">
              <span>
                Impuestos Repercutidos (IVA 10%: {fmtEur(financials.iva10)} + IVA 21%:{' '}
                {fmtEur(financials.iva21)})
              </span>
              <span className="font-semibold text-on-surface font-mono">
                {fmtEur(financials.totalIva)}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm font-semibold text-on-surface pt-2 border-t border-surface-container">
              <span>Total Factura Clínica General</span>
              <span className="font-display text-base font-bold font-mono">
                {fmtEur(financials.totalInvoice)}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm text-tertiary">
              <span>Liquidación Cobertura Aseguradora (Direct Claim VetCover)</span>
              <span className="font-semibold font-mono">-{fmtEur(financials.insuranceCoverage)}</span>
            </div>

            <div className="mt-2 bg-surface-container-low p-4 rounded-xl flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs uppercase tracking-wider text-on-surface-variant font-bold">
                  Total a Cobrar en Box / TPV
                </span>
                <span className="text-xs text-on-surface-variant">
                  Remanente de pago directo por el tutor
                </span>
              </div>
              <div className="font-display text-3xl font-extrabold text-primary tracking-tight font-mono">
                {fmtEur(financials.netToPay)}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: PAYMENT GATEWAY (5 Cols) */}
        <div className="xl:col-span-5 flex flex-col gap-5">
          <div className="bg-surface-container-lowest p-5 sm:p-6 rounded-xl shadow-xs border border-surface-container/60 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  credit_card
                </span>
                <h2 className="font-display text-base font-bold text-on-surface">Método de Pago</h2>
              </div>
              <span className="px-2.5 py-1 rounded bg-surface-container text-xs font-semibold text-primary">
                Box de Consulta 2
              </span>
            </div>

            {/* 4 Payment Method Buttons */}
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  {
                    id: 'card',
                    icon: 'contactless',
                    title: 'Tarjeta / TPV',
                    sub: 'Datáfono inalámbrico',
                    badge: 'NFC',
                  },
                  {
                    id: 'bizum',
                    icon: 'send_to_mobile',
                    title: 'Bizum Empresa',
                    sub: owner?.phone || '+34 600 112 233',
                    badge: 'Instantáneo',
                  },
                  {
                    id: 'cash',
                    icon: 'payments',
                    title: 'Efectivo',
                    sub: 'Calculadora de cambio',
                    badge: 'Caja Física',
                  },
                  {
                    id: 'sepa',
                    icon: 'account_balance',
                    title: 'Domiciliación SEPA',
                    sub: 'ES91 2100 •••• 4410',
                    badge: 'Guardada',
                  },
                ] as const
              ).map((m) => {
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`flex flex-col p-3.5 rounded-xl transition-all text-left cursor-pointer ${
                      active
                        ? 'bg-primary-container text-on-primary shadow-sm'
                        : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`material-symbols-outlined text-[22px] ${
                          active ? 'text-on-primary' : 'text-primary'
                        }`}
                      >
                        {m.icon}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          active
                            ? 'bg-white/20 text-on-primary'
                            : 'bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        {m.badge}
                      </span>
                    </div>
                    <div className="flex flex-col mt-2">
                      <span className="text-xs sm:text-sm font-bold">{m.title}</span>
                      <span
                        className={`text-[11px] truncate ${
                          active ? 'opacity-90' : 'text-on-surface-variant'
                        }`}
                      >
                        {m.sub}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Contextual Terminal / Method Card */}
            {paymentMethod === 'card' && (
              <div className="bg-surface-container-low p-4 rounded-xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[22px]">contactless</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-on-surface">
                      Datáfono Box 2 Conectado
                    </span>
                    <span className="text-xs text-secondary font-medium tabular-nums">
                      {tpvRetryState} · {fmtEur(financials.netToPay)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTpvRetryState('Señal NFC renovada · Listo');
                    onNotifyToast('Terminal TPV', 'Lectura NFC reactivada en Box 2.');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-surface-container text-xs font-semibold text-on-surface hover:bg-surface-container-high cursor-pointer"
                >
                  Reintentar
                </button>
              </div>
            )}

            {paymentMethod === 'bizum' && (
              <div className="bg-surface-container-low p-4 rounded-xl flex items-center justify-between gap-3">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-on-surface">
                    Solicitud Bizum Comercio (#VET-BIZ)
                  </span>
                  <span className="text-xs text-on-surface-variant mt-0.5">
                    Destinatario: {owner?.phone} · Importe: {fmtEur(financials.netToPay)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onNotifyToast(
                      'Push Bizum Enviado',
                      `Solicitud de ${fmtEur(financials.netToPay)} enviada al móvil de ${owner?.shortName}.`
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
                >
                  Enviar Push
                </button>
              </div>
            )}

            {paymentMethod === 'sepa' && (
              <div className="bg-surface-container-low p-4 rounded-xl text-xs text-on-surface-variant">
                Mandato SEPA Core activo: <strong className="font-mono text-on-surface">ES91 2100 0418 4502 0005 4410</strong>. Cargo domiciliado a 24h sin recargos.
              </div>
            )}

            {/* Cash Change Calculator (always accessible or highlighted when Cash selected) */}
            <div className="p-4 rounded-xl bg-surface-container-low/70 flex flex-col gap-3 tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Simulador de Entrega / Efectivo
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCashTendered(Number(financials.netToPay.toFixed(2)));
                    setShowCustomCash(false);
                  }}
                  className="text-xs text-primary font-semibold hover:underline cursor-pointer"
                >
                  Exacto ({fmtEur(financials.netToPay)})
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[65, 70, 100].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setCashTendered(amt);
                      setShowCustomCash(false);
                    }}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer font-mono ${
                      !showCustomCash && cashTendered === amt
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {amt} €
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowCustomCash((prev) => !prev)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    showCustomCash
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                  }`}
                >
                  Otro
                </button>
              </div>

              {showCustomCash && (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.5"
                    value={customCashInput}
                    onChange={(e) => {
                      setCustomCashInput(e.target.value);
                      const v = parseFloat(e.target.value);
                      if (!Number.isNaN(v)) setCashTendered(v);
                    }}
                    className="w-28 px-2.5 py-1 rounded-lg bg-surface-container-lowest border border-surface-container text-xs font-mono font-bold text-on-surface"
                  />
                  <span className="text-xs text-on-surface-variant">EUR entregados en caja</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-on-surface-variant">Cambio a devolver al tutor:</span>
                <span className="font-display text-base font-bold text-primary font-mono">
                  {fmtEur(cashChange)}
                </span>
              </div>
            </div>

            {/* Fiscal Delivery Settings */}
            <div className="flex flex-col gap-2.5">
              <h3 className="text-[11px] uppercase tracking-wider text-on-surface-variant font-bold">
                Opciones de Emisión y Entrega
              </h3>
              <label className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-container-low/50 hover:bg-surface-container-low cursor-pointer">
                <input
                  type="checkbox"
                  checked={emitFullInvoice}
                  onChange={(e) => setEmitFullInvoice(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-primary"
                />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-on-surface">
                    Emitir Factura Ordinaria con NIF / Datos Fiscales
                  </span>
                  <span className="text-[11px] text-on-surface-variant">
                    {owner?.fullName} · DNI {owner?.dni} · {owner?.address}
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-container-low/50 hover:bg-surface-container-low cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoDigitalSend}
                  onChange={(e) => setAutoDigitalSend(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-primary"
                />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-on-surface">
                    Envío digital automático (WhatsApp & Email)
                  </span>
                  <span className="text-[11px] text-on-surface-variant">
                    {owner?.email} · Copia en portal del propietario
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-container-low/50 hover:bg-surface-container-low cursor-pointer">
                <input
                  type="checkbox"
                  checked={thermalDuplicate}
                  onChange={(e) => setThermalDuplicate(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-primary"
                />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-on-surface">
                    Imprimir duplicado en papel térmico de caja
                  </span>
                  <span className="text-[11px] text-on-surface-variant">
                    Impresora de tickets Epson TM-T88VI (Recepción Box)
                  </span>
                </div>
              </label>
            </div>

            {/* Primary CTA */}
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleProcessPayment}
                className="w-full py-3.5 px-5 rounded-xl bg-primary text-on-primary hover:bg-primary-container font-display text-sm sm:text-base font-bold flex items-center justify-center gap-2.5 shadow-md transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]">
                  {paidStatus === 'paid' ? 'verified' : 'credit_card'}
                </span>
                <span>
                  {paidStatus === 'paid'
                    ? `Factura Emitida (${fmtEur(financials.netToPay)}) · Descargar / Imprimir`
                    : `Procesar Cobro de ${fmtEur(financials.netToPay)} & Emitir Factura`}
                </span>
                <span className="material-symbols-outlined text-[18px] opacity-80">lock</span>
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPaidStatus('deferred');
                    onNotifyToast(
                      'Cargo Aplazado',
                      `Importe de ${fmtEur(financials.netToPay)} anotado en cuenta de ${owner?.shortName}.`
                    );
                  }}
                  className="flex-1 py-2 px-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    account_balance_wallet
                  </span>
                  <span>Aplazar / Cargar a Cuenta</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaidStatus('pending');
                    onNotifyToast('Operación Reiniciada', 'Ticket listo para revisión.');
                  }}
                  className="py-2 px-4 rounded-lg bg-surface-container-low hover:bg-error-container hover:text-on-error-container text-on-surface-variant text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>

            {/* Security Indicators */}
            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-on-surface-variant pt-1">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px] text-secondary">verified</span>
                PCI-DSS Nivel 1
              </span>
              <span aria-hidden="true">•</span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px]">lock</span>
                Cifrado TLS
              </span>
              <span aria-hidden="true">•</span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px]">security</span>
                VeriFactu Ready
              </span>
            </div>
          </div>

          {/* Pharmaceutical & Nutritional AI Copilot Callout */}
          <div className="p-4 sm:p-5 rounded-xl bg-gradient-to-br from-tertiary-fixed/30 to-secondary-fixed/20 border border-tertiary-fixed shadow-xs flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-tertiary-container text-on-tertiary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-on-surface">
                Copiloto Farmacéutico & Nutricional IA
              </span>
              <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                Compatibilidad verificada: Sin interacciones adversas entre{' '}
                <strong className="text-on-surface">Maropitant SC</strong> y{' '}
                <strong className="text-on-surface">FortiFlora</strong>. Se generó automáticamente la
                pauta dietética de <strong className="text-on-surface">Hill&apos;s i/d</strong> con
                seguimiento digital en 48h.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Accounting & Audit Footer */}
      <div className="bg-surface-container-lowest p-4 sm:p-5 rounded-xl shadow-xs border border-surface-container/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-surface-container-high text-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">account_balance</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-on-surface">
              ERP Contable & Fiscal VetCare · Homologación VeriFactu / FacturaE
            </span>
            <span className="text-xs text-on-surface-variant">
              Asiento contable preparado:{' '}
              <span className="font-mono font-semibold text-on-surface">
                #AS-89412 (Subcuenta 705.01)
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]">history</span>
            <span>Historial de Pagos</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]">receipt</span>
            <span>Ticket Simplificado</span>
          </button>
          <button
            type="button"
            onClick={onNextPatient}
            className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <span>Siguiente Paciente: Luna</span>
            <span className="material-symbols-outlined text-[17px]">arrow_forward</span>
          </button>
        </div>
      </div>

      {/* Payment History Modal */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setHistoryOpen(false);
          }}
        >
          <div className="w-full max-w-lg bg-surface-container-lowest rounded-2xl shadow-2xl border border-surface-container overflow-hidden">
            <div className="px-5 py-4 bg-surface-container-low border-b border-surface-container flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-on-surface">
                Historial de Pagos — {owner?.shortName}
              </h3>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="p-1 rounded-lg hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-5 space-y-2.5 text-sm">
              {(owner?.activities || []).map((act) => (
                <div
                  key={act.id}
                  className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between"
                >
                  <div>
                    <div className="font-semibold text-on-surface">{act.title}</div>
                    <div className="text-xs font-mono text-on-surface-variant">
                      {act.dateLabel} · {act.invoiceCode}
                    </div>
                  </div>
                  <div className="text-right font-mono font-bold text-primary">
                    {fmtEur(act.amountEur)}
                  </div>
                </div>
              ))}
              {paidStatus === 'paid' && (
                <div className="p-3 rounded-lg bg-secondary-fixed/40 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-on-surface">
                      Liquidación Actual ({activePatient.name})
                    </div>
                    <div className="text-xs font-mono text-on-surface-variant">
                      Hoy · #FAC-2024-1092
                    </div>
                  </div>
                  <div className="text-right font-mono font-bold text-primary">
                    {fmtEur(financials.netToPay)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
