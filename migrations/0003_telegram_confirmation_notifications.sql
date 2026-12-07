ALTER TABLE vanta_studio_leads
  ADD COLUMN IF NOT EXISTS telegram_user_id TEXT,
  ADD COLUMN IF NOT EXISTS telegram_notified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS telegram_notification_error TEXT;
