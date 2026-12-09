-- Footer tagline default changed in code ("Connecting People..." -> "Progress never stop.").
-- Stored settings override code defaults, so existing databases kept the old text.
-- Only rewrite the value if it still equals the previous default (admin edits are preserved).
UPDATE "Setting"
SET "value" = 'Progress never stop.',
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "key" = 'footer_tagline_en'
  AND "value" = 'Connecting People. Building Communities. Developing Camiguin.';
