DO $$
DECLARE seller uuid:=gen_random_uuid(); buyer uuid:=gen_random_uuid(); gear uuid; listing uuid; rejected boolean; original text:=current_setting('request.jwt.claim.sub',true);
BEGIN
 BEGIN
  PERFORM set_config('request.jwt.claim.sub',seller::text,true); PERFORM public.market_initialize_v2('sandbox');
  SELECT id INTO gear FROM public.market_items WHERE owner_id=seller AND environment='sandbox' AND item_key='kunai' LIMIT 1;
  PERFORM public.market_action_v2('sell','sandbox',gear,400,'Test seller');
  SELECT id INTO listing FROM public.market_listings WHERE item_id=gear AND status='open';
  PERFORM set_config('request.jwt.claim.sub',buyer::text,true); PERFORM public.market_initialize_v2('sandbox');
  rejected:=false; BEGIN PERFORM public.market_action_v2('buy','live',listing); EXCEPTION WHEN OTHERS THEN rejected:=true; END;
  IF NOT rejected THEN RAISE EXCEPTION 'Cross-environment listing accepted'; END IF;
  PERFORM public.market_action_v2('buy','sandbox',listing);
  IF (SELECT balance FROM public.market_wallets WHERE user_id=buyer AND environment='sandbox')<>2100 OR (SELECT balance FROM public.market_wallets WHERE user_id=seller AND environment='sandbox')<>2900 THEN RAISE EXCEPTION 'Purchase balance transfer incorrect'; END IF;
  IF (SELECT owner_id FROM public.market_items WHERE id=gear)<>buyer OR (SELECT status FROM public.market_listings WHERE id=listing)<>'sold' THEN RAISE EXCEPTION 'Purchase ownership incorrect'; END IF;
  rejected:=false; BEGIN PERFORM public.market_action_v2('buy','sandbox',listing); EXCEPTION WHEN OTHERS THEN rejected:=true; END;
  IF NOT rejected THEN RAISE EXCEPTION 'Repeat purchase accepted'; END IF;
  PERFORM set_config('request.jwt.claim.sub',seller::text,true);
  rejected:=false; BEGIN PERFORM public.equip_market_item(gear,'sandbox'); EXCEPTION WHEN OTHERS THEN rejected:=true; END;
  IF NOT rejected THEN RAISE EXCEPTION 'Previous owner equipped sold item'; END IF;
  PERFORM set_config('request.jwt.claim.sub',buyer::text,true); PERFORM public.equip_market_item(gear,'sandbox');
  IF public.market_equipment_power('sandbox')<>40 OR public.market_equipment_power('live')<>0 THEN RAISE EXCEPTION 'Equipment power incorrect'; END IF;
  RAISE EXCEPTION USING ERRCODE='ZX001',MESSAGE='Market fixtures rollback';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
 END;
 PERFORM set_config('request.jwt.claim.sub',coalesce(original,''),true);
END $$;