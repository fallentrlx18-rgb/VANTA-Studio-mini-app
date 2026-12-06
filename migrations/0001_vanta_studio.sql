CREATE TABLE IF NOT EXISTS vanta_studio_state (
  id BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id = TRUE),
  profile JSONB NOT NULL,
  faqs JSONB NOT NULL,
  slots JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS vanta_studio_leads (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  company TEXT NOT NULL,
  owner TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  format TEXT NOT NULL CHECK (format IN ('zoom', 'offline')),
  slot_id TEXT NOT NULL,
  slot_label TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'cancelled'))
);

CREATE UNIQUE INDEX IF NOT EXISTS vanta_studio_one_active_lead_per_slot
  ON vanta_studio_leads (slot_id) WHERE status <> 'cancelled';

CREATE INDEX IF NOT EXISTS vanta_studio_leads_created_at_idx
  ON vanta_studio_leads (created_at DESC);

