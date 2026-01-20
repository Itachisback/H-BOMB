import { ChatInputCommandInteraction, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder } from 'discord.js';

export async function openEmbedModal(interaction: ChatInputCommandInteraction) {
  const modal = new ModalBuilder().setCustomId('embed_modal').setTitle('Créer un embed');
  const title = new TextInputBuilder().setCustomId('title').setLabel('Titre (optionnel)').setStyle(TextInputStyle.Short).setRequired(false);
  const description = new TextInputBuilder().setCustomId('description').setLabel('Description').setStyle(TextInputStyle.Paragraph).setRequired(true).setMaxLength(4096);
  const imageUrl = new TextInputBuilder().setCustomId('image_url').setLabel('URL de l\'image (ou vide)').setStyle(TextInputStyle.Short).setRequired(false);
  modal.addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(title),
    new ActionRowBuilder<TextInputBuilder>().addComponents(description),
    new ActionRowBuilder<TextInputBuilder>().addComponents(imageUrl),
  );
  await interaction.showModal(modal);
}

export async function handleEmbedModalSubmit(interaction: any) {
  const title = interaction.fields.getTextInputValue('title') || undefined;
  const description = interaction.fields.getTextInputValue('description');
  const imageUrl = interaction.fields.getTextInputValue('image_url') || undefined;

  const embed = new EmbedBuilder();
  if (title) embed.setTitle(title.slice(0, 256));
  embed.setDescription(description);
  if (imageUrl) embed.setImage(imageUrl);
  embed.setColor(0x2b2d31);

  await interaction.reply({ embeds: [embed] });
}
