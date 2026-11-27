-- ============================================
-- AirWise AI — Supabase Database Schema
-- ============================================
-- Run this in your Supabase SQL Editor to set up the database.
-- The app works with localStorage as a fallback if Supabase is not configured.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Preferences
CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT UNIQUE NOT NULL,
  city TEXT NOT NULL DEFAULT '',
  household_size INTEGER NOT NULL DEFAULT 1,
  commute_type TEXT NOT NULL DEFAULT 'car',
  outdoor_preferences TEXT[] DEFAULT '{}',
  indoor_concerns TEXT[] DEFAULT '{}',
  lifestyle TEXT NOT NULL DEFAULT 'moderate',
  notifications BOOLEAN DEFAULT true,
  theme TEXT NOT NULL DEFAULT 'dark',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Saved Recommendations
CREATE TABLE IF NOT EXISTS saved_recommendations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium',
  action TEXT NOT NULL,
  reason TEXT NOT NULL,
  impact TEXT,
  time_of_day TEXT,
  icon TEXT,
  saved_at TIMESTAMPTZ DEFAULT NOW()
);

-- Community Reports
CREATE TABLE IF NOT EXISTS community_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT,
  category TEXT NOT NULL CHECK (category IN ('smog','burning','dust','industrial','traffic','other')),
  location TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  verified BOOLEAN DEFAULT false,
  upvotes INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_preferences_user ON user_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_created ON community_reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_category ON community_reports(category);

-- RLS
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_reports" ON community_reports FOR SELECT USING (true);
CREATE POLICY "public_insert_reports" ON community_reports FOR INSERT WITH CHECK (true);
CREATE POLICY "manage_preferences" ON user_preferences FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "manage_recommendations" ON saved_recommendations FOR ALL USING (true) WITH CHECK (true);

-- Updated-at trigger
CREATE OR REPLACE FUNCTION update_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_preferences_updated
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
