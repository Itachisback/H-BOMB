import Database from 'better-sqlite3';

const dbPath = process.env.DATABASE_PATH || './data/hbomb.sqlite';
export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS guild_config (
  guild_id TEXT PRIMARY KEY,
  staff_role_id TEXT,
  tickets_category_id TEXT,
  confession_queue_channel_id TEXT,
  confession_publish_channel_id TEXT,
  counting_channel_id TEXT,
  logging_messages_channel_id TEXT,
  logging_members_channel_id TEXT,
  logging_moderation_channel_id TEXT,
  logging_channels_channel_id TEXT
);

CREATE TABLE IF NOT EXISTS leveling (
  guild_id TEXT,
  user_id TEXT,
  xp INTEGER DEFAULT 0,
  last_award_at INTEGER DEFAULT 0,
  PRIMARY KEY (guild_id, user_id)
);

CREATE TABLE IF NOT EXISTS level_rewards (
  guild_id TEXT,
  level INTEGER,
  role_id TEXT,
  PRIMARY KEY (guild_id, level)
);

CREATE TABLE IF NOT EXISTS counting (
  guild_id TEXT,
  channel_id TEXT,
  value INTEGER DEFAULT 0,
  last_user_id TEXT,
  PRIMARY KEY (guild_id, channel_id)
);

CREATE TABLE IF NOT EXISTS confessions_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT,
  content TEXT,
  author_hash TEXT,
  submitted_at INTEGER,
  status TEXT DEFAULT 'pending',
  moderator_id TEXT,
  reason TEXT
);

CREATE TABLE IF NOT EXISTS movie_rounds (
  guild_id TEXT,
  channel_id TEXT,
  answer TEXT,
  image_url TEXT,
  blur_step INTEGER DEFAULT 0,
  active INTEGER DEFAULT 1,
  started_at INTEGER,
  PRIMARY KEY (guild_id, channel_id)
);
`);
