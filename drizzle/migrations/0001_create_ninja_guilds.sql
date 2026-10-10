CREATE TABLE public.guilds (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL,
 name text NOT NULL CHECK (char_length(name) BETWEEN 3 AND 30),
 motto text NOT NULL DEFAULT '',
 emblem text NOT NULL DEFAULT 'leaf' CHECK (emblem IN ('leaf','flame','moon')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guilds TO authenticated;
GRANT ALL ON public.guilds TO service_role;
ALTER TABLE public.guilds ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Players can discover guilds" ON public.guilds FOR SELECT TO authenticated USING (true);
CREATE POLICY "Players can create guilds" ON public.guilds FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = owner_id);
CREATE POLICY "Owners can update guilds" ON public.guilds FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = owner_id) WITH CHECK ((SELECT auth.uid()) = owner_id);
CREATE POLICY "Owners can delete guilds" ON public.guilds FOR DELETE TO authenticated USING ((SELECT auth.uid()) = owner_id);

CREATE TABLE public.guild_members (
 guild_id uuid NOT NULL REFERENCES public.guilds(id) ON DELETE CASCADE,
 user_id uuid NOT NULL,
 contribution integer NOT NULL DEFAULT 0 CHECK (contribution >= 0),
 joined_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (guild_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guild_members TO authenticated;
GRANT ALL ON public.guild_members TO service_role;
ALTER TABLE public.guild_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Players can see guild rosters" ON public.guild_members FOR SELECT TO authenticated USING (true);
CREATE POLICY "Players can join themselves" ON public.guild_members FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Players can contribute themselves" ON public.guild_members FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Players can leave themselves" ON public.guild_members FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id);