CREATE TABLE public.game_progress (
 user_id uuid PRIMARY KEY,
 progress jsonb NOT NULL DEFAULT '{}'::jsonb,
 saved_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT progress_object CHECK (jsonb_typeof(progress) = 'object')
);
GRANT SELECT, INSERT, UPDATE ON public.game_progress TO authenticated;
GRANT ALL ON public.game_progress TO service_role;
ALTER TABLE public.game_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own progress" ON public.game_progress FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Create own progress" ON public.game_progress FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Update own progress" ON public.game_progress FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);