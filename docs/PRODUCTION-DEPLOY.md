# Production Deploy – 3 kroky

> **Dôležité:** Cloud agent nemá prístup k tvojmu Vercel účtu. Deploy musíš dokončiť ty (jednorazovo, ~3 min).

## Možnosť A: Vercel Dashboard (najrýchlejšie)

### 1. Import projektu
1. Otvor **[vercel.com/new](https://vercel.com/new)**
2. **Import Git Repository** → `magicasro/new1`
3. Branch: **`feature/editor-setup`**
4. Framework: Next.js (auto)
5. **Deploy** → dostaneš URL `https://new1-xxxxx.vercel.app`

### 2. Production domain
1. Vercel projekt → **Settings** → **Domains**
2. Pridaj: **`vesper.gruppa.sk`**
3. V DNS (gruppa.sk registrar):

```
Type:  CNAME
Name:  vesper
Value: cname.vercel-dns.com
```

4. Počkaj na verify (5–30 min)

### 3. Env premenné (voliteľné)
Vercel → **Settings** → **Environment Variables**:

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_APP_URL` | `https://vesper.gruppa.sk` |
| `NEXT_PUBLIC_SUPABASE_URL` | tvoj Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | service role key |

**Redeploy** po pridaní env vars.

### 4. Overenie

```bash
curl https://vesper.gruppa.sk/api/health
```

Otvor v prehliadači:
- https://vesper.gruppa.sk/
- https://vesper.gruppa.sk/crm
- https://vesper.gruppa.sk/slsp
- https://vesper.gruppa.sk/autoops

---

## Možnosť B: GitHub Actions (automatický deploy)

### 1. Vercel token
[vercel.com/account/tokens](https://vercel.com/account/tokens) → Create Token

### 2. GitHub Secrets
Repo **Settings → Secrets and variables → Actions**:

| Secret | Kde nájdeš |
|--------|------------|
| `VERCEL_TOKEN` | Vercel token z kroku 1 |
| `VERCEL_ORG_ID` | `vercel link` → `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | `.vercel/project.json` |

### 3. GitHub Variable
**Settings → Variables**:

| Variable | Value |
|----------|-------|
| `PRODUCTION_DOMAIN` | `vesper.gruppa.sk` |

### 4. Push = auto deploy
Každý push na `feature/editor-setup` spustí workflow.

---

## Možnosť C: Lokálny CLI

```bash
npm i -g vercel
vercel login
vercel link
export PRODUCTION_DOMAIN=vesper.gruppa.sk
./scripts/deploy-production.sh
```

---

## Čo funguje bez Supabase

Appka beží v **mock režime** – všetky moduly fungujú, dáta sú simulované.
Supabase je voliteľný upgrade pre persistenciu.
