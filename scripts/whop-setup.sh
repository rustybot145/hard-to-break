#!/bin/zsh
# One-time setup for the Whop -> Resend buyer sync (api/whop.js). Run it yourself in Terminal:
#   zsh ~/Projects/h2b-funnel/scripts/whop-setup.sh
# 1. Asks for Josh's Whop company API key (hidden), saves it to Keychain as whop-api-key-josh and to Vercel as WHOP_API_KEY.
# 2. Creates the payment.succeeded webhook -> https://www.hardtobreakprogram.com/api/whop and puts its secret
#    straight into Vercel (WHOP_WEBHOOK_SECRET). The secret is never printed.
# 3. Runs the one-time pass that takes past buyers off the Hard 2 Break email list.
cd ~/Projects/h2b-funnel || exit 1
URL="https://www.hardtobreakprogram.com/api/whop"

KEY=$(security find-generic-password -s whop-api-key-josh -w 2>/dev/null)
if [[ -z "$KEY" ]]; then
  echo "Paste Josh's Whop API key, then press Enter. It stays hidden."
  read -rs KEY; echo
  [[ -n "$KEY" ]] || { echo "No key given. Close this window and try again."; exit 1; }
  security add-generic-password -U -a "$USER" -s whop-api-key-josh -w "$KEY" && echo "Saved to Keychain (whop-api-key-josh)."
fi
printf %s "$KEY" | npx -y vercel@latest env add WHOP_API_KEY production --force >/dev/null 2>&1 && echo "Whop key added to Vercel."

echo "Creating the Whop webhook..."
RESP=$(curl -s -X POST https://api.whop.com/api/v1/webhooks -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d "{\"url\":\"$URL\",\"events\":[\"payment.succeeded\"],\"title\":\"Hard 2 Break: take buyers off the email list\"}")
SECRET=$(printf %s "$RESP" | python3 -c "import sys,json
try: d=json.load(sys.stdin); print(d.get('webhook_secret') or '')
except Exception: print('')")
if [[ -z "$SECRET" ]]; then
  echo "Whop didn't create the webhook. Its answer (no secrets in it):"
  printf %s "$RESP" | python3 -c "import sys,json
try: d=json.load(sys.stdin); d.pop('webhook_secret',None); print(json.dumps(d)[:400])
except Exception: print(sys.stdin.read()[:400])"
  echo "Tell Claude what it says. (The key may need the webhook permission.)"
  exit 1
fi
printf %s "$SECRET" | npx -y vercel@latest env add WHOP_WEBHOOK_SECRET production --force >/dev/null 2>&1 && echo "Webhook created; its secret is in Vercel."
unset SECRET

echo "Taking past buyers off the email list..."
WHOP_API_KEY="$KEY" RESEND_API_KEY="$(security find-generic-password -s resend-api-key -w)" node scripts/whop-backfill.js
unset KEY
echo "DONE. You can close this window and tell Claude."
