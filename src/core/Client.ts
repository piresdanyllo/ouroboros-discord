import { Client as DClient, GatewayIntentBits, Partials } from "discord.js";
import logger from "../utils/logger";

export class Client extends DClient {
  constructor() {
    super({
      intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
      partials: [Partials.Channel],
    });

    this.setupListeners();
  }

  private setupListeners() {
    this.once("ready", async () => {
      try {
        // set an explicit presence so the bot appears online in the UI
        await this.user?.setPresence({ activities: [{ name: "Gerenciando a guilda" }], status: "online" });
      } catch (err) {
        // presence might fail if not allowed, but we still log
        logger.warn({ err }, "Failed to set presence on ready");
      }

      logger.info({ tag: "discord", user: this.user?.tag }, `Logged in and presence set`);
    });

    this.on("error", (err) => {
      logger.error({ err }, "Discord client error");
    });
  }
}

export default Client;
