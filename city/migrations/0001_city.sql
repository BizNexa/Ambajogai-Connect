CREATE TABLE users(id TEXT PRIMARY KEY, phone TEXT UNIQUE NOT NULL, name TEXT DEFAULT '', state TEXT DEFAULT 'active' CHECK(state IN ('active','blocked','suspended')),created INTEGER DEFAULT(unixepoch()));
CREATE TABLE roles(role TEXT PRIMARY KEY);
INSERT INTO roles VALUES ('super'),('admin'),('moderator'),('manager'),('editor'),('advertiser'),('citizen'),('business');
CREATE TABLE grants(role TEXT REFERENCES roles, permission TEXT,PRIMARY KEY(role,permission));
INSERT INTO grants VALUES ('super','*'),('admin','manage'),('admin','all'),('admin','news'),('moderator','market'),('moderator','property'),('moderator','jobs'),('moderator','services'),('moderator','events'),('moderator','community'),('manager','business'),('manager','food'),('manager','healthcare'),('manager','travel'),('manager','education'),('editor','news'),('advertiser','ads'),('advertiser','offers');
CREATE TABLE members(uid TEXT REFERENCES users,role TEXT REFERENCES roles,PRIMARY KEY(uid,role));
CREATE TRIGGER citizen AFTER INSERT ON users BEGIN INSERT INTO members VALUES(new.id,'citizen'); END;
CREATE TABLE sessions(token TEXT PRIMARY KEY, uid TEXT REFERENCES users, expires INTEGER NOT NULL);
CREATE INDEX sessions_uid ON sessions(uid);
CREATE TABLE otp(phone TEXT PRIMARY KEY,digest TEXT,expires INTEGER,tries INTEGER DEFAULT 0);
CREATE TABLE budget(key TEXT PRIMARY KEY,n INTEGER,expires INTEGER);
CREATE TABLE locations(id INTEGER PRIMARY KEY,parent INTEGER REFERENCES locations,en TEXT NOT NULL,mr TEXT NOT NULL,kind TEXT NOT NULL, UNIQUE(parent,en));
INSERT INTO locations VALUES(1,NULL,'India','भारत','country'),(2,1,'Maharashtra','महाराष्ट्र','state'),(3,2,'Beed','बीड','district'),(4,3,'Ambajogai','अंबाजोगाई','city'),(5,4,'Parli Road','परळी रोड','locality'),(6,4,'Yogeshwari Road','योगेश्वरी रोड','locality'),(7,4,'Mandi Bazar','मंडी बाजार','locality');
CREATE TABLE categories(id INTEGER PRIMARY KEY,module TEXT NOT NULL,en TEXT NOT NULL,mr TEXT NOT NULL,parent INTEGER REFERENCES categories,active INTEGER DEFAULT 1,rank INTEGER DEFAULT 0,icon TEXT DEFAULT '',UNIQUE(module,en));
INSERT INTO categories(module,en,mr) VALUES ('business','Hotels','हॉटेल'),('business','Grocery stores','किराणा'),('business','Clothing','कपडे'),('business','Electronics','इलेक्ट्रॉनिक्स'),('business','Hardware','हार्डवेअर'),('business','Automobiles','वाहने'),('business','Salons','सलून'),('business','Legal','कायदा'),('business','Accounting','लेखा'),('business','Architects','वास्तुविशारद'),('business','Real estate','स्थावर मालमत्ता'),('business','Event organizers','आयोजक'),('business','Other shops','इतर दुकाने'),('food','Restaurant','उपाहारगृह'),('food','Cafe','कॅफे'),('food','Bakery','बेकरी'),('food','Dining hall','भोजनालय'),('market','Electronics','इलेक्ट्रॉनिक्स'),('market','Mobile phones','मोबाईल'),('market','Furniture','फर्निचर'),('market','Vehicles','वाहने'),('market','Appliances','गृहोपयोगी वस्तू'),('market','Fashion','फॅशन'),('market','Books','पुस्तके'),('market','Other goods','इतर वस्तू'),('property','House','घर'),('property','Flat','फ्लॅट'),('property','Plot','भूखंड'),('property','Commercial','व्यावसायिक'),('property','Shop','दुकान'),('property','Office','कार्यालय'),('property','Agricultural land','शेतजमीन'),('property','Rental','भाडे'),('jobs','Private','खाजगी'),('jobs','Government update','सरकारी माहिती'),('jobs','Part time','अर्धवेळ'),('jobs','Full time','पूर्णवेळ'),('jobs','Teaching','शिक्षण'),('jobs','Healthcare','आरोग्य'),('jobs','Office','कार्यालय'),('jobs','Skilled labour','कुशल कामगार'),('jobs','Internship','इंटर्नशिप'),('jobs','Other','इतर'),('services','Electrician','इलेक्ट्रिशियन'),('services','Plumber','प्लंबर'),('services','Carpenter','सुतार'),('services','Painter','रंगारी'),('services','Mechanic','मेकॅनिक'),('services','AC repair','एसी दुरुस्ती'),('services','Computer repair','संगणक दुरुस्ती'),('services','Cleaning','स्वच्छता'),('services','Photographer','छायाचित्रकार'),('services','Catering','केटरिंग'),('services','Movers','वाहतूक'),('services','Tutor','शिक्षक'),('services','Other services','इतर सेवा'),('news','Local','स्थानिक'),('news','Sports','क्रीडा'),('news','Culture','संस्कृती'),('news','Public notice','जाहीर सूचना'),('events','Festival','उत्सव'),('events','Culture','संस्कृती'),('events','Education','शिक्षण'),('events','Sports','क्रीडा'),('events','Social','सामाजिक'),('events','Business','व्यवसाय'),('events','Announcement','घोषणा'),('offers','Discount','सवलत'),('offers','Festival deal','सण'),('offers','Launch','उद्घाटन'),('offers','Product','उत्पादन'),('offers','Service','सेवा'),('ads','Banner','बॅनर'),('ads','Announcement','घोषणा'),('ads','Promotion','प्रमोशन'),('education','Schools','शाळा'),('education','College','महाविद्यालय'),('education','Coaching','शिकवणी'),('healthcare','Hospital','रुग्णालय'),('healthcare','Clinic','दवाखाना'),('healthcare','Doctor','डॉक्टर'),('healthcare','Pharmacy','औषधालय'),('travel','Transport','वाहतूक'),('travel','Travel agency','प्रवास संस्था'),('community','Volunteer','स्वयंसेवा'),('community','Programme','कार्यक्रम'),('community','Discussion','चर्चा');
CREATE TABLE sections(module TEXT PRIMARY KEY,rank INTEGER,active INTEGER DEFAULT 1);
INSERT INTO sections(module,rank) VALUES ('ads',0),('trending',1),('business',2),('offers',3),('property',4),('market',5),('jobs',6),('news',7),('events',8),('food',9),('services',10),('education',11),('healthcare',12),('travel',13),('community',14);
CREATE TABLE posts(
 id TEXT PRIMARY KEY,slug TEXT UNIQUE NOT NULL,owner TEXT NOT NULL REFERENCES users,
 module TEXT NOT NULL REFERENCES sections,category INTEGER NOT NULL REFERENCES categories,location INTEGER NOT NULL REFERENCES locations,
 title TEXT NOT NULL,body TEXT NOT NULL,price INTEGER CHECK(price>=0),parent TEXT REFERENCES posts,
 starts INTEGER DEFAULT 0,ends INTEGER,details TEXT NOT NULL CHECK(json_valid(details)),
 status TEXT NOT NULL CHECK(status IN ('draft','pending','review','changes','approved','published','rejected','expired','suspended','withdrawn','sold','inactive')),
 version INTEGER NOT NULL DEFAULT 1, actor TEXT NOT NULL REFERENCES users,reason TEXT DEFAULT '',featured INTEGER DEFAULT 0,verified INTEGER DEFAULT 0,
 created INTEGER DEFAULT(unixepoch()), updated INTEGER DEFAULT(unixepoch()),CHECK(ends IS NULL OR ends>starts));
CREATE INDEX feed ON posts(status,module,updated DESC);
CREATE INDEX by_owner ON posts(owner,updated DESC);
CREATE INDEX by_parent ON posts(parent);
CREATE INDEX by_category ON posts(category,location,price);
CREATE INDEX by_expiry ON posts(status,ends);
CREATE VIEW eligible AS SELECT p.*,c.en cat,c.mr catmr,l.en area,l.mr areamr FROM posts p JOIN categories c ON c.id=p.category AND c.module=p.module JOIN locations l ON l.id=p.location JOIN users u ON u.id=p.owner WHERE p.status='published' AND u.state='active' AND c.active=1 AND p.starts<=unixepoch() AND (p.ends IS NULL OR p.ends>unixepoch());
CREATE VIEW live AS SELECT p.* FROM eligible p WHERE p.parent IS NULL OR EXISTS(SELECT 1 FROM eligible b WHERE b.id=p.parent AND b.owner=p.owner AND b.parent IS NULL);
CREATE TABLE history(post TEXT REFERENCES posts,version INTEGER,actor TEXT REFERENCES users,status TEXT,reason TEXT,snapshot TEXT,at INTEGER DEFAULT(unixepoch()),PRIMARY KEY(post,version));
CREATE TABLE audit(id INTEGER PRIMARY KEY,actor TEXT,action TEXT,target TEXT,before_value TEXT,after_value TEXT,at INTEGER DEFAULT(unixepoch()));
CREATE TABLE notices(id INTEGER PRIMARY KEY,uid TEXT REFERENCES users,post TEXT REFERENCES posts,message TEXT,at INTEGER DEFAULT(unixepoch()),UNIQUE(uid,post,message));
CREATE INDEX inbox ON notices(uid,at DESC);
CREATE TABLE saved(uid TEXT REFERENCES users,post TEXT REFERENCES posts,PRIMARY KEY(uid,post));
CREATE TABLE reports(id INTEGER PRIMARY KEY,uid TEXT REFERENCES users,post TEXT REFERENCES posts,message TEXT,closed INTEGER DEFAULT 0,at INTEGER DEFAULT(unixepoch()));
CREATE TABLE media(id TEXT PRIMARY KEY,owner TEXT REFERENCES users,created INTEGER DEFAULT(unixepoch()));
CREATE TABLE metrics(day TEXT,kind TEXT,item TEXT,n INTEGER,PRIMARY KEY(day,kind,item));
CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT);
CREATE TRIGGER protect_history_UPDATE BEFORE UPDATE ON history BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TRIGGER protect_history_DELETE BEFORE DELETE ON history BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TRIGGER protect_audit_UPDATE BEFORE UPDATE ON audit BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TRIGGER protect_audit_DELETE BEFORE DELETE ON audit BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TRIGGER valid_version BEFORE UPDATE ON posts WHEN new.version<>old.version+1 OR new.owner<>old.owner OR new.module<>old.module BEGIN SELECT RAISE(ABORT,'bad version'); END;
CREATE TRIGGER log_INSERT AFTER INSERT ON posts BEGIN
INSERT INTO history(post,version,actor,status,reason,snapshot) VALUES(new.id,new.version,new.actor,new.status,new.reason,json_object('title',new.title,'body',new.body,'price',new.price,'category',new.category,'location',new.location,'starts',new.starts,'ends',new.ends,'details',new.details,'parent',new.parent,'verified',new.verified,'featured',new.featured,'slug',new.slug,'module',new.module,'owner',new.owner,'status',new.status,'reason',new.reason));
INSERT INTO audit(actor,action,target,before_value,after_value) VALUES(new.actor,'post.'||new.status,new.id,(SELECT snapshot FROM history WHERE post=new.id AND version=new.version-1),(SELECT snapshot FROM history WHERE post=new.id AND version=new.version));
INSERT INTO notices(uid,post,message) VALUES(new.owner,new.id,new.status||' #'||new.version||' '||new.reason);
INSERT OR IGNORE INTO members SELECT new.owner,'business' WHERE new.module IN ('business','food','education','healthcare','travel','services') AND new.status='published';
END;
CREATE TRIGGER log_UPDATE AFTER UPDATE ON posts BEGIN
INSERT INTO history(post,version,actor,status,reason,snapshot) VALUES(new.id,new.version,new.actor,new.status,new.reason,json_object('title',new.title,'body',new.body,'price',new.price,'category',new.category,'location',new.location,'starts',new.starts,'ends',new.ends,'details',new.details,'parent',new.parent,'verified',new.verified,'featured',new.featured,'slug',new.slug,'module',new.module,'owner',new.owner,'status',new.status,'reason',new.reason));
INSERT INTO audit(actor,action,target,before_value,after_value) VALUES(new.actor,'post.'||new.status,new.id,(SELECT snapshot FROM history WHERE post=new.id AND version=new.version-1),(SELECT snapshot FROM history WHERE post=new.id AND version=new.version));
INSERT INTO notices(uid,post,message) VALUES(new.owner,new.id,new.status||' #'||new.version||' '||new.reason);
INSERT OR IGNORE INTO members SELECT new.owner,'business' WHERE new.module IN ('business','food','education','healthcare','travel','services') AND new.status='published';
END;
