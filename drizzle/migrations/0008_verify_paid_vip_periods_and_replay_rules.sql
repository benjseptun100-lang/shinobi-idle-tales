DO $$
DECLARE uid uuid:=gen_random_uuid(); start_at timestamptz:=now()-interval '1 day'; end_at timestamptz:=now()+interval '29 days'; wallet integer; count_claims integer; old_setting text:=current_setting('request.jwt.claim.sub',true); subid text:='sub_regression_'||gen_random_uuid()::text; txid text:='txn_regression_'||gen_random_uuid()::text; event jsonb; denied boolean;
BEGIN
 BEGIN
  PERFORM set_config('request.jwt.claim.sub',uid::text,true);
  event:=jsonb_build_object('event_id','evt_'||gen_random_uuid(),'event_type','subscription.created','occurred_at',now(),'data',jsonb_build_object('id',subid,'customer_id','ctm_regression','status','active','custom_data',jsonb_build_object('userId',uid),'current_billing_period',jsonb_build_object('starts_at',start_at,'ends_at',end_at),'items',jsonb_build_array(jsonb_build_object('price',jsonb_build_object('import_meta',jsonb_build_object('external_id','shinobi_vip_monthly')),'product',jsonb_build_object('import_meta',jsonb_build_object('external_id','shinobi_vip'))))));
  PERFORM public.apply_payment_event(event,'sandbox');
  denied:=false;
  BEGIN PERFORM public.claim_vip_chest('sandbox'); EXCEPTION WHEN OTHERS THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Unpaid period granted reward'; END IF;
  event:=jsonb_build_object('event_id','evt_'||gen_random_uuid(),'event_type','transaction.completed','occurred_at',now(),'data',jsonb_build_object('id',txid,'subscription_id',subid,'status','completed','custom_data',jsonb_build_object('userId',uid),'billing_period',jsonb_build_object('starts_at',start_at,'ends_at',end_at),'items',jsonb_build_array(jsonb_build_object('price',jsonb_build_object('import_meta',jsonb_build_object('external_id','shinobi_vip_monthly'))))));
  PERFORM public.apply_payment_event(event,'sandbox'); PERFORM public.apply_payment_event(event,'sandbox');
  PERFORM public.claim_vip_chest('sandbox');
  SELECT balance INTO wallet FROM public.market_wallets WHERE user_id=uid AND environment='sandbox';
  IF wallet<>3500 THEN RAISE EXCEPTION 'Expected starter 2500 plus 1000 VIP coins, got %',wallet; END IF;
  IF (SELECT count(*) FROM public.market_items WHERE owner_id=uid AND item_key='mirror' AND environment='sandbox')<>1 THEN RAISE EXCEPTION 'Expected exactly one mirror'; END IF;
  PERFORM public.market_initialize_v2('live');
  denied:=false;
  BEGIN PERFORM public.claim_vip_chest('sandbox'); EXCEPTION WHEN OTHERS THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Repeated claim accepted'; END IF;
  IF (SELECT balance FROM public.market_wallets WHERE user_id=uid AND environment='live')<>2500 THEN RAISE EXCEPTION 'Test reward leaked into live wallet'; END IF;
  IF (SELECT count(*) FROM public.vip_reward_claims WHERE user_id=uid)<>1 THEN RAISE EXCEPTION 'Claim ledger repeated'; END IF;
  event:=jsonb_build_object('event_id','evt_'||gen_random_uuid(),'event_type','subscription.updated','occurred_at',now()+interval '1 minute','data',jsonb_build_object('id',subid,'status','paused'));
  PERFORM public.apply_payment_event(event,'sandbox');
  event:=jsonb_set(jsonb_set(jsonb_set(event,'{event_id}',to_jsonb('evt_'||gen_random_uuid()::text)),'{occurred_at}',to_jsonb(now()-interval '1 minute')),'{data,status}','"active"');
  PERFORM public.apply_payment_event(event,'sandbox');
  IF (SELECT status FROM public.subscriptions WHERE paddle_subscription_id=subid)<>'paused' THEN RAISE EXCEPTION 'Older notification overwrote newer status'; END IF;
  RAISE EXCEPTION USING ERRCODE='ZX001',MESSAGE='Payment regression fixtures rollback';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
 END;
 PERFORM set_config('request.jwt.claim.sub',coalesce(old_setting,''),true);
END $$;