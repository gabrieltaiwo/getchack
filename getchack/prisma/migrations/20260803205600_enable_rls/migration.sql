-- Enable Row Level Security
ALTER TABLE "Estate" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Estate" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Manager" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Manager" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Resident" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Resident" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Visitor" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Visitor" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Invoice" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Invoice" FORCE ROW LEVEL SECURITY;

ALTER TABLE "Announcement" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Announcement" FORCE ROW LEVEL SECURITY;

ALTER TABLE "SecurityGuard" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SecurityGuard" FORCE ROW LEVEL SECURITY;

-- Create Policies

-- 1. Estate Isolation Policy
CREATE POLICY estate_tenant_isolation ON "Estate"
USING ("aggregatorId" = current_setting('app.current_tenant_id', true));

-- 2. Manager Isolation Policy
CREATE POLICY manager_tenant_isolation ON "Manager"
USING ("aggregatorId" = current_setting('app.current_tenant_id', true));

-- 3. Resident Isolation Policy
CREATE POLICY resident_tenant_isolation ON "Resident"
USING (EXISTS (
  SELECT 1 FROM "Estate"
  WHERE "Estate".id = "Resident"."estateId"
    AND "Estate"."aggregatorId" = current_setting('app.current_tenant_id', true)
));

-- 4. Visitor Isolation Policy
CREATE POLICY visitor_tenant_isolation ON "Visitor"
USING (EXISTS (
  SELECT 1 FROM "Resident"
  JOIN "Estate" ON "Estate".id = "Resident"."estateId"
  WHERE "Resident".id = "Visitor"."residentId"
    AND "Estate"."aggregatorId" = current_setting('app.current_tenant_id', true)
));

-- 5. Invoice Isolation Policy
CREATE POLICY invoice_tenant_isolation ON "Invoice"
USING (EXISTS (
  SELECT 1 FROM "Resident"
  JOIN "Estate" ON "Estate".id = "Resident"."estateId"
  WHERE "Resident".id = "Invoice"."residentId"
    AND "Estate"."aggregatorId" = current_setting('app.current_tenant_id', true)
));

-- 6. Announcement Isolation Policy
CREATE POLICY announcement_tenant_isolation ON "Announcement"
USING (EXISTS (
  SELECT 1 FROM "Estate"
  WHERE "Estate".id = "Announcement"."estateId"
    AND "Estate"."aggregatorId" = current_setting('app.current_tenant_id', true)
));

-- 7. SecurityGuard Isolation Policy
CREATE POLICY guard_tenant_isolation ON "SecurityGuard"
USING (EXISTS (
  SELECT 1 FROM "Estate"
  WHERE "Estate".id = "SecurityGuard"."estateId"
    AND "Estate"."aggregatorId" = current_setting('app.current_tenant_id', true)
));
