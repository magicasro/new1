# Vesper Enterprise Dashboard – Prehľad produktu

## Čo sme vytvorili

**Vesper** je enterprise operations dashboard pre slovenské firmy (Gruppa / AutoOps ekosystém). Plná Next.js 16 aplikácia s premium brown-grey-black témou, 5 funkčnými modulmi a pripravenou infraštruktúrou na produkčné nasadenie.

### Hlavné vlastnosti

- **Dashboard** – KPI karty, stav integrácií, rýchle akcie
- **CRM** – tabuľka kontaktov, vyhľadávanie, sync SuperFaktura + iDoklad (stub)
- **WordPress** – connector pre gruppa.sk + JetEngine CCT (stub)
- **SLSP PDF Verifier** – upload PDF, OCR (Tesseract), forensic scoring
- **AutoOps AI Agent** – chat asistent s kontextom z live štatistík

### Tech stack

| Vrstva | Technológia |
|--------|-------------|
| Framework | Next.js 16 App Router |
| UI | React 19, Tailwind 4, shadcn-style komponenty |
| OCR | Tesseract.js + pdfjs-dist + react-dropzone |
| Databáza | Supabase (PostgreSQL) s mock fallbackom |
| Real-time | WebSocket (`ws`) lokálne, REST na Verceli |
| Deploy | Vercel (fra1 region) |

### Štatistiky projektu

| Metrika | Hodnota |
|---------|---------|
| App routes | 5 stránok |
| API routes | 11 endpointov |
| DB tabuľky | 4 (analyses, contacts, sync_logs, agent_messages) |
| UI komponenty | 15+ |
| Fázy implementácie | 4 z 4 plánovaných |

## Čo je reálne vs. stub

| Funkcia | Stav | Poznámka |
|---------|------|----------|
| UI / navigácia / téma | ✅ Hotové | Produkčná kvalita |
| Supabase persistencia | ✅ Hotové | Funguje s env vars, inak mock |
| SLSP OCR | ⚡ Demo | Client-side Tesseract, max 3 strany |
| CRM sync | 🔶 Stub | Simulovaný delay + mock dáta |
| WordPress sync | 🔶 Stub | Fake logy, žiadne reálne WP API |
| SuperFaktura / iDoklad | 🔶 Stub | Pripravené API routes |
| AutoOps agent | ✅ Hotové | Kontextové odpovede, nie LLM API |
| Gruppa Plugin Sync | ❌ Neimplementované | V sidebari „Čoskoro“ |
| Auth / login | ❌ Neimplementované | RLS otvorené pre demo |
| Stripe billing | ⏭️ Preskočené | Podľa rozhodnutia |

## Ako to vyzerá

### Farebná paleta Vesper

```
Pozadie:    #0F0E0D
Surface:    #1C1A17
Muted:      #2A2724
Akcent:     #C4A574 (teplá hnedá/zlatá)
Text:       #E8E4DF
```

### Navigácia (sidebar)

1. Dashboard → `/`
2. CRM → `/crm`
3. WordPress → `/wordpress`
4. SLSP PDF Verifier → `/slsp`
5. AutoOps AI Agent → `/autoops`
6. ~~Gruppa Plugin Sync~~ (čoskoro)

## Pre koho je určené

- **Interný tool** pre Gruppa / AutoOps operácie
- **Demo / MVP** pre prezentáciu klientom
- **Základ** pre ďalšie reálne integrácie (SuperFaktura, WP API, Packeta)

## Ďalšie možné rozšírenia (mimo scope)

1. Gruppa Plugin Sync modul
2. Reálne API integrácie (SuperFaktura, iDoklad, WordPress)
3. Supabase Auth + uzavreté RLS
4. External OCR API pre SLSP
5. Packeta / Bazoš konektory
