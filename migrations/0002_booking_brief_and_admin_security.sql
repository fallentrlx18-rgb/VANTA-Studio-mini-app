ALTER TABLE vanta_studio_state
  ADD COLUMN IF NOT EXISTS form_fields JSONB NOT NULL DEFAULT '[
    {"id":"project-category","label":"Категория проекта","type":"select","required":true,"options":["Услуги","Интернет-магазин","Образование","Творческий проект","IT и технологии","Другое"]},
    {"id":"project-description","label":"Коротко о проекте","type":"textarea","required":true,"options":[]},
    {"id":"meeting-goal","label":"С какой целью обращаетесь?","type":"textarea","required":true,"options":[]},
    {"id":"project-link","label":"Сайт или соцсеть","type":"text","required":false,"options":[]}
  ]'::jsonb;

ALTER TABLE vanta_studio_leads
  ADD COLUMN IF NOT EXISTS answers JSONB NOT NULL DEFAULT '[]'::jsonb;

UPDATE vanta_studio_state
SET profile = jsonb_set(profile, '{duration}', '"40 минут + 20 минут на подготовку"'::jsonb, true),
    updated_at = now()
WHERE profile->>'duration' = '40 минут';

CREATE TABLE IF NOT EXISTS vanta_admin_login_attempts (
  ip_hash TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  locked_until TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS vanta_admin_login_events (
  id BIGSERIAL PRIMARY KEY,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  success BOOLEAN NOT NULL,
  user_agent TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS vanta_admin_login_events_occurred_at_idx
  ON vanta_admin_login_events (occurred_at DESC);
