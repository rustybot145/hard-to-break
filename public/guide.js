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
const CHECKOUT = "https://whop.com/checkout/plan_QEyMeXVQDgVlu"; // the free-guide plan: program + stretch routines, $68 (same as /stretch)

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

// a skill card always opens that skill's first page (no resuming mid-skill)
function home() {
  app.className = "home";
  app.innerHTML = `
    <img class="logo" src="media/logo.png" alt="Hard 2 Break" width="150" height="150">
    <p class="eyebrow">100% free guide · Joshua Heald</p>
    <h1>Pick your<em>first skill</em></h1>
    <p class="sub">Every step from my three most&#8209;watched tutorials. Find the step you're on, how much to do, and when you're ready to move up.</p>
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
  const next = i === 0 ? "Start" : i === n ? "Finish" : "Next";
  return `<nav class="bar">${back}${i < last ? `<a class="next" href="#${s.id}/${i + 1}">${next}</a>` : ""}</nav>`;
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
      <p class="howto">On every step, tell me if you can hit the goal yet. At the end I'll show you the exact step you're on and what your next workout should look like.</p>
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
      <p id="q${i}">Can you hit this goal yet?</p>
      <div role="group" aria-labelledby="q${i}">
        <button type="button" data-can="1" aria-pressed="${v === true}">Yes, got it</button>
        <button type="button" data-can="0" aria-pressed="${v === false}">Not yet</button>
      </div>
      <p class="mine" ${v === false ? "" : "hidden"}>This is your step. <a href="#${s.id}/${s.steps.length + 1}">See my next workout &rarr;</a></p>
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
  if (yes) setTimeout(() => { location.hash = `${s.id}/${i + 1}`; }, 260);
});

// The result. Order matters (Dan Henry's ramp): their step → the gap → small truths they already agree with →
// a look at the next workout the program plans → who they get to be → the offer for THIS skill → a soft path.
function finish(s) {
  const n = s.steps.length, c = current(s), past = c.i > n;
  const t = s.steps[Math.min(c.i, n) - 1], next = s.steps[c.i]; // next is undefined on the last step
  const left = n - c.i;
  const goal = `${t.dose} ${t.unit}`;
  const hurt = { handstand: "wrists", "front-lever": "shoulders", "muscle-up": "elbows" }[s.id];
  track("view_guide_result", { skill: s.id, step: c.i });
  app.className = "screen";
  app.innerHTML = `${figure(past ? s.cover : t.clip)}
    <div class="sheet">
      ${rail(s, past ? n + 1 : c.i)}
      <p class="where">${c.any ? "Your result" : "Your guide is ready"}</p>
      <h1>${past ? "You've got every step" : c.sure ? `You're on step ${c.i}` : `Start at step ${c.i}`}</h1>
      ${past ? `<p class="lede">${nb(s.finish)}</p>` : `
      <div class="you">
        <b>${nb(t.name)}</b>
        <span>Your goal before you move up: <strong>${goal}</strong></span>
        <small>${left > 0 ? `${left} more step${left > 1 ? "s" : ""} after this one to ${nb(s.title.replace(/^Your /, "your "))}.` : `This is the last step. ${nb(s.title.replace(/^Your /, "Your "))} is next.`}</small>
      </div>
      ${c.any ? "" : `<p class="small">You didn't mark any steps, so start at the beginning. <a href="#${s.id}/1">Go back and check each one</a> to find your real step.</p>`}`}

      <section class="ramp" aria-labelledby="ramp-h">
        <h2 id="ramp-h">The part<em>nobody tells you</em></h2>
        <ul>
          <li>You know the steps now. That's the easy part.</li>
          <li>The hard part is Monday. Which drills, how many sets, which days, and when you're actually ready to move up.</li>
          <li>Most people guess. They spam attempts, skip steps, stall for months, and end up with sore ${hurt}.</li>
          <li>What works is boring: the same planned sessions, and you move up only when you hit the goal.</li>
          <li class="big">That's exactly what I built Hard 2 Break to do for you.</li>
        </ul>
      </section>

      ${past ? "" : `
      <section class="session" aria-labelledby="ses-h">
        <p class="where">Example from the program</p>
        <h2 id="ses-h">Your next workout, planned</h2>
        <ol class="plan">
          <li class="lock"><span>Warm-up</span><b>My daily stretch routine</b><small>Inside the program</small></li>
          <li class="open"><span>Main</span><b>${nb(t.name)}</b><small>3 sets &times; ${goal}</small></li>
          ${next ? `<li class="lock"><span>Next up</span><b>${nb(next.name)}</b><small>Unlocks when you hit ${goal}</small></li>` : ""}
          <li class="lock"><span>Strength</span><b>Your ${s.name.toLowerCase()} strength work</b><small>Sets picked from your answers in the Workout Builder</small></li>
        </ol>
        <p class="small">${s.how} The Workout Builder puts these on your calendar and moves you up as you hit each goal.</p>
      </section>`}

      <section class="who">
        <p>Picture walking into the gym knowing exactly what today is, and walking out one step closer to ${nb(s.title.replace(/^Your /, "your "))}. No guessing. No random tutorials. Just the next step.</p>
      </section>

      <div class="offer" id="offer">
        <h2>Get your<em>${nb(s.name.toLowerCase())} plan</em></h2>
        <p>Hard 2 Break plans every workout from the step you're on, with my demo for every exercise. When you hit a goal, it moves you up.</p>
        <ul class="ledger blue">
          <li><i aria-hidden="true"></i><div><b>Your ${nb(s.name.toLowerCase())} path</b><small>${past ? "Every step, plus how to build your hold" : `Picks up at step ${c.i}, ${nb(t.name.toLowerCase())}`}</small></div></li>
          <li><i aria-hidden="true"></i><div><b>Workout Builder</b><small>Your week planned out and on your calendar</small></div></li>
          <li><i aria-hidden="true"></i><div><b>5 more skills</b><small>${["handstand", "front lever", "muscle&#8209;up", "planche", "dragon flag", "pike press"].filter((x) => x !== s.name.toLowerCase().replace("-", "&#8209;")).slice(0, 5).join(", ")}</small></div></li>
          <li><i aria-hidden="true"></i><div><b>Foundations, recovery, gear list and the members' community</b></div></li>
          <li><i aria-hidden="true"></i><div><b>Stretch routines</b><small>Free with this guide: daily and rest-day</small></div><em>Bonus</em></li>
        </ul>
        <a class="cta blue" href="${CHECKOUT}" data-buy>Get my plan<span>$68</span></a>
        <p class="micro">One payment · No subscription</p>
        <p class="now">Best time to start is before your next session, so you never train off a guess again.</p>
        <a class="more" href="/stretch">See everything inside first</a>
      </div>

      <section class="soft" aria-labelledby="soft-h">
        <h2 id="soft-h">Not ready yet?</h2>
        <p>Take your step with you. I'll email you ${past ? "the guide" : `step ${c.i}`} and the PDF so it's on your phone at the gym.</p>
        <form class="lead" novalidate>
          <label class="sr" for="lead-email">Email</label>
          <input id="lead-email" type="email" name="email" autocomplete="email" inputmode="email" placeholder="you@email.com" required>
          <input class="hp" type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button type="submit">Email it to me</button>
        </form>
        <p class="lead-msg" role="status" hidden></p>
        <a class="pdf" href="pdf/hard-2-break-${s.id}.pdf" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 20h16"/></svg>
          <span><b>Or just get the PDF</b><small>Every step on one page. Take it to the gym.</small></span>
        </a>
      </section>

      <p class="review">Did this guide help you? <a href="${REVIEW}" target="_blank" rel="noopener">Leave me a quick review</a>. It helps more people find it.</p>
      <a class="reel" href="#">Try another skill</a>
    </div>
    <nav class="bar"><a class="back" href="#${s.id}/${n}">Back</a><button class="next" type="button" data-jump>Get my plan · $68</button></nav>`;
  preparePdf(s);
  const form = app.querySelector(".lead");
  form.addEventListener("submit", (e) => sendLead(e, form, s, past ? 0 : c.i));
}

app.addEventListener("click", (e) => {
  if (e.target.closest("[data-jump]")) { document.getElementById("offer")?.scrollIntoView({ behavior: "smooth", block: "start" }); track("guide_jump_offer"); }
  if (e.target.closest("[data-buy]")) { const id = location.hash.slice(1).split("/")[0]; track("initiate_checkout", { value: 68, currency: "USD", variant_id: "plan_QEyMeXVQDgVlu" }); track("checkout_guide", { skill: id }); }
});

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
    say("Sent. Check your inbox before your next workout.");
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
  const link = e.target.closest(".pdf");
  if (!link || !pdfCopy || !link.href.endsWith(pdfCopy.name)) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(pdfCopy.b);
  a.download = pdfCopy.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
});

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
