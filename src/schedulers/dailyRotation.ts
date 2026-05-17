import cron from "node-cron";
import { Client } from "discord.js";
import RotationService from "../services/rotationService";
import { buildRotationEmbed } from "../embeds/templates";
import logger from "../utils/logger";
import { config } from "../config";

export function registerDailyRotation(client: Client, tz = config.schedulerTZ) {
  // Runs every day at 08:00 server time (configurable TZ)
  const expression = "0 8 * * *";

  logger.info({ cron: expression, tz }, "Registering daily rotation job");

  cron.schedule(
    expression,
    async () => {
      try {
        const rotationService = new RotationService();
        const side = await rotationService.getSideForDate(new Date());
        const channelId = config.rotationChannelId;
        if (!channelId) {
          logger.warn("ROTATION_CHANNEL_ID is not configured");
          return;
        }
        const channel = await client.channels.fetch(channelId).catch(() => null);
        if (!channel || !('send' in channel)) {
          logger.warn({ channelId }, "Rotation channel not found or not a text channel");
          return;
        }

        const embed = buildRotationEmbed(side, new Date());
        // @ts-ignore - send exists on text-based channels
        await (channel as any).send({ embeds: [embed] });
        logger.info({ side }, "Rotation message sent");
      } catch (err) {
        logger.error({ err }, "Error running daily rotation job");
      }
    },
    {
      scheduled: true,
      timezone: tz,
    }
  );
}
