# Moduly – detailný popis

## 1. Dashboard (`/`)

**Účel:** Centrálny prehľad všetkých operácií.

### Funkcie
- 4 KPI karty načítané z `/api/stats`:
  - Aktívne integrácie (5/6)
  - Počet SLSP analýz
  - Počet CRM kontaktov
  - WordPress sync status
- Badge „Supabase“ / „Mock DB“ podľa konfigurácie
- 6 integration cards (SuperFaktura, iDoklad, Packeta, Bazoš, SLSP, WordPress)
- Rýchle akcie – linky na SLSP, CRM, WordPress

### Súbory
- `app/page.tsx`
- `app/api/stats/route.ts`

---

## 2. CRM (`/crm`)

**Účel:** Správa kontaktov a faktúr, sync s účtovnými systémami.

### Funkcie
- Tabuľka kontaktov z `/api/contacts` (Supabase alebo 12 mock firiem)
- Client-side search filter (názov, email)
- Tlačidlo **Sync SuperFaktura + iDoklad** → `POST /api/sync/crm`
- Status badges: Aktívny / Čaká / Neaktívny
- Po sync sa zoznam automaticky obnoví

### Mock dáta (bez Supabase)
Gruppa s.r.o., AutoOps SK, TechServis Bratislava, SLSP Firemný účet, atď.

### Súbory
- `app/crm/page.tsx`
- `app/api/contacts/route.ts`
- `app/api/sync/crm/route.ts`

---

## 3. WordPress (`/wordpress`)

**Účel:** Synchronizácia s gruppa.sk a JetEngine Custom Content Types.

### Funkcie
- ConnectorCard pre gruppa.sk
- Read-only konfigurácia (URL, API key placeholder)
- 3 sync tlačidlá: Posts, CCT, Full Sync
- Live sync log panel (z `/api/sync-logs?source=wordpress`)
- Každý sync zapíše záznam do `sync_logs` tabuľky

### Súbory
- `app/wordpress/page.tsx`
- `app/api/sync/wp/route.ts`
- `app/api/sync-logs/route.ts`

---

## 4. SLSP PDF Verifier (`/slsp`)

**Účel:** Forensic analýza bankových PDF výpisov.

### Pipeline
1. **Upload** – react-dropzone, len `.pdf`
2. **Render** – pdfjs-dist (max 3 strany pre demo)
3. **OCR** – Tesseract.js, jazyky `slk+eng`
4. **Forensic** – `POST /api/ocr` vráti forgery score 0–10
5. **Uloženie** – `POST /api/analyses` do DB
6. **História** – zoznam posledných analýz pod tabuľkou

### Forensic panel
- Confidence progress bar
- Riziko falšovania badge (zelená / žltá / červená)
- Extrahovaný text (prvých 1000 znakov)
- OCR log v JetBrains Mono fonte

### Súbory
- `app/slsp/page.tsx`
- `components/SLSPVerifier.tsx`
- `app/api/ocr/route.ts`
- `app/api/analyses/route.ts`
- `public/pdf.worker.min.js`

---

## 5. AutoOps AI Agent (`/autoops`)

**Účel:** Inteligentný asistent pre monitoring a operácie.

### Funkcie
- Chat UI s real-time streaming (WebSocket lokálne)
- Kontextové odpovede na základe live štatistík z DB
- Rozumie kľúčovým slovám: CRM, WordPress, SLSP, integrácie
- Rýchle akcie – preddefinované príkazy
- Chat história per session (localStorage session ID + DB)
- Na Verceli: REST transport, badge „REST (Vercel)“

### Príklady otázok
- „Aké integrácie sú aktívne?“
- „Spusti CRM sync“
- „Skontroluj WordPress sync status“
- „Zobraz posledné SLSP analýzy“

### Súbory
- `app/autoops/page.tsx`
- `components/AutoOpsChat.tsx`
- `lib/autoops/agent.ts`
- `lib/autoops/ws-handler.ts`
- `lib/hooks/useAutoOpsWebSocket.ts`
- `app/api/autoops/messages/route.ts`
- `server.ts` (WebSocket endpoint)

---

## 6. Gruppa Plugin Sync (neimplementované)

V sidebari označené ako **Čoskoro**. Plánovaný modul pre sync WordPress pluginov a Gruppa ekosystému.
