# Architektúra

## Vysokoúrovňový diagram

```mermaid
flowchart TB
  subgraph client [Browser]
    Pages[App Router Pages]
    SLSP_OCR[SLSPVerifier OCR]
    AutoOps_WS[AutoOps WebSocket Client]
  end

  subgraph nextjs [Next.js 16 Server]
    API[API Routes]
    DB_Layer[lib/db.ts]
  end

  subgraph external [External Services]
    Supabase[(Supabase PostgreSQL)]
    Vercel[Vercel CDN / Edge]
  end

  subgraph local [Local Only]
    WSServer[server.ts WebSocket]
  end

  Pages --> API
  SLSP_OCR --> API
  AutoOps_WS --> WSServer
  AutoOps_WS --> API
  API --> DB_Layer
  DB_Layer --> Supabase
  DB_Layer --> Mock[In-Memory Mock]
  Pages --> Vercel
```

## Štruktúra repozitára

```
/workspace/
├── app/                    # Next.js App Router
│   ├── page.tsx            # Dashboard
│   ├── crm/page.tsx
│   ├── wordpress/page.tsx
│   ├── slsp/page.tsx
│   ├── autoops/page.tsx
│   └── api/                # Server API routes
├── components/
│   ├── Sidebar.tsx
│   ├── ConnectorCard.tsx
│   ├── SLSPVerifier.tsx
│   ├── AutoOpsChat.tsx
│   └── ui/                 # shadcn-style primitives
├── lib/
│   ├── db.ts               # Data access layer
│   ├── autoops/            # Agent logika
│   ├── hooks/              # React hooks
│   └── supabase/           # Supabase client + types
├── supabase/schema.sql     # DB schéma
├── server.ts               # Custom server + WebSocket
├── vercel.json             # Vercel config
├── docs/                   # Dokumentácia
└── scripts/deploy.sh         # Deploy script
```

## Dátový tok – SLSP OCR

```mermaid
sequenceDiagram
  participant User
  participant SLSPVerifier
  participant PDFjs
  participant Tesseract
  participant API as /api/ocr
  participant DB as /api/analyses

  User->>SLSPVerifier: Upload PDF
  SLSPVerifier->>PDFjs: Render strán (max 3)
  PDFjs->>Tesseract: OCR slk+eng
  Tesseract->>API: POST text + file_name
  API-->>SLSPVerifier: forgery score
  SLSPVerifier->>DB: POST analysis
  DB-->>User: História v DB
```

## Dátový tok – AutoOps Agent

```mermaid
sequenceDiagram
  participant User
  participant Chat as AutoOpsChat
  participant WS as WebSocket /api/autoops
  participant REST as /api/autoops/messages
  participant Agent as lib/autoops/agent
  participant DB as agent_messages

  alt Lokálne (pnpm dev)
    User->>Chat: Správa
    Chat->>WS: JSON chat event
    WS->>Agent: generateAgentResponse
    Agent->>DB: save messages
    WS-->>Chat: chunk + done stream
  else Vercel (serverless)
    User->>Chat: Správa
    Chat->>REST: POST
    REST->>Agent: generateAgentResponse
    REST->>DB: save messages
    REST-->>Chat: JSON response
  end
```

## Supabase schéma

| Tabuľka | Stĺpce | Účel |
|---------|--------|------|
| `contacts` | name, email, invoices, status, source | CRM |
| `analyses` | file_name, extracted_text, confidence, forgery_score | SLSP |
| `sync_logs` | source, mode, status, details (jsonb) | Sync história |
| `agent_messages` | session_id, role, content | AutoOps chat |

## Mock fallback

Ak chýbajú Supabase env premenné (`NEXT_PUBLIC_SUPABASE_URL`, keys), `lib/db.ts` automaticky používa:

- `MOCK_CONTACTS` – 12 SK firiem
- In-memory pole pre analyses, sync_logs, agent_messages

Appka funguje bez databázy – ideálne pre demo a Vercel preview bez Supabase.

## Deploy režimy

| Režim | Príkaz | WebSocket | Supabase |
|-------|--------|-----------|----------|
| Dev (full) | `pnpm dev` | ✅ | voliteľné |
| Dev (Next only) | `pnpm dev:next` | ❌ REST | voliteľné |
| Vercel | auto build | ❌ REST | odporúčané |
| VPS | `pnpm start` | ✅ | odporúčané |
