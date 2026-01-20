import { ChatInputCommandInteraction, AttachmentBuilder, ChannelType } from 'discord.js';
import { db } from '../../services/db';
import { fetchImageBuffer, generateBlurLevels } from '../../services/image';

export async function handleMovieCommand(interaction: ChatInputCommandInteraction) {
  const sub = interaction.options.getSubcommand();
  if (!interaction.inCachedGuild()) return interaction.reply({ content: 'Serveur requis', ephemeral: true });
  const guild = interaction.guild!;
  const channel = interaction.channel;
  if (!channel || channel.type !== ChannelType.GuildText) return interaction.reply({ content: 'Exécutez dans un salon texte.', ephemeral: true });

  if (sub === 'start') {
    const imageUrl = interaction.options.getString('image_url', true);
    const answer = interaction.options.getString('reponse', true);
    const buf = await fetchImageBuffer(imageUrl);
    const blurs = await generateBlurLevels(buf);
    const first = new AttachmentBuilder(blurs[0], { name: 'blur-0.png' });
    db.prepare('INSERT INTO movie_rounds (guild_id, channel_id, answer, image_url, blur_step, active, started_at) VALUES (?, ?, ?, ?, 0, 1, ?) ON CONFLICT(guild_id, channel_id) DO UPDATE SET answer=excluded.answer, image_url=excluded.image_url, blur_step=0, active=1, started_at=excluded.started_at').run(guild.id, channel.id, answer.toLowerCase(), imageUrl, Date.now());
    await interaction.reply({ content: 'Round démarré. Devinez le titre via /movie guess.', files: [first] });
  }

  if (sub === 'deblur') {
    const row = db.prepare('SELECT * FROM movie_rounds WHERE guild_id=? AND channel_id=?').get(guild.id, channel.id) as any;
    if (!row || !row.active) return interaction.reply({ content: 'Aucun round actif.', ephemeral: true });
    const buf = await fetchImageBuffer(row.image_url);
    const blurs = await generateBlurLevels(buf);
    const nextStep = Math.min(row.blur_step + 1, blurs.length - 1);
    const next = new AttachmentBuilder(blurs[nextStep], { name: `blur-${nextStep}.png` });
    db.prepare('UPDATE movie_rounds SET blur_step=? WHERE guild_id=? AND channel_id=?').run(nextStep, guild.id, channel.id);
    await interaction.reply({ content: 'Indice visuel dévoilé.', files: [next] });
  }

  if (sub === 'guess') {
    const titre = interaction.options.getString('titre', true).toLowerCase();
    const row = db.prepare('SELECT * FROM movie_rounds WHERE guild_id=? AND channel_id=?').get(guild.id, channel.id) as any;
    if (!row || !row.active) return interaction.reply({ content: 'Aucun round actif.', ephemeral: true });
    if (titre === row.answer) {
      db.prepare('UPDATE movie_rounds SET active=0 WHERE guild_id=? AND channel_id=?').run(guild.id, channel.id);
      return interaction.reply({ content: `✅ Bravo <@${interaction.user.id}> ! La réponse était: ${row.answer}` });
    } else {
      return interaction.reply({ content: '❌ Mauvaise réponse.' , ephemeral: true});
    }
  }
}
