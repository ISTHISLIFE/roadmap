-- Supabase Schema for Roadmap App

-- Create roadmaps table
CREATE TABLE roadmaps (
  id UUID PRIMARY KEY,
  parent_id UUID REFERENCES roadmaps(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  daily_target INTEGER
);

-- Create nodes table (React Flow nodes)
CREATE TABLE nodes (
  id UUID PRIMARY KEY,
  roadmap_id UUID NOT NULL REFERENCES roadmaps(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  position_x FLOAT NOT NULL,
  position_y FLOAT NOT NULL,
  data JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- Create edges table (React Flow edges)
CREATE TABLE edges (
  id TEXT PRIMARY KEY,
  roadmap_id UUID NOT NULL REFERENCES roadmaps(id) ON DELETE CASCADE,
  source UUID NOT NULL,
  target UUID NOT NULL
);

-- Create habits table
CREATE TABLE habits (
  id UUID PRIMARY KEY,
  roadmap_id UUID NOT NULL REFERENCES roadmaps(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  recurrence TEXT NOT NULL,
  completions JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- Enable Row Level Security (RLS) - For now, allow all since there's no auth yet
ALTER TABLE roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous read access" ON roadmaps FOR SELECT USING (true);
CREATE POLICY "Allow anonymous insert access" ON roadmaps FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update access" ON roadmaps FOR UPDATE USING (true);
CREATE POLICY "Allow anonymous delete access" ON roadmaps FOR DELETE USING (true);

CREATE POLICY "Allow anonymous read access" ON nodes FOR SELECT USING (true);
CREATE POLICY "Allow anonymous insert access" ON nodes FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update access" ON nodes FOR UPDATE USING (true);
CREATE POLICY "Allow anonymous delete access" ON nodes FOR DELETE USING (true);

CREATE POLICY "Allow anonymous read access" ON edges FOR SELECT USING (true);
CREATE POLICY "Allow anonymous insert access" ON edges FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update access" ON edges FOR UPDATE USING (true);
CREATE POLICY "Allow anonymous delete access" ON edges FOR DELETE USING (true);

CREATE POLICY "Allow anonymous read access" ON habits FOR SELECT USING (true);
CREATE POLICY "Allow anonymous insert access" ON habits FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anonymous update access" ON habits FOR UPDATE USING (true);
CREATE POLICY "Allow anonymous delete access" ON habits FOR DELETE USING (true);
