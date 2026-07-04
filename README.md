# Vesper Enterprise Dashboard

Premium enterprise operations dashboard – CRM, WordPress, SLSP PDF forensic, AutoOps AI agent.

> **Dokumentácia:** [`docs/README.md`](docs/README.md) – kompletný prehľad, architektúra, moduly, API

## Čo sme vytvorili

| Modul | Route | Popis |
|-------|-------|-------|
| Dashboard | `/` | KPI, integrácie, rýchle akcie |
| CRM | `/crm` | Kontakty, sync SuperFaktura + iDoklad |
| WordPress | `/wordpress` | gruppa.sk + JetEngine CCT sync |
| SLSP PDF Verifier | `/slsp` | OCR + forensic analýza PDF |
| AutoOps AI Agent | `/autoops` | Chat asistent s live kontextom |

**Tech:** Next.js 16 · React 19 · Tailwind 4 · Supabase · Tesseract.js · WebSocket

## Rýchly preview (lokálne)

```bash
pnpm install
cp .env.example .env.local
pnpm build
pnpm start:next
```

Otvor **http://localhost:3000** – funguje bez Supabase (mock dáta).

Pre WebSocket AutoOps: `pnpm dev` (custom server).

## Live production

**URL:** https://workspace-tawny-seven-16.vercel.app

```bash
curl https://workspace-tawny-seven-16.vercel.app/api/health
```

Custom domain `vesper.gruppa.sk` – nastav DNS `CNAME vesper → cname.vercel-dns.com` v registrárovi.

## Deploy na Vercel (odporúčané)

### 1-klik import z GitHubu

1. Otvor **[vercel.com/new](https://vercel.com/new)**
2. Import repozitár: `magicasro/new1`
3. Branch: `cursor/vesper-dashboard-9ecf` (alebo po merge `feature/editor-setup`)
4. Framework: Next.js (auto)
5. Deploy

### Po deployi over

```bash
curl https://TVOJ-PROJEKT.vercel.app/api/health
```

Otvor v prehliadači:
- `/` – Dashboard
- `/crm` – CRM tabuľka
- `/wordpress` – WordPress sync
- `/slsp` – PDF upload
- `/autoops` – AI chat

### CLI deploy

```bash
pnpm install -g vercel
vercel login
./scripts/deploy.sh --prod
```

Kompletný návod: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)  
**Production deploy:** [`docs/PRODUCTION-DEPLOY.md`](docs/PRODUCTION-DEPLOY.md)

## Supabase (voliteľné)

Bez Supabase appka beží s mock dátami. Pre persistenciu:

1. Spusti [`supabase/schema.sql`](supabase/schema.sql)
2. Nastav env premenné (lokálne + Vercel)
3. `curl -X POST https://tvoj-url/api/seed`

## Dokumentácia

| Súbor | Obsah |
|-------|-------|
| [docs/OVERVIEW.md](docs/OVERVIEW.md) | Čo sme vytvorili, čo je stub |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Architektúra a diagramy |
| [docs/MODULES.md](docs/MODULES.md) | Detail každého modulu |
| [docs/API.md](docs/API.md) | Všetky API endpointy |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Vercel + custom domain |

## Roadmapa

| Fáza | Stav |
|------|------|
| 1 UI + konektory | ✅ |
| 2 Supabase DB | ✅ |
| 3 AutoOps agent | ✅ |
| 4 Vercel deploy | ✅ |
| Stripe billing | ⏭️ preskočené |

## Licencia

Private – Vesper / Gruppa internal use.
