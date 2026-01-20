import { Client } from 'discord.js';
import { processLoggingOnMember } from '../features/logging';

export function registerGuildMemberHandlers(client: Client) {
  client.on('guildMemberAdd', async (member) => {
    await processLoggingOnMember(member, 'join');
  });
  client.on('guildMemberRemove', async (member) => {
    if (member.partial) return;
    await processLoggingOnMember(member, 'leave');
  });
}
