# Vesper Enterprise Dashboard

Premium brown-grey-black enterprise operations dashboard pre CRM, WordPress, SLSP PDF forensic analýzu a integrácie.

## Tech stack

- **Next.js 16** App Router + TypeScript
- **Tailwind CSS 4** + shadcn-style UI komponenty
- **Tesseract.js** + **pdfjs-dist** + **react-dropzone** pre SLSP OCR
- **Supabase** pre persistenciu dát (Fáza 2)
- **WebSocket** (`ws`) pre AutoOps AI agent (Fáza 3)
- **lucide-react** ikony

## Moduly

| Modul | Route | Popis |
|-------|-------|-------|
| Dashboard | `/` | KPI zo Supabase, integrácie, rýchle akcie |
| CRM | `/crm` | Kontakty z DB, sync SuperFaktura + iDoklad |
| WordPress | `/wordpress` | gruppa.sk sync + sync logy v DB |
| SLSP PDF Verifier | `/slsp` | OCR + forensic analýza, história v DB |
| AutoOps AI Agent | `/autoops` | Real-time WebSocket chat agent |

## Setup

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Otvor [http://localhost:3000](http://localhost:3000).

> `pnpm dev` spúšťa custom server s WebSocket na `ws://localhost:3000/api/autoops`.
> Pre čistý Next.js bez WebSocket použij `pnpm dev:next` (REST fallback na `/api/autoops/messages`).

## Supabase (Fáza 2)

1. Vytvor projekt na [supabase.com](https://supabase.com)
2. Spusti SQL zo súboru [`supabase/schema.sql`](supabase/schema.sql) v SQL Editori
3. Nastav env premenné v `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

4. Seed kontaktov (voliteľné):

```bash
curl -X POST http://localhost:3000/api/seed
```

## AutoOps WebSocket (Fáza 3)

- **Endpoint:** `ws://localhost:3000/api/autoops?sessionId=<id>`
- **Protokol:** JSON správy `{ type: "chat", sessionId, content }`
- **Stream:** odpovede prichádzajú ako `chunk` + `done` eventy
- **Persistencia:** chat história v tabuľke `agent_messages`
- **Fallback:** REST `POST /api/autoops/messages` keď WebSocket nie je dostupný

## Build

```bash
pnpm lint
pnpm build
pnpm start
```

## API routes

| Route | Metóda | Popis |
|-------|--------|-------|
| `/api/contacts` | GET | CRM kontakty |
| `/api/analyses` | GET, POST | SLSP analýzy |
| `/api/stats` | GET | Dashboard KPI |
| `/api/sync-logs` | GET | História syncov |
| `/api/autoops/messages` | GET, POST | AutoOps chat (REST fallback) |
| `/api/seed` | POST | Seed demo kontaktov |
| `/api/ocr` | POST | Forensic enhancement |
| `/api/sync/crm` | POST | CRM sync + log |
| `/api/sync/wp` | POST | WordPress sync + log |
| `ws://host/api/autoops` | WebSocket | AutoOps real-time agent |

## Roadmapa

| Fáza | Obsah |
|------|-------|
| 1 ✅ | UI + základné konektory |
| 2 ✅ | Supabase DB (`analyses`, `contacts`, `sync_logs`) |
| 3 ✅ | WebSocket AutoOps AI agent |
| 4 | Vercel deploy + custom domain |
| 5 | Stripe billing (€49/mes) |

## Licencia

Private – Vesper / Gruppa internal use.
