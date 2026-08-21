/**
 * server.ts — Backend entry point
 *
 * Starts:
 *   1. Express HTTP server on PORT (default 5000)
 *   2. PostgreSQL connection (graceful if unavailable)
 *   3. MQTT service (graceful if broker unavailable)
 */
import "dotenv/config";
import { createApp } from "./app.js";
import { env, logEnvConfig } from "./config/environment.js";
import { connectDatabase } from "./config/database.js";
import { startMqttService } from "./services/mqttService.js";

async function main(): Promise<void> {
  console.log("\n╔══════════════════════════════════╗");
  console.log("║   WasteWise Backend API v1.0.0   ║");
  console.log("╚══════════════════════════════════╝\n");

  logEnvConfig();
  console.log();

  // 1. Database
  await connectDatabase();

  // 2. MQTT (ESP32 sensor integration)
  startMqttService();

  // 3. HTTP server
  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`\n[SERVER] ✓ Listening on http://localhost:${env.PORT}`);
    console.log(`[SERVER] ✓ API base: http://localhost:${env.PORT}/api`);
    console.log(`[SERVER] ✓ Health:   http://localhost:${env.PORT}/health\n`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    console.log(`\n[SERVER] ${signal} received — shutting down gracefully`);
    server.close(() => {
      console.log("[SERVER] HTTP server closed");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => { void shutdown("SIGTERM"); });
  process.on("SIGINT", () => { void shutdown("SIGINT"); });
}

void main();
