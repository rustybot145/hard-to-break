// Free guide funnel: home (pick a skill) → intro → one step per screen, each with "Can you hit this yet?" → result.
// The result names the step they're on (from their own answers), shows the next workout the program would plan from it,
// then the offer for THAT skill, then a soft path (email me my step + the PDF). No popup or promo video before the end.
// Built on Dan Henry's 3 rules (the want they already have, who they become, small yeses first) and Hormozi's lead magnet
// talk (reveal their gap, give a sample, solve one narrow problem, a real reason to act now). See the vault note.
// The place lives in the URL hash (#handstand/3), so Back, refresh and shared links all work.
import { SKILLS } from "./guide-data.js";

const app = document.getElementById("app");
const topBar = document.querySelector("[data-top]");
// the free product's Whop page, where members can leave a review (optional link on the finish screen, never a popup)
const REVIEW = "https://whop.com/hard-2-break-program/hard-2-break/";
const nb = (t) => t.replace(/-/g, "&#8209;");
const CHECKOUT = "https://whop.com/checkout/plan_G1ImiXXj5pKK3"; // the main $68 plan, same as the sales page. No free-guide bonus (Ben, Dec 20)

// Live site only: the Whop pixel and its events (never on localhost, so testing doesn't land in Josh's numbers)
const LIVE = /(^|\.)hardtobreakprogram\.com$/.test(location.hostname);
if (LIVE) { const p = document.createElement("script"); p.src = "whop-pixel.js"; document.head.append(p); }
const track = (...a) => { try { LIVE && window.whop && whop.track(...a); } catch {} };

// Their answers per skill: { "3": true, "4": false } = step 3 "Yes, got it", step 4 "Not yet". Saved in this browser only.
const KEY = (s) => `h2b-can-${s.id}`;
const answers = (s) => { try { return JSON.parse(localStorage.getItem(KEY(s))) || {}; } catch { return {}; } };
const answer = (s, i, v) => { const a = answers(s); a[i] = v; try { localStorage.setItem(KEY(s), JSON.stringify(a)); } catch {} };
// the step they're on = the first step they haven't said yes to (n + 1 = past every step in the guide)
function current(s) {
  const a = answers(s), n = s.steps.length;
  for (let i = 1; i <= n; i++) if (a[i] !== true) return { i, sure: a[i] === false, any: Object.keys(a).length > 0 };
  return { i: n + 1, sure: true, any: true };
}

// TikTok's in-app browser throws any video it plays into its fullscreen player, so there the step clips never start on their
// own: each shows its still frame and a "Tap to play" button (fullscreen is fine once they asked for it).
let tiktok = !!window.H2B_NOINLINE; // set by inapp.js
const video = (c, cls = "") => tiktok
  ? `<video class="${cls}" src="${c}.mp4" poster="${c}.jpg" muted loop playsinline webkit-playsinline preload="none"></video><button class="tapplay" type="button" data-tapplay>&#9654; Tap to play</button>`
  : `<video class="${cls}" src="${c}.mp4" poster="${c}.jpg" muted loop autoplay playsinline preload="auto" aria-hidden="true"></video>`;
const figure = (c) => `<figure class="fig"><img class="blur" src="${c}.jpg" alt="">${video(c)}</figure>`;

// Video placeholder: Ben is filming these. Swap the box for a <video> when the files exist.
const vsl = (title, note) => `<div class="vsl" role="img" aria-label="${title} (video coming soon)">
    <span class="play" aria-hidden="true"></span><b>${title}</b><small>${note}</small></div>`;

// a skill card always opens that skill's first page (no resuming mid-skill)
function home() {
  app.className = "home";
  app.innerHTML = `
    <img class="logo" src="media/logo.png" alt="Hard 2 Break" width="150" height="150">
    <p class="eyebrow">100% free guide · Joshua Heald</p>
    <h1>Pick your<em>first skill</em></h1>
    <p class="sub">Go step by step. Can you do the step? Tap Yes. Can't do it yet? Tap No, and I'll give you the workout to get past it.</p>
    ${vsl("How this guide works", "30 seconds · watch first")}
    <ul class="skills">${SKILLS.map((s) => `<li><a href="#${s.id}">
        <img src="${s.cover}.jpg" alt="" width="84" height="84">
        <span><b>${nb(s.name)}</b><small>${s.steps.length} steps</small></span>
        <i aria-hidden="true">&rarr;</i></a></li>`).join("")}</ul>
    <p class="legal">Not medical advice. Train at your own risk and stop if something hurts. <a href="terms.html">Terms</a></p>`;
}

// Rendered outside .sheet on purpose: .sheet animates a transform, which would un-pin this fixed bar mid-animation
function bar(s, i) {
  const n = s.steps.length, last = n + 1;
  const back = i === 0 ? `<a class="back" href="#">All skills</a>` : `<a class="back" href="#${s.id}/${i - 1}">Back</a>`;
  // Only the intro has a button forward (Start). On a step, Yes or No is the only way on (Ben, Dec 20).
  return `<nav class="bar">${back}${i === 0 ? `<a class="next" href="#${s.id}/1">Start</a>` : ""}</nav>`;
}

function rail(s, i) {
  return `<div class="rail">${s.steps.map((_, k) => {
    const n = k + 1;
    return `<a class="${n < i ? "done" : n === i ? "on" : ""}" href="#${s.id}/${n}" aria-label="Step ${n}"${n === i ? ' aria-current="step"' : ""}></a>`;
  }).join("")}</div>`;
}

function intro(s) {
  app.className = "screen";
  app.innerHTML = `${figure(s.cover)}
    <div class="sheet">
      <p class="where">${s.steps.length} steps · start at step 1</p>
      <h1>${nb(s.title)}</h1>
      <dl>
        <div><dt>How often</dt><dd>${s.how}</dd></div>
        <div><dt>How long</dt><dd>${s.long}</dd></div>
        <div><dt>You need</dt><dd>${s.need}</dd></div>
      </dl>
      <p class="rule">Hit the goal on each step before you move on. That way you don't injure yourself.</p>
      <p class="howto">Can you do it? Tap Yes for the next step. Not yet? Tap No, and you get your workout.</p>
      <a class="reel" href="${s.reel}" target="_blank" rel="noopener">Watch the original tutorial</a>
    </div>
    ${bar(s, 0)}`;
}

function step(s, i) {
  const t = s.steps[i - 1];
  app.className = "screen";
  app.innerHTML = `${figure(t.clip)}
    <div class="sheet">
      ${rail(s, i)}
      <p class="where">Step ${i} of ${s.steps.length}${t.added ? `<span>Added step</span>` : ""}</p>
      <h1>${nb(t.name)}</h1>
      <p class="goal"><b>${t.dose}</b><span>${t.unit}<small>${i < s.steps.length ? "Your goal before the next step" : "Your goal"}</small></span></p>
      ${check(s, i)}
      <ol>${t.cues.map((c) => `<li>${c}</li>`).join("")}</ol>
      ${t.tip ? `<p class="tip">${t.tip}</p>` : ""}
    </div>
    ${bar(s, i)}`;
}

// "Can you hit this yet?" Yes moves on to the next step. Not yet marks this as their step and offers the result right away.
function check(s, i) {
  const v = answers(s)[i];
  return `<div class="check" data-check="${i}">
      <p id="q${i}">Can you do this yet?</p>
      <div role="group" aria-labelledby="q${i}">
        <button type="button" data-can="1" aria-pressed="${v === true}">Yes</button>
        <button type="button" data-can="0" aria-pressed="${v === false}">No</button>
      </div>
      <p class="mine" hidden></p>
    </div>`;
}
app.addEventListener("click", (e) => {
  const b = e.target.closest("[data-can]"); if (!b) return;
  const [id] = location.hash.slice(1).split("/"), s = SKILLS.find((x) => x.id === id);
  const box = b.closest("[data-check]"), i = +box.dataset.check, yes = b.dataset.can === "1";
  answer(s, i, yes);
  track(`guide_${yes ? "yes" : "notyet"}`, { skill: s.id, step: i });
  box.querySelectorAll("[data-can]").forEach((x) => x.setAttribute("aria-pressed", x === b));
  box.querySelector(".mine").hidden = yes;
  // Yes: next step. No: this is their breaking point, straight to the workout that gets them past it.
  setTimeout(() => { location.hash = yes ? `${s.id}/${i + 1}` : `${s.id}/${s.steps.length + 1}`; }, 260);
});

// The result, kept simple enough for a kid to follow: 1) your workout (the win), 2) why people get stuck and why it
// gets worse (the problem), 3) the one thing this guide can't do (the gap), 4) the $68 that does it, 5) get it by email.
// The price shows only after the workout and the problem. The email path follows up for 2 days (api/lead.js).
function finish(s) {
  const n = s.steps.length, c = current(s), past = c.i > n;
  const k = Math.min(c.i, n), t = s.steps[k - 1];
  const goalName = s.title.replace(/^Your /, "your ");
  const hurt = { handstand: "wrists", "front-lever": "shoulders", "muscle-up": "elbows" }[s.id];
  track("view_guide_result", { skill: s.id, step: c.i });
  app.className = "screen";
  app.innerHTML = `${figure(t.clip)}
    <div class="sheet">
      ${rail(s, past ? n + 1 : c.i)}
      <p class="where">${past ? "You can do every step" : c.sure ? `You stopped at step ${k}` : `Start at step ${k}`}</p>
      <h1>${past ? "Your workout" : `Your workout to pass step ${k}`}</h1>
      <dl class="work">
        <div><dt>Do</dt><dd>${nb(t.name)}</dd></div>
        <div><dt>How much</dt><dd>3 sets of ${t.dose} ${t.unit}</dd></div>
        <div><dt>How often</dt><dd>2 days a week</dd></div>
      </dl>
      <p class="then">${past ? "Keep building your time." : k < n ? `When you can do it, move to step ${k + 1}.` : `When you can do it, that's ${nb(goalName)}.`}</p>

      <button class="cta blue" type="button" data-more>Get more info</button>
      <p class="micro">See how to get to step ${Math.min(k + 1, n)} and every step after it</p>

      <dialog class="pitch" aria-label="How to get to the next step">
        <button class="x" type="button" data-close aria-label="Close">&times;</button>
        <button class="vsl" type="button" data-vsl><span class="play" aria-hidden="true"></span><b>How to get to the next step</b><small>Sales video · coming soon</small></button>
        <p class="sim">Preview: tap play to jump to the moment Josh says the call to action.</p>
        <div class="buy" hidden>
          <h2>Every step, every skill,<em>all in one place</em></h2>
          <ul class="ticks">
            <li>Every workout planned for you</li>
            <li>My video for every move</li>
            <li>Tells you when to move up</li>
            <li>6 skills, not just ${nb(s.name.toLowerCase())}</li>
          </ul>
          <a class="cta blue" href="${CHECKOUT}" data-buy>Get Hard 2 Break<span>$68</span></a>
          <p class="micro">One payment · No subscription</p>
        </div>
      </dialog>

      <section class="soft">
        <p class="big">Get this workout by email.</p>
        <form class="lead" novalidate>
          <label class="sr" for="lead-email">Email</label>
          <input id="lead-email" type="email" name="email" autocomplete="email" inputmode="email" placeholder="you@email.com" required>
          <input class="hp" type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button type="submit">Send it</button>
        </form>
        <p class="lead-msg" role="status" hidden></p>
        <a class="pdfl" href="pdf/hard-2-break-${s.id}.pdf" target="_blank" rel="noopener">Or download all the steps (PDF)</a>
      </section>

      <a class="reel" href="#">Try another skill</a>
    </div>
    <nav class="bar"><a class="back" href="#${s.id}/${n}">Back</a></nav>`;
  preparePdf(s);
  const form = app.querySelector(".lead");
  form.addEventListener("submit", (e) => sendLead(e, form, s, past ? n : k));
}

app.addEventListener("click", (e) => {
  const d = app.querySelector("dialog.pitch");
  if (e.target.closest("[data-more]") && d) { d.showModal(); track("guide_more_info"); }
  if (e.target.closest("[data-close]") || e.target === d) d?.close(); // X, or a tap on the dark backdrop
  if (e.target.closest("[data-vsl]")) reveal(d); // placeholder only: stands in for the video reaching its CTA
  if (e.target.closest("[data-buy]")) { const id = location.hash.slice(1).split("/")[0]; track("initiate_checkout", { value: 68, currency: "USD", variant_id: "plan_G1ImiXXj5pKK3" }); track("checkout_guide", { skill: id }); }
});

// The sales video popup shows only the video: no price, no list, no button. The offer appears under it once Josh says the
// call to action (CTA_AT seconds in, or when the video ends), and it stays shown if they close and reopen.
// When the real video is in: <video data-pitch src="media/pitch.mp4" ...> inside the dialog, and set CTA_AT.
const CTA_AT = 0; // seconds into the sales video where Josh says "click below". 0 = at the end.
function reveal(d) {
  const buy = d?.querySelector(".buy"); if (!buy || !buy.hidden) return;
  buy.hidden = false; d.querySelector(".sim")?.remove();
  track("guide_pitch_cta");
  buy.scrollIntoView({ behavior: "smooth", block: "start" });
}
addEventListener("timeupdate", (e) => { const v = e.target; if (v.matches?.("[data-pitch]") && CTA_AT && v.currentTime >= CTA_AT) reveal(v.closest("dialog")); }, true);
addEventListener("ended", (e) => { if (e.target.matches?.("[data-pitch]")) reveal(e.target.closest("dialog")); }, true);

// Soft path: POST /api/lead (Resend contact + an email with their step and the PDF). Off the live site there is no
// server function, so it only pretends, and says so in the console.
async function sendLead(e, form, s, step) {
  e.preventDefault();
  const msg = app.querySelector(".lead-msg"), btn = form.querySelector("button"), email = form.email.value.trim();
  const say = (t, bad) => { msg.hidden = false; msg.textContent = t; msg.classList.toggle("bad", !!bad); };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say("That email doesn't look right.", true); form.email.focus(); return; }
  btn.disabled = true;
  try {
    if (!LIVE) { console.info("[preview] would POST /api/lead", { email, skill: s.id, step }); await new Promise((r) => setTimeout(r, 400)); }
    else {
      const r = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, skill: s.id, step, company: form.company.value }) });
      if (!r.ok) throw new Error(r.status);
    }
    track("lead_guide", { skill: s.id, step });
    form.hidden = true;
    say("Sent! Check your email.");
  } catch {
    btn.disabled = false;
    say("Couldn't send it right now. Grab the PDF below instead.", true);
  }
}

// "Get the PDF" does two things on one tap: the link opens the PDF in a new tab, and this saves a copy.
// The copy is a blob fetched when the finish screen opens, so the download can fire straight from the tap
// (a fetch inside the tap would lose the tap and get blocked). Tap before it's fetched: the PDF still opens.
let pdfCopy = null;
function preparePdf(s) {
  pdfCopy = null;
  const name = `hard-2-break-${s.id}.pdf`;
  fetch(`pdf/${name}`).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b) pdfCopy = { name, b }; }).catch(() => {});
}
app.addEventListener("click", (e) => {
  const link = e.target.closest(".pdf, .pdfl");
  if (link) hl("pdf", { skill: (location.hash.slice(1).split("/")[0] || "").slice(0, 30) });
  if (!link || !pdfCopy || !link.href.endsWith(pdfCopy.name)) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(pdfCopy.b);
  a.download = pdfCopy.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
});

const hl = (name, props) => { try { window.hlTrack && window.hlTrack(name, props); } catch {} }; // public/t.js (live site only)
function route() {
  const [id, raw] = location.hash.slice(1).split("/");
  const s = SKILLS.find((x) => x.id === id);
  topBar.hidden = !s;
  topBar.querySelectorAll("nav a").forEach((a) => a.toggleAttribute("aria-current", a.hash === `#${id}`));
  if (!s) { document.title = "Free step-by-step guide · Hard 2 Break"; home(); }
  else {
    const n = s.steps.length;
    const i = Math.min(Math.max(parseInt(raw, 10) || 0, 0), n + 1);
    document.title = `${s.name} · Hard 2 Break`;
    if (i === 0) intro(s); else if (i > n) finish(s); else step(s, i);
    hl("step", { name: i === 0 ? "intro" : i > n ? "finish" : "s" + i, skill: s.id });
  }
  scrollTo(0, 0);
  // Safari ignores the muted attribute on videos added through innerHTML, so set the property and retry once it can play
  app.querySelectorAll("video").forEach((v) => {
    v.muted = true;
    if (tiktok || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const play = () => v.play().catch(() => {});
    v.addEventListener("canplay", play, { once: true });
    play();
  });
}

addEventListener("hashchange", route);
addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") app.querySelector(".next")?.click();
  if (e.key === "ArrowLeft") app.querySelector(".back")?.click();
});
function noInline() {
  app.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tapplay]"); if (!b) return;
    const v = b.previousElementSibling; b.hidden = true; v.dataset.userPlay = "1";
    v.play().catch(() => { b.hidden = false; });
    v.addEventListener("pause", () => { b.hidden = false; }, { once: true }); // closing TikTok's player pauses it
  });
  // one-line tip: in the real browser the clips loop inline
  const tip = document.createElement("p");
  tip.className = "tt-tip";
  tip.innerHTML = 'Videos play best in your browser: tap <b>&middot;&middot;&middot;</b> then <b>Open in browser</b>. <button type="button" aria-label="Dismiss">&times;</button>';
  tip.querySelector("button").addEventListener("click", () => tip.remove());
  document.body.prepend(tip);
}
if (tiktok) noInline();
// a video went fullscreen on its own (inapp.js caught it): from now on every clip waits for a tap
addEventListener("h2b-noinline", () => { if (!tiktok) { tiktok = true; noInline(); route(); } });
{
  // iPhone can refuse the first autoplay; retry on the first touch (never where video can't play inside the page)
  addEventListener("pointerdown", () => { if (!tiktok) app.querySelector("video")?.play().catch(() => {}); }, { passive: true });
  const retry = () => { if (!tiktok && !document.hidden) app.querySelector("video")?.play().catch(() => {}); };
  addEventListener("pageshow", retry);
  document.addEventListener("visibilitychange", retry);
}
route();
