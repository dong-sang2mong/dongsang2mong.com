const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');

const app = express();
const httpServer = createServer(app);
const ALLOWED_ORIGINS = process.env.CLIENT_URL
  ? [process.env.CLIENT_URL, 'http://localhost:5175', 'http://localhost:5173']
  : ['http://localhost:5175', 'http://localhost:5173'];

const io = new Server(httpServer, {
  cors: { origin: ALLOWED_ORIGINS, methods: ['GET', 'POST'] },
});

// players: Record<socketId, PlayerData>
const players = {};
const chatTimers = {};

io.on('connection', (socket) => {
  console.log('[+]', socket.id);

  socket.on('join', ({ name, color }) => {
    players[socket.id] = {
      id: socket.id,
      name: String(name || '익명').substring(0, 12),
      color: String(color || '#6366f1'),
      position: { x: 0, y: 0, z: 6 },
      targetPosition: { x: 0, y: 0, z: 6 },
      message: null,
    };
    io.emit('players_update', players);
  });

  socket.on('move', ({ x, z }) => {
    if (!players[socket.id]) return;
    players[socket.id].targetPosition = { x: Number(x) || 0, y: 0, z: Number(z) || 0 };
    io.emit('players_update', players);
  });

  socket.on('chat', ({ message }) => {
    if (!players[socket.id]) return;
    const msg = String(message || '').trim().substring(0, 40);
    if (!msg) return;
    players[socket.id].message = msg;
    io.emit('players_update', players);

    if (chatTimers[socket.id]) clearTimeout(chatTimers[socket.id]);
    chatTimers[socket.id] = setTimeout(() => {
      if (players[socket.id]) {
        players[socket.id].message = null;
        io.emit('players_update', players);
      }
      delete chatTimers[socket.id];
    }, 10000);
  });

  socket.on('disconnect', () => {
    console.log('[-]', socket.id);
    delete players[socket.id];
    if (chatTimers[socket.id]) {
      clearTimeout(chatTimers[socket.id]);
      delete chatTimers[socket.id];
    }
    io.emit('players_update', players);
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Multiplayer server on :${PORT}`);
});
