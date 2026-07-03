# Vesper Enterprise Dashboard – Dokumentácia

Kompletná dokumentácia projektu vytvoreného v rámci blueprintu Vesper.

## Obsah

| Dokument | Popis |
|----------|-------|
| [OVERVIEW.md](./OVERVIEW.md) | Čo sme vytvorili – prehľad produktu |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Architektúra, tech stack, dátové toky |
| [MODULES.md](./MODULES.md) | Detailný popis každého modulu |
| [API.md](./API.md) | Všetky API endpointy |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Nasadenie na Vercel + custom domain |

## Rýchly štart

```bash
pnpm install
cp .env.example .env.local
pnpm dev          # lokálne s WebSocket
pnpm dev:next     # lokálne bez WebSocket
```

**Live demo:** po deployi na Vercel → pozri [DEPLOYMENT.md](./DEPLOYMENT.md)

## Verzia

- **App:** v0.3.0
- **Fázy:** 1–4 hotové (UI, Supabase, AutoOps, Vercel)
- **Stripe:** vypnuté / neplánované
