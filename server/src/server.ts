import { createApp } from './app.js';
import { config } from './config/env.js';
import { initDatabase, getActiveEngine } from './database/connection.js';
import { runDatabaseSeeds } from './database/seeds.js';

async function bootstrap() {
  try {
    console.log('====================================================');
    console.log('   AGROHELPER BACKEND SERVER (PHASE 11 BOOTSTRAP)   ');
    console.log('====================================================');

    // 1. Initialize Database connection & verify schema
    const { engine } = await initDatabase();
    console.log(`[Server] Database Engine Active: ${engine.toUpperCase()}`);

    // 2. Run seed data if needed
    await runDatabaseSeeds();

    // 3. Create Express App
    const app = createApp();

    // 4. Start HTTP Server
    const server = app.listen(config.port, () => {
      console.log(`[Server] AgroHelper REST API running at: http://localhost:${config.port}`);
      console.log(`[Server] Health Check available at: http://localhost:${config.port}/api/health`);
      console.log(`[Server] Environment: ${config.nodeEnv}`);
      console.log('====================================================');
    });

    // Graceful Shutdown
    const shutdown = () => {
      console.log('\n[Server] Gracefully shutting down AgroHelper server...');
      server.close(() => {
        console.log('[Server] HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('[Server Fatal] Failed to bootstrap AgroHelper server:', err);
    process.exit(1);
  }
}

bootstrap();
