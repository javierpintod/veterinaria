import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', aiConfigured: Boolean(getGeminiClient()) });
});

app.post('/api/ai/executive-report', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(400).json({
      error: 'No se encontró una clave de Gemini configurada en Settings > Secrets (GEMINI_API_KEY).',
    });
    return;
  }

  try {
    const { timeframe, stats, recentComplaints } = req.body as {
      timeframe?: string;
      stats?: Record<string, unknown>;
      recentComplaints?: string[];
    };

    const startTime = Date.now();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Eres el Copiloto de Inteligencia Epidemiológica y Gestión Clínica de VetCare Pro Hospital Clínico Veterinario.
Genera un reporte ejecutivo breve en español para el período "${timeframe || 'Hoy'}" basado en estos datos reales de la clínica:
Estadísticas: ${JSON.stringify(stats || {})}
Motivos de consulta recientes: ${(recentComplaints || []).join('; ')}

Devuelve un JSON con:
- summary: Un párrafo conciso (máximo 55 palabras) con datos porcentuales realistas y tono médico profesional.
- confidence: string (ej. "97.8%")
- datasetCount: string (ej. "1.486 registros clínicos")
- actions: array de exactamente 2 objetos con { title, description, priority } ("alta" | "media").`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            confidence: { type: Type.STRING },
            datasetCount: { type: Type.STRING },
            actions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  priority: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const latencyMs = Date.now() - startTime;
    const parsed = JSON.parse(response.text || '{}');
    res.json({
      ...parsed,
      latencyMs,
      generatedAt: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    });
  } catch (error) {
    console.error('Error generating executive report:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Error al generar el reporte clínico con Gemini.',
    });
  }
});

app.post('/api/ai/patient-summary', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(400).json({
      error: 'Configura GEMINI_API_KEY en Settings > Secrets para regenerar síntesis clínicas en vivo.',
    });
    return;
  }

  try {
    const { patient } = req.body as { patient?: Record<string, unknown> };
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Eres el Copiloto Clínico Veterinario de VetCare Pro. Analiza la ficha del paciente y genera una síntesis clínica estructurada en español.
Datos del paciente: ${JSON.stringify(patient || {})}
Sé preciso, profesional y conciso.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            consolidatedStatus: { type: Type.STRING },
            relevantDiagnoses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  status: { type: Type.STRING },
                  detail: { type: Type.STRING },
                },
              },
            },
            alerts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  detail: { type: Type.STRING },
                  severity: { type: Type.STRING },
                },
              },
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error) {
    console.error('Error generating patient summary:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Error al generar síntesis del paciente.',
    });
  }
});

app.post('/api/ai/check-interactions', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(400).json({
      error: 'Configura GEMINI_API_KEY en Settings > Secrets para validar interacciones farmacológicas con IA.',
    });
    return;
  }

  try {
    const { patientName, species, weightKg, allergies, diagnosis, treatment } = req.body as {
      patientName?: string;
      species?: string;
      weightKg?: number;
      allergies?: string[];
      diagnosis?: string;
      treatment?: string;
    };

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Evalúa la seguridad farmacológica veterinaria de esta prescripción en español:
Paciente: ${patientName} (${species}, ${weightKg} kg)
Alergias registradas: ${(allergies || []).join(', ') || 'Ninguna'}
Diagnóstico: ${diagnosis}
Tratamiento propuesto: ${treatment}

Responde en JSON con:
- safe: boolean
- statusLabel: string (ej. "Sin conflictos" o "Precaución")
- explanation: string (1-2 frases claras sobre interacciones o verificación de dosis por peso).`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            safe: { type: Type.BOOLEAN },
            statusLabel: { type: Type.STRING },
            explanation: { type: Type.STRING },
          },
        },
      },
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (error) {
    console.error('Error checking interactions:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Error al verificar interacciones farmacológicas.',
    });
  }
});

app.post('/api/ai/copilot', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(400).json({
      error: 'Configura GEMINI_API_KEY en Settings > Secrets para consultar al Copiloto IA.',
    });
    return;
  }

  try {
    const { question, context } = req.body as {
      question: string;
      context?: Record<string, unknown>;
    };

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Contexto clínico actual: ${JSON.stringify(context || {})}

Pregunta del facultativo veterinario: ${question}`,
      config: {
        systemInstruction:
          'Eres el Copiloto Clínico IA de VetCare Pro Hospital Clínico Veterinario. Responde siempre en español médico profesional, de manera estructurada, clara y concisa (máximo 180 palabras). Incluye advertencias de dosificación por peso o alergias si aplican al paciente.',
      },
    });

    res.json({ reply: response.text || 'Sin respuesta generada.' });
  } catch (error) {
    console.error('Error in AI copilot:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Error al consultar al Copiloto IA.',
    });
  }
});

async function startServer() {
  const PORT = 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VetCare Pro server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
