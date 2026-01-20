import { ChatInputCommandInteraction, ChannelType, Message, PartialMessage, GuildMember } from 'discord.js';
import { getGuildConfig, updateGuildConfig } from '../../services/config';

export async function handleLogCommand(interaction: ChatInputCommandInteraction) {
  if (!interaction.inCachedGuild()) return interaction.reply({ content: 'Serveur requis', ephemeral: true });
  const sub = interaction.options.getSubcommand();
  const guild = interaction.guild!;
  const cfg = getGuildConfig(guild.id) || { guild_id: guild.id };

  if (sub === 'set') {
    const cat = interaction.options.getString('categorie', true);
    const ch = interaction.options.getChannel('canal', true);
    if (!ch || ch.type !== ChannelType.GuildText) return interaction.reply({ content: 'Choisissez un salon texte.', ephemeral: true });
    const patch: any = {};
    if (cat === 'messages') patch.logging_messages_channel_id = ch.id;
    else if (cat === 'membres') patch.logging_members_channel_id = ch.id;
    else if (cat === 'moderation') patch.logging_moderation_channel_id = ch.id;
    else if (cat === 'channels') patch.logging_channels_channel_id = ch.id;
    else return interaction.reply({ content: 'Catégorie inconnue.', ephemeral: true });
    updateGuildConfig(guild.id, patch);
    return interaction.reply({ content: `Logs ${cat} configurés: ${ch}`, ephemeral: true });
  }

  if (sub === 'disable') {
    const cat = interaction.options.getString('categorie', true);
    const patch: any = {};
    if (cat === 'messages') patch.logging_messages_channel_id = null;
    else if (cat === 'membres') patch.logging_members_channel_id = null;
    else if (cat === 'moderation') patch.logging_moderation_channel_id = null;
    else if (cat === 'channels') patch.logging_channels_channel_id = null;
    else return interaction.reply({ content: 'Catégorie inconnue.', ephemeral: true });
    updateGuildConfig(guild.id, patch);
    return interaction.reply({ content: `Logs ${cat} désactivés.`, ephemeral: true });
  }
}

export async function processLoggingOnMessage(msg: Message) {
  if (!msg.guild || msg.author.bot) return;
}

export async function processLoggingOnMessageUpdate(oldMsg: Message | PartialMessage, newMsg: Message | PartialMessage) {
  const guild = newMsg.guild || oldMsg.guild;
  if (!guild) return;
  const cfg = getGuildConfig(guild.id);
  if (!cfg?.logging_messages_channel_id) return;
  const channel = guild.channels.cache.get(cfg.logging_messages_channel_id);
  if (channel?.type !== ChannelType.GuildText) return;
  const before = 'contenu indisponible';
  const after = 'contenu indisponible';
  // Si MESSAGE_CONTENT activé et cache complet, on pourrait afficher le diff.
  await channel.send(`✏️ Message édité par <@${newMsg.author?.id}> dans <#${newMsg.channelId}>.`);
}

export async function processLoggingOnMessageDelete(msg: Message | PartialMessage) {
  const guild = msg.guild;
  if (!guild) return;
  const cfg = getGuildConfig(guild.id);
  if (!cfg?.logging_messages_channel_id) return;
  const channel = guild.channels.cache.get(cfg.logging_messages_channel_id);
  if (channel?.type !== ChannelType.GuildText) return;
  await channel.send(`🗑️ Message supprimé dans <#${msg.channelId}>.`);
}

export async function processLoggingOnMember(member: GuildMember, type: 'join' | 'leave') {
  const cfg = getGuildConfig(member.guild.id);
  if (!cfg?.logging_members_channel_id) return;
  const channel = member.guild.channels.cache.get(cfg.logging_members_channel_id);
  if (channel?.type !== ChannelType.GuildText) return;
  await channel.send(type === 'join' ? `✅ <@${member.id}> a rejoint.` : `❌ <@${member.id}> a quitté.`);
}
