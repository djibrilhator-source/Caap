import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL || process.env.CAAP_POSTGRES_PRISMA_URL || process.env.CAAP_DATABASE_URL;
if (!url) throw new Error("DATABASE_URL manquante. Ajoutez l'URL Neon dans Vercel.");
export const sql = neon(url);

export async function ensureSchema() {
  await sql`CREATE TABLE IF NOT EXISTS caap_users (
    id BIGSERIAL PRIMARY KEY, username VARCHAR(30) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL, password_hash TEXT NOT NULL,
    bio TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS caap_messages (
    id BIGSERIAL PRIMARY KEY, sender_id BIGINT NOT NULL REFERENCES caap_users(id) ON DELETE CASCADE,
    receiver_id BIGINT NOT NULL REFERENCES caap_users(id) ON DELETE CASCADE,
    body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS caap_messages_pair_idx ON caap_messages(sender_id, receiver_id, created_at)`;
  await sql`CREATE TABLE IF NOT EXISTS caap_posts (
    id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES caap_users(id) ON DELETE CASCADE,
    body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
}