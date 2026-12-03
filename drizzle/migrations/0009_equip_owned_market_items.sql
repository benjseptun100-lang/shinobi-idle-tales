CREATE FUNCTION public.equip_market_item(item uuid,check_env text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE gear public.market_items; level integer; required_level integer; weapon boolean;
BEGIN
 IF auth.uid() IS NULL OR check_env IS NULL OR check_env NOT IN ('sandbox','live') THEN RAISE EXCEPTION 'Invalid request'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text||':'||check_env,0));
 SELECT * INTO gear FROM public.market_items WHERE id=item AND owner_id=auth.uid() AND environment=check_env FOR UPDATE;
 IF NOT FOUND OR EXISTS(SELECT 1 FROM public.market_listings WHERE item_id=item AND status='open') THEN RAISE EXCEPTION 'Item unavailable'; END IF;
 required_level:=CASE gear.item_key WHEN 'kunai' THEN 1 WHEN 'charm' THEN 1 WHEN 'katana' THEN 3 WHEN 'scroll' THEN 3 WHEN 'blade' THEN 6 WHEN 'mirror' THEN 6 ELSE 999999 END;
 SELECT floor(sqrt(coalesce((progress#>>'{state,rpg,xp}')::numeric,0)/100))+1 INTO level FROM public.game_progress WHERE user_id=auth.uid();
 IF coalesce(level,1)<required_level THEN RAISE EXCEPTION 'Player level required'; END IF;
 weapon:=gear.item_key IN ('kunai','katana','blade');
 UPDATE public.market_items SET equipped=false WHERE owner_id=auth.uid() AND environment=check_env AND (item_key IN ('kunai','katana','blade'))=weapon;
 UPDATE public.market_items SET equipped=true WHERE id=item;
END $$;
REVOKE ALL ON FUNCTION public.equip_market_item(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.equip_market_item(uuid,text) TO authenticated;
CREATE FUNCTION public.market_equipment_power(check_env text) RETURNS integer LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$
 SELECT coalesce(sum(CASE item_key WHEN 'kunai' THEN 40 WHEN 'charm' THEN 30 WHEN 'katana' THEN 180 WHEN 'scroll' THEN 140 WHEN 'blade' THEN 380 WHEN 'mirror' THEN 300 ELSE 0 END),0)::integer FROM public.market_items WHERE owner_id=auth.uid() AND environment=check_env AND equipped=true;
$$;
REVOKE ALL ON FUNCTION public.market_equipment_power(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.market_equipment_power(text) TO authenticated;