import { ChatInputCommandInteraction, ChannelType, PermissionFlagsBits } from 'discord.js';
import { getGuildConfig, updateGuildConfig } from '../../services/config';

export async function handleTicketCommand(interaction: ChatInputCommandInteraction) {
  if (!interaction.inCachedGuild()) return interaction.reply({ content: 'Serveur requis', ephemeral: true });
  const sub = interaction.options.getSubcommand();
  const guild = interaction.guild!;

  const cfg = getGuildConfig(guild.id) || { guild_id: guild.id };

  if (sub === 'setup') {
    const category = interaction.options.getChannel('categorie', true);
    const staffRole = interaction.options.getRole('staff', true);
    if (category?.type !== ChannelType.GuildCategory) return interaction.reply({ content: 'La chaîne doit être une catégorie.', ephemeral: true });
    updateGuildConfig(guild.id, { tickets_category_id: category.id, staff_role_id: staffRole.id });
    return interaction.reply({ content: 'Tickets configurés avec succès.', ephemeral: true });
  }

  if (sub === 'open') {
    if (!cfg.tickets_category_id || !cfg.staff_role_id) return interaction.reply({ content: 'Configurez d\'abord avec /ticket setup.', ephemeral: true });
    const name = `ticket-${interaction.user.username}`.toLowerCase().replace(/[^a-z0-9-]/g, '');
    const channel = await guild.channels.create({
      name,
      type: ChannelType.GuildText,
      parent: cfg.tickets_category_id,
      permissionOverwrites: [
        { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
        { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
        { id: cfg.staff_role_id!, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
      ],
    });
    return interaction.reply({ content: `Ticket créé: ${channel}`, ephemeral: true });
  }

  if (sub === 'close') {
    const channel = interaction.channel;
    if (!channel || channel.type !== ChannelType.GuildText) return interaction.reply({ content: 'Exécutez dans le salon du ticket.', ephemeral: true });
    await channel.permissionOverwrites.edit(interaction.user.id, { SendMessages: false });
    return interaction.reply({ content: 'Ticket fermé. Un staff peut le réouvrir.', ephemeral: true });
  }

  if (sub === 'reopen') {
    const channel = interaction.channel;
    if (!channel || channel.type !== ChannelType.GuildText) return interaction.reply({ content: 'Exécutez dans le salon du ticket.', ephemeral: true });
    await channel.permissionOverwrites.edit(interaction.user.id, { SendMessages: true });
    return interaction.reply({ content: 'Ticket réouvert.', ephemeral: true });
  }
}
