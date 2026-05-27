const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

// Healthcheck endpoint
app.get('/', (req, res) => {
  res.send('🧙‍♂️ ¡Servidor de Red de Pathfinder Nexus en funcionamiento!');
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
    // Salir de salas previas excepto de su ID privado
    for (const room of socket.rooms) {
      if (room !== socket.id) {
        socket.leave(room);
      }
    }
    socket.join(roomName);
    console.log(`👤 Socket ${socket.id} se unió a la sala: ${roomName}`);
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
