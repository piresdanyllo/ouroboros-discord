import dotenv from "dotenv";

dotenv.config();

export const config = {
  token: process.env.DISCORD_TOKEN || "",
  clientId: process.env.CLIENT_ID || "",
  rotationChannelId: process.env.ROTATION_CHANNEL_ID || "",
  schedulerTZ: process.env.SCHEDULER_TZ || "UTC",
  rotationRefDate: process.env.ROTATION_REF_DATE || "2026-05-16",
  rotationRefIndex: Number(process.env.ROTATION_REF_INDEX || 0),
};

// Optional: restrict commands to a specific guild and/or channel
export const commandRestrictions = {
  guildId: process.env.GUILD_ID || "",
  commandChannelId: process.env.COMMAND_CHANNEL_ID || process.env.ROTATION_CHANNEL_ID || "",
};

export type Config = typeof config;
