import Client from "../core/Client";
import { config } from "../config";
import RotationService from "../services/rotationService";
import { buildRotationEmbed } from "../embeds/templates";
import logger from "../utils/logger";

async function main() {
  const client = new Client();

  client.once("ready", async () => {
    try {
      const rotationService = new RotationService();
      const side = await rotationService.getSideForDate(new Date());
      const channelId = config.rotationChannelId;
      if (!channelId) {
        logger.error("ROTATION_CHANNEL_ID not configured");
        process.exit(1);
      }
      const channel = await client.channels.fetch(channelId).catch(() => null);
      if (!channel || !("send" in channel)) {
        logger.error({ channelId }, "Channel not found or not a text channel");
        process.exit(1);
      }

      const embed = buildRotationEmbed(side, new Date());
      // @ts-ignore
      await (channel as any).send({ embeds: [embed] });
      logger.info("Test rotation message sent");
    } catch (err) {
      logger.error({ err }, "Error sending test message");
    } finally {
      try {
        await client.destroy();
      } catch (_) {}
      process.exitCode = 0;
    }
  });

  if (!config.token) {
    logger.error("DISCORD_TOKEN not set");
    process.exitCode = 1;
    return;
  }

  try {
    await client.login(config.token);
  } catch (err) {
    logger.error({ err }, "Failed to login");
    process.exitCode = 1;
    return;
  }
}

main();
