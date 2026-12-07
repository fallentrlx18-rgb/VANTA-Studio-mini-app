ALTER TABLE vanta_studio_leads
  ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'ru'
  CHECK (language IN ('ru', 'uz', 'en'));
