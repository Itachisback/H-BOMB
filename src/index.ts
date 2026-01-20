import 'dotenv/config';
import { createClient } from './core/client';
import { registerInteractionHandlers } from './events/interaction';
import { registerMessageHandlers } from './events/message';
import { registerGuildMemberHandlers } from './events/guildMember';

async function main() {
  const client = createClient();

  registerInteractionHandlers(client);
  registerMessageHandlers(client);
  registerGuildMemberHandlers(client);

  await client.login(process.env.DISCORD_TOKEN);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
