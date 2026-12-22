-- Additive migration: free authentication methods (Firebase Google Sign-In + Email OTP)
-- Keeps existing users.phone UNIQUE NOT NULL intact without fragile table rebuilds.
-- Internal placeholders for email/google-only accounts use "pending-<method>-<id>" and are never displayed as phone numbers.
ALTER TABLE users ADD COLUMN email TEXT;
ALTER TABLE users ADD COLUMN firebase_uid TEXT;
ALTER TABLE users ADD COLUMN auth_method TEXT DEFAULT 'phone';
CREATE UNIQUE INDEX users_email ON users(email) WHERE email IS NOT NULL;
CREATE UNIQUE INDEX users_firebase ON users(firebase_uid) WHERE firebase_uid IS NOT NULL;
CREATE TABLE email_otp(email TEXT PRIMARY KEY, digest TEXT, expires INTEGER, tries INTEGER DEFAULT 0);
