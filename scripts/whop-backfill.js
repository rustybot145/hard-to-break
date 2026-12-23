// One-time pass: everyone who already bought Hard 2 Break on Whop comes off the "Hard 2 Break email list"
// in Resend and gets tagged h2b_buyer_at (same as api/whop.js does for new buyers).
// Run by scripts/whop-setup.sh, or: WHOP_API_KEY=... RESEND_API_KEY=... node scripts/whop-backfill.js [--dry]
// Prints counts only, never emails.
const { markBuyer } = require("../api/whop.js");
const ACCOUNT = "biz_LvmrEU9ohCebdY"; // Josh's Whop company
const PLANS = { plan_G1ImiXXj5pKK3: "main", plan_QEyMeXVQDgVlu: "stretch", plan_260bpocwoYkFm: "bonus" }; // same as api/events.js
const SEGMENT = process.env.RESEND_QUIZ_SEGMENT_ID || "58b56c00-5ab6-4b83-9811-605c28ab4008"; // Hard 2 Break email list
const dry = process.argv.includes("--dry");

(async () => {
  const wk = process.env.WHOP_API_KEY, rk = process.env.RESEND_API_KEY;
  if (!wk || !rk) { console.log("Need WHOP_API_KEY and RESEND_API_KEY."); process.exit(1); }
  const buyers = new Map(), statuses = {}; let after = null, pages = 0, other = 0;
  do {
    const q = new URLSearchParams({ account_id: ACCOUNT, first: "100", ...(after ? { after } : {}) });
    for (const v of Object.keys(PLANS)) q.append("variant_ids", v);
    const r = await fetch("https://api.whop.com/api/v1/payments?" + q, { headers: { Authorization: `Bearer ${wk}` } });
    if (!r.ok) { console.log("Whop said", r.status, (await r.text()).slice(0, 300)); process.exit(1); }
    const d = await r.json();
    for (const p of d.data || []) {
      statuses[p.status] = (statuses[p.status] || 0) + 1;
      if (!["paid", "succeeded"].includes(p.status)) { other++; continue; }
      const e = String(p.customer_email || "").trim().toLowerCase();
      if (e && !buyers.has(e)) buyers.set(e, p.paid_at || p.created_at || new Date().toISOString());
    }
    after = d.page_info?.has_next_page ? d.page_info.end_cursor : null;
  } while (after && ++pages < 100);
  console.log("Whop payments by status:", JSON.stringify(statuses), "| buyers with an email:", buyers.size);
  if (dry) return console.log("--dry: nothing changed.");
  const count = {};
  for (const [email, at] of buyers) {
    const out = await markBuyer(email, new Date(at).toISOString(), { key: rk, segment: SEGMENT }).catch((e) => "error: " + e.message);
    count[out] = (count[out] || 0) + 1;
    await new Promise((r) => setTimeout(r, 600)); // Resend allows ~2 requests a second
  }
  console.log("Result:", JSON.stringify(count), "(removed = taken off the list; not_in_resend = never on it)");
})();
