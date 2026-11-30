import React, { useMemo, useState } from 'react';
import type { AppRoute, Owner, Patient } from '../types/clinical';
import { SafeImage } from '../components/SafeImage';

interface OwnersDirectoryViewProps {
  owners: Owner[];
  patients: Patient[];
  activeOwnerId: string;
  onSelectOwner: (ownerId: string) => void;
  onAddOwner: (owner: Owner) => void;
  onUpdateOwner: (owner: Owner) => void;
  onAddPet: (patient: Patient) => void;
  onViewPatient: (patientId: string) => void;
  onStartConsultation: (patientId: string) => void;
  onNavigate: (route: AppRoute) => void;
  onNotifyToast: (title: string, desc: string) => void;
}

type QuickView = 'all' | 'pending' | 'active_pets' | 'inactive';

export const OwnersDirectoryView: React.FC<OwnersDirectoryViewProps> = ({
  owners,
  patients,
  activeOwnerId,
  onSelectOwner,
  onAddOwner,
  onUpdateOwner,
  onAddPet,
  onViewPatient,
  onStartConsultation,
  onNavigate,
  onNotifyToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [quickView, setQuickView] = useState<QuickView>('all');
  const [sortAsc, setSortAsc] = useState(true);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [cityFilter, setCityFilter] = useState('all');

  // Modals
  const [ownerModalMode, setOwnerModalMode] = useState<'closed' | 'create' | 'edit'>('closed');
  const [ownerFormName, setOwnerFormName] = useState('');
  const [ownerFormDni, setOwnerFormDni] = useState('');
  const [ownerFormPhone, setOwnerFormPhone] = useState('');
  const [ownerFormEmail, setOwnerFormEmail] = useState('');
  const [ownerFormAddress, setOwnerFormAddress] = useState('');
  const [ownerFormCity, setOwnerFormCity] = useState('');
  const [ownerFormNotes, setOwnerFormNotes] = useState('');

  const [petModalOpen, setPetModalOpen] = useState(false);
  const [petName, setPetName] = useState('');
  const [petSpecies, setPetSpecies] = useState<'Canino' | 'Felino' | 'Exótico'>('Canino');
  const [petBreed, setPetBreed] = useState('');
  const [petWeight, setPetWeight] = useState('12.5');
  const [petChip, setPetChip] = useState('981098109912345');

  const filteredOwners = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = owners.filter((o) => {
      const ownerPets = patients.filter((p) => p.ownerId === o.id);
      if (quickView === 'pending' && !o.hasPendingAppointment) return false;
      if (quickView === 'active_pets' && ownerPets.length === 0) return false;
      if (quickView === 'inactive' && o.status === 'Activo') return false;
      if (cityFilter !== 'all' && !o.cityShort.toLowerCase().includes(cityFilter.toLowerCase())) {
        return false;
      }

      if (!q) return true;
      const matchesOwner =
        o.fullName.toLowerCase().includes(q) ||
        o.dni.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.cityShort.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q);
      const matchesPet = ownerPets.some(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.microchip.toLowerCase().includes(q) ||
          p.breed.toLowerCase().includes(q)
      );
      return matchesOwner || matchesPet;
    });

    return [...list].sort((a, b) =>
      sortAsc ? a.fullName.localeCompare(b.fullName) : b.fullName.localeCompare(a.fullName)
    );
  }, [owners, patients, searchTerm, quickView, cityFilter, sortAsc]);

  const selectedOwner =
    owners.find((o) => o.id === activeOwnerId) || filteredOwners[0] || owners[0];

  const selectedOwnerPets = useMemo(
    () => patients.filter((p) => p.ownerId === selectedOwner?.id),
    [patients, selectedOwner?.id]
  );

  function openCreateOwnerModal() {
    setOwnerFormName('');
    setOwnerFormDni('');
    setOwnerFormPhone('+34 6');
    setOwnerFormEmail('');
    setOwnerFormAddress('');
    setOwnerFormCity('Madrid Centro');
    setOwnerFormNotes('Consentimiento informado RGPD pendiente de firma en recepción.');
    setOwnerModalMode('create');
  }

  function openEditOwnerModal() {
    if (!selectedOwner) return;
    setOwnerFormName(selectedOwner.fullName);
    setOwnerFormDni(selectedOwner.dni);
    setOwnerFormPhone(selectedOwner.phone);
    setOwnerFormEmail(selectedOwner.email);
    setOwnerFormAddress(selectedOwner.address);
    setOwnerFormCity(selectedOwner.cityShort);
    setOwnerFormNotes(selectedOwner.authorizationsNote);
    setOwnerModalMode('edit');
  }

  function handleSaveOwnerForm(e: React.FormEvent) {
    e.preventDefault();
    if (ownerModalMode === 'create') {
      const parts = ownerFormName.trim().split(/\s+/);
      const short = parts.slice(0, 2).join(' ') || ownerFormName;
      const newOwner: Owner = {
        id: `owner-${Date.now()}`,
        clientCode: `#CLI-${Math.floor(89000 + Math.random() * 9000)}`,
        fullName: ownerFormName.trim(),
        shortName: short,
        dni: ownerFormDni.trim().toUpperCase(),
        phone: ownerFormPhone.trim(),
        email: ownerFormEmail.trim(),
        address: ownerFormAddress.trim(),
        cityShort: ownerFormCity.trim() || 'Madrid',
        memberSince: 'Hoy',
        avatarUrl: '',
        verified: true,
        status: 'Activo',
        hasPendingAppointment: false,
        lastVisit: 'Alta reciente',
        gdprSigned: true,
        authorizationsNote: ownerFormNotes.trim(),
        activities: [],
      };
      onAddOwner(newOwner);
      onSelectOwner(newOwner.id);
      onNotifyToast('Propietario Registrado', `${newOwner.fullName} añadido al directorio.`);
    } else if (ownerModalMode === 'edit' && selectedOwner) {
      const updated: Owner = {
        ...selectedOwner,
        fullName: ownerFormName.trim(),
        dni: ownerFormDni.trim().toUpperCase(),
        phone: ownerFormPhone.trim(),
        email: ownerFormEmail.trim(),
        address: ownerFormAddress.trim(),
        cityShort: ownerFormCity.trim(),
        authorizationsNote: ownerFormNotes.trim(),
      };
      onUpdateOwner(updated);
      onNotifyToast('Ficha Actualizada', `Datos de ${updated.fullName} guardados correctamente.`);
    }
    setOwnerModalMode('closed');
  }

  function handleSaveNewPet(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOwner || !petName.trim()) return;
    const speciesKey =
      petSpecies === 'Canino' ? 'canine' : petSpecies === 'Felino' ? 'feline' : 'exotic';
    const weightVal = parseFloat(petWeight) || 10.0;
    const newPet: Patient = {
      id: `pet-${Date.now()}`,
      hcCode: `HC-2024-${Math.floor(1100 + Math.random() * 8000)}`,
      name: petName.trim(),
      species: petSpecies,
      speciesKey,
      breed: petBreed.trim() || 'Mestizo',
      sex: 'Macho',
      neutered: false,
      ageLabel: '1 año',
      birthDate: '01/01/2023',
      weightKg: weightVal,
      microchip: petChip.trim(),
      ownerId: selectedOwner.id,
      photoUrl: '',
      allergies: [],
      planName: 'VetCare Básico',
      statusLabel: 'Alta Reciente en Directorio',
      aiSummary: {
        updatedAgo: 'Recién creado',
        providerLabel: 'Generado por IA • Gemini Clinical Adapter',
        consolidatedStatus: `Paciente ${petName.trim()} (${petSpecies} · ${petBreed.trim() || 'Mestizo'}) recién vinculado al titular ${selectedOwner.shortName}.`,
        relevantDiagnoses: [],
        alerts: [],
        recommendations: ['Programar exploración basal inicial y control de desparasitación.'],
      },
      consultations: [],
      labs: [],
    };
    onAddPet(newPet);
    setPetModalOpen(false);
    setPetName('');
    setPetBreed('');
    onNotifyToast(
      'Mascota Vinculada',
      `${newPet.name} (${newPet.hcCode}) asociada a ${selectedOwner.shortName}.`
    );
  }

  return (
    <div className="p-4 sm:p-8 flex flex-col gap-6 max-w-[1600px] mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 text-primary text-xs uppercase tracking-wider font-semibold">
            <span className="material-symbols-outlined text-[16px]">folder_shared</span>
            <span>Registro de Titulares & Tutores · Relación 1:N</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight mt-1">
            Directorio de Propietarios & Familias
          </h1>
          <p className="text-sm text-on-surface-variant max-w-3xl">
            Administración integral de clientes, contactos legales, historial de consentimientos
            informados y mascotas vinculadas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAdvancedFilters((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors shadow-xs cursor-pointer ${
              showAdvancedFilters
                ? 'bg-primary-container text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">tune</span>
            <span>Filtros Avanzados</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onNotifyToast(
                'Base Sincronizada',
                'Importación de padrón CSV verificada: 482 titulares y 614 mascotas activas.'
              )
            }
            className="flex items-center gap-1.5 bg-surface-container-low text-primary hover:bg-surface-container px-3.5 py-2 rounded-lg transition-colors shadow-xs text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">file_upload</span>
            <span>Importar Base</span>
          </button>
          <button
            type="button"
            onClick={openCreateOwnerModal}
            className="flex items-center gap-1.5 bg-primary text-on-primary hover:bg-primary-container px-4 py-2 rounded-lg shadow-sm transition-all text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            <span>+ Nuevo Propietario</span>
          </button>
        </div>
      </div>

      {/* Omnichannel Search & Filters */}
      <div className="bg-surface-container-lowest p-4 sm:p-5 rounded-xl shadow-xs border border-surface-container/60 flex flex-col gap-3.5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 w-full">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
              manage_search
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por DNI/NIE, Nombre, Apellidos, Teléfono o Microchip de mascota..."
              className="w-full pl-10 pr-4 py-2 bg-surface-container-low rounded-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('981098123456789');
              onSelectOwner('owner-laura');
              onNotifyToast(
                'Lectura ISO 11784 Completada',
                'Microchip #981098123456789 (Rocky) vinculado a Laura Gómez.'
              );
            }}
            className="flex items-center justify-center gap-1.5 px-4 py-2 bg-primary-container text-on-primary rounded-lg text-xs sm:text-sm font-semibold shadow-xs hover:opacity-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]">qr_code_scanner</span>
            <span>Escanear Chip</span>
          </button>
        </div>

        {showAdvancedFilters && (
          <div className="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-surface-container-low/70 text-xs">
            <span className="font-semibold text-on-surface-variant">Localidad / Zona:</span>
            {(['all', 'Madrid', 'Pozuelo', 'Las Rozas'] as const).map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setCityFilter(city)}
                className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                  cityFilter === city
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {city === 'all' ? 'Todas las zonas' : city}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-on-surface-variant font-medium mr-1">Vistas Rápidas:</span>
          {(
            [
              { id: 'all', label: 'Todos', count: owners.length },
              {
                id: 'pending',
                label: 'Con Citas Pendientes',
                count: owners.filter((o) => o.hasPendingAppointment).length,
              },
              { id: 'active_pets', label: 'Mascotas Activas', count: patients.length },
              {
                id: 'inactive',
                label: 'Alerta Vacunal / Inactivos',
                count: owners.filter((o) => o.status !== 'Activo').length,
              },
            ] as const
          ).map((tab) => {
            const active = quickView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setQuickView(tab.id)}
                className={`px-3 py-1 rounded-full font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] opacity-85 tabular-nums">({tab.count})</span>
              </button>
            );
          })}
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="text-primary font-semibold hover:underline ml-auto cursor-pointer"
            >
              Limpiar búsqueda
            </button>
          )}
        </div>
      </div>

      {/* Master-Detail 2-Column Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Owners List (5 cols) */}
        <div className="xl:col-span-5 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs text-on-surface-variant uppercase font-semibold tracking-wider tabular-nums">
              Listado de Titulares ({filteredOwners.length} mostrados)
            </span>
            <button
              type="button"
              onClick={() => setSortAsc((prev) => !prev)}
              className="flex items-center gap-1 text-primary text-xs font-semibold hover:underline cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">swap_vert</span>
              <span>Alfabético ({sortAsc ? 'A-Z' : 'Z-A'})</span>
            </button>
          </div>

          <div className="flex flex-col gap-2.5 max-h-[780px] overflow-y-auto pr-1">
            {filteredOwners.length === 0 ? (
              <div className="p-6 rounded-xl bg-surface-container-lowest text-center text-sm text-on-surface-variant border border-surface-container">
                Sin propietarios que coincidan con el filtro aplicado.
              </div>
            ) : (
              filteredOwners.map((owner) => {
                const ownerPets = patients.filter((p) => p.ownerId === owner.id);
                const isSelected = selectedOwner?.id === owner.id;
                const hasExpiredAlert = owner.status === 'Vacuna Vencida';

                return (
                  <button
                    key={owner.id}
                    type="button"
                    onClick={() => onSelectOwner(owner.id)}
                    className={`w-full text-left p-4 rounded-xl transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-gradient-to-r from-primary/8 via-surface-container-lowest to-surface-container-lowest border-primary shadow-md'
                        : 'bg-surface-container-lowest hover:bg-surface-container-low border-surface-container/70 shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 shadow-xs bg-surface-container">
                          <SafeImage
                            src={owner.avatarUrl}
                            alt={owner.fullName}
                            className="w-full h-full object-cover"
                            fallbackText={owner.shortName.slice(0, 2).toUpperCase()}
                          />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-display text-sm sm:text-base font-bold text-on-surface truncate">
                              {owner.shortName}
                            </h3>
                            {owner.verified && (
                              <span
                                className="material-symbols-outlined text-primary text-[17px]"
                                title="Identidad Verificada"
                              >
                                verified
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-on-surface-variant font-mono">
                            DNI: {owner.dni}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                          hasExpiredAlert
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-secondary-fixed text-on-secondary-fixed'
                        }`}
                      >
                        {hasExpiredAlert && (
                          <span className="material-symbols-outlined text-[13px]">warning</span>
                        )}
                        {owner.status}
                      </span>
                    </div>

                    <div className="mt-3 pt-2 border-t border-surface-container/60 flex flex-wrap items-center gap-y-1 gap-x-4 text-on-surface-variant text-xs">
                      <div className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[15px] text-primary">
                          call
                        </span>
                        <span className="font-mono">{owner.phone}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[15px] text-outline">
                          location_on
                        </span>
                        <span>{owner.cityShort}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[15px] text-tertiary">
                          pets
                        </span>
                        <span className="font-semibold text-on-surface">
                          {ownerPets.length} {ownerPets.length === 1 ? 'Mascota' : 'Mascotas'}
                          {ownerPets.length === 1 ? ` (${ownerPets[0].name})` : ''}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-on-surface-variant">
                      <span>Última visita: {owner.lastVisit}</span>
                      <span className="text-primary font-semibold flex items-center gap-0.5">
                        Ver detalle
                        <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Selected Owner Detail (7 cols) */}
        {selectedOwner && (
          <div className="xl:col-span-7 flex flex-col gap-5">
            {/* Owner Summary Card */}
            <div className="bg-surface-container-lowest p-5 sm:p-6 rounded-xl shadow-xs border border-surface-container/60 flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 shadow-sm bg-surface-container">
                    <SafeImage
                      src={selectedOwner.avatarUrl}
                      alt={selectedOwner.fullName}
                      className="w-full h-full object-cover"
                      fallbackText={selectedOwner.shortName.slice(0, 2).toUpperCase()}
                    />
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-display text-xl font-bold text-on-surface">
                        {selectedOwner.fullName}
                      </h2>
                      <span className="px-2 py-0.5 rounded-full text-[11px] bg-secondary-fixed text-on-secondary-fixed font-semibold">
                        Titular Principal
                      </span>
                    </div>
                    <span className="text-xs text-on-surface-variant mt-0.5">
                      Cliente desde {selectedOwner.memberSince} · ID Cliente:{' '}
                      <strong className="font-mono text-on-surface">{selectedOwner.clientCode}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={openEditOwnerModal}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-semibold transition-colors shadow-xs cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                    <span>Editar Ficha</span>
                  </button>
                </div>
              </div>

              {/* Legal & Contact Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 bg-surface-container-low rounded-xl text-sm">
                <div className="flex flex-col">
                  <span className="text-[11px] text-on-surface-variant uppercase font-semibold">
                    Documento Legal
                  </span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="material-symbols-outlined text-[16px] text-primary">badge</span>
                    <span className="font-mono font-semibold text-on-surface">
                      {selectedOwner.dni} (DNI)
                    </span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <span className="text-[11px] text-on-surface-variant uppercase font-semibold">
                    Teléfono Principal
                  </span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="material-symbols-outlined text-[16px] text-primary">call</span>
                    <a
                      href={`tel:${selectedOwner.phone}`}
                      className="font-mono text-on-surface hover:text-primary"
                    >
                      {selectedOwner.phone}
                    </a>
                  </div>
                </div>

                <div className="flex flex-col">
                  <span className="text-[11px] text-on-surface-variant uppercase font-semibold">
                    Correo Electrónico
                  </span>
                  <div className="flex items-center gap-1.5 mt-1 truncate">
                    <span className="material-symbols-outlined text-[16px] text-secondary">
                      mark_email_read
                    </span>
                    <span className="text-on-surface truncate text-xs sm:text-sm">
                      {selectedOwner.email}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:col-span-2">
                  <span className="text-[11px] text-on-surface-variant uppercase font-semibold">
                    Dirección de Residencia
                  </span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="material-symbols-outlined text-[16px] text-outline">
                      home_pin
                    </span>
                    <span className="text-on-surface text-xs sm:text-sm">
                      {selectedOwner.address}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <span className="text-[11px] text-on-surface-variant uppercase font-semibold">
                    Consentimiento RGPD
                  </span>
                  <div className="flex items-center gap-1.5 mt-1 text-primary font-semibold text-xs sm:text-sm">
                    <span className="material-symbols-outlined text-[16px]">verified_user</span>
                    <span>{selectedOwner.gdprSigned ? 'Firmado Digitalmente' : 'Pendiente'}</span>
                  </div>
                </div>
              </div>

              {/* Authorizations */}
              <div className="flex items-start gap-2.5 p-3.5 bg-surface-container rounded-lg">
                <span className="material-symbols-outlined text-tertiary text-[20px] mt-0.5">
                  info
                </span>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-on-surface">
                    Autorizaciones y Observaciones Legales:
                  </span>
                  <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5 leading-relaxed">
                    {selectedOwner.authorizationsNote}
                  </p>
                </div>
              </div>
            </div>

            {/* Associated Pets (1:N) */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">pets</span>
                  <h3 className="font-display text-base font-bold text-on-surface">
                    Mascotas Asociadas ({selectedOwnerPets.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPetModalOpen(true)}
                  className="flex items-center gap-1 text-primary hover:text-primary-container text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">add_circle</span>
                  <span>Vincular Nueva Mascota</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedOwnerPets.map((pet) => (
                  <div
                    key={pet.id}
                    className="bg-surface-container-lowest p-4 rounded-xl shadow-xs border border-surface-container/60 flex flex-col justify-between gap-4"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-13 h-13 rounded-xl overflow-hidden shrink-0 bg-surface-container">
                            <SafeImage
                              src={pet.photoUrl}
                              alt={pet.name}
                              className="w-full h-full object-cover"
                              fallbackText={pet.name.slice(0, 2).toUpperCase()}
                            />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-display text-base font-bold text-on-surface">
                                {pet.name}
                              </h4>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                  pet.speciesKey === 'feline'
                                    ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                                    : 'bg-secondary-fixed text-on-secondary-fixed'
                                }`}
                              >
                                {pet.species}
                              </span>
                            </div>
                            <span className="text-xs text-on-surface-variant">
                              {pet.breed} · {pet.ageLabel}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 p-2.5 bg-surface-container-low rounded-lg text-xs tabular-nums">
                        <div className="flex flex-col">
                          <span className="text-[11px] text-on-surface-variant">Microchip ID:</span>
                          <span className="font-mono font-semibold text-on-surface truncate">
                            {pet.microchip}
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[11px] text-on-surface-variant">
                            Esterilizado / Peso:
                          </span>
                          <span className="font-semibold text-on-surface">
                            {pet.neutered ? 'Sí' : 'No'} · {pet.weightKg.toFixed(2)} kg
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                        <span className="material-symbols-outlined text-[16px] text-primary">
                          event_available
                        </span>
                        <span>{pet.statusLabel}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onViewPatient(pet.id)}
                        className="flex-1 py-1.5 px-3 rounded-lg bg-primary-container text-on-primary text-xs font-semibold hover:opacity-90 flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          clinical_notes
                        </span>
                        <span>Historial</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartConsultation(pet.id)}
                        title="Nueva Consulta"
                        className="py-1.5 px-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[17px]">add_task</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('vacunacion')}
                        title="Ver cartilla vacunal"
                        className="py-1.5 px-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-secondary cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[17px]">badge</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity & Billing */}
            <div className="bg-surface-container-lowest p-5 rounded-xl shadow-xs border border-surface-container/60 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[20px]">
                    receipt_long
                  </span>
                  <h3 className="font-display text-base font-bold text-on-surface">
                    Actividad Reciente & Facturación
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('facturacion')}
                  className="text-xs text-primary font-semibold hover:underline cursor-pointer"
                >
                  Ir a Caja & Facturación
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {selectedOwner.activities.length === 0 ? (
                  <p className="text-xs text-on-surface-variant p-3 rounded-lg bg-surface-container-low">
                    Sin movimientos de facturación recientes para este titular.
                  </p>
                ) : (
                  selectedOwner.activities.map((act) => (
                    <div
                      key={act.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            act.icon === 'vaccines'
                              ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                              : 'bg-secondary-fixed text-on-secondary-fixed'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[20px]">{act.icon}</span>
                        </div>
                        <div className="flex flex-col">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-on-surface">
                              {act.title}
                            </span>
                            <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-surface-container-highest text-on-surface">
                              {act.petName}
                            </span>
                          </div>
                          <span className="text-xs text-on-surface-variant font-mono">
                            {act.dateLabel} · {act.vetName} · Factura {act.invoiceCode}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="font-display font-bold text-on-surface font-mono">
                          {act.amountEur.toFixed(2).replace('.', ',')} €
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] bg-secondary-fixed text-on-secondary-fixed font-semibold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px]">check</span>
                          {act.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Actions Footer */}
            <div className="p-4 bg-surface-container-low rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-on-surface-variant text-xs font-medium">
                <span className="material-symbols-outlined text-[18px] text-primary">bolt</span>
                <span>Acciones Rápidas para {selectedOwner.shortName}:</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPetModalOpen(true)}
                  className="flex items-center gap-1 px-3.5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">add</span>
                  <span>+ Registrar Mascota</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onNotifyToast(
                      'WhatsApp Enviado',
                      `Recordatorio de cita enviado al ${selectedOwner.phone}.`
                    )
                  }
                  className="flex items-center gap-1 px-3.5 py-2 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-primary text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">chat</span>
                  <span>WhatsApp / Recordatorio</span>
                </button>
                <button
                  type="button"
                  onClick={openEditOwnerModal}
                  className="flex items-center gap-1 px-3.5 py-2 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-on-surface text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">contact_phone</span>
                  <span>Editar Contacto</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Owner Modal */}
      {ownerModalMode !== 'closed' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOwnerModalMode('closed');
          }}
        >
          <form
            onSubmit={handleSaveOwnerForm}
            className="w-full max-w-lg bg-surface-container-lowest rounded-2xl shadow-2xl border border-surface-container overflow-hidden"
          >
            <div className="px-5 py-4 bg-surface-container-low border-b border-surface-container flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-on-surface">
                {ownerModalMode === 'create'
                  ? 'Registrar Nuevo Propietario'
                  : `Editar Ficha de ${selectedOwner?.shortName}`}
              </h3>
              <button
                type="button"
                onClick={() => setOwnerModalMode('closed')}
                className="p-1 rounded-lg hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Nombre y Apellidos *
                </label>
                <input
                  required
                  type="text"
                  value={ownerFormName}
                  onChange={(e) => setOwnerFormName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    DNI / NIE *
                  </label>
                  <input
                    required
                    type="text"
                    value={ownerFormDni}
                    onChange={(e) => setOwnerFormDni(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Teléfono Móvil *
                  </label>
                  <input
                    required
                    type="text"
                    value={ownerFormPhone}
                    onChange={(e) => setOwnerFormPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={ownerFormEmail}
                    onChange={(e) => setOwnerFormEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Zona / Localidad
                  </label>
                  <input
                    type="text"
                    value={ownerFormCity}
                    onChange={(e) => setOwnerFormCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Dirección Completa
                </label>
                <input
                  type="text"
                  value={ownerFormAddress}
                  onChange={(e) => setOwnerFormAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Autorizaciones / Observaciones
                </label>
                <textarea
                  rows={2}
                  value={ownerFormNotes}
                  onChange={(e) => setOwnerFormNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>
            </div>
            <div className="px-5 py-3.5 bg-surface-container-low border-t border-surface-container flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOwnerModalMode('closed')}
                className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
              >
                Guardar Propietario
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Link New Pet Modal */}
      {petModalOpen && selectedOwner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPetModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSaveNewPet}
            className="w-full max-w-md bg-surface-container-lowest rounded-2xl shadow-2xl border border-surface-container overflow-hidden"
          >
            <div className="px-5 py-4 bg-surface-container-low border-b border-surface-container flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-on-surface">
                Vincular Mascota a {selectedOwner.shortName}
              </h3>
              <button
                type="button"
                onClick={() => setPetModalOpen(false)}
                className="p-1 rounded-lg hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Nombre de la Mascota *
                </label>
                <input
                  required
                  type="text"
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
                  placeholder="Ej. Kira"
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Especie *
                  </label>
                  <select
                    value={petSpecies}
                    onChange={(e) => setPetSpecies(e.target.value as typeof petSpecies)}
                    className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="Canino">Canino</option>
                    <option value="Felino">Felino</option>
                    <option value="Exótico">Exótico</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Peso (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={petWeight}
                    onChange={(e) => setPetWeight(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Raza</label>
                <input
                  type="text"
                  value={petBreed}
                  onChange={(e) => setPetBreed(e.target.value)}
                  placeholder="Ej. Border Collie"
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Microchip ISO 11784
                </label>
                <input
                  type="text"
                  value={petChip}
                  onChange={(e) => setPetChip(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="px-5 py-3.5 bg-surface-container-low border-t border-surface-container flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPetModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
              >
                Vincular Mascota
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
