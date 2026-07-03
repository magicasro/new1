# API Reference

Base URL: `https://your-domain.vercel.app` alebo `http://localhost:3000`

## Health

### `GET /api/health`

Stav nasadenia a konfigurácie.

**Response:**
```json
{
  "status": "ok",
  "service": "vesper-enterprise",
  "version": "0.3.0",
  "phase": 4,
  "timestamp": "2026-07-03T...",
  "environment": "production",
  "region": "fra1",
  "supabase": true,
  "websocket": false,
  "url": "https://vesper.gruppa.sk"
}
```

---

## CRM

### `GET /api/contacts`

Zoznam CRM kontaktov.

**Response:**
```json
{
  "success": true,
  "contacts": [
    {
      "id": "uuid",
      "name": "Gruppa s.r.o.",
      "email": "info@gruppa.sk",
      "invoices": 12,
      "status": "active"
    }
  ]
}
```

### `POST /api/sync/crm`

Simulovaný sync SuperFaktura + iDoklad. Zapíše záznam do `sync_logs`.

**Response:**
```json
{
  "synced": { "contacts": 12, "invoices": 8 },
  "sources": ["SuperFaktura", "iDoklad"],
  "timestamp": "2026-07-03T..."
}
```

---

## SLSP

### `GET /api/analyses`

Posledných 20 SLSP analýz.

### `POST /api/analyses`

Uloženie novej analýzy.

**Body:**
```json
{
  "file_name": "vypis.pdf",
  "extracted_text": "...",
  "confidence": 0.87,
  "forgery_score": 4
}
```

### `POST /api/ocr`

Server-side forensic enhancement (stub).

**Body:**
```json
{ "text": "extrahovaný text..." }
```

**Response:**
```json
{
  "success": true,
  "text": "...",
  "forgery": 4,
  "forgery_score": 4,
  "confidence": 0.87
}
```

---

## WordPress

### `POST /api/sync/wp`

WordPress / JetEngine sync stub.

**Body:**
```json
{ "mode": "posts" | "cct" | "full" }
```

**Response:**
```json
{
  "posts": 24,
  "cct": 6,
  "status": "ok"
}
```

### `GET /api/sync-logs?source=wordpress&limit=20`

História synchronizácií.

---

## Dashboard

### `GET /api/stats`

KPI pre dashboard.

**Response:**
```json
{
  "success": true,
  "stats": {
    "integrationsActive": 5,
    "integrationsTotal": 6,
    "analysisCount": 3,
    "contactCount": 12,
    "wpSyncStatus": "OK",
    "supabaseEnabled": false
  }
}
```

---

## AutoOps

### `GET /api/autoops/messages?sessionId=xxx`

Chat história pre session.

### `POST /api/autoops/messages`

Odoslanie správy agentovi (REST fallback).

**Body:**
```json
{
  "sessionId": "uuid",
  "content": "Aké integrácie sú aktívne?"
}
```

**Response:**
```json
{
  "success": true,
  "message": {
    "id": "uuid",
    "role": "assistant",
    "content": "Stav integrácií Vesper:..."
  },
  "actions": ["Spustiť CRM sync", "Otvoriť CRM"]
}
```

### WebSocket `ws://host/api/autoops?sessionId=xxx`

Len pri `pnpm dev` / `pnpm start` (custom server).

**Client → Server:**
```json
{ "type": "chat", "sessionId": "uuid", "content": "správa" }
```

**Server → Client:**
```json
{ "type": "connected", "content": "..." }
{ "type": "history", "messages": [...] }
{ "type": "chunk", "content": "časť textu" }
{ "type": "done", "content": "celá odpoveď", "actions": [...] }
```

---

## Seed

### `POST /api/seed`

Nasadenie 12 demo kontaktov do Supabase (ak tabuľka prázdna).

**Response:**
```json
{
  "success": true,
  "seeded": 12,
  "message": "Nasadených 12 kontaktov"
}
```
