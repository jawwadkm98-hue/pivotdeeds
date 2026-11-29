ALTER TABLE buyer_signups ADD COLUMN sms_opt_in INTEGER NOT NULL DEFAULT 0;
ALTER TABLE buyer_signups ADD COLUMN sms_phone TEXT;
ALTER TABLE buyer_signups ADD COLUMN sms_consent_at TEXT;
ALTER TABLE buyer_signups ADD COLUMN sms_consent_ip TEXT;
ALTER TABLE buyer_signups ADD COLUMN sms_consent_user_agent TEXT;
ALTER TABLE buyer_signups ADD COLUMN sms_consent_text TEXT;
ALTER TABLE buyer_signups ADD COLUMN sms_consent_version TEXT;
ALTER TABLE buyer_signups ADD COLUMN sms_opt_out_at TEXT;
CREATE INDEX IF NOT EXISTS idx_buyer_sms ON buyer_signups (sms_opt_in, sms_opt_out_at);
