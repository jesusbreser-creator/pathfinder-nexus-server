const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

// Healthcheck endpoint
app.get('/', (req, res) => {
  res.send('🧙‍♂️ ¡Servidor de Red de ROL CRUDO en funcionamiento!');
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Permite conexiones desde Vercel y localhost
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log(`🔌 Cliente conectado: ${socket.id}`);

  // Evento para unirse a una campaña o lobby
  socket.on('join-room', (roomName) => {
    // Si nos unimos a una campaña, salimos de otras campañas para evitar escuchar cruces,
    // pero MANTENEMOS la conexión al 'nexus-lobby' y al ID privado.
    if (roomName.startsWith('nexus-campaign-')) {
      for (const room of socket.rooms) {
        if (room !== socket.id && room !== 'nexus-lobby' && room.startsWith('nexus-campaign-')) {
          socket.leave(room);
        }
      }
    }
    socket.join(roomName);
    console.log(`👤 Socket ${socket.id} se unió a la sala: ${roomName} (Salas activas: ${Array.from(socket.rooms).join(', ')})`);
  });

  // Evento para retransmitir mensajes del VTT
  socket.on('nexus-broadcast', ({ room, payload }) => {
    // Retransmitir a todos los demás en la sala
    socket.to(room).emit('nexus-event', payload);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Cliente desconectado: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Servidor de Sockets iniciado en el puerto ${PORT}`);
});
