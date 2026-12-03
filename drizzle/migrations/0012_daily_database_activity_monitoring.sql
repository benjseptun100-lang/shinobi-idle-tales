CREATE TABLE public.database_activity_samples (
  sample_day date PRIMARY KEY,
  captured_at timestamptz NOT NULL DEFAULT now(),
  stats_reset timestamptz,
  database_started_at timestamptz NOT NULL,
  save_inserts bigint NOT NULL,
  save_updates bigint NOT NULL,
  refusal_inserts bigint NOT NULL,
  commits bigint NOT NULL,
  rollbacks bigint NOT NULL,
  blocks_read bigint NOT NULL,
  blocks_hit bigint NOT NULL,
  database_bytes bigint NOT NULL,
  progress_bytes bigint NOT NULL,
  connections integer NOT NULL
);
GRANT SELECT ON public.database_activity_samples TO authenticated;
GRANT ALL ON public.database_activity_samples TO service_role;
ALTER TABLE public.database_activity_samples ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read database activity" ON public.database_activity_samples FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
COMMENT ON TABLE public.database_activity_samples IS 'Daily cumulative PostgreSQL statistics; include aborted operations and all database activity. Not accepted saves, CPU hours, allocated disk or billing. Preview and live share the database.';
CREATE FUNCTION public.capture_database_activity() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public AS $$
BEGIN
  PERFORM pg_stat_clear_snapshot();
  INSERT INTO public.database_activity_samples (sample_day, captured_at, stats_reset, database_started_at, save_inserts, save_updates, refusal_inserts, commits, rollbacks, blocks_read, blocks_hit, database_bytes, progress_bytes, connections)
  SELECT (now() AT TIME ZONE 'UTC')::date, now(), d.stats_reset, pg_postmaster_start_time(),
    COALESCE(g.n_tup_ins, 0), COALESCE(g.n_tup_upd, 0), COALESCE(r.n_tup_ins, 0),
    d.xact_commit, d.xact_rollback, d.blks_read, d.blks_hit, pg_database_size(current_database()), pg_total_relation_size('public.game_progress'::regclass), d.numbackends
  FROM pg_stat_database d
  LEFT JOIN pg_stat_user_tables g ON g.schemaname = 'public' AND g.relname = 'game_progress'
  LEFT JOIN pg_stat_user_tables r ON r.schemaname = 'public' AND r.relname = 'refused_saves'
  WHERE d.datname = current_database()
  ON CONFLICT (sample_day) DO NOTHING;
END;
$$;
REVOKE ALL ON FUNCTION public.capture_database_activity() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.capture_database_activity() TO service_role;
SELECT public.capture_database_activity();
CREATE EXTENSION IF NOT EXISTS pg_cron;