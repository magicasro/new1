#!/usr/bin/env bash
set -euo pipefail

# Vesper – Production deploy na Vercel s custom domain
# Vyžaduje: VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID
# Voliteľné: PRODUCTION_DOMAIN (default: vesper.gruppa.sk)

PRODUCTION_DOMAIN="${PRODUCTION_DOMAIN:-vesper.gruppa.sk}"

if [[ -z "${VERCEL_TOKEN:-}" ]]; then
  echo "❌ Chýba VERCEL_TOKEN"
  echo ""
  echo "Získaj token: https://vercel.com/account/tokens"
  echo "Potom spusti:"
  echo "  export VERCEL_TOKEN=your_token"
  echo "  export VERCEL_ORG_ID=your_org_id"
  echo "  export VERCEL_PROJECT_ID=your_project_id"
  echo "  ./scripts/deploy-production.sh"
  exit 1
fi

echo "📦 Build check..."
pnpm build

echo "🔗 Linking Vercel project..."
if [[ ! -f .vercel/project.json ]]; then
  if [[ -n "${VERCEL_ORG_ID:-}" && -n "${VERCEL_PROJECT_ID:-}" ]]; then
    mkdir -p .vercel
    cat > .vercel/project.json <<EOF
{"orgId":"${VERCEL_ORG_ID}","projectId":"${VERCEL_PROJECT_ID}"}
EOF
  else
    vercel link --yes --token="$VERCEL_TOKEN"
  fi
fi

echo "☁️  Deploying to production..."
DEPLOYMENT_URL=$(vercel deploy --prod --yes --token="$VERCEL_TOKEN")
echo "✅ Deployed: $DEPLOYMENT_URL"

echo "🌐 Setting domain alias: $PRODUCTION_DOMAIN"
if vercel domains add "$PRODUCTION_DOMAIN" --token="$VERCEL_TOKEN" 2>/dev/null; then
  echo "Domain added to project"
fi

vercel alias set "$DEPLOYMENT_URL" "$PRODUCTION_DOMAIN" --token="$VERCEL_TOKEN" || {
  echo "⚠️  Domain alias failed – nastav DNS manuálne:"
  echo "   CNAME $PRODUCTION_DOMAIN → cname.vercel-dns.com"
  echo "   Potom: Vercel Dashboard → Domains → $PRODUCTION_DOMAIN"
}

echo ""
echo "🎉 Hotovo!"
echo "   Preview:  $DEPLOYMENT_URL"
echo "   Production: https://$PRODUCTION_DOMAIN"
echo "   Health:     https://$PRODUCTION_DOMAIN/api/health"
