ALTER TABLE vanta_studio_state
  ADD COLUMN IF NOT EXISTS booking_until DATE;

UPDATE vanta_studio_state
SET booking_until = make_date(
  extract(year from (now() AT TIME ZONE 'Asia/Tashkent'))::integer + 1,
  12,
  31
)
WHERE booking_until IS NULL;

ALTER TABLE vanta_studio_state
  ALTER COLUMN booking_until SET DEFAULT (
    make_date(extract(year from (now() AT TIME ZONE 'Asia/Tashkent'))::integer + 1, 12, 31)
  ),
  ALTER COLUMN booking_until SET NOT NULL;

UPDATE vanta_studio_state
SET profile = jsonb_set(profile, '{city}', '"Ташкент"'::jsonb, true)
WHERE profile->>'city' = 'Город пока не указан';
