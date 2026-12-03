ALTER FUNCTION public.has_role(uuid, public.app_role) SECURITY INVOKER;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
COMMENT ON FUNCTION public.has_role(uuid, public.app_role) IS 'Role checks are caller-bound and execute with caller privileges so user_roles RLS remains enforced.';