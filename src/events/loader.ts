import fs from "fs";
import path from "path";
import { Client } from "discord.js";
import logger from "../utils/logger";

type EventModule = {
  name: string;
  once?: boolean;
  execute: (...args: any[]) => Promise<void> | void;
};

export async function loadEvents(client: Client) {
  const eventsPath = path.resolve(__dirname);
  const entries = await fs.promises.readdir(eventsPath, { withFileTypes: true });

  for (const ent of entries) {
    if (ent.isDirectory()) continue;
    if (!ent.name.endsWith(".ts") && !ent.name.endsWith(".js")) continue;
    if (ent.name === "loader.ts" || ent.name === "loader.js") continue;

    const full = path.join(eventsPath, ent.name);
    try {
      const mod = await import(full);
      const evt: EventModule = mod.default ?? mod;
      if (!evt || !evt.name || !evt.execute) continue;

      if (evt.once) {
        client.once(evt.name, (...args) => evt.execute(...args));
      } else {
        client.on(evt.name, (...args) => evt.execute(...args));
      }

      logger.info({ event: evt.name, file: ent.name }, "Event registered");
    } catch (err) {
      logger.error({ err, file: ent.name }, "Failed to load event module");
    }
  }
}

export default loadEvents;
