CREATE TABLE public.market_accounts (user_id uuid PRIMARY KEY, balance integer NOT NULL DEFAULT 2500 CHECK (balance >= 0), vip_claimed_period text);
GRANT SELECT ON public.market_accounts TO authenticated;
GRANT ALL ON public.market_accounts TO service_role;
ALTER TABLE public.market_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own market account" ON public.market_accounts FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE TABLE public.market_items (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id uuid NOT NULL, item_key text NOT NULL, equipped boolean NOT NULL DEFAULT false);
GRANT SELECT ON public.market_items TO authenticated;
GRANT ALL ON public.market_items TO service_role;
ALTER TABLE public.market_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own market items" ON public.market_items FOR SELECT TO authenticated USING (auth.uid() = owner_id);
CREATE TABLE public.market_listings (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), seller_id uuid NOT NULL, seller_name text NOT NULL DEFAULT 'Shinobi', item_id uuid NOT NULL REFERENCES public.market_items(id), item_key text NOT NULL, price integer NOT NULL CHECK (price BETWEEN 1 AND 1000000), status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','sold','canceled')), buyer_id uuid, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.market_listings TO authenticated;
GRANT ALL ON public.market_listings TO service_role;
ALTER TABLE public.market_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read open and own listings" ON public.market_listings FOR SELECT TO authenticated USING (status = 'open' OR seller_id = auth.uid() OR buyer_id = auth.uid());
CREATE UNIQUE INDEX one_open_listing_per_item ON public.market_listings(item_id) WHERE status = 'open';
CREATE TABLE public.subscriptions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, paddle_subscription_id text NOT NULL UNIQUE, paddle_customer_id text NOT NULL, product_id text NOT NULL, price_id text NOT NULL, status text NOT NULL, current_period_start timestamptz, current_period_end timestamptz, cancel_at_period_end boolean NOT NULL DEFAULT false, environment text NOT NULL CHECK (environment IN ('sandbox','live')), event_at timestamptz NOT NULL DEFAULT now(), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own VIP subscription" ON public.subscriptions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE FUNCTION public.market_initialize() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 INSERT INTO public.market_accounts(user_id) VALUES(auth.uid()) ON CONFLICT DO NOTHING;
 IF FOUND THEN INSERT INTO public.market_items(owner_id,item_key) VALUES(auth.uid(),'kunai'),(auth.uid(),'charm'); END IF;
END $$;
CREATE FUNCTION public.market_action(action text, item uuid DEFAULT NULL, asking_price integer DEFAULT NULL, display_name text DEFAULT 'Shinobi') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE listing public.market_listings; gear public.market_items; buyer_balance integer;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF action = 'buy' THEN
  SELECT * INTO listing FROM public.market_listings WHERE id = item FOR UPDATE;
  IF NOT FOUND OR listing.status <> 'open' OR listing.seller_id = auth.uid() THEN RAISE EXCEPTION 'Listing unavailable'; END IF;
  PERFORM 1 FROM public.market_accounts WHERE user_id IN (auth.uid(),listing.seller_id) ORDER BY user_id FOR UPDATE;
  SELECT balance INTO buyer_balance FROM public.market_accounts WHERE user_id = auth.uid();
  IF buyer_balance IS NULL OR buyer_balance < listing.price THEN RAISE EXCEPTION 'Insufficient market balance'; END IF;
  UPDATE public.market_accounts SET balance = balance - listing.price WHERE user_id = auth.uid();
  UPDATE public.market_accounts SET balance = balance + listing.price WHERE user_id = listing.seller_id;
  UPDATE public.market_items SET owner_id = auth.uid(), equipped = false WHERE id = listing.item_id;
  UPDATE public.market_listings SET status = 'sold', buyer_id = auth.uid() WHERE id = listing.id;
 ELSIF action = 'cancel' THEN
  SELECT * INTO listing FROM public.market_listings WHERE id = item FOR UPDATE;
  IF NOT FOUND OR listing.seller_id <> auth.uid() OR listing.status <> 'open' THEN RAISE EXCEPTION 'Listing unavailable'; END IF;
  UPDATE public.market_listings SET status = 'canceled' WHERE id = listing.id;
 ELSIF action = 'sell' THEN
  SELECT * INTO gear FROM public.market_items WHERE id = item FOR UPDATE;
  IF NOT FOUND OR gear.owner_id <> auth.uid() OR asking_price IS NULL OR asking_price NOT BETWEEN 1 AND 1000000 THEN RAISE EXCEPTION 'Invalid sale'; END IF;
  UPDATE public.market_items SET equipped = false WHERE id = item;
  INSERT INTO public.market_listings(seller_id,seller_name,item_id,item_key,price) VALUES(auth.uid(),left(display_name,24),item,gear.item_key,asking_price);
 ELSE RAISE EXCEPTION 'Invalid action'; END IF;
END $$;
CREATE FUNCTION public.claim_vip_chest(check_env text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE sub public.subscriptions; claim_key text;
BEGIN
 IF auth.uid() IS NULL OR check_env NOT IN ('sandbox','live') THEN RAISE EXCEPTION 'Invalid request'; END IF;
 SELECT * INTO sub FROM public.subscriptions WHERE user_id = auth.uid() AND environment = check_env AND product_id = 'shinobi_vip' AND ((status IN ('active','trialing','past_due') AND (current_period_end IS NULL OR current_period_end > now())) OR (status = 'canceled' AND current_period_end > now())) ORDER BY created_at DESC LIMIT 1;
 IF NOT FOUND THEN RAISE EXCEPTION 'VIP required'; END IF;
 PERFORM public.market_initialize();
 claim_key := check_env || ':' || sub.paddle_subscription_id || ':' || coalesce(sub.current_period_start::text,sub.created_at::text);
 PERFORM 1 FROM public.market_accounts WHERE user_id = auth.uid() FOR UPDATE;
 IF (SELECT vip_claimed_period FROM public.market_accounts WHERE user_id = auth.uid()) = claim_key THEN RAISE EXCEPTION 'Chest already claimed'; END IF;
 UPDATE public.market_accounts SET balance = balance + 1000, vip_claimed_period = claim_key WHERE user_id = auth.uid();
 INSERT INTO public.market_items(owner_id,item_key) VALUES(auth.uid(),'mirror');
END $$;
REVOKE ALL ON FUNCTION public.market_initialize() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.market_action(text,uuid,integer,text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.claim_vip_chest(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.market_initialize() TO authenticated;
GRANT EXECUTE ON FUNCTION public.market_action(text,uuid,integer,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_vip_chest(text) TO authenticated;