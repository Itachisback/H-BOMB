import { Client, Message } from 'discord.js';
import { processLevelingOnMessage } from '../features/leveling';
import { processCountingOnMessage } from '../features/counting';
import { processLoggingOnMessage, processLoggingOnMessageUpdate, processLoggingOnMessageDelete } from '../features/logging';

export function registerMessageHandlers(client: Client) {
  client.on('messageCreate', async (message: Message) => {
    await processLevelingOnMessage(message);
    await processCountingOnMessage(message);
    await processLoggingOnMessage(message);
  });

  client.on('messageUpdate', async (oldMsg, newMsg) => {
    await processLoggingOnMessageUpdate(oldMsg, newMsg);
  });

  client.on('messageDelete', async (message: Message) => {
    await processLoggingOnMessageDelete(message);
  });
}
