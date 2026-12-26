-- Club House parent-account schema for Neon PostgreSQL.
-- Mirrors the existing D1 auth_users/auth_sessions contract.
-- Keep password hashes and refresh-token hashes unchanged during migration.

CREATE TABLE IF NOT EXISTS public.auth_users (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'parent' CHECK (role IN ('parent')),
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.auth_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES public.auth_users(id) ON DELETE CASCADE,
  refresh_hash TEXT NOT NULL,
  created_at BIGINT NOT NULL,
  expires_at BIGINT NOT NULL,
  rotated_at BIGINT,
  revoked_at BIGINT
);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_user
  ON public.auth_sessions(user_id);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_expiry
  ON public.auth_sessions(expires_at);
