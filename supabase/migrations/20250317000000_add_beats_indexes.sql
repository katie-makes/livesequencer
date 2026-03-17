-- Add index for faster Open Beat queries (ORDER BY created_at DESC per user)
CREATE INDEX IF NOT EXISTS idx_beats_user_created ON beats (user_id, created_at DESC);
