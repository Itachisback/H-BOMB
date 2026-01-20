import { ChatInputCommandInteraction, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, ChannelType } from 'discord.js';
import { db } from '../../services/db';
import { getGuildConfig, updateGuildConfig } from '../../services/config';
import crypto from 'crypto';

export async function handleConfessCommand(interaction: ChatInputCommandInteraction) {
  if (!interaction.inCachedGuild()) return interaction.reply({ content: 'Serveur requis', ephemeral: true });
  const modal = new ModalBuilder().setCustomId('confess_modal').setTitle('Confession anonyme');
  const content = new TextInputBuilder().setCustomId('content').setLabel('Votre confession (texte)').setStyle(TextInputStyle.Paragraph).setRequired(true).setMaxLength(1000);
  modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(content));
  await interaction.showModal(modal);
}

export async function handleConfessModalSubmit(interaction: any) {
  if (!interaction.inCachedGuild()) return interaction.reply({ content: 'Serveur requis', ephemeral: true });
  const guild = interaction.guild!;
  const cfg = getGuildConfig(guild.id);
  if (!cfg?.confession_queue_channel_id) return interaction.reply({ content: 'La file de modération n\'est pas configurée.', ephemeral: true });
  const content = interaction.fields.getTextInputValue('content');
  const salt = process.env.CONFESS_SALT || 'salt';
  const authorHash = crypto.createHash('sha256').update(`${interaction.user.id}:${salt}`).digest('hex');
  const stmt = db.prepare('INSERT INTO confessions_queue (guild_id, content, author_hash, submitted_at, status) VALUES (?, ?, ?, ?, "pending")');
  const info = stmt.run(guild.id, content, authorHash, Date.now());
  const queue = guild.channels.cache.get(cfg.confession_queue_channel_id);
  if (queue?.type === ChannelType.GuildText) {
    await queue.send(`📝 Confession #${info.lastInsertRowid} en attente. Utilisez /confessmod approve/reject.`);
  }
  return interaction.reply({ content: 'Votre confession a été soumise pour modération.', ephemeral: true });
}

export async function handleConfessModeration(interaction: ChatInputCommandInteraction) {
  if (!interaction.inCachedGuild()) return interaction.reply({ content: 'Serveur requis', ephemeral: true });
  const sub = interaction.options.getSubcommand();
  const guild = interaction.guild!;
  const cfg = getGuildConfig(guild.id);
  if (sub === 'setup') {
    const fileCh = interaction.options.getChannel('file', true);
    const pubCh = interaction.options.getChannel('publication', true);
    if (fileCh?.type !== ChannelType.GuildText || pubCh?.type !== ChannelType.GuildText) return interaction.reply({ content: 'Choisissez des salons textes.', ephemeral: true });
    updateGuildConfig(guild.id, { confession_queue_channel_id: fileCh.id, confession_publish_channel_id: pubCh.id });
    return interaction.reply({ content: 'Confessions configurées.', ephemeral: true });
  }
  if (sub === 'approve') {
    const id = interaction.options.getInteger('id', true);
    const row = db.prepare('SELECT * FROM confessions_queue WHERE id=? AND guild_id=?').get(id, guild.id) as any;
    if (!row || row.status !== 'pending') return interaction.reply({ content: 'ID invalide ou déjà traité.', ephemeral: true });
    const pubId = cfg?.confession_publish_channel_id;
    const pub = pubId ? guild.channels.cache.get(pubId) : null;
    if (pub?.type !== ChannelType.GuildText) return interaction.reply({ content: 'Canal de publication non configuré.', ephemeral: true });
    await pub.send(`💬 Confession: ${row.content}`);
    db.prepare('UPDATE confessions_queue SET status="approved", moderator_id=? WHERE id=?').run(interaction.user.id, id);
    return interaction.reply({ content: 'Confession publiée.', ephemeral: true });
  }
  if (sub === 'reject') {
    const id = interaction.options.getInteger('id', true);
    const reason = interaction.options.getString('raison') || 'Sans raison';
    const row = db.prepare('SELECT * FROM confessions_queue WHERE id=? AND guild_id=?').get(id, guild.id) as any;
    if (!row || row.status !== 'pending') return interaction.reply({ content: 'ID invalide ou déjà traité.', ephemeral: true });
    db.prepare('UPDATE confessions_queue SET status="rejected", moderator_id=?, reason=? WHERE id=?').run(interaction.user.id, reason, id);
    return interaction.reply({ content: 'Confession rejetée.', ephemeral: true });
  }
}
