CREATE OR REPLACE FUNCTION public.validate_game_progress()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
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
    -- ON CONFLICT runs BEFORE INSERT even for an existing player; its UPDATE
    -- trigger will validate the actual delta against the locked previous row.
    IF EXISTS (SELECT 1 FROM public.game_progress WHERE user_id = NEW.user_id) THEN
      RETURN NEW;
    END IF;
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
END $function$;