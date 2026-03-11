ALTER TABLE "users"
ADD COLUMN IF NOT EXISTS "identity_profile" json;
