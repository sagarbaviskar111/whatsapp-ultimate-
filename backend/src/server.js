import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/db.js';

import authRoutes from './routes/authRoutes.js';

dotenv.config();
connectDB();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Socket.io injection
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
import deviceRoutes from './routes/deviceRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import autoReplyRoutes from './routes/autoReplyRoutes.js';

app.use('/uploads', express.static('uploads'));
app.use('/api/devices', deviceRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/autoreply', autoReplyRoutes);

// Basic Route
app.get('/', (req, res) => {
  res.send('API is running...');
});

import { restoreSessions } from './services/whatsappService.js';

const PORT = process.env.PORT || 5006;

// Booting Express backend listener automatically tracking active mongoose sockets
httpServer.listen(PORT, async () => {
  console.log(`Server running in development mode on port ${PORT}`);
  await restoreSessions(io);
});
