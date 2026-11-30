import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_PORT = parseInt(process.env.PORT || '8080', 10);
const JWT_SECRET = '404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970';
const STATIC_INDEX = path.join(__dirname, 'src/main/resources/static/index.html');

// Memoria inicial sincronizada con DataInitializer de Spring Boot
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
    ownerEmail: 'valentina.silva@email.com',
    allergies: 'Cefalexina (reacción cutánea moderada)',
    statusLabel: 'En tratamiento',
    photoUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=400'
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
    photoUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=400'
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
    photoUrl: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5455?auto=format&fit=crop&q=80&w=400'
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
    createdAt: new Date().toISOString()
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

function parseJsonBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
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

  // Manejo de CORS Preflight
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
      version: '1.0.0',
      auth: 'JWT Bearer Token'
    });
  }

  // 3. Autenticación JWT: Login
  if (pathname === '/api/auth/login' && method === 'POST') {
    const body = await parseJsonBody(req);
    const identifier = body.username;
    const password = body.password;

    const user = users.find(u => u.username === identifier || u.email === identifier);
    if (!user || user.passwordHash !== hashPassword(password)) {
      return sendJson(res, 401, {
        error: 'Credenciales inválidas',
        message: 'Usuario o contraseña incorrectos'
      });
    }

    const token = createJwt({ sub: user.username, role: user.role, id: user.id });
    return sendJson(res, 200, {
      token,
      tokenType: 'Bearer',
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      licenseNumber: user.licenseNumber
    });
  }

  // 4. Autenticación JWT: Registro
  if (pathname === '/api/auth/register' && method === 'POST') {
    const body = await parseJsonBody(req);
    const { username, email, password, fullName, licenseNumber } = body;

    if (!username || !password) {
      return sendJson(res, 400, { error: 'Faltan campos obligatorios' });
    }

    if (users.some(u => u.username === username || u.email === email)) {
      return sendJson(res, 400, { error: 'El usuario o correo ya está registrado' });
    }

    const newUser = {
      id: users.length + 1,
      username,
      email: email || username,
      passwordHash: hashPassword(password),
      fullName: fullName || 'Médico Veterinario',
      role: 'ROLE_VET',
      licenseNumber: licenseNumber || 'MP-' + Math.floor(10000 + Math.random() * 90000)
    };

    users.push(newUser);
    const token = createJwt({ sub: newUser.username, role: newUser.role, id: newUser.id });
    return sendJson(res, 201, {
      token,
      tokenType: 'Bearer',
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      fullName: newUser.fullName,
      role: newUser.role,
      licenseNumber: newUser.licenseNumber
    });
  }

  // 5. Autenticación JWT: Usuario actual /api/auth/me
  if (pathname === '/api/auth/me' && method === 'GET') {
    const authHeader = req.headers['authorization'] || '';
    const token = authHeader.replace(/^Bearer\s+/i, '');
    const payload = verifyJwt(token);

    if (!payload) {
      return sendJson(res, 401, { error: 'No autorizado: Token JWT inválido o expirado' });
    }

    const user = users.find(u => u.username === payload.sub);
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

  // 6. Dashboard Stats
  if (pathname === '/api/dashboard/stats' && method === 'GET') {
    return sendJson(res, 200, {
      totalPatients: patients.length,
      todayConsultations: consultations.length,
      pendingVaccines: vaccinations.filter(v => v.status === 'PENDIENTE').length,
      inTreatmentCount: patients.filter(p => p.statusLabel === 'En tratamiento' || p.statusLabel === 'En observación').length
    });
  }

  // 7. Pacientes: GET /api/patients
  if (pathname === '/api/patients' && method === 'GET') {
    const q = url.searchParams.get('query')?.toLowerCase();
    if (q) {
      const filtered = patients.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.hcCode.toLowerCase().includes(q) ||
        p.ownerName.toLowerCase().includes(q) ||
        (p.breed && p.breed.toLowerCase().includes(q))
      );
      return sendJson(res, 200, filtered);
    }
    return sendJson(res, 200, patients);
  }

  // Pacientes: GET /api/patients/:id
  const patientMatch = pathname.match(/^\/api\/patients\/(\d+)$/);
  if (patientMatch && method === 'GET') {
    const id = parseInt(patientMatch[1]);
    const patient = patients.find(p => p.id === id);
    if (patient) return sendJson(res, 200, patient);
    return sendJson(res, 404, { error: 'Paciente no encontrado' });
  }

  // Pacientes: POST /api/patients (Protegido con JWT)
  if (pathname === '/api/patients' && method === 'POST') {
    const authHeader = req.headers['authorization'] || '';
    const payload = verifyJwt(authHeader.replace(/^Bearer\s+/i, ''));
    if (!payload) {
      return sendJson(res, 401, { error: 'No autorizado: Debes iniciar sesión con JWT para registrar pacientes' });
    }

    const body = await parseJsonBody(req);
    const newPatient = {
      id: patients.length + 1,
      hcCode: body.hcCode || 'HC-' + Math.floor(1000 + Math.random() * 9000),
      name: body.name,
      species: body.species || 'Canino',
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
      photoUrl: body.photoUrl || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=400'
    };

    patients.unshift(newPatient);
    return sendJson(res, 201, newPatient);
  }

  // 8. Consultas: GET /api/consultations
  if (pathname === '/api/consultations' && method === 'GET') {
    const patientId = url.searchParams.get('patientId');
    if (patientId) {
      const pid = parseInt(patientId);
      return sendJson(res, 200, consultations.filter(c => c.patientId === pid));
    }
    return sendJson(res, 200, consultations);
  }

  // Consultas: POST /api/consultations (Protegido con JWT)
  if (pathname === '/api/consultations' && method === 'POST') {
    const authHeader = req.headers['authorization'] || '';
    const payload = verifyJwt(authHeader.replace(/^Bearer\s+/i, ''));
    if (!payload) {
      return sendJson(res, 401, { error: 'No autorizado: Debes iniciar sesión con JWT para registrar consultas' });
    }

    const body = await parseJsonBody(req);
    const newConsultation = {
      id: consultations.length + 1,
      code: 'CNS-2026-' + Math.floor(1000 + Math.random() * 9000),
      patientId: parseInt(body.patientId),
      vetName: body.vetName || payload.sub,
      consultationType: body.consultationType || 'GENERAL',
      title: body.title,
      chiefComplaint: body.chiefComplaint || '',
      anamnesis: body.anamnesis || '',
      temperatureC: parseFloat(body.temperatureC) || null,
      heartRateBpm: parseInt(body.heartRateBpm) || null,
      respiratoryRateRpm: parseInt(body.respiratoryRateRpm) || null,
      weightKg: parseFloat(body.weightKg) || null,
      diagnosis: body.diagnosis || '',
      treatment: body.treatment || '',
      createdAt: new Date().toISOString()
    };

    consultations.unshift(newConsultation);
    return sendJson(res, 201, newConsultation);
  }

  // 9. Vacunaciones: GET /api/vaccinations
  if (pathname === '/api/vaccinations' && method === 'GET') {
    const patientId = url.searchParams.get('patientId');
    if (patientId) {
      const pid = parseInt(patientId);
      return sendJson(res, 200, vaccinations.filter(v => v.patientId === pid));
    }
    return sendJson(res, 200, vaccinations);
  }

  // 404 para cualquier otra ruta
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
    console.log(`🛡️  Seguridad: JWT Bearer Authentication Habilitada`);
    console.log(`🔑 Credenciales Demo: vet@vetcare.com / password123`);
    console.log(`=======================================================`);
  });
}

startServer(DEFAULT_PORT);
