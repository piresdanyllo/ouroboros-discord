import { EmbedBuilder } from "discord.js";
import { RotationSide } from "../types";

export function buildRotationEmbed(side: RotationSide, date: Date) {
  const embed = new EmbedBuilder()
    .setTitle("Área de Caça - Lado Aberto")
    .setDescription(`Hoje (${date.toISOString().split("T")[0]}) o lado aberto é **${side}**.`)
    .setColor(0x57f287)
    .setTimestamp(new Date());

  return embed;
}
