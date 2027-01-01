# Project checks

- Browser TypeScript checks exclude `supabase/functions`, whose Deno runtime is checked separately from the Vite app.
- Regression tests use Vitest with jsdom and mock account/cloud services; never exercise production writes in tests.