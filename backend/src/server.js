
import app from './app.js';
import config from './config/index.js';
import db from './db/index.js';
import { initScheduler } from './services/reminderScheduler.js';

// Start reminder scheduler
if (process.env.NODE_ENV !== 'test') {
  initScheduler();
}

const PORT = config.port;

const startServer = async () => {
  // Test database connection first
  const dbConnected = await db.testConnection();

  if (!dbConnected) {
    console.log('\n⚠️  Server starting without database connection...');
    console.log('   Some features may not work until database is configured.\n');
  }

  const server = app.listen(PORT, () => {
    const w = 58;
    console.log(`
  ╔${'═'.repeat(w)}╗
  ║${' '.repeat(w)}║
  ║${('   FinTrack Pro API Server').padEnd(w)}║
  ║${(`   Running on port ${PORT}`).padEnd(w)}║
  ║${(`   Environment: ${config.nodeEnv}`).padEnd(w)}║
  ║${(`   Database: ${dbConnected ? '✅ Connected' : '❌ Not Connected'}`).padEnd(w - 1)}║
  ║${' '.repeat(w)}║
  ║${(`   Health Check: http://localhost:${PORT}/health`).padEnd(w)}║
  ║${(`   API Base URL: http://localhost:${PORT}/api`).padEnd(w)}║
  ║${' '.repeat(w)}║
  ╚${'═'.repeat(w)}╝
    `);
  });

  return server;
};

// Start the server
const server = await startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM RECEIVED. Shutting down gracefully');
  if (server) {
    server.close(() => {
      console.log('💥 Process terminated!');
    });
  }
});
