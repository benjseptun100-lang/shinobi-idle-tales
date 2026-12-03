REVOKE ALL ON public.database_activity_samples FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.database_activity_samples TO authenticated;
GRANT ALL ON public.database_activity_samples TO service_role;