CREATE OR REPLACE FUNCTION public.validate_game_progress()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE s jsonb := NEW.progress->'state'; o jsonb; el numeric; st int;
  n_gold numeric; n_gems numeric; n_chakra numeric; n_stage numeric; n_xp numeric; n_stats numeric;
BEGIN
  NEW.saved_at := now();
  IF s IS NULL OR jsonb_typeof(s) <> 'object' THEN RAISE EXCEPTION 'Invalid save'; END IF;
  n_gold := coalesce((s->>'gold')::numeric,0); n_gems := coalesce((s->>'gems')::numeric,0);
  n_chakra := coalesce((s->>'chakra')::numeric,0); n_stage := coalesce((s->>'stage')::numeric,1);
  n_xp := coalesce((s#>>'{rpg,xp}')::numeric,0);
  n_stats := coalesce((s#>>'{rpg,stats,strength}')::numeric,10)+coalesce((s#>>'{rpg,stats,agility}')::numeric,10)+coalesce((s#>>'{rpg,stats,spirit}')::numeric,10);
  IF EXISTS (SELECT 1 FROM jsonb_array_elements(coalesce(s->'ninjas','[]'::jsonb)) n
     WHERE (n->>'level')::numeric > 2000 OR (n->>'power')::numeric > 2000 + (n->>'level')::numeric*100) THEN
    RAISE EXCEPTION 'Invalid ninja';
  END IF;
  IF TG_OP = 'INSERT' THEN
    IF n_gold > 200000 OR n_gems > 5000 OR n_chakra > 100000 OR n_stage > 100 OR n_xp > 50000 OR n_stats > 200 THEN
      RAISE EXCEPTION 'Implausible save';
    END IF;
    RETURN NEW;
  END IF;
  o := OLD.progress->'state';
  el := greatest(0, extract(epoch FROM now() - OLD.saved_at));
  st := greatest(n_stage, coalesce((o->>'stage')::numeric,1))::int;
  IF n_stage - coalesce((o->>'stage')::numeric,1) > 5 + el*2
  OR n_gold - coalesce((o->>'gold')::numeric,0) > 20000 + el*(60 + st*30)
  OR n_gems - coalesce((o->>'gems')::numeric,0) > 600 + el*2
  OR n_chakra - coalesce((o->>'chakra')::numeric,0) > 10000 + el*20
  OR n_xp - coalesce((o#>>'{rpg,xp}')::numeric,0) > 2000 + el*80
  OR n_stats - (coalesce((o#>>'{rpg,stats,strength}')::numeric,10)+coalesce((o#>>'{rpg,stats,agility}')::numeric,10)+coalesce((o#>>'{rpg,stats,spirit}')::numeric,10)) > 10 + el/5
  THEN RAISE EXCEPTION 'Implausible progress'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER validate_game_progress BEFORE INSERT OR UPDATE ON public.game_progress
FOR EACH ROW EXECUTE FUNCTION public.validate_game_progress();

ALTER TABLE public.guild_members ADD COLUMN IF NOT EXISTS last_contribution_at timestamptz;
CREATE OR REPLACE FUNCTION public.guild_member_defaults()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.contribution := 0; NEW.last_contribution_at := NULL; NEW.joined_at := now(); RETURN NEW; END $$;
CREATE TRIGGER guild_member_defaults BEFORE INSERT ON public.guild_members
FOR EACH ROW EXECUTE FUNCTION public.guild_member_defaults();

DROP POLICY IF EXISTS "Players can contribute themselves" ON public.guild_members;
REVOKE UPDATE ON public.guild_members FROM authenticated, anon;

CREATE OR REPLACE FUNCTION public.contribute_guild(target_guild uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m public.guild_members; p public.game_progress; gold numeric;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  SELECT * INTO m FROM public.guild_members WHERE guild_id = target_guild AND user_id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Not a member'; END IF;
  IF m.last_contribution_at IS NOT NULL AND m.last_contribution_at > now() - interval '5 seconds' THEN RAISE EXCEPTION 'Too fast'; END IF;
  SELECT * INTO p FROM public.game_progress WHERE user_id = auth.uid() FOR UPDATE;
  gold := coalesce((p.progress#>>'{state,gold}')::numeric, 0);
  IF NOT FOUND OR gold < 500 THEN RAISE EXCEPTION 'Not enough gold'; END IF;
  UPDATE public.game_progress SET progress = jsonb_set(progress, '{state,gold}', to_jsonb(gold - 500)) WHERE user_id = auth.uid();
  UPDATE public.guild_members SET contribution = contribution + 500, last_contribution_at = now()
    WHERE guild_id = target_guild AND user_id = auth.uid() RETURNING contribution INTO m.contribution;
  RETURN m.contribution;
END $$;
REVOKE ALL ON FUNCTION public.contribute_guild(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.contribute_guild(uuid) TO authenticated;