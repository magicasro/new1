#!/usr/bin/env bash
set -euo pipefail

# Vesper – cross-platform consistency test
# Usage: ./scripts/test-platforms.sh [BASE_URL]

BASE_URL="${1:-https://workspace-tawny-seven-16.vercel.app}"
PASS=0
FAIL=0

check() {
  local name="$1"
  local ok="$2"
  if [ "$ok" = "true" ] || [ "$ok" = "True" ]; then
    echo "  ✅ $name"
    PASS=$((PASS + 1))
  else
    echo "  ❌ $name"
    FAIL=$((FAIL + 1))
  fi
}

pytrue() {
  python3 -c "import sys; v=sys.stdin.read().strip(); print('true' if v in ('True','true','1') else 'false')"
}

echo "🔍 Testing Vesper platforms: $BASE_URL"
echo ""

# --- Pages ---
echo "📄 Pages (HTTP 200)"
for route in "/" "/crm" "/wordpress" "/slsp" "/autoops"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL$route")
  check "$route → $code" "$([ "$code" = "200" ] && echo true || echo false)"
done
echo ""

# --- Health ---
echo "🏥 Health endpoint"
HEALTH=$(curl -s "$BASE_URL/api/health")
check "health.status=ok" "$(echo "$HEALTH" | python3 -c "import sys,json; print('true' if json.load(sys.stdin).get('status')=='ok' else 'false')")"
check "health.service=vesper-enterprise" "$(echo "$HEALTH" | python3 -c "import sys,json; print('true' if json.load(sys.stdin).get('service')=='vesper-enterprise' else 'false')")"
echo ""

# --- Stats consistency ---
echo "📊 Stats cross-check"
STATS=$(curl -s "$BASE_URL/api/stats")
CONTACTS=$(curl -s "$BASE_URL/api/contacts")
ANALYSES=$(curl -s "$BASE_URL/api/analyses")

STATS_CONTACTS=$(echo "$STATS" | python3 -c "import sys,json; print(json.load(sys.stdin)['stats']['contactCount'])")
API_CONTACTS=$(echo "$CONTACTS" | python3 -c "import sys,json; print(len(json.load(sys.stdin).get('contacts',[])))")
STATS_ANALYSES=$(echo "$STATS" | python3 -c "import sys,json; print(json.load(sys.stdin)['stats']['analysisCount'])")
API_ANALYSES=$(echo "$ANALYSES" | python3 -c "import sys,json; print(len(json.load(sys.stdin).get('analyses',[])))")
HEALTH_SUPABASE=$(echo "$HEALTH" | python3 -c "import sys,json; print(json.load(sys.stdin).get('supabase'))")
STATS_SUPABASE=$(echo "$STATS" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['stats']['supabaseEnabled'])")

check "stats.contactCount ($STATS_CONTACTS) == api/contacts ($API_CONTACTS)" "$([ "$STATS_CONTACTS" = "$API_CONTACTS" ] && echo true || echo false)"
check "stats.analysisCount ($STATS_ANALYSES) == api/analyses ($API_ANALYSES)" "$([ "$STATS_ANALYSES" = "$API_ANALYSES" ] && echo true || echo false)"
check "health.supabase ($HEALTH_SUPABASE) == stats.supabaseEnabled ($STATS_SUPABASE)" "$([ "$HEALTH_SUPABASE" = "$STATS_SUPABASE" ] && echo true || echo false)"
check "integrationsActive=5" "$(echo "$STATS" | python3 -c "import sys,json; print('true' if json.load(sys.stdin)['stats']['integrationsActive']==5 else 'false')")"
check "integrationsTotal=6" "$(echo "$STATS" | python3 -c "import sys,json; print('true' if json.load(sys.stdin)['stats']['integrationsTotal']==6 else 'false')")"
echo ""

# --- API stubs ---
echo "🔌 API stubs"
CRM_SYNC=$(curl -s -X POST "$BASE_URL/api/sync/crm")
check "crm sync success" "$(echo "$CRM_SYNC" | python3 -c "import sys,json; print('true' if 'synced' in json.load(sys.stdin) else 'false')")"

WP_SYNC=$(curl -s -X POST "$BASE_URL/api/sync/wp" -H "Content-Type: application/json" -d '{"mode":"full"}')
check "wordpress sync status=ok" "$(echo "$WP_SYNC" | python3 -c "import sys,json; print('true' if json.load(sys.stdin).get('status')=='ok' else 'false')")"

OCR=$(curl -s -X POST "$BASE_URL/api/ocr" -H "Content-Type: application/json" -d '{"text":"test SLSP"}')
check "ocr success" "$(echo "$OCR" | python3 -c "import sys,json; print('true' if json.load(sys.stdin).get('success') else 'false')")"

AUTOOPS=$(curl -s -X POST "$BASE_URL/api/autoops/messages" -H "Content-Type: application/json" -d '{"sessionId":"platform-test","content":"ahoj"}')
check "autoops success" "$(echo "$AUTOOPS" | python3 -c "import sys,json; print('true' if json.load(sys.stdin).get('success') else 'false')")"
check "autoops has actions" "$(echo "$AUTOOPS" | python3 -c "import sys,json; print('true' if len(json.load(sys.stdin).get('actions',[]))>0 else 'false')")"
echo ""

# --- Env consistency ---
echo "⚙️  Environment"
check "health.environment=production" "$(echo "$HEALTH" | python3 -c "import sys,json; print('true' if json.load(sys.stdin).get('environment')=='production' else 'false')")"
check "health.websocket=false (Vercel)" "$(echo "$HEALTH" | python3 -c "import sys,json; print('true' if json.load(sys.stdin).get('websocket')==False else 'false')")"
APP_URL=$(echo "$HEALTH" | python3 -c "import sys,json; print(json.load(sys.stdin).get('url',''))")
check "health.url set" "$([ -n "$APP_URL" ] && echo true || echo false)"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Results: $PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ] && exit 0 || exit 1
