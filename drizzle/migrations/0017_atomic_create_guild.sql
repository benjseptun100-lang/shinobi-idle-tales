CREATE OR REPLACE FUNCTION public.create_guild(guild_name text, guild_emblem text DEFAULT 'leaf')
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE new_id uuid; clean text := trim(coalesce(guild_name,''));
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF length(clean)<3 OR length(clean)>32 THEN RAISE EXCEPTION 'Invalid guild name'; END IF;
 IF guild_emblem NOT IN ('leaf','flame','moon','shield') THEN guild_emblem:='leaf'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text||':guild-member',0));
 IF EXISTS(SELECT 1 FROM public.guild_members WHERE user_id=auth.uid()) THEN RAISE EXCEPTION 'Already in a guild'; END IF;
 INSERT INTO public.guilds(owner_id,name,motto,emblem) VALUES(auth.uid(),clean,'Ensemble, notre volonté ne faiblit jamais.',guild_emblem) RETURNING id INTO new_id;
 INSERT INTO public.guild_members(guild_id,user_id) VALUES(new_id,auth.uid());
 RETURN new_id;
END $$;
REVOKE ALL ON FUNCTION public.create_guild(text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_guild(text,text) TO authenticated, service_role;
DROP POLICY IF EXISTS "Players can create guilds" ON public.guilds;
REVOKE INSERT ON public.guilds FROM authenticated, anon;