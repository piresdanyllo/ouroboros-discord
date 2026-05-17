import "./config"; // load env early
import { config } from "./config";
import Client from "./core/Client";
import logger from "./utils/logger";
import { registerDailyRotation } from "./schedulers/dailyRotation";
import { loadCommands } from "./commands/registry";
import { loadEvents } from "./events/loader";

async function main() {
  const client = new Client();

  // Register schedulers
  registerDailyRotation(client, config.schedulerTZ);

  // Load commands into memory (for runtime dispatch)
  await loadCommands();

  // Load and register events
  await loadEvents(client);

  if (!config.token) {
    logger.warn("DISCORD_TOKEN not provided. Bot will not login.");
    return;
  }

  try {
    await client.login(config.token);
  } catch (err) {
    logger.error({ err }, "Failed to login");
    process.exit(1);
  }
}

process.on("unhandledRejection", (reason) => {
  logger.error({ reason }, "Unhandled Rejection");
});

process.on("uncaughtException", (err) => {
  logger.error({ err }, "Uncaught Exception");
  process.exit(1);
});

main();
