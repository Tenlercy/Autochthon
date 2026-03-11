ALTER TABLE "users"
ALTER COLUMN "onboarding_complete" DROP DEFAULT;

ALTER TABLE "users"
ALTER COLUMN "onboarding_complete"
SET DATA TYPE boolean
USING "onboarding_complete" = 'true';

ALTER TABLE "users"
ALTER COLUMN "onboarding_complete" SET DEFAULT false;
