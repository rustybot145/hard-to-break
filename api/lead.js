// POST /api/lead {email, source: "quiz", consent: true, result, picks}: the free "Stuck on a step?" quiz (/guide).
// Saves the email as a Resend contact in the Hard 2 Break email list (RESEND_QUIZ_SEGMENT_ID), tagged
// h2b_source=quiz, h2b_result, h2b_lead_at. Buyers are taken off that list by api/whop.js.
// Emails are OFF (Dec 22, Ben): nothing is sent unless RESEND_QUIZ_SEND=on and RESEND_FROM are set in Vercel.
// Then it sends the 3 plain-text emails in _quiz.js (now, +1 day, +2 days).
// Env (Vercel): RESEND_API_KEY, RESEND_QUIZ_SEGMENT_ID; to send: RESEND_QUIZ_SEND=on, RESEND_FROM (Trainer Josh <josh@hardtobreakprogram.com>).
const { quizEmails } = require("./_quiz.js");
const ALLOWED = ["https://www.hardtobreakprogram.com", "https://hardtobreakprogram.com"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!ALLOWED.includes(req.headers.origin || "")) return res.status(403).json({ error: "Forbidden" });
  const body = typeof req.body === "string" ? safeJson(req.body) : req.body || {};
  if (body.company) return res.status(200).json({ ok: true }); // honeypot
  const email = String(body.email || "").trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return res.status(400).json({ error: "Invalid email" });
  if (body.source !== "quiz") return res.status(400).json({ error: "Unknown form" });
  if (body.consent !== true) return res.status(400).json({ error: "Consent required" }); // the quiz's email checkbox
  const mails = quizEmails(body.result, body.picks);
  if (!mails) return res.status(400).json({ error: "Invalid quiz answers" });

  const key = process.env.RESEND_API_KEY, from = process.env.RESEND_FROM;
  const send = process.env.RESEND_QUIZ_SEND === "on";
  if (!key || (send && !from)) return res.status(503).json({ error: "Not configured" });
  const api = (path, data, method = "POST") => fetch(`https://api.resend.com${path}`, {
    method, headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, ...(data === undefined ? {} : { body: JSON.stringify(data) }),
  });

  try {
    const segment = process.env.RESEND_QUIZ_SEGMENT_ID || process.env.RESEND_SEGMENT_ID;
    const props = { h2b_source: "quiz", h2b_result: String(body.result), h2b_lead_at: new Date().toISOString() };
    const c = await api("/contacts", { email, unsubscribed: false, properties: props, ...(segment ? { segments: [{ id: segment }] } : {}) });
    if (c.status === 409) { // already a contact (say, from the waitlist): update the tags and add to the list, never re-subscribe
      const path = `/contacts/${encodeURIComponent(email)}`;
      const u = await api(path, { properties: props }, "PATCH");
      if (!u.ok) console.error("resend update", u.status, (await u.text()).slice(0, 300));
      if (segment) { const a = await api(`${path}/segments/${segment}`, undefined); if (!a.ok && a.status !== 409) console.error("resend segment", a.status, (await a.text()).slice(0, 300)); }
    } else if (!c.ok) { console.error("resend contact", c.status, (await c.text()).slice(0, 300)); return res.status(502).json({ error: "Could not save" }); }

    if (!send) return res.status(200).json({ ok: true }); // saved to the list, no emails
    const now = Date.now();
    for (const m of mails) {
      const r = await api("/emails", { from, to: [email], subject: m.subject, text: m.text.join("\n"), ...(m.at ? { scheduled_at: new Date(now + m.at).toISOString() } : {}) });
      if (!r.ok) console.error("resend email", m.subject, r.status, (await r.text()).slice(0, 300)); // the contact is saved either way
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("resend", e.message);
    return res.status(502).json({ error: "Could not save" });
  }
};

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }
