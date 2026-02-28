require('dotenv').config({ quiet: true });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const { Server } = require('socket.io');

// Global error handlers to prevent process crashes
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ UNHANDLED REJECTION:', reason);
  console.error('Promise:', promise);
});

process.on('uncaughtException', (error) => {
  console.error('❌ UNCAUGHT EXCEPTION:', error);
  console.error('Stack:', error.stack);
});

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sg03';

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Store io instance globally for use in controllers
global.io = null;

// Serve static files for chat attachments
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes imports
const catalogueRouter = require("./routes/catalogueRoutes");
const devisRoutes = require("./routes/devisRoutes");
const membresRouter = require('./routes/membres');
const clientsRouter = require('./routes/clients');
const servicesRouter = require('./routes/services');
const facturesRouter = require('./routes/factures');
const assignationsRouter = require('./routes/assignations');
const commandesRouter = require('./routes/commandes');
const loginRouter = require('./routes/login');
const adminRouter = require('./routes/admins');
const NextIdRouter = require('./routes/NextId');
const designGraphiqueRoutes = require("./routes/designGraphiqueRoutes");
const design3DRoutes = require("./routes/design3DRoutes");
const videoAnimationRoutes = require('./routes/videoAnimationRoutes');
const marketingDigitalRoutes = require('./routes/marketingDigital');
const impressionRouter = require("./routes/impressionRoutes");
const tousCatalogueRoutes = require("./routes/tousCatalogueRoutes");
const packsRouter = require('./routes/packs');
const chatRouter = require('./routes/chatRoutes');
const globalChatRouter = require('./routes/globalChatRoutes');

// Routes usageuhtfgfc
app.use("/api/devis", devisRoutes);
app.use("/api/catalogues", catalogueRouter);
app.use("/api/designgraphique", designGraphiqueRoutes);
app.use("/api/design3d", design3DRoutes);
app.use("/api/video-animations", videoAnimationRoutes);
app.use("/api/marketingdigital", marketingDigitalRoutes);
app.use("/api/impression", impressionRouter);


app.use("/api/touscatalogues", tousCatalogueRoutes);

app.use("/api/clients", clientsRouter);
app.use("/api/membres", membresRouter);
app.use("/api/services", servicesRouter);
app.use("/api/factures", facturesRouter);
app.use("/api/assignations", assignationsRouter);
app.use("/api/commandes", commandesRouter);
app.use("/api/login", loginRouter);
app.use("/api/admins", adminRouter);
app.use("/api/next-id", NextIdRouter);
app.use("/api/packs", packsRouter);
app.use("/api/chat", chatRouter);
app.use("/api/global-chat", globalChatRouter);

// Route test
app.get("/", (req, res) => {
  res.send("Bienvenue sur le serveur !");
});

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error('🔴 Middleware error:', err.message);
  console.error('Stack:', err.stack);
  if (res.headersSent) {
    return next(err);
  }
  res.status(err.status || 500).json({ 
    message: err.message || 'Erreur serveur',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée' });
});

// Health check endpoint
app.get("/health", (req, res) => {
  const socketIoStatus = global.io ? 'connected' : 'disconnected';
  const uptime = process.uptime();
  
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(uptime),
    socketIo: socketIoStatus,
    memory: process.memoryUsage()
  });
});

// Connect to MongoDB and start server
async function start() {
  async function tryConnect(uri, label) {
    try {
      console.log(`\n🔄 Trying MongoDB connection: ${label}`);
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, connectTimeoutMS: 10000, family: 4 });
      console.log('✅ Connected to database!');
      return true;
    } catch (error) {
      console.log(`❌ Connection failed (${label}): ${error.message}`);
      return false;
    }
  }

  const okPrimary = await tryConnect(MONGO_URI, 'primary');
  if (!okPrimary) {
    const okFallback = await tryConnect('mongodb://127.0.0.1:27017/sg03', 'fallback');
    if (!okFallback) {
      console.error('\n⚠️  ERROR: Could not connect to any MongoDB instance!');
      process.exit(1);
    }
  }

  const server = app.listen(PORT, () => {
    console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
  });
  
  // Setup Socket.IO with error handling
  try {
    const io = new Server(server, {
      cors: {
        origin: ["http://localhost:5173", "http://localhost:5174"],
        methods: ["GET", "POST"],
        credentials: true
      },
      pingTimeout: 60000,
      pingInterval: 25000
    });
    
    global.io = io;
    
    // Socket.IO connection handling
    io.on('connection', (socket) => {
      console.log('🔌 User connected:', socket.id);
      
      // Join room based on user ID
      socket.on('join', (userId) => {
        if (userId) {
          const roomId = String(userId); // Convert to string for consistent room naming
          socket.join(roomId);
          console.log(`✅ User ${roomId} joined room ${roomId} (socket: ${socket.id})`);
        }
      });
      
      socket.on('disconnect', (reason) => {
        console.log('🔌 User disconnected:', socket.id, 'Reason:', reason);
      });
      
      socket.on('error', (error) => {
        console.error('Socket.IO error:', error);
      });
    });
    
    // Handle server shutdown gracefully
    process.on('SIGTERM', () => {
      console.log('SIGTERM received, closing Socket.IO...');
      io.close();
    });
    
    process.on('SIGINT', () => {
      console.log('SIGINT received, closing Socket.IO...');
      io.close();
    });
    
  } catch (socketError) {
    console.error('Socket.IO setup error:', socketError);
    global.io = null;
  }
}

start();
