# Vesper Enterprise Dashboard

Premium brown-grey-black enterprise operations dashboard pre CRM, WordPress, SLSP PDF forensic analýzu a integrácie.

## Tech stack

- **Next.js 16** App Router + TypeScript
- **Tailwind CSS 4** + shadcn-style UI komponenty
- **Tesseract.js** + **pdfjs-dist** + **react-dropzone** pre SLSP OCR
- **lucide-react** ikony

## Moduly

| Modul | Route | Popis |
|-------|-------|-------|
| Dashboard | `/` | KPI, integrácie, rýchle akcie |
| CRM | `/crm` | Kontakty, faktúry, sync SuperFaktura + iDoklad |
| WordPress | `/wordpress` | gruppa.sk + JetEngine CCT sync |
| SLSP PDF Verifier | `/slsp` | OCR + forensic analýza PDF |

## Setup

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Otvor [http://localhost:3000](http://localhost:3000).

## Build

```bash
pnpm lint
pnpm build
pnpm start
```

## API routes (stubs)

- `POST /api/ocr` – server-side forensic enhancement
- `POST /api/sync/crm` – CRM sync stub
- `POST /api/sync/wp` – WordPress sync stub

## Roadmapa

| Fáza | Obsah |
|------|-------|
| 1 ✅ | UI + základné konektory (tento release) |
| 2 | Supabase DB pre analýzy a CRM dáta |
| 3 | WebSocket AutoOps AI agent |
| 4 | Vercel deploy + custom domain |
| 5 | Stripe billing (€49/mes) |

## Licencia

Private – Vesper / Gruppa internal use.
