import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { commands } from './core/registry';

async function main() {
  const token = process.env.DISCORD_TOKEN!;
  const appId = process.env.DISCORD_APP_ID!;
  const guildId = process.env.GUILD_ID;
  const rest = new REST({ version: '10' }).setToken(token);
  if (guildId) {
    await rest.put(Routes.applicationGuildCommands(appId, guildId), { body: commands });
    console.log('Commands registered (guild).');
  } else {
    await rest.put(Routes.applicationCommands(appId), { body: commands });
    console.log('Commands registered (global).');
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
