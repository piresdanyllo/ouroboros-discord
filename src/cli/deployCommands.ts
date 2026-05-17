import { REST, Routes } from "discord.js";
import { config } from "../config";
import { loadCommands } from "../commands/registry";
import logger from "../utils/logger";

async function deploy() {
  const { payloads } = await loadCommands();

  if (!config.clientId) {
    logger.error("CLIENT_ID not set in env");
    process.exit(1);
  }

  const token = process.env.DISCORD_TOKEN;
  if (!token) {
    logger.error("DISCORD_TOKEN not set in env");
    process.exit(1);
  }

  const rest = new REST({ version: "10" }).setToken(token);

  try {
    if (process.env.GUILD_ID) {
      logger.info({ guild: process.env.GUILD_ID }, "Registering guild commands");
      await rest.put(Routes.applicationGuildCommands(config.clientId, process.env.GUILD_ID), { body: payloads });
    } else {
      logger.info("Registering global commands");
      await rest.put(Routes.applicationCommands(config.clientId), { body: payloads });
    }
    logger.info("Commands deployed");
  } catch (err) {
    logger.error({ err }, "Failed to deploy commands");
    process.exit(1);
  }
}

deploy();
