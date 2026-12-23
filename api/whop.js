// POST /api/whop: Whop webhook (payment.succeeded). When someone buys, take them off the
// "Hard 2 Break email list" in Resend and tag them h2b_buyer_at, so list emails stop going to buyers.
// Signed with Standard Webhooks headers (webhook-id, webhook-timestamp, webhook-signature "v1,<base64>"):
// HMAC-SHA256 of "id.timestamp.rawBody", key = the whole "ws_..." secret as UTF-8 (not base64-decoded).
// Env (Vercel): WHOP_WEBHOOK_SECRET, RESEND_API_KEY, RESEND_QUIZ_SEGMENT_ID (the list), optional WHOP_API_KEY
// (looks the email up if the webhook arrives without customer_email).
// Only touches people already in Resend: a buyer who never joined the list isn't added.
const crypto = require("node:crypto");

function verify(secret, id, ts, body, sigHeader, now = Date.now()) {
  if (!secret || !id || !ts || !sigHeader) return false;
  if (Math.abs(now / 1000 - Number(ts)) > 300) return false; // older than 5 minutes: replay
  const want = crypto.createHmac("sha256", Buffer.from(secret, "utf8")).update(`${id}.${ts}.${body}`).digest();
  return String(sigHeader).split(" ").some((part) => {
    const [v, sig] = part.split(",");
    if (v !== "v1" || !sig) return false;
    const got = Buffer.from(sig, "base64");
    return got.length === want.length && crypto.timingSafeEqual(got, want);
  });
}

async function rawBody(req) { // never touch req.body: on Vercel that parses the JSON and the exact bytes are lost
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks).toString("utf8");
}

// Takes one email off the list and tags it. Shared with scripts/whop-backfill.js.
async function markBuyer(email, at, { key, segment, fetchFn = fetch }) {
  const api = (path, method, data) => fetchFn(`https://api.resend.com${path}`, {
    method, headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, ...(data ? { body: JSON.stringify(data) } : {}),
  });
  const path = `/contacts/${encodeURIComponent(email)}`;
  const u = await api(path, "PATCH", { properties: { h2b_buyer_at: at } });
  if (u.status === 404) return "not_in_resend";
  if (!u.ok) throw new Error("resend update " + u.status);
  if (segment) {
    const d = await api(`${path}/segments/${segment}`, "DELETE");
    if (!d.ok && d.status !== 404) throw new Error("resend segment " + d.status);
  }
  return "removed";
}

async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const body = await rawBody(req);
  const h = req.headers;
  if (!verify(process.env.WHOP_WEBHOOK_SECRET, h["webhook-id"], h["webhook-timestamp"], body, h["webhook-signature"])) {
    return res.status(401).json({ error: "Bad signature" });
  }
  let ev; try { ev = JSON.parse(body); } catch { return res.status(400).json({ error: "Bad JSON" }); }
  if (ev.type !== "payment.succeeded") return res.status(200).json({ ok: true, skipped: ev.type });

  const key = process.env.RESEND_API_KEY, segment = process.env.RESEND_QUIZ_SEGMENT_ID;
  if (!key) return res.status(503).json({ error: "Not configured" }); // Whop retries later
  const d = ev.data || {};
  let email = d.customer_email || d.user?.email || "";
  if (!email && d.id && process.env.WHOP_API_KEY) { // fallback: ask Whop for the payment
    const r = await fetch(`https://api.whop.com/api/v1/payments/${encodeURIComponent(d.id)}`, { headers: { Authorization: `Bearer ${process.env.WHOP_API_KEY}` } });
    if (r.ok) email = (await r.json()).customer_email || "";
  }
  email = String(email).trim().toLowerCase();
  if (!email) { console.log("whop: payment without email", d.id); return res.status(200).json({ ok: true, skipped: "no email" }); }
  try {
    const out = await markBuyer(email, new Date(ev.timestamp || Date.now()).toISOString(), { key, segment });
    console.log("whop: buyer", d.id, out);
    return res.status(200).json({ ok: true, result: out });
  } catch (e) {
    console.error("whop", e.message);
    return res.status(502).json({ error: "Resend failed" }); // non-2xx: Whop retries
  }
}

module.exports = handler;
module.exports.verify = verify;
module.exports.markBuyer = markBuyer;
