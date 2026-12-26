CREATE TABLE IF NOT EXISTS auth_users (
  id UUID PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'parent' CHECK (role = 'parent'),
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_sessions (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  refresh_hash TEXT NOT NULL,
  created_at BIGINT NOT NULL,
  expires_at BIGINT NOT NULL,
  rotated_at BIGINT,
  revoked_at BIGINT
);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_user ON auth_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_auth_sessions_expiry ON auth_sessions(expires_at);


-- One private progress record per parent account and age band.
-- No child names, birth dates, school names or other child-identifying fields are stored.
CREATE TABLE IF NOT EXISTS child_progress (
  user_id UUID NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  age_band TEXT NOT NULL CHECK (age_band IN ('explorers', 'innovators')),
  completed_lessons JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(completed_lessons) = 'array'),
  saved_lessons JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(saved_lessons) = 'array'),
  completed_projects JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(completed_projects) = 'array'),
  updated_at BIGINT NOT NULL,
  PRIMARY KEY (user_id, age_band)
);
CREATE INDEX IF NOT EXISTS idx_child_progress_updated ON child_progress(user_id, updated_at DESC);
