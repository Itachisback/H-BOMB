import { Client, GatewayIntentBits, Partials } from 'discord.js';

export function createClient() {
  const messageContentEnabled = String(process.env.MESSAGE_CONTENT_INTENT || 'false') === 'true';

  const intents = [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
  ];
  if (messageContentEnabled) intents.push(GatewayIntentBits.MessageContent);

  const client = new Client({
    intents,
    partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User],
  });

  return client;
}
