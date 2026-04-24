import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import { ClientToServerEvents, ServerToClientEvents } from './shared-types';
import { Room } from './room';

const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '*';

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN }));

// Health check (útil para Render/Railway)
app.get('/health', (_req, res) => {
  res.json({ ok: true, rooms: rooms.size, uptime: process.uptime() });
});

// Home page simple
app.get('/', (_req, res) => {
  res.type('text/plain').send('Q-Desafío Server OK · Socket.IO listo');
});

const server = http.createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
  cors: { origin: CLIENT_ORIGIN, methods: ['GET', 'POST'] },
  // Tiempo que se permite a un jugador reconectarse antes de marcarlo como muerto
  pingTimeout: 60000
});

// ============================================================
//  REGISTRO DE SALAS
// ============================================================
const rooms = new Map<string, Room>();

function generateRoomCode(): string {
  // Códigos de 4 letras (excluyendo caracteres confusos)
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code: string;
  do {
    code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
  } while (rooms.has(code));
  return code;
}

/** Encuentra la sala en la que está un socket dado */
function findRoomBySocket(socketId: string): Room | undefined {
  for (const room of rooms.values()) {
    if (room.hasPlayer(socketId)) return room;
  }
  return undefined;
}

// ============================================================
//  HANDLERS DE SOCKET.IO
// ============================================================

io.on('connection', (socket) => {
  console.log(`[+] Socket conectado: ${socket.id}`);

  // -------- Crear sala --------
  socket.on('room:create', ({ playerName, avatar }, cb) => {
    const name = (playerName || '').trim();
    if (name.length < 1 || name.length > 16) {
      return cb({ ok: false, error: 'INVALID_NAME' });
    }
    const code = generateRoomCode();
    const room = new Room(code, socket.id, io);
    room.addPlayer(socket.id, name, avatar);
    rooms.set(code, room);
    socket.join(code);
    console.log(`[room] Creada sala ${code} por ${name} (${socket.id})`);
    cb({ ok: true, code });
    room.broadcastState();
  });

  // -------- Unirse a sala --------
  socket.on('room:join', ({ code, playerName, avatar }, cb) => {
    const normalizedCode = (code || '').trim().toUpperCase();
    const room = rooms.get(normalizedCode);
    if (!room) {
      return cb({ ok: false, error: 'ROOM_NOT_FOUND' });
    }
    if (room.phase !== 'lobby') {
      return cb({ ok: false, error: 'GAME_ALREADY_STARTED' });
    }
    if (room.players.length >= 20) {
      return cb({ ok: false, error: 'ROOM_FULL' });
    }
    const name = (playerName || '').trim();
    if (name.length < 1 || name.length > 16) {
      return cb({ ok: false, error: 'INVALID_NAME' });
    }
    if (room.isNameTaken(name)) {
      return cb({ ok: false, error: 'NAME_TAKEN' });
    }
    room.addPlayer(socket.id, name, avatar);
    socket.join(normalizedCode);
    console.log(`[room] ${name} se unió a ${normalizedCode}`);
    cb({ ok: true });
    room.broadcastState();
  });

  // -------- Actualizar settings (solo host) --------
  socket.on('room:updateSettings', (settings) => {
    const room = findRoomBySocket(socket.id);
    if (!room || !room.isHost(socket.id)) return;
    room.updateSettings(settings);
  });

  // -------- Iniciar juego (solo host) --------
  socket.on('room:start', () => {
    const room = findRoomBySocket(socket.id);
    if (!room || !room.isHost(socket.id)) return;
    console.log(`[room] ${room.code} inicia con ${room.players.length} jugadores`);
    room.startGame();
  });

  // -------- Responder a la ronda --------
  socket.on('round:answer', ({ selectedPosition }) => {
    const room = findRoomBySocket(socket.id);
    if (!room) return;
    room.submitAnswer(socket.id, selectedPosition);
  });

  // -------- Avanzar a la siguiente ronda (solo host) --------
  socket.on('round:next', () => {
    const room = findRoomBySocket(socket.id);
    if (!room || !room.isHost(socket.id)) return;
    room.nextRound();
  });

  // -------- Volver a jugar (solo host) --------
  socket.on('room:playAgain', () => {
    const room = findRoomBySocket(socket.id);
    if (!room || !room.isHost(socket.id)) return;
    room.playAgain();
  });

  // -------- Salir de la sala --------
  socket.on('room:leave', () => {
    handleDisconnect(socket.id, true);
  });

  // -------- Desconexión --------
  socket.on('disconnect', (reason) => {
    console.log(`[-] Socket desconectado: ${socket.id} (${reason})`);
    handleDisconnect(socket.id, false);
  });
});

/**
 * Maneja desconexión/salida de un socket.
 * Si era el último jugador, destruye la sala.
 */
function handleDisconnect(socketId: string, deliberate: boolean): void {
  const room = findRoomBySocket(socketId);
  if (!room) return;

  if (deliberate || room.phase === 'lobby' || room.phase === 'final') {
    // Lo removemos por completo
    room.removePlayer(socketId);
  } else {
    // Durante el juego, lo marcamos como desconectado (podría reconectarse)
    room.markDisconnected(socketId);
  }

  // Si la sala quedó vacía, destruirla
  if (room.players.length === 0) {
    console.log(`[room] ${room.code} vacía, destruyendo`);
    room.destroy();
    rooms.delete(room.code);
  } else {
    room.broadcastState();
  }
}

// ============================================================
//  LIMPIEZA PERIÓDICA DE SALAS ABANDONADAS
// ============================================================
// Cada 5 minutos: elimina salas sin actividad hace > 1 hora
setInterval(() => {
  const now = Date.now();
  const ONE_HOUR = 60 * 60 * 1000;
  for (const [code, room] of rooms.entries()) {
    if (now - room.lastActivity > ONE_HOUR) {
      console.log(`[cleanup] Sala ${code} inactiva, eliminando`);
      room.destroy();
      rooms.delete(code);
    }
  }
}, 5 * 60 * 1000);

// ============================================================
server.listen(PORT, () => {
  console.log(`🚀 Q-Desafío Server corriendo en puerto ${PORT}`);
  console.log(`   CORS origin: ${CLIENT_ORIGIN}`);
});
