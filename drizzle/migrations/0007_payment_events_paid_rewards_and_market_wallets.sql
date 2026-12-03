CREATE TABLE public.payment_events (event_id text PRIMARY KEY, environment text NOT NULL CHECK(environment IN ('sandbox','live')), event_type text NOT NULL, occurred_at timestamptz NOT NULL, received_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.payment_events TO service_role;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.vip_payments (transaction_id text PRIMARY KEY, user_id uuid NOT NULL, subscription_id text NOT NULL, environment text NOT NULL CHECK(environment IN ('sandbox','live')), period_start timestamptz NOT NULL, period_end timestamptz NOT NULL, status text NOT NULL, event_at timestamptz NOT NULL);
GRANT SELECT ON public.vip_payments TO authenticated;
GRANT ALL ON public.vip_payments TO service_role;
ALTER TABLE public.vip_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own paid VIP periods" ON public.vip_payments FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE TABLE public.vip_reward_claims (user_id uuid NOT NULL, environment text NOT NULL, subscription_id text NOT NULL, period_start timestamptz NOT NULL, transaction_id text NOT NULL REFERENCES public.vip_payments(transaction_id), claimed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id,environment,subscription_id,period_start));
GRANT SELECT ON public.vip_reward_claims TO authenticated;
GRANT ALL ON public.vip_reward_claims TO service_role;
ALTER TABLE public.vip_reward_claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own reward claims" ON public.vip_reward_claims FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE TABLE public.market_wallets (user_id uuid NOT NULL, environment text NOT NULL CHECK(environment IN ('sandbox','live')), balance integer NOT NULL DEFAULT 2500 CHECK(balance>=0), PRIMARY KEY(user_id,environment));
GRANT SELECT ON public.market_wallets TO authenticated;
GRANT ALL ON public.market_wallets TO service_role;
ALTER TABLE public.market_wallets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own isolated wallet" ON public.market_wallets FOR SELECT TO authenticated USING(user_id=auth.uid());
ALTER TABLE public.market_items ADD COLUMN environment text NOT NULL DEFAULT 'live' CHECK(environment IN ('sandbox','live'));
ALTER TABLE public.market_listings ADD COLUMN environment text NOT NULL DEFAULT 'live' CHECK(environment IN ('sandbox','live'));
COMMENT ON TABLE public.market_accounts IS 'DEPRECATED: balances replaced by environment-scoped market_wallets; legacy claim marker replaced by vip_reward_claims.';
CREATE INDEX subscription_user_environment ON public.subscriptions(user_id,environment,created_at DESC);
CREATE INDEX vip_payments_user_period ON public.vip_payments(user_id,environment,period_start DESC);
CREATE OR REPLACE FUNCTION public.apply_payment_event(e jsonb, check_env text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE d jsonb:=e->'data'; existing public.subscriptions; uid uuid; product text; price text; customer text; tx_at timestamptz:=(e->>'occurred_at')::timestamptz; et text:=e->>'event_type';
BEGIN
 IF check_env NOT IN ('sandbox','live') OR check_env IS NULL THEN RAISE EXCEPTION 'Invalid environment'; END IF;
 IF coalesce(e->>'event_id','')='' THEN RAISE EXCEPTION 'Missing event ID'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(check_env || ':' || coalesce(d->>'subscription_id',d->>'id'),0));
 INSERT INTO public.payment_events(event_id,environment,event_type,occurred_at) VALUES(e->>'event_id',check_env,et,tx_at) ON CONFLICT DO NOTHING;
 IF NOT FOUND THEN RETURN; END IF;
 IF et IN ('subscription.created','subscription.updated','subscription.canceled') THEN
  SELECT * INTO existing FROM public.subscriptions WHERE paddle_subscription_id=d->>'id' AND environment=check_env FOR UPDATE;
  IF FOUND AND existing.event_at>=tx_at THEN RETURN; END IF;
  uid:=coalesce(existing.user_id,(d#>>'{custom_data,userId}')::uuid);
  product:=coalesce(d#>>'{items,0,product,import_meta,external_id}',existing.product_id);
  price:=coalesce(d#>>'{items,0,price,import_meta,external_id}',existing.price_id);
  customer:=coalesce(d->>'customer_id',existing.paddle_customer_id);
  IF product<>'shinobi_vip' OR price<>'shinobi_vip_monthly' OR product IS NULL OR price IS NULL THEN RETURN; END IF;
  IF uid IS NULL OR customer IS NULL THEN RAISE EXCEPTION 'Missing account mapping'; END IF;
  INSERT INTO public.subscriptions(user_id,paddle_subscription_id,paddle_customer_id,product_id,price_id,status,current_period_start,current_period_end,cancel_at_period_end,environment,event_at)
  VALUES(uid,d->>'id',customer,product,price,CASE WHEN et='subscription.canceled' THEN 'canceled' ELSE coalesce(d->>'status','active') END,coalesce((d#>>'{current_billing_period,starts_at}')::timestamptz,existing.current_period_start),coalesce((d#>>'{current_billing_period,ends_at}')::timestamptz,existing.current_period_end),coalesce(d#>>'{scheduled_change,action}'='cancel',false),check_env,tx_at)
  ON CONFLICT(paddle_subscription_id) DO UPDATE SET status=excluded.status,current_period_start=excluded.current_period_start,current_period_end=excluded.current_period_end,cancel_at_period_end=excluded.cancel_at_period_end,event_at=excluded.event_at WHERE subscriptions.environment=excluded.environment AND subscriptions.event_at<excluded.event_at;
 ELSIF et IN ('transaction.completed','transaction.payment_failed','transaction.canceled') THEN
  price:=d#>>'{items,0,price,import_meta,external_id}';
  IF price IS DISTINCT FROM 'shinobi_vip_monthly' THEN RETURN; END IF;
  SELECT * INTO existing FROM public.subscriptions WHERE paddle_subscription_id=d->>'subscription_id' AND environment=check_env;
  uid:=coalesce(existing.user_id,(d#>>'{custom_data,userId}')::uuid);
  IF uid IS NULL OR d->>'subscription_id' IS NULL OR d#>>'{billing_period,starts_at}' IS NULL OR d#>>'{billing_period,ends_at}' IS NULL THEN RAISE EXCEPTION 'Missing paid period'; END IF;
  INSERT INTO public.vip_payments(transaction_id,user_id,subscription_id,environment,period_start,period_end,status,event_at) VALUES(d->>'id',uid,d->>'subscription_id',check_env,(d#>>'{billing_period,starts_at}')::timestamptz,(d#>>'{billing_period,ends_at}')::timestamptz,CASE WHEN et='transaction.completed' THEN 'completed' WHEN et='transaction.canceled' THEN 'canceled' ELSE 'payment_failed' END,tx_at)
  ON CONFLICT(transaction_id) DO UPDATE SET status=excluded.status,event_at=excluded.event_at WHERE vip_payments.environment=excluded.environment AND vip_payments.event_at<excluded.event_at;
 END IF;
END $$;
REVOKE ALL ON FUNCTION public.apply_payment_event(jsonb,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.apply_payment_event(jsonb,text) TO service_role;
CREATE FUNCTION public.market_initialize_v2(check_env text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL OR check_env IS NULL OR check_env NOT IN ('sandbox','live') THEN RAISE EXCEPTION 'Invalid request'; END IF;
 INSERT INTO public.market_wallets(user_id,environment) VALUES(auth.uid(),check_env) ON CONFLICT DO NOTHING;
 IF FOUND THEN INSERT INTO public.market_items(owner_id,item_key,environment) VALUES(auth.uid(),'kunai',check_env),(auth.uid(),'charm',check_env); END IF;
END $$;
CREATE OR REPLACE FUNCTION public.claim_vip_chest(check_env text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE sub public.subscriptions; paid public.vip_payments;
BEGIN
 IF auth.uid() IS NULL OR check_env IS NULL OR check_env NOT IN ('sandbox','live') THEN RAISE EXCEPTION 'Invalid request'; END IF;
 SELECT * INTO sub FROM public.subscriptions WHERE user_id=auth.uid() AND environment=check_env AND product_id='shinobi_vip' AND price_id='shinobi_vip_monthly' AND status IN ('active','past_due','canceled') AND current_period_end>now() ORDER BY created_at DESC LIMIT 1 FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'VIP required'; END IF;
 SELECT * INTO paid FROM public.vip_payments WHERE user_id=auth.uid() AND environment=check_env AND subscription_id=sub.paddle_subscription_id AND status='completed' AND period_start=sub.current_period_start AND period_end>now() ORDER BY event_at DESC LIMIT 1;
 IF NOT FOUND THEN RAISE EXCEPTION 'Paid period required'; END IF;
 PERFORM public.market_initialize_v2(check_env);
 INSERT INTO public.vip_reward_claims(user_id,environment,subscription_id,period_start,transaction_id) VALUES(auth.uid(),check_env,sub.paddle_subscription_id,paid.period_start,paid.transaction_id) ON CONFLICT DO NOTHING;
 IF NOT FOUND THEN RAISE EXCEPTION 'Chest already claimed'; END IF;
 UPDATE public.market_wallets SET balance=balance+1000 WHERE user_id=auth.uid() AND environment=check_env;
 INSERT INTO public.market_items(owner_id,item_key,environment) VALUES(auth.uid(),'mirror',check_env);
END $$;
CREATE FUNCTION public.market_action_v2(action text,check_env text,item uuid DEFAULT NULL,asking_price integer DEFAULT NULL,display_name text DEFAULT 'Shinobi') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE listing public.market_listings; gear public.market_items; buyer_balance integer;
BEGIN
 IF auth.uid() IS NULL OR check_env IS NULL OR check_env NOT IN ('sandbox','live') THEN RAISE EXCEPTION 'Invalid request'; END IF;
 IF action IN ('buy','cancel') THEN
 SELECT * INTO listing FROM public.market_listings WHERE id=item AND environment=check_env FOR UPDATE;
 IF NOT FOUND OR listing.status<>'open' THEN RAISE EXCEPTION 'Listing unavailable'; END IF;
 IF action='cancel' THEN
 IF listing.seller_id<>auth.uid() THEN RAISE EXCEPTION 'Not owner'; END IF;
 UPDATE public.market_listings SET status='canceled' WHERE id=listing.id;
 ELSE
 IF listing.seller_id=auth.uid() THEN RAISE EXCEPTION 'Own listing'; END IF;
 PERFORM 1 FROM public.market_wallets WHERE user_id IN (auth.uid(),listing.seller_id) AND environment=check_env ORDER BY user_id FOR UPDATE;
 SELECT balance INTO buyer_balance FROM public.market_wallets WHERE user_id=auth.uid() AND environment=check_env;
 IF buyer_balance IS NULL OR buyer_balance<listing.price THEN RAISE EXCEPTION 'Insufficient balance'; END IF;
 UPDATE public.market_wallets SET balance=balance-listing.price WHERE user_id=auth.uid() AND environment=check_env;
 UPDATE public.market_wallets SET balance=balance+listing.price WHERE user_id=listing.seller_id AND environment=check_env;
 UPDATE public.market_items SET owner_id=auth.uid(),equipped=false WHERE id=listing.item_id AND owner_id=listing.seller_id AND environment=check_env;
 IF NOT FOUND THEN RAISE EXCEPTION 'Item unavailable'; END IF;
 UPDATE public.market_listings SET status='sold',buyer_id=auth.uid() WHERE id=listing.id;
 END IF;
 ELSIF action='sell' THEN
 SELECT * INTO gear FROM public.market_items WHERE id=item AND environment=check_env FOR UPDATE;
 IF NOT FOUND OR gear.owner_id<>auth.uid() OR asking_price IS NULL OR asking_price NOT BETWEEN 1 AND 1000000 THEN RAISE EXCEPTION 'Invalid sale'; END IF;
 UPDATE public.market_items SET equipped=false WHERE id=item;
 INSERT INTO public.market_listings(seller_id,seller_name,item_id,item_key,price,environment) VALUES(auth.uid(),left(coalesce(display_name,'Shinobi'),24),item,gear.item_key,asking_price,check_env);
 ELSE RAISE EXCEPTION 'Invalid action'; END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.market_action(text,uuid,integer,text) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.market_initialize() FROM authenticated;
REVOKE ALL ON FUNCTION public.market_initialize_v2(text),public.market_action_v2(text,text,uuid,integer,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.market_initialize_v2(text),public.market_action_v2(text,text,uuid,integer,text),public.claim_vip_chest(text) TO authenticated;