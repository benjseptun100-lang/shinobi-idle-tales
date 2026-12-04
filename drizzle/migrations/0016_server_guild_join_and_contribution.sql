DROP POLICY IF EXISTS "Players can join themselves" ON public.guild_members;
REVOKE INSERT ON public.guild_members FROM authenticated, anon;
CREATE OR REPLACE FUNCTION public.join_guild(target_guild uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(target_guild::text||':guild',0));
 IF NOT EXISTS(SELECT 1 FROM public.guilds WHERE id=target_guild) THEN RAISE EXCEPTION 'Unknown guild'; END IF;
 IF EXISTS(SELECT 1 FROM public.guild_members WHERE user_id=auth.uid()) THEN RAISE EXCEPTION 'Already in a guild'; END IF;
 IF (SELECT count(*) FROM public.guild_members WHERE guild_id=target_guild)>=30 THEN RAISE EXCEPTION 'Guild full'; END IF;
 INSERT INTO public.guild_members(guild_id,user_id) VALUES(target_guild,auth.uid());
END $$;
REVOKE ALL ON FUNCTION public.join_guild(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_guild(uuid) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.save_progress(jsonb) FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.contribute_guild(target_guild uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.guild_members; p public.game_progress; gold numeric; gems numeric;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text||':game',0));
 SELECT * INTO m FROM public.guild_members WHERE guild_id=target_guild AND user_id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Not a member'; END IF;
 IF m.last_contribution_at IS NOT NULL AND m.last_contribution_at>clock_timestamp()-interval '5 seconds' THEN RAISE EXCEPTION 'Too fast'; END IF;
 PERFORM 1 FROM public.game_runtime WHERE user_id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Open connected game first'; END IF;
 SELECT * INTO p FROM public.game_progress WHERE user_id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Not enough gold'; END IF;
 gold:=coalesce((p.progress#>>'{state,gold}')::numeric,0); gems:=coalesce((p.progress#>>'{state,gems}')::numeric,0);
 IF gold<500 THEN RAISE EXCEPTION 'Not enough gold'; END IF;
 UPDATE public.game_progress SET progress=jsonb_set(jsonb_set(progress,'{state,gold}',to_jsonb(gold-500)),'{state,gems}',to_jsonb(gems+20)) WHERE user_id=auth.uid();
 UPDATE public.game_runtime SET revision=revision+1 WHERE user_id=auth.uid();
 UPDATE public.guild_members SET contribution=contribution+500,last_contribution_at=clock_timestamp() WHERE guild_id=target_guild AND user_id=auth.uid() RETURNING contribution INTO m.contribution;
 RETURN m.contribution;
END $$;
REVOKE ALL ON FUNCTION public.contribute_guild(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.contribute_guild(uuid) TO authenticated, service_role;