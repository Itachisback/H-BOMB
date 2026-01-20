import { ChatInputCommandInteraction, EmbedBuilder, Message } from 'discord.js';
import { db } from '../../services/db';

export async function handleLevelCommand(interaction: ChatInputCommandInteraction) {
  const sub = interaction.options.getSubcommand();
  if (sub === 'top') {
    if (!interaction.inCachedGuild()) return interaction.reply({ content: 'Serveur requis', ephemeral: true });
    const rows = db.prepare('SELECT user_id, xp FROM leveling WHERE guild_id=? ORDER BY xp DESC LIMIT 10').all(interaction.guild!.id);
    const desc = rows.map((r: any, i: number) => `${i + 1}. <@${r.user_id}> — ${r.xp} XP`).join('\n') || 'Aucun XP pour le moment.';
    const embed = new EmbedBuilder().setTitle('Top niveaux').setDescription(desc).setColor(0x5865F2);
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }
}

const awardStmt = db.prepare('INSERT INTO leveling (guild_id, user_id, xp, last_award_at) VALUES (?, ?, 1, ?) ON CONFLICT(guild_id, user_id) DO UPDATE SET xp=leveling.xp+1, last_award_at=?');
const getLastStmt = db.prepare('SELECT last_award_at FROM leveling WHERE guild_id=? AND user_id=?');

export async function processLevelingOnMessage(message: Message) {
  if (!message.guild || message.author.bot) return;
  const now = Date.now();
  const row = getLastStmt.get(message.guild.id, message.author.id) as any;
  const last = row?.last_award_at || 0;
  if (now - last < 60_000) return; // cooldown 60s
  awardStmt.run(message.guild.id, message.author.id, now, now);
}
