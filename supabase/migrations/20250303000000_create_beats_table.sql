-- Create beats table for Save Beats functionality
-- Run this in Supabase Dashboard: SQL Editor

CREATE TABLE beats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  pattern JSONB NOT NULL,
  tempo INTEGER NOT NULL DEFAULT 120,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS: users can only access their own beats
ALTER TABLE beats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own beats"
  ON beats FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own beats"
  ON beats FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own beats"
  ON beats FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own beats"
  ON beats FOR DELETE USING (auth.uid() = user_id);
