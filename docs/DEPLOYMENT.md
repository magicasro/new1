# Vesper – Vercel Deployment Guide

> Kompletná dokumentácia: [`docs/README.md`](./README.md)

## Production domain: `vesper.gruppa.sk`

### Automatický deploy (GitHub Actions)

1. Vytvor token: [vercel.com/account/tokens](https://vercel.com/account/tokens)
2. V GitHub repo **Settings → Secrets → Actions** pridaj:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID` (z `.vercel/project.json` po `vercel link`)
   - `VERCEL_PROJECT_ID`
3. V **Settings → Variables** pridaj: `PRODUCTION_DOMAIN` = `vesper.gruppa.sk`
4. Push na `feature/editor-setup` → workflow deployne automaticky

### Manuálny production deploy

```bash
export VERCEL_TOKEN=your_token
export VERCEL_ORG_ID=your_org_id
export VERCEL_PROJECT_ID=your_project_id
./scripts/deploy-production.sh
```

### DNS pre custom domain

```
Type:  CNAME
Name:  vesper
Value: cname.vercel-dns.com
```

Potom v Vercel Dashboard → Domains → `vesper.gruppa.sk` → Verify.

Nastav env: `NEXT_PUBLIC_APP_URL=https://vesper.gruppa.sk`

---

## Najrýchlejší spôsob – vidieť appku za 2 minúty

### GitHub Import (bez CLI)

1. Choď na **[vercel.com/new](https://vercel.com/new)**
2. Pripoj GitHub účet
3. Vyber repozitár **`magicasro/new1`**
4. Branch: **`cursor/vesper-dashboard-9ecf`**
5. Klikni **Deploy** (žiadne env vars nie sú povinné pre demo)
6. Po ~2 minútach dostaneš URL: `https://new1-xxx.vercel.app`

### Čo otvoriť po deployi

| URL | Čo uvidíš |
|-----|-----------|
| `/` | Dashboard s KPI a integráciami |
| `/crm` | Tabuľka 12 SK firiem |
| `/wordpress` | WordPress sync + log |
| `/slsp` | PDF upload a OCR |
| `/autoops` | AI chat agent |
| `/api/health` | JSON stav nasadenia |

**Bez Supabase** appka beží v mock režime – všetko funguje, dáta sú lokálne/simulované.

---

## Prerequisites

- [Vercel account](https://vercel.com)
- [Supabase project](https://supabase.com) with schema applied
- Git repository connected to Vercel (recommended)

## Quick deploy

### Option A: Vercel Dashboard (recommended)

1. Import repository `magicasro/new1` on [vercel.com/new](https://vercel.com/new)
2. Set **Root Directory** to `/` (default)
3. Framework: **Next.js** (auto-detected)
4. Build command: `pnpm build`
5. Install command: `pnpm install`
6. Add environment variables (see below)
7. Deploy

### Option B: Vercel CLI

```bash
pnpm install -g vercel
vercel login
./scripts/deploy.sh        # preview
./scripts/deploy.sh --prod # production
```

## Environment variables

Set in Vercel Dashboard → Project → Settings → Environment Variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side DB access |
| `NEXT_PUBLIC_APP_URL` | Prod | `https://vesper.gruppa.sk` |
| `WORDPRESS_URL` | No | Default: `https://gruppa.sk` |

## Custom domain

1. Vercel Dashboard → Project → **Settings** → **Domains**
2. Add domain: `vesper.gruppa.sk` (or `dashboard.gruppa.sk`)
3. Configure DNS at your registrar:

```
Type: CNAME
Name: vesper (or @)
Value: cname.vercel-dns.com
```

4. Set `NEXT_PUBLIC_APP_URL=https://vesper.gruppa.sk` in env vars
5. Redeploy for metadata updates

## Post-deploy checklist

```bash
# Health check
curl https://your-domain.vercel.app/api/health

# Seed contacts (once)
curl -X POST https://your-domain.vercel.app/api/seed

# Verify pages
# /  /crm  /wordpress  /slsp  /autoops
```

## WebSocket on Vercel

Vercel serverless **does not support** custom WebSocket server (`server.ts`).

On Vercel, AutoOps AI Agent automatically uses **REST fallback** via `/api/autoops/messages`.

For full WebSocket support, deploy to:
- VPS with `pnpm start` (custom server)
- Railway / Fly.io / Render with Node.js

## Regions

`vercel.json` sets default region to `fra1` (Frankfurt) for SK/EU latency.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Build fails on tesseract | `serverExternalPackages` already configured |
| Supabase errors | Verify env vars + run `schema.sql` |
| AutoOps shows REST | Expected on Vercel – WebSocket needs custom server |
| 404 on routes | Ensure App Router, not `pages/` |
