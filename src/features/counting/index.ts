import { ChatInputCommandInteraction, ChannelType, Message } from 'discord.js';
import { getGuildConfig, updateGuildConfig } from '../../services/config';
import { db } from '../../services/db';

export async function handleCountCommand(interaction: ChatInputCommandInteraction) {
  if (!interaction.inCachedGuild()) return interaction.reply({ content: 'Serveur requis', ephemeral: true });
  const sub = interaction.options.getSubcommand();
  const guild = interaction.guild!;
  if (sub === 'set') {
    const ch = interaction.options.getChannel('canal', true);
    if (!ch || ch.type !== ChannelType.GuildText) return interaction.reply({ content: 'Choisissez un salon texte.', ephemeral: true });
    updateGuildConfig(guild.id, { counting_channel_id: ch.id });
    db.prepare('INSERT INTO counting (guild_id, channel_id, value, last_user_id) VALUES (?, ?, 0, NULL) ON CONFLICT(guild_id, channel_id) DO UPDATE SET channel_id=excluded.channel_id').run(guild.id, ch.id);
    return interaction.reply({ content: `Counting activé dans ${ch}.`, ephemeral: true });
  }
}

export async function processCountingOnMessage(message: Message) {
  if (!message.guild || message.author.bot) return;
  const cfg = getGuildConfig(message.guild.id);
  if (!cfg?.counting_channel_id || message.channel.id !== cfg.counting_channel_id) return;
  const row = db.prepare('SELECT value, last_user_id FROM counting WHERE guild_id=? AND channel_id=?').get(message.guild.id, message.channel.id) as any;
  const current = row?.value ?? 0;
  const lastUser = row?.last_user_id ?? null;
  const num = Number(message.content.trim());
  const isInteger = Number.isInteger(num);
  const next = current + 1;
  if (!isInteger || num !== next || lastUser === message.author.id) {
    // reset
    db.prepare('UPDATE counting SET value=0, last_user_id=NULL WHERE guild_id=? AND channel_id=?').run(message.guild.id, message.channel.id);
    await message.react('❌').catch(() => {});
    return;
  }
  db.prepare('UPDATE counting SET value=?, last_user_id=? WHERE guild_id=? AND channel_id=?').run(next, message.author.id, message.guild.id, message.channel.id);
  await message.react('✅').catch(() => {});
}
