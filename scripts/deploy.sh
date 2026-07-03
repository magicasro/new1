#!/usr/bin/env bash
set -euo pipefail

# Vesper Enterprise Dashboard – Vercel deployment script
# Usage: ./scripts/deploy.sh [--prod]

PROD_FLAG=""
if [[ "${1:-}" == "--prod" ]]; then
  PROD_FLAG="--prod"
  echo "🚀 Deploying to PRODUCTION..."
else
  echo "🔍 Deploying preview..."
fi

if ! command -v vercel &>/dev/null; then
  echo "Installing Vercel CLI..."
  pnpm add -g vercel
fi

echo "📦 Running build check..."
pnpm build

echo "☁️  Deploying to Vercel..."
vercel deploy $PROD_FLAG

echo ""
echo "✅ Deploy complete!"
echo ""
echo "Next steps:"
echo "  1. Set env vars in Vercel Dashboard → Settings → Environment Variables"
echo "  2. Add custom domain: vesper.gruppa.sk (or your domain)"
echo "  3. Run supabase/schema.sql if not done yet"
echo "  4. POST /api/seed to seed demo contacts"
echo "  5. Check GET /api/health for deployment status"
