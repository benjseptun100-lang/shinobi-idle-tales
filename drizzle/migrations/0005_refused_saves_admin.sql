CREATE TYPE public.app_role AS ENUM ('admin','moderator','user');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, UNIQUE(user_id, role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
INSERT INTO public.user_roles(user_id, role) SELECT id, 'admin' FROM auth.users WHERE email = 'benjseptun100@gmail.com' ON CONFLICT DO NOTHING;

CREATE TABLE public.refused_saves (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, reason text NOT NULL, details jsonb NOT NULL DEFAULT '{}'::jsonb, ai_summary text, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.refused_saves TO authenticated;
GRANT ALL ON public.refused_saves TO service_role;
ALTER TABLE public.refused_saves ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read refused saves" ON public.refused_saves FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX refused_saves_created ON public.refused_saves(created_at DESC);

CREATE OR REPLACE FUNCTION public.save_progress(p jsonb) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o jsonb; el numeric; recent int;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  BEGIN
    INSERT INTO public.game_progress(user_id, progress) VALUES (auth.uid(), p)
    ON CONFLICT (user_id) DO UPDATE SET progress = EXCLUDED.progress;
    RETURN true;
  EXCEPTION WHEN OTHERS THEN
    SELECT count(*) INTO recent FROM public.refused_saves WHERE user_id = auth.uid() AND created_at > now() - interval '1 minute';
    IF recent < 3 THEN
      SELECT progress->'state', extract(epoch FROM now() - saved_at) INTO o, el FROM public.game_progress WHERE user_id = auth.uid();
      INSERT INTO public.refused_saves(user_id, reason, details) VALUES (auth.uid(), SQLERRM, jsonb_build_object(
        'secondes_ecoulees', round(coalesce(el,0)),
        'avant', jsonb_build_object('ryo', o->'gold', 'gemmes', o->'gems', 'chakra', o->'chakra', 'etape', o->'stage', 'xp', o#>'{rpg,xp}'),
        'apres', jsonb_build_object('ryo', p#>'{state,gold}', 'gemmes', p#>'{state,gems}', 'chakra', p#>'{state,chakra}', 'etape', p#>'{state,stage}', 'xp', p#>'{state,rpg,xp}')));
    END IF;
    RETURN false;
  END;
END $$;
REVOKE ALL ON FUNCTION public.save_progress(jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.save_progress(jsonb) TO authenticated;