<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Cursor Cloud specific instructions

Vesper Enterprise Dashboard is a single Next.js 16 app (App Router, React 19, Tailwind 4, pnpm, Node 22). It runs entirely on mock data — no Supabase/API keys are required for local dev; the app just needs `.env.local` (copy from `.env.example`). Scripts live in `package.json`; lint = `pnpm lint`, build = `pnpm build`. There is no automated test suite.

Two ways to run it, with an important, non-obvious tradeoff:

- `pnpm dev:next` (plain `next dev`) — use this for normal UI development. HMR and client-side hydration work correctly (pages are interactive, `useEffect` runs, e.g. CRM loads its 12 contacts).
- `pnpm dev` (custom `server.ts`) — adds the AutoOps real-time WebSocket, but its `server.on("upgrade")` handler `socket.destroy()`s every path except `/api/autoops`, which kills Next's own `/_next/webpack-hmr` dev socket. In the browser this breaks HMR AND prevents client hydration, so interactive pages appear stuck (e.g. CRM stays on "Načítavam…", chat input does nothing). Do NOT use `pnpm dev` for browser UI testing.
- The AutoOps WebSocket chat (`/autoops`) only works through the custom server; under `pnpm dev:next` the WS is unavailable and the REST fallback does not render replies. To exercise the WebSocket chat end-to-end, run the production custom server: `pnpm build` then `pnpm start` (NODE_ENV=production, no HMR conflict → WS streaming + hydration both work). The API/WS also work headless: `curl -X POST :3000/api/autoops/messages -d '{"sessionId":"x","content":"..."}'` and `ws://localhost:3000/api/autoops`.

Next.js 16 refuses to start a second `next dev` in the same directory — stop the running server before starting another. Default port is 3000; override with `PORT=<n>`.
