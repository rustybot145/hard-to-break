// node test-whop.js: api/whop.js signature check (Whop's docs test vector) and the buyer flow, with fake fetch.
const assert = require("node:assert");
const crypto = require("node:crypto");
const { Readable } = require("node:stream");
const whop = require("./api/whop.js");

// Whop docs test vector (timestamp is old, so "now" is set to it)
const S = "ws_0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
const vBody = '{"id":"msg_bQPHmO2eBnHYtWWuxAN9K3Xd","type":"payment.succeeded","api_version":"v1"}';
assert.ok(whop.verify(S, "msg_bQPHmO2eBnHYtWWuxAN9K3Xd", "1786381404", vBody, "v1,046B11XXOpx7zrQSTM+XYW8FwYZ+NqHCuvMDAF5Wr/A=", 1786381404e3));
assert.ok(!whop.verify(S, "msg_bQPHmO2eBnHYtWWuxAN9K3Xd", "1786381404", vBody + " ", "v1,046B11XXOpx7zrQSTM+XYW8FwYZ+NqHCuvMDAF5Wr/A=", 1786381404e3));
assert.ok(!whop.verify(S, "msg_bQPHmO2eBnHYtWWuxAN9K3Xd", "1786381404", vBody, "v1,046B11XXOpx7zrQSTM+XYW8FwYZ+NqHCuvMDAF5Wr/A="), "old timestamp rejected");

process.env.WHOP_WEBHOOK_SECRET = S; process.env.RESEND_API_KEY = "test"; process.env.RESEND_QUIZ_SEGMENT_ID = "seg";
let calls = [], status404 = false;
global.fetch = async (url, o) => { calls.push([o.method, url.replace("https://api.resend.com", ""), o.body ? JSON.parse(o.body) : null]); return status404 && o.method === "PATCH" ? { ok: false, status: 404 } : { ok: true, status: 200 }; };
const sign = (body, id = "msg_1", ts = String(Math.floor(Date.now() / 1000))) =>
  ({ "webhook-id": id, "webhook-timestamp": ts, "webhook-signature": "v1," + crypto.createHmac("sha256", S).update(`${id}.${ts}.${body}`).digest("base64") });
const run = async (body, headers = sign(body)) => {
  calls = []; const req = Readable.from([Buffer.from(body)]); req.method = "POST"; req.headers = headers;
  let code, out; await whop(req, { status(c) { code = c; return this; }, json(o) { out = o; return this; } });
  return { code, out, calls };
};

(async () => {
  const pay = JSON.stringify({ type: "payment.succeeded", timestamp: "2026-12-22T10:00:00Z", data: { id: "pay_1", customer_email: "Fan@Example.com" } });
  let r = await run(pay);
  assert.equal(r.code, 200); assert.equal(r.out.result, "removed");
  assert.deepEqual(r.calls, [["PATCH", "/contacts/fan%40example.com", { properties: { h2b_buyer_at: "2026-12-22T10:00:00.000Z" } }], ["DELETE", "/contacts/fan%40example.com/segments/seg", null]]);
  status404 = true; r = await run(pay); status404 = false; // not in Resend: nothing added
  assert.equal(r.out.result, "not_in_resend"); assert.equal(r.calls.length, 1);
  r = await run(pay, { ...sign(pay), "webhook-signature": "v1,AAAA" }); assert.equal(r.code, 401); assert.equal(r.calls.length, 0);
  r = await run(JSON.stringify({ type: "membership.activated", data: {} })); assert.equal(r.code, 200); assert.equal(r.calls.length, 0);
  r = await run(JSON.stringify({ type: "payment.succeeded", data: { id: "pay_2" } })); assert.equal(r.out.skipped, "no email");
  console.log("whop.js: all checks passed");
})().catch((e) => { console.error(e); process.exit(1); });
