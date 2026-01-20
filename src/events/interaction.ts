import { Client, Interaction, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from 'discord.js';
import { handleEmbedModalSubmit, openEmbedModal } from '../features/embeds';
import { handleTicketCommand } from '../features/tickets';
import { handleLogCommand } from '../features/logging';
import { handleLevelCommand } from '../features/leveling';
import { handleCountCommand } from '../features/counting';
import { handleConfessCommand, handleConfessModeration, handleConfessModalSubmit } from '../features/confessions';
import { handleMovieCommand } from '../features/game-movies';

export function registerInteractionHandlers(client: Client) {
  client.on('interactionCreate', async (interaction: Interaction) => {
    try {
      if (interaction.isChatInputCommand()) {
        switch (interaction.commandName) {
          case 'ping':
            return interaction.reply({ content: 'Pong!', ephemeral: true });
          case 'embed':
            return openEmbedModal(interaction);
          case 'ticket':
            return handleTicketCommand(interaction);
          case 'log':
            return handleLogCommand(interaction);
          case 'level':
            return handleLevelCommand(interaction);
          case 'count':
            return handleCountCommand(interaction);
          case 'confess':
            return handleConfessCommand(interaction);
          case 'confessmod':
            return handleConfessModeration(interaction);
          case 'movie':
            return handleMovieCommand(interaction);
        }
      } else if (interaction.isModalSubmit()) {
        if (interaction.customId === 'embed_modal') {
          return handleEmbedModalSubmit(interaction);
        }
        if (interaction.customId === 'confess_modal') {
          return handleConfessModalSubmit(interaction);
        }
      }
    } catch (err) {
      console.error('interaction error', err);
      if (interaction.isRepliable()) {
        const content = 'Une erreur est survenue. Réessayez plus tard.';
        if (interaction.deferred || interaction.replied) interaction.followUp({ content, ephemeral: true }).catch(() => {});
        else interaction.reply({ content, ephemeral: true }).catch(() => {});
      }
    }
  });
}
