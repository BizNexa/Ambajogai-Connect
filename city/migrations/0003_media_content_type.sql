ALTER TABLE media ADD COLUMN content_type TEXT NOT NULL DEFAULT 'image/jpeg' CHECK(content_type IN ('image/jpeg','video/mp4','video/webm'));
