// POST /api/lead {email, skill, step}: the free guide's "Get your workout by email".
// POST /api/lead {email, source: "quiz", consent: true, result, picks}: the "Stuck on a step?" quiz (/stuck). Its 3 emails are in _quiz.js.
// Saves the email as a Resend contact and sends 3 plain-text emails from Josh:
//   now:      your workout (the win) + a short pivot to the $68
//   +1 day:   did you try it? where people get stuck, the gap, the $68
//   +2 days:  every week you guess, last nudge
// LIMIT: Resend can't see Whop sales, so someone who buys in between still gets emails 2 and 3 (each says "already joined? ignore this").
// Fix later with a Whop payment webhook that cancels their scheduled emails.
// Env (Vercel): RESEND_API_KEY, RESEND_FROM (e.g. Trainer Josh <josh@hardtobreakprogram.com>), optional RESEND_SEGMENT_ID,
// optional RESEND_QUIZ_SEGMENT_ID (quiz leads; falls back to RESEND_SEGMENT_ID).
// Quiz emails are OFF (Dec 22, Ben): the quiz only saves the contact to Resend to build the list.
// To send the 3 quiz emails later, set RESEND_QUIZ_SEND=on and RESEND_FROM in Vercel.
const { quizEmails } = require("./_quiz.js");
const STEPS = require("./steps.json"); // made from public/guide-data.js: { id: { name, goal, steps: [[name, dose]] } }
const ALLOWED = ["https://www.hardtobreakprogram.com", "https://hardtobreakprogram.com"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SITE = "https://www.hardtobreakprogram.com";
const BUY = `${SITE}/`; // the main sales page (no free-guide bonus)
const DAY = 864e5;

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!ALLOWED.includes(req.headers.origin || "")) return res.status(403).json({ error: "Forbidden" });
  const body = typeof req.body === "string" ? safeJson(req.body) : req.body || {};
  if (body.company) return res.status(200).json({ ok: true }); // honeypot
  const email = String(body.email || "").trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return res.status(400).json({ error: "Invalid email" });
  const quiz = body.source === "quiz";
  const id = String(body.skill || ""), sk = STEPS[id];
  const qMails = quiz ? quizEmails(body.result, body.picks) : null;
  if (quiz && body.consent !== true) return res.status(400).json({ error: "Consent required" }); // the quiz's email checkbox
  if (quiz ? !qMails : !sk) return res.status(400).json({ error: quiz ? "Invalid quiz answers" : "Invalid skill" });
  const step = sk && Number.isInteger(body.step) && body.step >= 1 && body.step <= sk.steps.length ? body.step : 1;

  const key = process.env.RESEND_API_KEY, from = process.env.RESEND_FROM;
  const send = quiz ? process.env.RESEND_QUIZ_SEND === "on" : true; // quiz: save only unless switched on
  if (!key || (send && !from)) return res.status(503).json({ error: "Not configured" });
  const api = (path, data, method = "POST") => fetch(`https://api.resend.com${path}`, {
    method, headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, ...(data === undefined ? {} : { body: JSON.stringify(data) }),
  });

  try {
    const contact = { email, unsubscribed: false };
    const segment = quiz ? process.env.RESEND_QUIZ_SEGMENT_ID || process.env.RESEND_SEGMENT_ID : process.env.RESEND_SEGMENT_ID; // quiz leads can get their own list
    if (segment) contact.segments = [{ id: segment }];
    // quiz contacts are tagged (Resend contact properties h2b_source, h2b_result, h2b_lead_at) so the list can be filtered
    const props = quiz ? { h2b_source: "quiz", h2b_result: String(body.result), h2b_lead_at: new Date().toISOString() } : null;
    if (props) contact.properties = props;
    const c = await api("/contacts", contact);
    if (c.status === 409 && props) { // already a contact (say, from the waitlist): update the tags and add to the list, never re-subscribe
      const path = `/contacts/${encodeURIComponent(email)}`;
      const u = await api(path, { properties: props }, "PATCH");
      if (!u.ok) console.error("resend update", u.status, (await u.text()).slice(0, 300));
      if (segment) { const a = await api(`${path}/segments/${segment}`, undefined); if (!a.ok && a.status !== 409) console.error("resend segment", a.status, (await a.text()).slice(0, 300)); }
    } else if (!c.ok && c.status !== 409) { console.error("resend contact", c.status, (await c.text()).slice(0, 300)); return res.status(502).json({ error: "Could not save" }); }

    if (!send) return res.status(200).json({ ok: true }); // saved to the list, no emails
    const now = Date.now();
    const mails = quiz ? qMails : emails(sk, id, step, ...sk.steps[step - 1]);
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

function emails(sk, id, step, move, dose) {
  const bye = ["", "P.S. Reply stop and I won't email you again."];
  return [
    { subject: `your ${sk.name} workout`, text: [
      "Hey, it's Josh.", "",
      "Your workout:",
      `Do: ${move}`,
      `How much: 3 sets of ${dose}`,
      "How often: 2 days a week", "",
      `Watch it again: ${SITE}/guide#${id}/${step}`,
      `All the steps on one page: ${SITE}/pdf/hard-2-break-${id}.pdf`, "",
      "When you can do it, move to the next step.", "",
      `Want every workout planned for you, all the way to ${sk.goal}? That's Hard 2 Break: ${BUY}`, "",
      "Talk soon,", "Josh", ...bye] },
    { at: DAY, subject: "did you try it?", text: [
      "Hey, it's Josh.", "",
      `Did you try your ${move.toLowerCase()} yet?`, "",
      "Here's where most people get stuck. They do one step, then don't know what's next. So they guess. One week turns into three months and nothing changes.", "",
      "Hard 2 Break fixes that. It plans every workout for you and tells you when to move up. 6 skills, my video for every move, $68 one time.", "",
      BUY, "",
      "Already joined? Ignore this one.", "",
      "Josh", ...bye] },
    { at: 2 * DAY, subject: "every week you guess", text: [
      "Hey, it's Josh.", "",
      "Quick one. Every week you guess your workout is a week you don't get back.", "",
      `The guide gave you your first move. Hard 2 Break takes you the rest of the way to ${sk.goal}, one planned workout at a time.`, "",
      BUY, "",
      "That's my last email about it. Already joined? Ignore this one.", "",
      "Josh", ...bye] },
  ];
}

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }
