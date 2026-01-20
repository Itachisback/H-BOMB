import { db } from './db';

export type GuildConfig = {
  guild_id: string;
  staff_role_id?: string;
  tickets_category_id?: string;
  confession_queue_channel_id?: string;
  confession_publish_channel_id?: string;
  counting_channel_id?: string;
  logging_messages_channel_id?: string;
  logging_members_channel_id?: string;
  logging_moderation_channel_id?: string;
  logging_channels_channel_id?: string;
};

const upsertStmt = db.prepare(`INSERT INTO guild_config (
  guild_id, staff_role_id, tickets_category_id, confession_queue_channel_id, confession_publish_channel_id,
  counting_channel_id, logging_messages_channel_id, logging_members_channel_id, logging_moderation_channel_id, logging_channels_channel_id
) VALUES (@guild_id, @staff_role_id, @tickets_category_id, @confession_queue_channel_id, @confession_publish_channel_id,
  @counting_channel_id, @logging_messages_channel_id, @logging_members_channel_id, @logging_moderation_channel_id, @logging_channels_channel_id)
ON CONFLICT(guild_id) DO UPDATE SET 
  staff_role_id=excluded.staff_role_id,
  tickets_category_id=excluded.tickets_category_id,
  confession_queue_channel_id=excluded.confession_queue_channel_id,
  confession_publish_channel_id=excluded.confession_publish_channel_id,
  counting_channel_id=excluded.counting_channel_id,
  logging_messages_channel_id=excluded.logging_messages_channel_id,
  logging_members_channel_id=excluded.logging_members_channel_id,
  logging_moderation_channel_id=excluded.logging_moderation_channel_id,
  logging_channels_channel_id=excluded.logging_channels_channel_id
`);

export function getGuildConfig(guildId: string): GuildConfig | undefined {
  return db.prepare('SELECT * FROM guild_config WHERE guild_id=?').get(guildId) as GuildConfig | undefined;
}

export function updateGuildConfig(guildId: string, patch: Partial<GuildConfig>) {
  const current = getGuildConfig(guildId) || { guild_id: guildId };
  const merged: GuildConfig = { ...current, ...patch, guild_id: guildId };
  upsertStmt.run(merged as any);
  return merged;
}
