// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/tanstack/vite";
import { loadEnv, type ConfigEnv, type UserConfig } from "vite";
import { fileURLToPath } from "node:url";

const entitiesPath = (suffix = "") =>
  fileURLToPath(new URL(`./node_modules/entities${suffix}`, import.meta.url));

export default defineConfig({
  vite: {
    plugins: [mcpPlugin(), {
      name: "app-email-server-env",
      config: (_config: UserConfig, { mode }: ConfigEnv) => {
        // Keep the wrapper's VITE_* client injection unchanged; secrets stay server-only.
        Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
      },
    }],
    resolve: {
      alias: [
        { find: "entities/lib/decode.js", replacement: entitiesPath("/lib/decode.js") },
        { find: "entities/lib/encode.js", replacement: entitiesPath("/lib/encode.js") },
        { find: /^entities$/, replacement: entitiesPath() },
      ],
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
