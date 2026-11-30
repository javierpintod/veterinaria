import React, { useMemo, useState } from 'react';
import { CLINIC_LOGO_URL, DOCTOR_AVATAR_URL } from '../data/initialData';
import type { AppRoute, ClinicNotification, Owner, Patient } from '../types/clinical';
import { SafeImage } from './SafeImage';

interface AppShellProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenNewConsultation: () => void;
  onOpenCopilot: () => void;
  patients: Patient[];
  owners: Owner[];
  onSelectPatient: (patientId: string) => void;
  onSelectOwner: (ownerId: string) => void;
  notifications: ClinicNotification[];
  onMarkNotificationRead: (id: string) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: AppRoute;
  label: string;
  subtitle: string;
  icon: string;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    subtitle: 'KPIs & Reporte Ejecutivo IA',
    icon: 'grid_view',
  },
  {
    id: 'ficha-clinica',
    label: 'Ficha Clínica & Pacientes',
    subtitle: 'Perfil, historial & constantes',
    icon: 'pets',
  },
  {
    id: 'vacunacion',
    label: 'Vacunación & Inmunizaciones',
    subtitle: 'Lotes, alertas & calendario',
    icon: 'vaccines',
  },
  {
    id: 'directorio',
    label: 'Directorio Propietarios',
    subtitle: 'Clientes & tutores vinculados',
    icon: 'contact_page',
  },
  {
    id: 'facturacion',
    label: 'Facturación & Caja',
    subtitle: 'Cobro de consulta & farmacia',
    icon: 'point_of_sale',
  },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  onNavigate,
  onOpenNewConsultation,
  onOpenCopilot,
  patients,
  owners,
  onSelectPatient,
  onSelectOwner,
  notifications,
  onMarkNotificationRead,
  children,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { matchedPatients: [], matchedOwners: [] };

    const matchedPatients = patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.microchip.toLowerCase().includes(q) ||
        p.hcCode.toLowerCase().includes(q) ||
        p.breed.toLowerCase().includes(q)
    );

    const matchedOwners = owners.filter(
      (o) =>
        o.fullName.toLowerCase().includes(q) ||
        o.dni.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q)
    );

    return { matchedPatients: matchedPatients.slice(0, 4), matchedOwners: matchedOwners.slice(0, 3) };
  }, [searchQuery, patients, owners]);

  const effectiveNavRoute: AppRoute =
    activeRoute === 'confirmacion-receta' ? 'ficha-clinica' : activeRoute;

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-inverse-surface/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Navigation Sidebar */}
      <aside
        className={`no-print fixed left-0 top-0 h-full w-72 bg-surface-container-lowest z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-r border-surface-container transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col">
          <button
            type="button"
            onClick={() => {
              onNavigate('dashboard');
              setMobileMenuOpen(false);
            }}
            className="h-16 px-6 flex items-center gap-3 bg-surface-container-lowest text-left hover:bg-surface-container-low/50 transition-colors cursor-pointer"
          >
            <SafeImage
              src={CLINIC_LOGO_URL}
              alt="VetCare Pro Logo"
              className="h-9 w-9 rounded-lg object-contain shrink-0"
              fallbackIcon="local_hospital"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-display text-base font-bold text-primary leading-tight tracking-tight truncate">
                VetCare Pro
              </span>
              <span className="text-[11px] font-medium text-on-surface-variant truncate">
                Hospital Clínico Veterinario
              </span>
            </div>
          </button>

          <div className="px-4 py-2 mt-1">
            <div className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider px-2 py-1">
              Módulos Clínicos
            </div>
          </div>

          <nav className="flex flex-col gap-1 px-3">
            {NAV_ITEMS.map((item) => {
              const isActive = effectiveNavRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full text-left flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all cursor-pointer ${
                    isActive
                      ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px] shrink-0">
                    {item.icon}
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-semibold leading-snug truncate">
                      {item.label}
                    </span>
                    <span
                      className={`text-[11px] leading-tight truncate ${
                        isActive ? 'text-on-primary/85 font-normal' : 'opacity-80 font-normal'
                      }`}
                    >
                      {item.subtitle}
                    </span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Operational Card */}
        <div className="p-4 bg-surface-container-low flex flex-col gap-2.5 border-t border-surface-container">
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-lowest shadow-[0_1px_6px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-primary">
                emergency
              </span>
              <span className="text-xs text-primary font-semibold">Abierto 24h</span>
            </div>
            <span className="text-[11px] text-on-surface-variant font-medium">
              Urgencias Activas
            </span>
          </div>
          <div className="flex flex-col gap-1 px-1.5 text-[11px] text-on-surface-variant">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px] text-secondary">
                  verified_user
                </span>
                Normativa RD 666/2023
              </span>
              <span className="font-mono text-primary font-semibold">Activa</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px] text-primary">
                  thermostat
                </span>
                Cadena de Frío
              </span>
              <span className="font-mono font-semibold text-on-surface tabular-nums">+3.8 °C</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="lg:pl-72">
        {/* Top Command Header */}
        <header className="no-print sticky top-0 h-16 bg-surface-container-lowest/90 backdrop-blur-xl z-30 shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-surface-container/60">
          <div className="h-16 w-full px-4 sm:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 max-w-md relative">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container"
                aria-label="Abrir menú"
              >
                <span className="material-symbols-outlined text-[22px]">menu</span>
              </button>

              <div className="relative flex-1">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                  search
                </span>
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  className="w-full pl-10 pr-4 py-2 bg-surface-container-low rounded-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all"
                  placeholder="Buscar por DNI, microchip o mascota..."
                  type="text"
                />

                {searchFocused && searchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-2 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-container p-2 z-50 max-h-80 overflow-y-auto">
                    {searchResults.matchedPatients.length === 0 &&
                    searchResults.matchedOwners.length === 0 ? (
                      <div className="p-3 text-xs text-on-surface-variant text-center">
                        Sin resultados para “{searchQuery}”
                      </div>
                    ) : (
                      <>
                        {searchResults.matchedPatients.length > 0 && (
                          <div className="mb-1">
                            <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                              Pacientes
                            </div>
                            {searchResults.matchedPatients.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onMouseDown={() => {
                                  onSelectPatient(p.id);
                                  onNavigate('ficha-clinica');
                                  setSearchQuery('');
                                }}
                                className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-surface-container-low text-left transition-colors"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <SafeImage
                                    src={p.photoUrl}
                                    alt={p.name}
                                    className="w-8 h-8 rounded-lg object-cover shrink-0"
                                    fallbackText={p.name.slice(0, 2).toUpperCase()}
                                  />
                                  <div className="min-w-0">
                                    <div className="text-sm font-semibold text-on-surface truncate">
                                      {p.name} · {p.breed}
                                    </div>
                                    <div className="text-[11px] font-mono text-on-surface-variant truncate">
                                      {p.hcCode} · Chip {p.microchip}
                                    </div>
                                  </div>
                                </div>
                                <span className="text-xs font-semibold text-primary shrink-0">
                                  Ver Ficha
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                        {searchResults.matchedOwners.length > 0 && (
                          <div>
                            <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                              Propietarios
                            </div>
                            {searchResults.matchedOwners.map((o) => (
                              <button
                                key={o.id}
                                type="button"
                                onMouseDown={() => {
                                  onSelectOwner(o.id);
                                  onNavigate('directorio');
                                  setSearchQuery('');
                                }}
                                className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-surface-container-low text-left transition-colors"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <SafeImage
                                    src={o.avatarUrl}
                                    alt={o.fullName}
                                    className="w-8 h-8 rounded-full object-cover shrink-0"
                                    fallbackText={o.shortName.slice(0, 2).toUpperCase()}
                                  />
                                  <div className="min-w-0">
                                    <div className="text-sm font-semibold text-on-surface truncate">
                                      {o.fullName}
                                    </div>
                                    <div className="text-[11px] font-mono text-on-surface-variant truncate">
                                      DNI {o.dni} · {o.phone}
                                    </div>
                                  </div>
                                </div>
                                <span className="text-xs font-semibold text-secondary shrink-0">
                                  Directorio
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenNewConsultation}
                className="flex items-center gap-1.5 bg-primary text-on-primary px-3.5 py-2 rounded-lg hover:bg-primary-container transition-all shadow-sm text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                <span className="hidden sm:inline">Nueva Consulta</span>
              </button>

              <button
                type="button"
                onClick={onOpenCopilot}
                className="flex items-center gap-1.5 bg-tertiary-fixed text-on-tertiary-fixed px-3.5 py-2 rounded-lg hover:bg-tertiary-fixed-dim transition-all text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-tertiary">
                  auto_awesome
                </span>
                <span className="hidden md:inline">Copiloto IA</span>
              </button>

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  className="relative flex items-center justify-center p-2 rounded-lg hover:bg-surface-container transition-colors cursor-pointer"
                  aria-label="Notificaciones clínicas"
                >
                  <span className="material-symbols-outlined text-on-surface-variant text-[22px]">
                    notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-error text-on-error text-[10px] flex items-center justify-center font-bold tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface-container-lowest rounded-xl shadow-2xl border border-surface-container p-3 z-50">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-surface-container">
                      <span className="font-display text-sm font-bold text-on-surface">
                        Alertas y Notificaciones
                      </span>
                      <span className="text-xs text-on-surface-variant tabular-nums">
                        {unreadCount} pendientes
                      </span>
                    </div>
                    <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            onMarkNotificationRead(n.id);
                            onNavigate(n.targetRoute);
                            setNotifOpen(false);
                          }}
                          className={`w-full text-left p-2.5 rounded-lg transition-colors cursor-pointer ${
                            n.read
                              ? 'bg-surface-container-low/40 opacity-75'
                              : 'bg-surface-container-low hover:bg-surface-container'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-xs font-bold ${
                                n.severity === 'error'
                                  ? 'text-error'
                                  : n.severity === 'warning'
                                    ? 'text-amber-700'
                                    : 'text-primary'
                              }`}
                            >
                              {n.title}
                            </span>
                            <span className="text-[11px] text-on-surface-variant shrink-0">
                              {n.timeAgo}
                            </span>
                          </div>
                          <p className="text-xs text-on-surface-variant mt-0.5 leading-snug">
                            {n.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2.5 pl-2.5 border-l border-surface-container-high">
                <SafeImage
                  src={DOCTOR_AVATAR_URL}
                  alt="Dra. Elena Ramos"
                  className="w-8 h-8 rounded-full object-cover shadow-sm shrink-0"
                  fallbackText="ER"
                />
                <div className="hidden xl:flex flex-col text-left">
                  <span className="text-xs font-semibold text-on-surface leading-tight whitespace-nowrap">
                    Dra. Elena Ramos
                  </span>
                  <span className="text-[11px] text-on-surface-variant leading-none whitespace-nowrap">
                    Mat. Col. #28491
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="w-full min-h-[calc(100vh-4rem)] bg-surface">{children}</main>
      </div>
    </div>
  );
};
