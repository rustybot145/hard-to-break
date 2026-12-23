// node test-lead.js: runs api/lead.js against a fake Resend (no network, no emails sent).
// Checks the quiz path (save only, and with emails switched on), bad input, and that the quiz email titles match the quiz page (public/stuck.js).
const assert = require("assert");
const fs = require("fs");
const handler = require("./api/lead.js");
const { RESULTS, KEYS } = require("./api/_quiz.js");

process.env.RESEND_API_KEY = "test"; process.env.RESEND_FROM = "Trainer Josh <josh@example.com>";
let calls = [];
global.fetch = async (url, o) => { calls.push({ url, method: o.method, body: o.body ? JSON.parse(o.body) : null }); return { ok: true, status: 200, text: async () => "" }; };

const run = async (body, origin = "https://www.hardtobreakprogram.com") => {
  calls = []; let code, out;
  const res = { status(c) { code = c; return this; }, json(j) { out = j; return this; } };
  await handler({ method: "POST", headers: { origin }, body }, res);
  return { code, out, calls };
};

(async () => {
  // quiz, default (emails off): contact saved, no emails, works without RESEND_FROM
  { const from = process.env.RESEND_FROM; delete process.env.RESEND_FROM;
    for (const result of KEYS) {
      const r = await run({ email: "Fan@Example.com", source: "quiz", consent: true, result, picks: [0, 1, 0, 2, 3, 2] });
      assert.equal(r.code, 200, result);
      assert.equal(r.calls.length, 1);
      assert.ok(r.calls[0].url.endsWith("/contacts"));
      assert.equal(r.calls[0].body.email, "fan@example.com");
      assert.deepEqual(Object.keys(r.calls[0].body.properties), ["h2b_source", "h2b_result", "h2b_lead_at"]);
      assert.equal(r.calls[0].body.properties.h2b_result, result);
    }
    process.env.RESEND_FROM = from; }
  // quiz, contact already exists (409): tags updated with PATCH, added to the list, not re-subscribed
  { const f = global.fetch; let n = 0; process.env.RESEND_QUIZ_SEGMENT_ID = "seg_quiz";
    global.fetch = async (url, o) => { calls.push({ url, method: o.method, body: o.body ? JSON.parse(o.body) : null }); return n++ === 0 ? { ok: false, status: 409, text: async () => "" } : { ok: true, status: 200, text: async () => "" }; };
    const r = await run({ email: "a@b.co", source: "quiz", consent: true, result: "jump", picks: [0, 0, 0, 0, 0, 0] });
    global.fetch = f; delete process.env.RESEND_QUIZ_SEGMENT_ID;
    assert.equal(r.code, 200);
    assert.deepEqual(r.calls.map((c) => [c.method, c.url.replace("https://api.resend.com", "")]), [["POST", "/contacts"], ["PATCH", "/contacts/a%40b.co"], ["POST", "/contacts/a%40b.co/segments/seg_quiz"]]);
    assert.ok(!("unsubscribed" in r.calls[1].body)); }
  // quiz with RESEND_QUIZ_SEND=on: contact + 3 emails, 2 of them scheduled
  process.env.RESEND_QUIZ_SEND = "on";
  for (const result of KEYS) {
    const r = await run({ email: "Fan@Example.com", source: "quiz", consent: true, result, picks: [0, 1, 0, 2, 3, 2] });
    assert.equal(r.code, 200, result);
    assert.equal(r.calls.length, 4);
    assert.equal(r.calls[0].body.email, "fan@example.com");
    const mails = r.calls.slice(1).map((c) => c.body);
    assert.deepEqual(mails.map((m) => !!m.scheduled_at), [false, true, true]);
    assert.ok(mails[0].text.includes(RESULTS[result]([0, 1, 0, 2, 3, 2]).title));
    for (const m of mails) { assert.ok(m.text.includes("https://www.hardtobreakprogram.com/")); assert.ok(!/undefined|\$\{/.test(m.text), m.subject); }
  }
  delete process.env.RESEND_QUIZ_SEND;
  // every answer combination builds without gaps
  for (let n = 0; n < 4 ** 6; n++) {
    const picks = [...Array(6)].map((_, i) => Math.floor(n / 4 ** i) % 4);
    for (const result of KEYS) for (const m of require("./api/_quiz.js").quizEmails(result, picks)) assert.ok(!/undefined/.test(m.text.join("\n")));
  }
  // no consent: refused, nothing saved
  const nc = await run({ email: "a@b.co", source: "quiz", result: "jump", picks: [0, 0, 0, 0, 0, 0] });
  assert.equal(nc.code, 400); assert.equal(nc.calls.length, 0);
  // bad quiz input
  for (const bad of [{ result: "nope", picks: [0, 0, 0, 0, 0, 0] }, { result: "jump", picks: [0, 0, 0] }, { result: "jump", picks: [0, 0, 0, 0, 0, 9] }, { result: "jump" }])
    assert.equal((await run({ email: "a@b.co", source: "quiz", consent: true, ...bad })).code, 400);
  // the free guide (/guide): saved to the list as h2b_source=guide, one workout email now, nothing scheduled
  { const g = await run({ email: "a@b.co", skill: "handstand", step: 4 });
    assert.equal(g.code, 200);
    assert.equal(g.calls.length, 2);
    assert.deepEqual(g.calls[0].body.properties.h2b_source, "guide"); assert.equal(g.calls[0].body.properties.h2b_skill, "handstand");
    assert.ok(g.calls[1].url.endsWith("/emails")); assert.equal(g.calls[1].body.scheduled_at, undefined);
    assert.match(g.calls[1].body.text, /guide#handstand\/4/); assert.match(g.calls[1].body.text, /pdf\/hard-2-break-handstand\.pdf/);
    assert.equal((await run({ email: "a@b.co", skill: "nope", step: 1 })).code, 400);
    assert.equal((await run({ email: "a@b.co", skill: "__proto__", step: 1 })).code, 400);
    const from = process.env.RESEND_FROM; delete process.env.RESEND_FROM;
    assert.equal((await run({ email: "a@b.co", skill: "handstand", step: 1 })).code, 503);
    process.env.RESEND_FROM = from; }
  // other checks
  assert.equal((await run({ email: "a@b.co", source: "quiz", consent: true, result: "jump", picks: [0, 0, 0, 0, 0, 0] }, "https://evil.example")).code, 403);
  assert.equal((await run({ email: "nope", source: "quiz", consent: true, result: "jump", picks: [0, 0, 0, 0, 0, 0] })).code, 400);
  assert.equal((await run({ email: "a@b.co", company: "bot", source: "quiz" })).calls.length, 0);
  process.env.RESEND_QUIZ_SEGMENT_ID = "seg_quiz";
  assert.deepEqual((await run({ email: "a@b.co", source: "quiz", consent: true, result: "plan", picks: [0, 0, 0, 0, 0, 0] })).calls[0].body.segments, [{ id: "seg_quiz" }]);
  // titles match the quiz page
  const page = fs.readFileSync("public/stuck.js", "utf8");
  for (const k of KEYS) assert.ok(page.includes(RESULTS[k]([1, 1, 1, 1, 1, 1]).title), "title differs from stuck.js: " + k);
  // no env: 503
  delete process.env.RESEND_API_KEY;
  assert.equal((await run({ email: "a@b.co", source: "quiz", consent: true, result: "jump", picks: [0, 0, 0, 0, 0, 0] })).code, 503);
  console.log("lead.js: all checks passed");
})().catch((e) => { console.error(e); process.exit(1); });
