-- Öncelik seviyesi ve açıklanabilir gerekçe listesi (JSON dizi).
ALTER TABLE complaints
ADD COLUMN IF NOT EXISTS priority_level VARCHAR(20),
ADD COLUMN IF NOT EXISTS priority_reason JSONB NOT NULL DEFAULT '[]'::jsonb;

COMMENT ON COLUMN complaints.priority_level IS 'low | medium | high | critical';
COMMENT ON COLUMN complaints.priority_reason IS 'Öncelik gerekçeleri (Türkçe metin dizisi)';
