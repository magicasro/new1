# Vesper Enterprise Dashboard

Premium brown-grey-black enterprise operations dashboard pre CRM, WordPress, SLSP PDF forensic analýzu a integrácie.

## Tech stack

- **Next.js 16** App Router + TypeScript
- **Tailwind CSS 4** + shadcn-style UI komponenty
- **Tesseract.js** + **pdfjs-dist** + **react-dropzone** pre SLSP OCR
- **Supabase** pre persistenciu dát (Fáza 2)
- **WebSocket** (`ws`) pre AutoOps AI agent (Fáza 3, lokálne)
- **Vercel** deploy + custom domain (Fáza 4)
- **lucide-react** ikony

## Moduly

| Modul | Route | Popis |
|-------|-------|-------|
| Dashboard | `/` | KPI zo Supabase, integrácie, rýchle akcie |
| CRM | `/crm` | Kontakty z DB, sync SuperFaktura + iDoklad |
| WordPress | `/wordpress` | gruppa.sk sync + sync logy v DB |
| SLSP PDF Verifier | `/slsp` | OCR + forensic analýza, história v DB |
| AutoOps AI Agent | `/autoops` | Real-time agent (WebSocket / REST) |

## Local development

```bash
pnpm install
cp .env.example .env.local
pnpm dev          # WebSocket + Next.js
pnpm dev:next     # Next.js only (REST fallback)
```

## Vercel deploy (Fáza 4)

### Quick start

```bash
# CLI deploy
./scripts/deploy.sh        # preview
./scripts/deploy.sh --prod # production
```

Alebo importuj repo na [vercel.com/new](https://vercel.com/new).

Kompletný návod: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)

### Custom domain

1. Vercel → Settings → Domains → `vesper.gruppa.sk`
2. DNS: `CNAME vesper → cname.vercel-dns.com`
3. Nastav `NEXT_PUBLIC_APP_URL=https://vesper.gruppa.sk`

### Health check

```bash
curl https://your-app.vercel.app/api/health
```

## Supabase

1. Spusti [`supabase/schema.sql`](supabase/schema.sql)
2. Nastav env premenné (lokálne aj na Verceli)
3. `curl -X POST /api/seed`

## Build

```bash
pnpm lint
pnpm build
pnpm start        # custom server (WebSocket)
pnpm start:next   # Vercel-compatible
```

## Roadmapa

| Fáza | Obsah |
|------|-------|
| 1 ✅ | UI + základné konektory |
| 2 ✅ | Supabase DB |
| 3 ✅ | WebSocket AutoOps AI agent |
| 4 ✅ | Vercel deploy + custom domain |
| 5 | Stripe billing (€49/mes) |

## Licencia

Private – Vesper / Gruppa internal use.
