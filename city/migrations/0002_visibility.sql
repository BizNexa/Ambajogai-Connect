DROP VIEW live;
DROP VIEW eligible;
CREATE VIEW eligible AS SELECT p.*,c.en cat,c.mr catmr,l.en area,l.mr areamr FROM posts p JOIN categories c ON c.id=p.category AND c.module=p.module JOIN locations l ON l.id=p.location JOIN users u ON u.id=p.owner WHERE p.status='published' AND u.state='active' AND c.active=1 AND (c.parent IS NULL OR EXISTS(SELECT 1 FROM categories pc WHERE pc.id=c.parent AND pc.module=c.module AND pc.active=1)) AND p.starts<=unixepoch() AND (p.ends IS NULL OR p.ends>unixepoch());
CREATE VIEW live AS SELECT p.*,(SELECT b.title FROM eligible b WHERE b.id=p.parent) parentTitle,(SELECT json_extract(b.details,'$.titleMr') FROM eligible b WHERE b.id=p.parent) parentTitleMr FROM eligible p WHERE p.parent IS NULL OR EXISTS(SELECT 1 FROM eligible b WHERE b.id=p.parent AND b.owner=p.owner AND b.parent IS NULL);
CREATE INDEX IF NOT EXISTS categories_parent ON categories(parent,active);
CREATE INDEX IF NOT EXISTS locations_parent ON locations(parent);
CREATE INDEX IF NOT EXISTS metrics_kind_item ON metrics(kind,item,day);
