import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_PORT = parseInt(process.env.PORT || '8084', 10);
const JWT_SECRET = '404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970';
const STATIC_INDEX = path.join(__dirname, 'src/main/resources/static/index.html');

// Usuarios por rol sincronizados con DataInitializer de Spring Boot
const users = [
  {
    id: 1,
    username: 'vet@vetcare.com',
    email: 'vet@vetcare.com',
    passwordHash: hashPassword('password123'),
    fullName: 'Dra. Camila Morales',
    role: 'ROLE_VET',
    licenseNumber: 'MP-84920'
  },
  {
    id: 2,
    username: 'admin@vetcare.com',
    email: 'admin@vetcare.com',
    passwordHash: hashPassword('admin123'),
    fullName: 'Dr. Javier Soto',
    role: 'ROLE_ADMIN',
    licenseNumber: 'MP-11234'
  },
  {
    id: 3,
    username: 'asistente@vetcare.com',
    email: 'asistente@vetcare.com',
    passwordHash: hashPassword('asistente123'),
    fullName: 'Sofía Herrera',
    role: 'ROLE_ASSISTANT',
    licenseNumber: 'TEC-4021'
  },
  {
    id: 4,
    username: 'tutor@vetcare.com',
    email: 'tutor@vetcare.com',
    passwordHash: hashPassword('tutor123'),
    fullName: 'Valentina Silva',
    role: 'ROLE_OWNER',
    licenseNumber: null
  }
];

let patients = [
  {
    id: 1,
    hcCode: 'HC-9482',
    name: 'Thor',
    species: 'Canino',
    breed: 'Golden Retriever',
    sex: 'Macho',
    neutered: true,
    birthDate: '2022-09-15',
    weightKg: 32.4,
    microchip: '981098107654321',
    ownerName: 'Valentina Silva',
    ownerPhone: '+56 9 8765 4321',
    ownerEmail: 'tutor@vetcare.com',
    allergies: 'Cefalexina (reacción cutánea moderada)',
    statusLabel: 'En tratamiento',
    photoUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=500'
  },
  {
    id: 2,
    hcCode: 'HC-8301',
    name: 'Luna',
    species: 'Felino',
    breed: 'Siamés',
    sex: 'Hembra',
    neutered: true,
    birthDate: '2024-03-20',
    weightKg: 4.1,
    microchip: '981098103322119',
    ownerName: 'Carlos Mendoza',
    ownerPhone: '+56 9 9123 4567',
    ownerEmail: 'cmendoza@email.com',
    allergies: 'Ninguna conocida',
    statusLabel: 'Estable',
    photoUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=500'
  },
  {
    id: 3,
    hcCode: 'HC-7124',
    name: 'Max',
    species: 'Canino',
    breed: 'Pastor Alemán',
    sex: 'Macho',
    neutered: false,
    birthDate: '2021-11-10',
    weightKg: 36.8,
    microchip: '981098108877665',
    ownerName: 'Daniela Rojas',
    ownerPhone: '+56 9 7788 9900',
    ownerEmail: 'drojas@email.com',
    allergies: 'Ninguna conocida',
    statusLabel: 'En observación',
    photoUrl: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5455?auto=format&fit=crop&q=80&w=500'
  },
  {
    id: 4,
    hcCode: 'HC-6540',
    name: 'Bella',
    species: 'Canino',
    breed: 'Bulldog Francés',
    sex: 'Hembra',
    neutered: true,
    birthDate: '2023-06-12',
    weightKg: 11.2,
    microchip: '981098105544332',
    ownerName: 'Andrés Paredes',
    ownerPhone: '+56 9 6655 4433',
    ownerEmail: 'aparedes@email.com',
    allergies: 'Pollo (dermatitis alimentaria)',
    statusLabel: 'Estable',
    photoUrl: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=500'
  },
  {
    id: 5,
    hcCode: 'HC-5912',
    name: 'Milo',
    species: 'Felino',
    breed: 'Atigrado Europeo',
    sex: 'Macho',
    neutered: true,
    birthDate: '2025-06-05',
    weightKg: 4.8,
    microchip: '981098109911223',
    ownerName: 'Valentina Silva',
    ownerPhone: '+56 9 8765 4321',
    ownerEmail: 'tutor@vetcare.com',
    allergies: 'Ninguna conocida',
    statusLabel: 'Estable',
    photoUrl: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=500'
  },
  {
    id: 6,
    hcCode: 'HC-4410',
    name: 'Kiko',
    species: 'Exótico',
    breed: 'Conejo Holandés Enano',
    sex: 'Macho',
    neutered: false,
    birthDate: '2024-09-18',
    weightKg: 1.6,
    microchip: '981098104411009',
    ownerName: 'Lucía Fernández',
    ownerPhone: '+56 9 5432 1987',
    ownerEmail: 'lfernandez@email.com',
    allergies: 'Amoxicilina (contraindicado en lagomorfos)',
    statusLabel: 'En tratamiento',
    photoUrl: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&q=80&w=500'
  }
];

let consultations = [
  {
    id: 1,
    code: 'CNS-2026-0881',
    patientId: 1,
    vetName: 'Dra. Camila Morales',
    consultationType: 'URGENCIA',
    title: 'Gastroenteritis aguda y letargia moderada',
    chiefComplaint: 'Episodios de vómito bilioso matutino y decaimiento general',
    anamnesis: 'Paciente presenta 3 episodios eméticos en las últimas 12 horas. Ingesta accidental sospechada en parque.',
    temperatureC: 38.8,
    heartRateBpm: 108,
    respiratoryRateRpm: 26,
    weightKg: 32.4,
    diagnosis: 'Gastroenteritis bacteriana / transgresión alimentaria aguda',
    cieVetCode: 'K52.9',
    treatment: 'Fluidoterapia SC, Maropitant (Cerenia) 1mg/kg, Ranitidina y dieta blanda gastrointestinal 5 días.',
    createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString()
  },
  {
    id: 2,
    code: 'CNS-2026-0895',
    patientId: 3,
    vetName: 'Dr. Javier Soto',
    consultationType: 'REVISION',
    title: 'Evaluación ortopédica de cadera',
    chiefComplaint: 'Leve claudicación en miembro posterior derecho tras ejercicio',
    anamnesis: 'Propietaria nota rigidez al levantarse en las mañanas desde hace 4 días.',
    temperatureC: 38.4,
    heartRateBpm: 92,
    respiratoryRateRpm: 22,
    weightKg: 36.8,
    diagnosis: 'Inflamación articular coxofemoral leve en observación',
    cieVetCode: 'M16.9',
    treatment: 'Reposo relativo 7 días, condroprotector oral diario y Meloxicam 0.1mg/kg por 4 días.',
    createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString()
  },
  {
    id: 3,
    code: 'CNS-2026-0902',
    patientId: 6,
    vetName: 'Dra. Camila Morales',
    consultationType: 'GENERAL',
    title: 'Control dental y desgaste de incisivos',
    chiefComplaint: 'Disminución leve en ingesta de heno',
    anamnesis: 'Se observa sobrecrecimiento leve de molares superiores.',
    temperatureC: 39.1,
    heartRateBpm: 190,
    respiratoryRateRpm: 48,
    weightKg: 1.6,
    diagnosis: 'Maloclusión dental leve grado I',
    cieVetCode: 'K07.4',
    treatment: 'Limado dental conservador, aumentar fibra con heno Timothy ad libitum y control en 15 días.',
    createdAt: new Date(Date.now() - 3600 * 1000 * 8).toISOString()
  }
];

let vaccinations = [
  {
    id: 1,
    patientId: 1,
    vaccineName: 'Sextuple Canina (DHPPi/L)',
    applicationDate: '2026-05-15',
    nextDueDate: '2026-11-15',
    batchNumber: 'LT-9948A',
    vetName: 'Dra. Camila Morales',
    status: 'APLICADA'
  },
  {
    id: 2,
    patientId: 1,
    vaccineName: 'Antirrábica',
    applicationDate: '2025-12-10',
    nextDueDate: '2026-12-10',
    batchNumber: 'AR-2025-X',
    vetName: 'Dr. Javier Soto',
    status: 'PENDIENTE'
  },
  {
    id: 3,
    patientId: 2,
    vaccineName: 'Triple Felina (FVRCP)',
    applicationDate: '2026-08-20',
    nextDueDate: '2027-08-20',
    batchNumber: 'TF-8831',
    vetName: 'Dra. Camila Morales',
    status: 'APLICADA'
  },
  {
    id: 4,
    patientId: 3,
    vaccineName: 'Bordetella (Tos de las Perreras)',
    applicationDate: '2025-12-12',
    nextDueDate: '2026-12-12',
    batchNumber: 'BD-7721',
    vetName: 'Dra. Camila Morales',
    status: 'PENDIENTE'
  }
];

// Utilidades JWT con crypto nativo
function base64UrlEncode(str) {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  return Buffer.from(str, 'base64').toString();
}

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function createJwt(payload) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const headerEncoded = base64UrlEncode(JSON.stringify(header));
  const payloadEncoded = base64UrlEncode(JSON.stringify({
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 86400
  }));

  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${headerEncoded}.${payloadEncoded}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${headerEncoded}.${payloadEncoded}.${signature}`;
}

function verifyJwt(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [headerEncoded, payloadEncoded, signature] = parts;
  const expectedSignature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${headerEncoded}.${payloadEncoded}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  if (signature !== expectedSignature) return null;

  try {
    const payload = JSON.parse(base64UrlDecode(payloadEncoded));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

// Patrón Singleton: garantiza una única instancia de sesión activa por usuario
class UserSessionManager {
  static #instance = null;
  #sessions = new Map();

  constructor() {
    if (UserSessionManager.#instance) {
      return UserSessionManager.#instance;
    }
    UserSessionManager.#instance = this;
  }

  static getInstance() {
    if (!UserSessionManager.#instance) {
      UserSessionManager.#instance = new UserSessionManager();
    }
    return UserSessionManager.#instance;
  }

  registerSession(username, jwtToken, role, clientInfo = 'Web Client') {
    const key = username.toLowerCase();
    const previousSessionInvalidated = this.#sessions.has(key);
    const session = {
      sessionId: 'SES-' + crypto.randomBytes(4).toString('hex').toUpperCase(),
      username,
      jwtToken,
      role,
      clientInfo,
      loginAt: new Date().toISOString()
    };
    this.#sessions.set(key, session);
    return { session, previousSessionInvalidated };
  }

  isTokenActive(username, jwtToken) {
    if (!username || !jwtToken) return false;
    const current = this.#sessions.get(username.toLowerCase());
    return Boolean(current && current.jwtToken === jwtToken);
  }

  invalidateSession(username) {
    if (!username) return false;
    return this.#sessions.delete(username.toLowerCase());
  }

  getAllActiveSessions() {
    return Array.from(this.#sessions.values()).map(({ sessionId, username, role, loginAt }) => ({
      sessionId,
      username,
      role,
      loginAt
    }));
  }
}

function authenticateRequest(req) {
  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.replace(/^Bearer\s+/i, '');
  const payload = verifyJwt(token);
  if (!payload) {
    return { ok: false, error: 'No autorizado', message: 'Debes iniciar sesión con un token JWT válido' };
  }
  if (!UserSessionManager.getInstance().isTokenActive(payload.sub, token)) {
    return {
      ok: false,
      sessionReplaced: true,
      error: 'Sesión reemplazada',
      message: 'Tu sesión fue cerrada porque este usuario inició sesión en otra instancia (Sesión Única Singleton).'
    };
  }
  return { ok: true, payload, token };
}

function maskOwnerName(fullName) {
  if (!fullName) return 'Tutor registrado';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1][0]}.`;
}

function parseJsonBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      try {
        const body = Buffer.concat(chunks).toString('utf-8');
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept'
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;
  const method = req.method;

  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept'
    });
    return res.end();
  }

  // 1. Servir interfaz web estática responsiva
  if (pathname === '/' || pathname === '/index.html') {
    if (fs.existsSync(STATIC_INDEX)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(STATIC_INDEX).pipe(res);
    }
    return sendJson(res, 404, { error: 'index.html no encontrado' });
  }

  // 2. Health check
  if (pathname === '/api/health') {
    return sendJson(res, 200, {
      status: 'UP',
      service: 'VetCare Pro API (Spring Boot Compatible)',
      version: '2.0.0',
      auth: 'JWT Bearer Token + Public Consultation Portal'
    });
  }

  // 3. Portal de Consulta Pública (SIN necesidad de inicio de sesión)
  if (pathname === '/api/public/lookup' && method === 'GET') {
    const q = (url.searchParams.get('query') || '').trim().toLowerCase();
    const matches = q
      ? patients.filter(p =>
          p.name.toLowerCase().includes(q) ||
          p.hcCode.toLowerCase().includes(q) ||
          (p.microchip && p.microchip.toLowerCase().includes(q)) ||
          (p.breed && p.breed.toLowerCase().includes(q))
        )
      : patients;

    const results = matches.map(p => {
      const pVaccines = vaccinations.filter(v => v.patientId === p.id);
      const pConsults = consultations.filter(c => c.patientId === p.id);
      const lastC = pConsults[0] || null;
      return {
        id: p.id,
        hcCode: p.hcCode,
        name: p.name,
        species: p.species,
        breed: p.breed,
        sex: p.sex,
        weightKg: p.weightKg,
        microchip: p.microchip,
        statusLabel: p.statusLabel,
        photoUrl: p.photoUrl,
        allergies: p.allergies,
        ownerDisplay: maskOwnerName(p.ownerName),
        vaccines: pVaccines,
        lastConsultation: lastC ? {
          code: lastC.code,
          title: lastC.title,
          consultationType: lastC.consultationType,
          diagnosis: lastC.diagnosis,
          vetName: lastC.vetName,
          createdAt: lastC.createdAt
        } : null
      };
    });

    return sendJson(res, 200, results);
  }

  // 4. Autenticación JWT: Login (Patrón Singleton - 1 instancia por usuario)
  if (pathname === '/api/auth/login' && method === 'POST') {
    const body = await parseJsonBody(req);
    const identifier = (body.username || '').trim();
    const password = body.password || '';

    const user = users.find(u => u.username === identifier || u.email === identifier);
    if (!user || user.passwordHash !== hashPassword(password)) {
      return sendJson(res, 401, {
        error: 'Credenciales inválidas',
        message: 'Usuario o contraseña incorrectos'
      });
    }

    const token = createJwt({ sub: user.username, role: user.role, id: user.id, nonce: crypto.randomBytes(4).toString('hex') });
    const { session, previousSessionInvalidated } = UserSessionManager.getInstance()
      .registerSession(user.username, token, user.role, req.headers['user-agent'] || 'Web Client');

    return sendJson(res, 200, {
      token,
      tokenType: 'Bearer',
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      licenseNumber: user.licenseNumber,
      sessionId: session.sessionId,
      previousSessionInvalidated
    });
  }

  // 5. Autenticación JWT: Registro (Patrón Singleton)
  if (pathname === '/api/auth/register' && method === 'POST') {
    const body = await parseJsonBody(req);
    const { username, email, password, fullName, role, licenseNumber } = body;

    if (!username || !password) {
      return sendJson(res, 400, { error: 'Faltan campos obligatorios' });
    }

    if (users.some(u => u.username === username || u.email === email)) {
      return sendJson(res, 400, { error: 'El usuario o correo ya está registrado' });
    }

    const allowedRoles = ['ROLE_VET', 'ROLE_ASSISTANT', 'ROLE_OWNER', 'ROLE_ADMIN'];
    const assignedRole = allowedRoles.includes(role) ? role : 'ROLE_OWNER';

    const newUser = {
      id: users.length + 1,
      username,
      email: email || username,
      passwordHash: hashPassword(password),
      fullName: fullName || 'Usuario VetCare',
      role: assignedRole,
      licenseNumber: licenseNumber || (assignedRole === 'ROLE_VET' ? 'MP-' + Math.floor(10000 + Math.random() * 90000) : null)
    };

    users.push(newUser);
    const token = createJwt({ sub: newUser.username, role: newUser.role, id: newUser.id, nonce: crypto.randomBytes(4).toString('hex') });
    const { session, previousSessionInvalidated } = UserSessionManager.getInstance()
      .registerSession(newUser.username, token, newUser.role, req.headers['user-agent'] || 'Web Client');

    return sendJson(res, 201, {
      token,
      tokenType: 'Bearer',
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      fullName: newUser.fullName,
      role: newUser.role,
      licenseNumber: newUser.licenseNumber,
      sessionId: session.sessionId,
      previousSessionInvalidated
    });
  }

  // 5b. Logout (invalida la única instancia activa del usuario en el Singleton)
  if (pathname === '/api/auth/logout' && method === 'POST') {
    const auth = authenticateRequest(req);
    if (auth.ok) {
      UserSessionManager.getInstance().invalidateSession(auth.payload.sub);
    }
    return sendJson(res, 200, { message: 'Sesión única cerrada correctamente' });
  }

  // 5c. Monitor de sesiones activas del Singleton
  if (pathname === '/api/auth/sessions' && method === 'GET') {
    const auth = authenticateRequest(req);
    if (!auth.ok) return sendJson(res, 401, auth);
    const sessions = UserSessionManager.getInstance().getAllActiveSessions();
    return sendJson(res, 200, { singletonActiveUsers: sessions.length, sessions });
  }

  // 6. Autenticación JWT: Usuario actual
  if (pathname === '/api/auth/me' && method === 'GET') {
    const auth = authenticateRequest(req);
    if (!auth.ok) return sendJson(res, 401, auth);

    const user = users.find(u => u.username === auth.payload.sub);
    if (!user) return sendJson(res, 404, { error: 'Usuario no encontrado' });

    return sendJson(res, 200, {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      licenseNumber: user.licenseNumber
    });
  }

  // 7. Dashboard Stats enriquecidos
  if (pathname === '/api/dashboard/stats' && method === 'GET') {
    const speciesCount = { Canino: 0, Felino: 0, Exótico: 0 };
    patients.forEach(p => {
      if (speciesCount[p.species] !== undefined) speciesCount[p.species]++;
      else speciesCount[p.species] = 1;
    });

    return sendJson(res, 200, {
      totalPatients: patients.length,
      todayConsultations: consultations.length,
      pendingVaccines: vaccinations.filter(v => v.status === 'PENDIENTE').length,
      appliedVaccines: vaccinations.filter(v => v.status === 'APLICADA').length,
      inTreatmentCount: patients.filter(p => p.statusLabel === 'En tratamiento').length,
      inObservationCount: patients.filter(p => p.statusLabel === 'En observación').length,
      stableCount: patients.filter(p => p.statusLabel === 'Estable').length,
      speciesBreakdown: speciesCount
    });
  }

  // 8. Pacientes: GET /api/patients
  if (pathname === '/api/patients' && method === 'GET') {
    const q = url.searchParams.get('query')?.toLowerCase();
    if (q) {
      const filtered = patients.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.hcCode.toLowerCase().includes(q) ||
        p.ownerName.toLowerCase().includes(q) ||
        (p.breed && p.breed.toLowerCase().includes(q)) ||
        (p.microchip && p.microchip.toLowerCase().includes(q))
      );
      return sendJson(res, 200, filtered);
    }
    return sendJson(res, 200, patients);
  }

  // Pacientes: GET / PUT / DELETE /api/patients/:id
  const patientMatch = pathname.match(/^\/api\/patients\/(\d+)$/);
  if (patientMatch) {
    const id = parseInt(patientMatch[1], 10);
    const idx = patients.findIndex(p => p.id === id);

    if (method === 'GET') {
      if (idx !== -1) return sendJson(res, 200, patients[idx]);
      return sendJson(res, 404, { error: 'Paciente no encontrado' });
    }

    const auth = authenticateRequest(req);
    if (!auth.ok) {
      return sendJson(res, 401, auth);
    }
    const payload = auth.payload;

    if (idx === -1) return sendJson(res, 404, { error: 'Paciente no encontrado' });

    if (method === 'PUT') {
      const body = await parseJsonBody(req);
      patients[idx] = { ...patients[idx], ...body, id };
      return sendJson(res, 200, patients[idx]);
    }

    if (method === 'DELETE') {
      if (payload.role !== 'ROLE_ADMIN' && payload.role !== 'ROLE_VET') {
        return sendJson(res, 403, { error: 'Permisos insuficientes para eliminar pacientes' });
      }
      patients.splice(idx, 1);
      return sendJson(res, 200, { message: 'Paciente eliminado correctamente' });
    }
  }

  // Pacientes: POST /api/patients (Protegido con JWT + Singleton)
  if (pathname === '/api/patients' && method === 'POST') {
    const auth = authenticateRequest(req);
    if (!auth.ok) {
      return sendJson(res, 401, auth);
    }

    const body = await parseJsonBody(req);
    const defaultPhotos = {
      Canino: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=500',
      Felino: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=500',
      Exótico: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&q=80&w=500'
    };

    const species = body.species || 'Canino';
    const nextId = patients.reduce((max, p) => Math.max(max, p.id), 0) + 1;
    const newPatient = {
      id: nextId,
      hcCode: body.hcCode || 'HC-' + Math.floor(1000 + Math.random() * 9000),
      name: body.name,
      species,
      breed: body.breed || 'Mestizo',
      sex: body.sex || 'Macho',
      neutered: Boolean(body.neutered),
      birthDate: body.birthDate || '2023-01-01',
      weightKg: parseFloat(body.weightKg) || 0,
      microchip: body.microchip || '98109' + Math.floor(1000000000 + Math.random() * 9000000000),
      ownerName: body.ownerName,
      ownerPhone: body.ownerPhone || '',
      ownerEmail: body.ownerEmail || '',
      allergies: body.allergies || 'Ninguna conocida',
      statusLabel: body.statusLabel || 'Estable',
      photoUrl: body.photoUrl || defaultPhotos[species] || defaultPhotos.Canino
    };

    patients.unshift(newPatient);
    return sendJson(res, 201, newPatient);
  }

  // 9. Consultas: GET / POST
  if (pathname === '/api/consultations' && method === 'GET') {
    const patientId = url.searchParams.get('patientId');
    if (patientId) {
      const pid = parseInt(patientId, 10);
      return sendJson(res, 200, consultations.filter(c => c.patientId === pid));
    }
    return sendJson(res, 200, consultations);
  }

  if (pathname === '/api/consultations' && method === 'POST') {
    const auth = authenticateRequest(req);
    if (!auth.ok) {
      return sendJson(res, 401, auth);
    }
    const payload = auth.payload;

    const body = await parseJsonBody(req);
    const newConsultation = {
      id: consultations.length + 1,
      code: 'CNS-2026-' + Math.floor(1000 + Math.random() * 9000),
      patientId: parseInt(body.patientId, 10),
      vetName: body.vetName || payload.sub,
      consultationType: body.consultationType || 'GENERAL',
      title: body.title,
      chiefComplaint: body.chiefComplaint || '',
      anamnesis: body.anamnesis || '',
      temperatureC: parseFloat(body.temperatureC) || null,
      heartRateBpm: parseInt(body.heartRateBpm, 10) || null,
      respiratoryRateRpm: parseInt(body.respiratoryRateRpm, 10) || null,
      weightKg: parseFloat(body.weightKg) || null,
      diagnosis: body.diagnosis || '',
      treatment: body.treatment || '',
      createdAt: new Date().toISOString()
    };

    consultations.unshift(newConsultation);
    return sendJson(res, 201, newConsultation);
  }

  // 10. Vacunaciones: GET / POST / PATCH
  if (pathname === '/api/vaccinations' && method === 'GET') {
    const patientId = url.searchParams.get('patientId');
    if (patientId) {
      const pid = parseInt(patientId, 10);
      return sendJson(res, 200, vaccinations.filter(v => v.patientId === pid));
    }
    return sendJson(res, 200, vaccinations);
  }

  const vacStatusMatch = pathname.match(/^\/api\/vaccinations\/(\d+)\/status$/);
  if (vacStatusMatch && method === 'PATCH') {
    const auth = authenticateRequest(req);
    if (!auth.ok) return sendJson(res, 401, auth);

    const vid = parseInt(vacStatusMatch[1], 10);
    const record = vaccinations.find(v => v.id === vid);
    if (!record) return sendJson(res, 404, { error: 'Registro no encontrado' });

    const body = await parseJsonBody(req);
    record.status = body.status || 'APLICADA';
    return sendJson(res, 200, record);
  }

  sendJson(res, 404, { error: 'Ruta no encontrada', path: pathname });
});

function startServer(portToTry) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`⚠️  Puerto ${portToTry} en uso. Intentando en ${portToTry + 1}...`);
      startServer(portToTry + 1);
    } else {
      console.error('Error iniciando servidor:', err);
    }
  });

  server.listen(portToTry, '0.0.0.0', () => {
    console.log(`=======================================================`);
    console.log(`🐾 VetCare Pro Server Activo`);
    console.log(`🌐 URL: http://localhost:${portToTry}`);
    console.log(`🛡️  Seguridad: JWT Multi-Perfil + Portal Consulta Pública`);
    console.log(`=======================================================`);
  });
}

startServer(DEFAULT_PORT);
