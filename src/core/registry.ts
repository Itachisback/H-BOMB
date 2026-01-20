import { SlashCommandBuilder } from 'discord.js';

export const commands = [
  new SlashCommandBuilder().setName('ping').setDescription('Teste si le bot répond'),
  new SlashCommandBuilder()
    .setName('embed')
    .setDescription('Créer un embed simple (texte + image) via un formulaire'),
  new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Gestion des tickets')
    .addSubcommand((s) => s.setName('setup').setDescription('Configurer catégorie et rôle staff')
      .addChannelOption((o) => o.setName('categorie').setDescription('Catégorie des tickets').setRequired(true))
      .addRoleOption((o) => o.setName('staff').setDescription('Rôle staff').setRequired(true)))
    .addSubcommand((s) => s.setName('open').setDescription('Ouvrir un ticket privé'))
    .addSubcommand((s) => s.setName('close').setDescription('Fermer le ticket courant'))
    .addSubcommand((s) => s.setName('reopen').setDescription('Réouvrir le ticket courant')),
  new SlashCommandBuilder()
    .setName('log')
    .setDescription('Configurer les logs')
    .addSubcommand((s) => s.setName('set').setDescription('Associer un canal pour une catégorie')
      .addStringOption((o) => o.setName('categorie').setDescription('messages | membres | moderation | channels').setRequired(true))
      .addChannelOption((o) => o.setName('canal').setDescription('Canal de logs').setRequired(true)))
    .addSubcommand((s) => s.setName('disable').setDescription('Désactiver une catégorie de logs')
      .addStringOption((o) => o.setName('categorie').setDescription('messages | membres | moderation | channels').setRequired(true))),
  new SlashCommandBuilder().setName('level').setDescription('Système de niveaux')
    .addSubcommand((s) => s.setName('top').setDescription('Top des niveaux')),
  new SlashCommandBuilder().setName('count').setDescription('Jeu counting')
    .addSubcommand((s) => s.setName('set').setDescription('Définir le canal de counting')
      .addChannelOption((o) => o.setName('canal').setDescription('Canal counting').setRequired(true))),
  new SlashCommandBuilder().setName('confess').setDescription('Soumettre une confession anonyme'),
  new SlashCommandBuilder().setName('confessmod').setDescription('Modérer les confessions')
    .addSubcommand((s) => s.setName('setup').setDescription('Configurer le canal de confessions et la file')
      .addChannelOption((o) => o.setName('file').setDescription('Canal file de modération').setRequired(true))
      .addChannelOption((o) => o.setName('publication').setDescription('Canal publication anonymisée').setRequired(true)))
    .addSubcommand((s) => s.setName('approve').setDescription('Approuver une confession')
      .addIntegerOption((o) => o.setName('id').setDescription('ID de la confession').setRequired(true)))
    .addSubcommand((s) => s.setName('reject').setDescription('Rejeter une confession')
      .addIntegerOption((o) => o.setName('id').setDescription('ID de la confession').setRequired(true))
      .addStringOption((o) => o.setName('raison').setDescription('Raison du rejet'))),
  new SlashCommandBuilder().setName('movie').setDescription('Jeu film flouté')
    .addSubcommand((s) => s.setName('start').setDescription('Démarrer un round')
      .addStringOption((o) => o.setName('image_url').setDescription('URL de l\'image (licite)').setRequired(true))
      .addStringOption((o) => o.setName('reponse').setDescription('Titre du film (réponse)').setRequired(true)))
    .addSubcommand((s) => s.setName('deblur').setDescription('Réduire le flou (indice)'))
    .addSubcommand((s) => s.setName('guess').setDescription('Proposer un titre')
      .addStringOption((o) => o.setName('titre').setDescription('Votre proposition').setRequired(true))),
].map((c) => c.toJSON());
