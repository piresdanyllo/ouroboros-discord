import fs from "fs";
import path from "path";
import { RESTPostAPIApplicationCommandsJSONBody, SlashCommandBuilder } from "discord.js";

type CommandModule = {
  data: SlashCommandBuilder;
  execute: Function;
};

const commandsPath = path.resolve(__dirname);

export async function loadCommands(): Promise<{ modules: Map<string, CommandModule>; payloads: any[] }> {
  const modules = new Map<string, CommandModule>();
  const payloads: any[] = [];

  async function walk(dir: string) {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        await walk(full);
        continue;
      }
      if (!ent.name.endsWith(".ts") && !ent.name.endsWith(".js")) continue;
      if (ent.name === path.basename(__filename) || ent.name === "registry.ts" || ent.name === "registry.js") continue;
      const mod = await import(full);
      const cmd = mod.default ?? mod.command ?? mod;
      if (cmd && cmd.data && cmd.execute) {
        const name = cmd.data.name;
        modules.set(name, cmd as CommandModule);
        payloads.push(cmd.data.toJSON());
      }
    }
  }

  await walk(commandsPath);
  return { modules, payloads };
}
