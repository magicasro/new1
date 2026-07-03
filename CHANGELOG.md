# Changelog

## v0.3.0 – Final release (2026-07-03)

### Fáza 1 – UI + konektory
- Next.js 16 App Router scaffold s Vesper premium témou
- Dashboard, CRM, WordPress, SLSP moduly
- shadcn-style UI komponenty
- Stub API routes pre integrácie

### Fáza 2 – Supabase
- Tabuľky: `contacts`, `analyses`, `sync_logs`
- Data layer s mock fallbackom
- API: `/api/contacts`, `/api/analyses`, `/api/stats`, `/api/seed`

### Fáza 3 – AutoOps AI Agent
- WebSocket server (`server.ts`) na `/api/autoops`
- Chat UI na `/autoops` s kontextovými odpoveďami
- Tabuľka `agent_messages`, REST fallback pre Vercel

### Fáza 4 – Vercel deploy
- `vercel.json`, health endpoint, deploy script
- Vercel-aware AutoOps transport
- Custom domain podpora

### Dokumentácia
- `docs/OVERVIEW.md`, `ARCHITECTURE.md`, `MODULES.md`, `API.md`, `DEPLOYMENT.md`

### Vynechané
- Stripe billing (podľa rozhodnutia)
- Gruppa Plugin Sync (plánované neskôr)
- Reálne API integrácie (stuby pripravené)
