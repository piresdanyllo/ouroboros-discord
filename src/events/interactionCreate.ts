import { Interaction } from "discord.js";
import { loadCommands } from "../commands/registry";
import logger from "../utils/logger";

let modulesCache: Map<string, any> | null = null;

export default {
  name: "interactionCreate",
  once: false,
  async execute(interaction: Interaction) {
    if (!interaction.isChatInputCommand()) return;

    // load commands cache lazily
    if (!modulesCache) {
      const loaded = await loadCommands();
      modulesCache = loaded.modules;
    }

    // Restrict by guild/channel if configured
    const { commandChannelId, guildId } = await import("../config").then((m) => m.commandRestrictions);
    if (guildId && interaction.guildId !== guildId) {
      logger.info({ expectedGuild: guildId, actualGuild: interaction.guildId }, "Command used in wrong guild");
      await interaction.reply({ content: "Comandos não permitidos neste servidor.", ephemeral: true });
      return;
    }

    if (commandChannelId && interaction.channelId !== commandChannelId) {
      logger.info({ expectedChannel: commandChannelId, actualChannel: interaction.channelId }, "Command used in wrong channel");
      await interaction.reply({ content: `Comandos só podem ser usados no canal configurado. Canal válido: <#${commandChannelId}>`, ephemeral: true });
      return;
    }

    const command = modulesCache.get(interaction.commandName);
    if (!command) {
      await interaction.reply({ content: "Comando não implementado.", ephemeral: true });
      return;
    }

    try {
      await command.execute(interaction);
    } catch (err) {
      logger.error({ err }, "Error executing command");
      if (!interaction.replied) await interaction.reply({ content: "Erro ao executar comando.", ephemeral: true });
    }
  },
};
