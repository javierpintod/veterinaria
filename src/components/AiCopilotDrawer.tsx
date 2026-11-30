import React, { useState } from 'react';
import type { Patient } from '../types/clinical';

interface AiCopilotDrawerProps {
  open: boolean;
  onClose: () => void;
  activePatient: Patient;
}

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

const QUICK_PROMPTS = [
  '¿Qué dosis de Maropitant corresponde al peso actual?',
  'Evalúa interacciones farmacológicas según alergias registradas',
  'Sugiere perfil nutricional y calendario de seguimiento',
];

export const AiCopilotDrawer: React.FC<AiCopilotDrawerProps> = ({
  open,
  onClose,
  activePatient,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Copiloto Clínico activo para ${activePatient.name} (${activePatient.species} · ${activePatient.breed}, ${activePatient.weightKg.toFixed(2)} kg). Puedes consultarme sobre dosificación, interacciones con alergias o diagnóstico diferencial.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  async function sendQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          context: {
            patientName: activePatient.name,
            species: activePatient.species,
            breed: activePatient.breed,
            weightKg: activePatient.weightKg,
            age: activePatient.ageLabel,
            allergies: activePatient.allergies,
            recentConsultations: activePatient.consultations.slice(0, 2).map((c) => ({
              date: c.dateLabel,
              diagnosis: c.diagnosis,
              treatment: c.treatment,
            })),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'No se pudo obtener respuesta del Copiloto IA.');
      } else {
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', text: data.reply },
        ]);
      }
    } catch {
      setErrorMsg('Error de conexión con el servidor clínico.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-inverse-surface/40 backdrop-blur-xs">
      <div className="w-full max-w-lg h-full bg-surface-container-lowest shadow-2xl flex flex-col justify-between border-l border-surface-container">
        <div className="p-5 bg-gradient-to-r from-surface-container-low to-tertiary-fixed/40 border-b border-surface-container flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-container text-on-tertiary flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[22px]">auto_awesome</span>
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-on-surface">
                Copiloto Clínico IA
              </h2>
              <p className="text-xs text-on-surface-variant">
                Contexto activo: {activePatient.name} ({activePatient.hcCode})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
            aria-label="Cerrar Copiloto IA"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`p-3.5 rounded-xl text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-primary text-on-primary self-end max-w-[85%]'
                  : 'bg-surface-container-low text-on-surface self-start max-w-[92%]'
              }`}
            >
              {m.text}
            </div>
          ))}

          {loading && (
            <div className="p-3.5 rounded-xl bg-surface-container-low text-on-surface-variant text-sm flex items-center gap-2 self-start">
              <span className="material-symbols-outlined text-[18px] animate-spin text-tertiary">
                sync
              </span>
              <span>Analizando historial clínico...</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-medium">
              {errorMsg}
            </div>
          )}
        </div>

        <div className="p-4 bg-surface-container-low border-t border-surface-container flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuestion(q)}
                className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-primary font-medium transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Consulta clínica, dosis o diagnóstico diferencial..."
              className="flex-1 px-3.5 py-2.5 rounded-lg bg-surface-container-lowest border border-surface-container-high text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-2.5 rounded-lg bg-tertiary-container hover:bg-tertiary text-on-tertiary text-sm font-semibold disabled:opacity-50 transition-colors cursor-pointer"
            >
              Enviar
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
