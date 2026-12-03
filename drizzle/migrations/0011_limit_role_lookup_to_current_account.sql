CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid,_role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT CASE WHEN auth.role()='service_role' OR _user_id=auth.uid() THEN EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) ELSE false END;
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) TO authenticated,service_role;
DO $$
DECLARE admin_id uuid; previous text:=current_setting('request.jwt.claim.sub',true); previous_role text:=current_setting('request.jwt.claim.role',true);
BEGIN
 SELECT user_id INTO admin_id FROM public.user_roles WHERE role='admin' LIMIT 1;
 IF admin_id IS NOT NULL THEN
  PERFORM set_config('request.jwt.claim.role','authenticated',true);
  PERFORM set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
  IF public.has_role(admin_id,'admin') THEN RAISE EXCEPTION 'Other account role exposed'; END IF;
  PERFORM set_config('request.jwt.claim.sub',admin_id::text,true);
  IF NOT public.has_role(admin_id,'admin') THEN RAISE EXCEPTION 'Own admin role unavailable'; END IF;
 END IF;
 PERFORM set_config('request.jwt.claim.sub',coalesce(previous,''),true);
 PERFORM set_config('request.jwt.claim.role',coalesce(previous_role,''),true);
END $$;