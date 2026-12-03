CREATE FUNCTION public.is_my_guild(target uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.guild_members WHERE guild_id=target AND user_id=(SELECT auth.uid())); $$;
REVOKE ALL ON FUNCTION public.is_my_guild(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.is_my_guild(uuid) TO authenticated,service_role;
DROP POLICY "Players can see guild rosters" ON public.guild_members;
CREATE POLICY "Read only own guild roster" ON public.guild_members FOR SELECT TO authenticated USING (user_id=(SELECT auth.uid()) OR public.is_my_guild(guild_id) OR EXISTS(SELECT 1 FROM public.guilds g WHERE g.id=guild_id AND g.owner_id=(SELECT auth.uid())));
CREATE TABLE public.game_runtime(user_id uuid PRIMARY KEY, revision bigint NOT NULL DEFAULT 0, runtime jsonb NOT NULL DEFAULT '{}'::jsonb);
GRANT SELECT ON public.game_runtime TO authenticated;
GRANT ALL ON public.game_runtime TO service_role;
ALTER TABLE public.game_runtime ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own action clock" ON public.game_runtime FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
REVOKE INSERT,UPDATE,DELETE ON public.game_progress FROM authenticated,anon;
DROP POLICY "Create own progress" ON public.game_progress;
DROP POLICY "Update own progress" ON public.game_progress;
CREATE OR REPLACE FUNCTION public.validate_game_progress() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF current_user NOT IN ('postgres','service_role','supabase_admin') THEN RAISE EXCEPTION 'Server actions required'; END IF;
 IF jsonb_typeof(NEW.progress->'state') IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Invalid save'; END IF;
 NEW.saved_at:=clock_timestamp();
 NEW.progress:=jsonb_set(NEW.progress,'{savedAt}',to_jsonb(floor(extract(epoch FROM NEW.saved_at)*1000)::bigint));
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.save_progress(p jsonb) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF (SELECT count(*) FROM public.refused_saves WHERE user_id=auth.uid() AND created_at>now()-interval '1 minute')<3 THEN
 INSERT INTO public.refused_saves(user_id,reason,details) VALUES(auth.uid(),'Server actions required',jsonb_build_object('source','legacy_snapshot'));
 END IF;
 RETURN false;
END $$;
COMMENT ON FUNCTION public.save_progress(jsonb) IS 'DEPRECATED: authenticated clients must use verified game actions; legacy snapshots are refused.';
CREATE FUNCTION public.commit_game_action(player uuid, expected_revision bigint, expected_progress jsonb, next_progress jsonb, next_runtime jsonb) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE actual_revision bigint; actual_progress jsonb;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(player::text||':game',0));
 SELECT revision INTO actual_revision FROM public.game_runtime WHERE user_id=player FOR UPDATE;
 SELECT progress INTO actual_progress FROM public.game_progress WHERE user_id=player FOR UPDATE;
 IF coalesce(actual_revision,0)<>expected_revision OR actual_progress IS DISTINCT FROM expected_progress THEN RETURN false; END IF;
 INSERT INTO public.game_progress(user_id,progress) VALUES(player,next_progress) ON CONFLICT(user_id) DO UPDATE SET progress=EXCLUDED.progress;
 INSERT INTO public.game_runtime(user_id,revision,runtime) VALUES(player,expected_revision+1,next_runtime) ON CONFLICT(user_id) DO UPDATE SET revision=EXCLUDED.revision,runtime=EXCLUDED.runtime;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.commit_game_action(uuid,bigint,jsonb,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.commit_game_action(uuid,bigint,jsonb,jsonb,jsonb) TO service_role;
CREATE OR REPLACE FUNCTION public.contribute_guild(target_guild uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.guild_members; p public.game_progress; gold numeric; gems numeric;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text||':game',0));
 SELECT * INTO m FROM public.guild_members WHERE guild_id=target_guild AND user_id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Not a member'; END IF;
 IF m.last_contribution_at IS NOT NULL AND m.last_contribution_at>clock_timestamp()-interval '5 seconds' THEN RAISE EXCEPTION 'Too fast'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.game_runtime WHERE user_id=auth.uid()) THEN RAISE EXCEPTION 'Open connected game first'; END IF;
 SELECT * INTO p FROM public.game_progress WHERE user_id=auth.uid() FOR UPDATE;
 gold:=coalesce((p.progress#>>'{state,gold}')::numeric,0); gems:=coalesce((p.progress#>>'{state,gems}')::numeric,0);
 IF NOT FOUND OR gold<500 THEN RAISE EXCEPTION 'Not enough gold'; END IF;
 UPDATE public.game_progress SET progress=jsonb_set(jsonb_set(progress,'{state,gold}',to_jsonb(gold-500)),'{state,gems}',to_jsonb(gems+20)) WHERE user_id=auth.uid();
 UPDATE public.guild_members SET contribution=contribution+500,last_contribution_at=clock_timestamp() WHERE guild_id=target_guild AND user_id=auth.uid() RETURNING contribution INTO m.contribution;
 RETURN m.contribution;
END $$;