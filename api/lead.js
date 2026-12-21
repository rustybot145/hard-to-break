// POST /api/lead {email, skill, step}: the free guide's "Email it to me". Saves the email as a Resend contact, then sends
// one plain-text email from Josh with their step, a link back to it and the PDF. Follow-ups go out from Resend broadcasts.
// Env (Vercel): RESEND_API_KEY, RESEND_FROM (e.g. Trainer Josh <josh@hardtobreakprogram.com>), optional RESEND_SEGMENT_ID.
// Only the site may call it. A filled-in "company" field is a bot, so it gets a fake success.
const ALLOWED = ["https://www.hardtobreakprogram.com", "https://hardtobreakprogram.com"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SITE = "https://www.hardtobreakprogram.com";
const SKILLS = { handstand: ["handstand", 9], "front-lever": ["front lever", 14], "muscle-up": ["muscle-up", 8] }; // name, steps (guide-data.js)

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!ALLOWED.includes(req.headers.origin || "")) return res.status(403).json({ error: "Forbidden" });
  const body = typeof req.body === "string" ? safeJson(req.body) : req.body || {};
  if (body.company) return res.status(200).json({ ok: true }); // honeypot
  const email = String(body.email || "").trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return res.status(400).json({ error: "Invalid email" });
  const skill = SKILLS[body.skill];
  if (!skill) return res.status(400).json({ error: "Invalid skill" });
  const step = Number.isInteger(body.step) && body.step >= 0 && body.step <= skill[1] ? body.step : 0;

  const key = process.env.RESEND_API_KEY, from = process.env.RESEND_FROM;
  if (!key || !from) return res.status(503).json({ error: "Not configured" });
  const api = (path, data) => fetch(`https://api.resend.com${path}`, {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify(data),
  });

  try {
    const contact = { email, unsubscribed: false };
    if (process.env.RESEND_SEGMENT_ID) contact.segments = [{ id: process.env.RESEND_SEGMENT_ID }];
    const c = await api("/contacts", contact);
    if (!c.ok && c.status !== 409) { console.error("resend contact", c.status, (await c.text()).slice(0, 300)); return res.status(502).json({ error: "Could not save" }); }

    const [name] = skill, id = body.skill;
    const text = [
      "Hey, it's Josh.",
      "",
      step ? `You're on step ${step} of the ${name} guide. Here it is again, with the goal you need to hit before you move up:` : `Here's your ${name} guide:`,
      `${SITE}/guide#${id}/${step || 1}`,
      "",
      "Every step on one page, for the gym:",
      `${SITE}/pdf/hard-2-break-${id}.pdf`,
      "",
      "Train it 2 times a week, 3 if you're not too sore. Only move up when you hit the goal.",
      "",
      "If you want every workout planned out from this step, that's what Hard 2 Break does:",
      `${SITE}/stretch`,
      "",
      "Talk soon,",
      "Josh",
      "",
      "P.S. Reply stop and I won't email you again.",
    ].join("\n");
    const m = await api("/emails", { from, to: [email], subject: step ? `your ${name} step` : `your ${name} guide`, text });
    if (!m.ok) console.error("resend email", m.status, (await m.text()).slice(0, 300)); // the contact is saved either way
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("resend", e.message);
    return res.status(502).json({ error: "Could not save" });
  }
};

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }
