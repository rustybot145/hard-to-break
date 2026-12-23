// Free guide: home (pick a skill) → skill intro → one step per screen → finish: PDF, program offer, optional review link.
// No popup or promo video anywhere before the finish screen: the guide has to feel completely free.
// The place lives in the URL hash (#handstand/3), so Back, refresh and shared links all work.
import { SKILLS } from "./guide-data.js";

const app = document.getElementById("app");
const topBar = document.querySelector("[data-top]");
// the free product's Whop page, where members can leave a review (optional link on the finish screen, never a popup)
const REVIEW = "https://whop.com/hard-2-break-program/hard-2-break/";
const nb = (t) => t.replace(/-/g, "&#8209;");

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
    <p class="sub">Every step from my three most&#8209;watched tutorials, plus two extra steps on each. How much to do, and when you're ready for the next step.</p>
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
      <ol>${t.cues.map((c) => `<li>${c}</li>`).join("")}</ol>
      ${t.tip ? `<p class="tip">${t.tip}</p>` : ""}
    </div>
    ${bar(s, i)}`;
}

function finish(s) {
  const n = s.steps.length;
  app.className = "screen";
  app.innerHTML = `${figure(s.cover)}
    <div class="sheet">
      ${rail(s, n + 1)}
      <p class="where">You hit every step</p>
      <h1>${nb(s.title)}</h1>
      <p class="lede">${nb(s.finish)}</p>
      <a class="pdf" href="pdf/hard-2-break-${s.id}.pdf" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 20h16"/></svg>
        <span><b>Get the PDF</b><small>Every step on one page. Take it to the gym.</small></span>
      </a>
      <div class="offer">
        <h2>Ready for the<em>next skill?</em></h2>
        <p>The Hard to Break Program is six skills, every step from zero, with your workouts planned out. Get it from this guide and my stretch routines come free:</p>
        <ul class="ledger blue">
          <li><i aria-hidden="true"></i><div><b>Stretch routines PDF</b><small>A daily stretch routine and a rest-day stretch routine</small></div><em>Free</em></li>
        </ul>
        <a class="cta blue" href="/stretch">See the program</a>
        <p class="micro">$68 · One payment · No subscription</p>
      </div>
      <p class="review">Did this guide help you? <a href="${REVIEW}" target="_blank" rel="noopener">Leave me a quick review</a>. It helps more people find it.</p>
      <a class="reel" href="#">Try another skill</a>
    </div>
    ${bar(s, n + 1)}`;
  preparePdf(s);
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
  if (link) track("pdf", { skill: (location.hash.slice(1).split("/")[0] || "").slice(0, 30) });
  if (!link || !pdfCopy || !link.href.endsWith(pdfCopy.name)) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(pdfCopy.b);
  a.download = pdfCopy.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
});

const track = (name, props) => { try { window.hlTrack && window.hlTrack(name, props); } catch {} }; // public/t.js (live site only)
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
    track("step", { name: i === 0 ? "intro" : i > n ? "finish" : "s" + i, skill: s.id });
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
