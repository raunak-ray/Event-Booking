import http from "node:http";
import app from "./app";
import { closeDatabase } from "./config/database";
import { env } from "./config/env";
import { startBookingExpiryWorker } from "./modules/bookings/bookings.worker";

const server = http.createServer(app);

server.listen(env.PORT, () => {
  console.log(`API running on ${env.BASE_URL}`);
  console.log(`Health check: ${env.BASE_URL}/health`);
});

let isShuttingDown = false;

const stopBookingExpiryWorker = startBookingExpiryWorker();

async function shutdown(signal: NodeJS.Signals): Promise<void> {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;
  console.log(`\nReceived ${signal}. Closing database pool and HTTP server...`);

  await stopBookingExpiryWorker();

  try {
    await closeDatabase();
    console.log("Database pool closed.");
  } catch (error) {
    console.error("Error closing database pool:", error);
  }

  server.close((error) => {
    if (error) {
      console.error("Error closing HTTP server:", error);
      process.exit(1);
    }
    console.log("HTTP server closed.");
    process.exit(0);
  });
}

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});
