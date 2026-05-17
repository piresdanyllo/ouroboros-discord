import { ChatInputCommandInteraction, SlashCommandBuilder, PermissionsBitField } from "discord.js";
import RotationService from "../services/rotationService";
import { RotationSide } from "../types";

const data = new SlashCommandBuilder()
  .setName("rotation")
  .setDescription("Comandos relacionados à rotação da área de caça")
  .addSubcommand((s) => s.setName("show").setDescription("Mostra o lado atual"))
  .addSubcommand((s) => s.setName("next").setDescription("Mostra o próximo lado"))
  .addSubcommand((s) =>
    s
      .setName("reset")
      .setDescription("Reseta/ajusta a referência da rotação")
      .addStringOption((o) => o.setName("date").setDescription("YYYY-MM-DD").setRequired(true))
      .addIntegerOption((o) => o.setName("index").setDescription("0=Norte,1=Direita,2=Sul,3=Esquerda").setRequired(true))
  );

async function execute(interaction: ChatInputCommandInteraction) {
  const sub = interaction.options.getSubcommand();
  const svc = new RotationService();

  if (sub === "show") {
    const side = await svc.getSideForDate(new Date());
    await interaction.reply({ content: `Lado atual: **${side}**`, ephemeral: true });
    return;
  }

  if (sub === "next") {
    const side = await svc.getNextSide();
    await interaction.reply({ content: `Próximo lado: **${side}**`, ephemeral: true });
    return;
  }

  if (sub === "reset") {
    if (!interaction.memberPermissions?.has(PermissionsBitField.Flags.ManageGuild)) {
      await interaction.reply({ content: "Permissão negada.", ephemeral: true });
      return;
    }

    const date = interaction.options.getString("date", true);
    const index = interaction.options.getInteger("index", true);
    await svc.setReference(date, index);
    await interaction.reply({ content: `Referência atualizada para ${date} index ${index}`, ephemeral: true });
    return;
  }

  await interaction.reply({ content: "Subcomando desconhecido.", ephemeral: true });
}

export default { data, execute };
