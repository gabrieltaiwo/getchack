-- Disable Forced RLS on Auth/Lookup Tables to allow login queries
ALTER TABLE "Manager" NO FORCE ROW LEVEL SECURITY;
ALTER TABLE "Resident" NO FORCE ROW LEVEL SECURITY;
ALTER TABLE "SecurityGuard" NO FORCE ROW LEVEL SECURITY;
