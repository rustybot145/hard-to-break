// Free product: "Stuck on a step?" quiz.
// Built on the #1 question in Josh's comments: "I can do step X, but I can't do the next one. What do I do in between?"
// (Demand note, Nov 23 + Dec 22 sweeps). Same format as the Hockey Lab test, without the game test.
// The psychology (like Wyatt's): broad questions about HOW they train, for any skill, so by the result they've said it
// themselves: they make it up as they go. Every screen after that repeats one idea: you can't progress without structure.
// 6 questions -> email -> result: your problem, why you're stuck, what you can do today (a workout)
// -> "But what can I do in the future?" -> stop guessing, follow a structure, every step needs its own -> "Where do I
// get one?" -> 2 choices (build it yourself or get it from someone who's done it) -> "Who built it?" -> Josh + real
// results (Michael, Ben's muscle-up and front lever clips) -> the offer, in the quiz: problem -> fix -> Hard 2 Break, Josh's
// video, then the price, the 2 waitlist bonuses and the Whop checkout at his call to action.
// Every screen ends on an open question, and the button is the answer.
// The 4 reasons are coaching calls from the answers, not scores. ALL COPY IS A DRAFT IN JOSH'S NAME (needs his OK).

const el = (id) => document.getElementById(id);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LIVE = /(^|\.)hardtobreakprogram\.com$/.test(location.hostname);

let qi = 0, picks = [], key = null;
// Tracking (track.js: Whop pixel + Meta pixel, live site only; logged to the console here). Every screen, every answer,
// the email, the video and the buy click, so the drop-off at each step shows up.
const track = (...a) => window.h2b?.track(...a);
const PLAN = "plan_260bpocwoYkFm"; // Hard 2 Break + Bonus Material (the waitlist plan: program + stretch routines + bonus video module), $68

// Questions 1-5 add points to the 4 reasons. Highest total wins; a tie goes to question 3 (what happens when they try).
const QUESTIONS = [
  { q: "How many days a week do you train?", a: [
    ["Every day.", { body: 1 }],
    ["3 to 5 days.", {}],
    ["1 or 2 days.", { plan: 0.5 }],
    ["Whenever I can.", { plan: 1.5 }],
  ] },
  { q: "When you go to train, how do you decide what to do?", a: [
    ["Whatever I feel like that day.", { plan: 1.5 }],
    ["I find a tutorial and copy it.", { plan: 1 }],
    ["I just keep trying the skill.", { testing: 1.5 }],
    ["I follow a written plan.", {}],
  ] },
  { q: "What happens when you try the step you're stuck on?", a: [
    ["I can't do even one rep.", { jump: 2 }],
    ["I get 1 or 2, then I'm done.", { testing: 2 }],
    ["Something hurts or feels too tight.", { body: 2 }],
    ["I can do it, but it looks sloppy.", { testing: 1.5 }],
  ] },
  { q: "How do you know when you're ready for the next step?", a: [
    ["When it feels easy.", { plan: 0.5 }],
    ["When I hit a set number of reps.", {}],
    ["I don't really know.", { plan: 1.5 }],
    ["I just try the next one.", { jump: 1.5 }],
  ] },
  { q: "When you don't see progress, what do you do?", a: [
    ["Find a new tutorial and try that.", { plan: 1 }],
    ["Train harder, more days.", { body: 1, testing: 0.5 }],
    ["Take a break, then start over.", { plan: 1 }],
    ["Keep doing the same thing.", { jump: 1 }],
  ] },
  { q: "How long have you been stuck on that step?", a: [
    ["A few weeks.", {}], ["1 to 3 months.", {}], ["More than 3 months.", {}], ["I've lost count.", {}],
  ] },
];
const POINTS = [0, 1, 2, 3, 4], TIE = 2, LAST = QUESTIONS.length - 1;

// ---------- result copy: short sentences, 5th-grade words. One idea everywhere: you need a structure. ----------
// A structure = 4 things: what to do, how much, how often, when to move up.

// How long (question 6): ends the "why it keeps happening" box
const LONG = ["That's why you've been stuck for a few weeks.", "That's why you've been stuck for 1 to 3 months.", "That's why you've been stuck for more than 3 months.", "That's why you've lost count of how long you've been stuck."];
// How they decide what to do (question 2): the "no structure" part, in their own answer
const DECIDE = [
  "You told me you do whatever you feel like that day. That's guessing.",
  "You told me you copy tutorials. A tutorial shows you the move. It doesn't tell you how much, how often or when to move up.",
  "You told me you just keep trying the skill. Trying isn't training.",
  "You told me you follow a plan. But it isn't working for this step. It's the wrong structure.",
];
// How they know they're ready (question 4): on the "then what?" screen
const READY = [
  "You told me you move up when it feels easy. That's a guess.",
  "You told me you move up when you hit a set number. Good. Now you need that number for every step.",
  "You told me you don't know when to move up. A structure tells you.",
  "You told me you just try the next one. That's how you got stuck on it.",
];

// The 4 reasons, for any skill: title, the problem in short lines, and today's workout.
const WELL = "The last step you can do well";
const SAME = "2 days a week. The same days every week.";
const RESULTS = {
  jump: () => ({
    title: "The next step is too big a jump.",
    problem: ["You keep trying the hard step.", "But you haven't built the strength for it yet.", "So you stay stuck."],
    work: [WELL, "3 sets of 5–10 reps (or hold for 15–30 seconds)", SAME, "Move up when all 3 sets feel easy."],
  }),
  testing: () => ({
    title: "You're testing, not training.",
    problem: ["You try the step until you fail.", "That only shows what you can do today.", "It doesn't make you stronger."],
    work: picks[2] === 0
      ? [WELL, "3 sets. Stop each set before it gets sloppy.", SAME, "Move up when all 3 sets feel easy."]
      : ["The step you're stuck on", "3 sets. Stop each set before it gets sloppy.", SAME, "Add a little each week. Move up when it feels easy."],
  }),
  body: () => ({
    title: "Your joints aren't ready yet.",
    problem: ["Your muscles got stronger.", "Your wrists, elbows and shoulders need more time.", "When you push through pain, you take days off. Then you start over."],
    work: ["The last step you can do with no pain", "3 sets, on the easy side: 5 reps or 15-second holds", "2 days a week, with a rest day in between", "Move up when it feels easy and nothing hurts. Sharp pain? Stop and get it checked."],
  }),
  plan: () => ({
    title: "You're guessing.",
    problem: ["No one told you how many sets.", "Or how often.", "Or when to move up.", "So you guess, and guessing keeps you stuck."],
    work: [WELL, "3 sets of 5–10 reps (or hold for 15–30 seconds)", SAME, "Move up when all 3 sets feel easy."],
  }),
};

const SCREENS = ["intro", "quiz", "save", "result", "bridge", "fix", "built", "offer"];

// Screen changes: the old screen fades up and out, the new one rises in with its blocks staggered. Reduced motion: instant.
let current = null, swapT = 0;
const OUT_MS = reduce ? 0 : 200;
function enter(sec) {
  [...sec.children].forEach((c, i) => c.style.setProperty("--i", Math.min(i, 8)));
  sec.classList.remove("enter"); void sec.offsetWidth; sec.classList.add("enter");
}
function show(name) {
  const next = el(name), prev = current && el(current);
  const swap = () => {
    for (const s of SCREENS) { el(s).hidden = s !== name; el(s).classList.remove("leave"); }
    enter(next);
    window.scrollTo(0, 0);
    const h = next.querySelector("h1,h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  };
  // Front-loaded: big jumps on the first questions, small ones near the end, so it feels quick.
  const Q = [14, 24, 33, 41, 48, 55];
  const AT = { intro: 4, save: 62, result: 70, bridge: 80, fix: 87, built: 94, offer: 100 };
  el("progress").style.width = (name === "quiz" ? Q[qi] : AT[name]) + "%";
  const label = { intro: "Stuck quiz", quiz: "Question " + (qi + 1) + " of " + QUESTIONS.length, save: "Your result", result: "Your result", bridge: "The future", fix: "Your choice", built: "Real results", offer: "Your plan" }[name];
  const bl = el("bar-label");
  if (bl.textContent !== label) { bl.classList.remove("flip"); void bl.offsetWidth; bl.classList.add("flip"); bl.textContent = label; }
  if (name !== current && name !== "quiz") track("quiz_screen_" + name, { result: key || undefined }, name === "offer" ? "ViewContent" : undefined);
  clearTimeout(swapT);
  if (prev && prev !== next && OUT_MS) { prev.classList.add("leave"); swapT = setTimeout(swap, OUT_MS); }
  else swap();
  current = name;
}

function question() {
  const Q = QUESTIONS[qi];
  el("q-text").textContent = Q.q;
  el("q-answers").replaceChildren(...Q.a.map(([text], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ghost" + (picks[qi] === i ? " picked" : "");
    b.style.setProperty("--j", Math.min(i, 10));
    b.textContent = text;
    b.onclick = () => {
      picks[qi] = i;
      track("quiz_answer", { q: qi + 1, a: i + 1, answer: text });
      b.classList.add("picked");
      setTimeout(() => { if (qi < LAST) { qi++; question(); } else score(); }, reduce ? 0 : 180);
    };
    return b;
  }));
  el("q-back").hidden = qi === 0;
  show("quiz");
}

function score() {
  const t = { jump: 0, testing: 0, body: 0, plan: 0 };
  for (const i of POINTS) for (const [k, v] of Object.entries(QUESTIONS[i].a[picks[i]][1])) t[k] += v;
  const first = Object.keys(QUESTIONS[TIE].a[picks[TIE]][1])[0];
  key = Object.keys(t).reduce((best, k) => (t[k] > t[best] || (t[k] === t[best] && k === first) ? k : best), first);
  try { localStorage.setItem("h2b-stuck", JSON.stringify({ key, picks, at: Date.now() })); } catch {}
  track("quiz_complete", { result: key });
  fill();
  show("save");
}

function fill() {
  const r = RESULTS[key]();
  const none = picks[1] === 3 ? "And you don't have the right structure." : "And you don't have a structure.";
  el("r-title").textContent = r.title;
  el("r-problem").textContent = [...r.problem, none, DECIDE[picks[1]], LONG[picks[5]]].join(" ");
  [el("r-do").textContent, el("r-much").textContent, el("r-often").textContent] = r.work;
  el("r-then").textContent = r.work[3];
  el("b-ready").textContent = READY[picks[3]];
  el("o-problem").textContent = r.title;
}

// ---------- email ----------
// Posts to /api/lead with source: "quiz"; the 3 follow-up emails are in api/_quiz.js.
el("save-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target, msg = el("save-msg"), button = form.querySelector("button");
  const email = el("email").value.trim();
  msg.hidden = false;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = "Check that email and try again."; return; }
  if (!el("consent").checked) { msg.textContent = "Tick the box so I can email you. Or skip for now."; return; }
  button.disabled = true; msg.textContent = "Saving…";
  try {
    if (LIVE) {
      const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "quiz", consent: true, result: key, picks, company: form.company.value }) });
      if (!res.ok) throw new Error(res.status);
    } else await new Promise((r) => setTimeout(r, 400)); // local preview: no emails sent
    msg.hidden = true;
    track("quiz_email", { result: key }, "Lead");
    show("result");
  } catch {
    button.disabled = false; msg.textContent = "That didn't go through. Try again, or skip for now.";
  }
});

el("start").onclick = () => { track("quiz_start"); qi = 0; question(); };
el("q-back").onclick = () => { if (qi > 0) { qi--; question(); } };
el("skip").onclick = () => { track("quiz_skip_email", { result: key }); show("result"); };
for (const b of document.querySelectorAll("[data-go]")) b.onclick = () => {
  // the tap that opens the offer also starts Josh's video, with sound (browsers allow sound only right after a tap)
  if (b.dataset.go === "offer") pitch.start?.();
  show(b.dataset.go);
};

// ---------- real results: the short clips play (muted, looping) only while on screen ----------
const noAuto = reduce || window.H2B_NOINLINE; // TikTok's browser would throw an autoplaying clip into fullscreen
const proofs = document.querySelectorAll("video[data-proof]");
if ("IntersectionObserver" in window && !noAuto) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.4 });
  proofs.forEach((v) => io.observe(v));
}
let proofSeen = false;
proofs.forEach((v) => {
  v.addEventListener("click", () => (v.paused ? v.play().catch(() => {}) : v.pause()));
  v.addEventListener("playing", () => { if (!proofSeen) { proofSeen = true; track("quiz_proof_video"); } });
});
document.querySelector("#built .more")?.addEventListener("toggle", (e) => e.target.open && track("quiz_see_more"));

// ---------- the offer: Josh's video, then the price at his call to action ----------
// Same rule as the guide: no price until Josh says it. He says "get the Hard to Break program" at 2:28 of promo.mp4.
// After that the plan stays shown, also on a later visit. If the video can't load, the plan shows right away.
const pitch = document.querySelector("video[data-pitch]");
const quick = !LIVE && location.search.match(/[?&]cta=(\d+)/); // local preview: ?cta=3 for a short wait
const CTA_AT = quick ? +quick[1] : 148;
const SEEN = "h2b-stuck-offer";
function reveal(why) {
  const buy = el("o-buy"); if (!buy.hidden) return;
  buy.hidden = false; el("o-wait").hidden = true;
  el("offer").classList.add("open");
  try { localStorage.setItem(SEEN, "1"); } catch {}
  track("quiz_offer_shown", { result: key, why });
  if (why === "cta") setTimeout(() => buy.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }), 50);
}
const hit = new Set();
pitch.addEventListener("timeupdate", () => {
  if (pitch.currentTime >= CTA_AT) reveal("cta");
  if (!pitch.duration || pitch.muted) return; // the muted preview doesn't count as watching
  for (const p of [10, 25, 50, 75]) if (!hit.has(p) && pitch.currentTime / pitch.duration >= p / 100) { hit.add(p); track("quiz_video_" + p, { result: key }); }
});
pitch.addEventListener("play", () => { if (!pitch.muted && !hit.has(0)) { hit.add(0); track("quiz_video_play", { result: key }); } });
pitch.addEventListener("ended", () => reveal("cta"));
pitch.addEventListener("error", () => reveal("no_video"));
try { if (localStorage.getItem(SEEN)) reveal("seen_before"); } catch {}

const buy = el("buy");
buy.href = window.h2b ? h2b.checkout(buy.href) : buy.href;
buy.addEventListener("click", () => {
  buy.classList.add("loading"); // Whop takes a moment to load: react right away
  track("checkout_quiz", { result: key, value: 68, currency: "USD", variant_id: PLAN, content_ids: [PLAN], content_type: "product" }, "InitiateCheckout");
});
addEventListener("pageshow", () => buy.classList.remove("loading"));
el("to-page").addEventListener("click", () => track("quiz_to_sales_page", { result: key }));
// Local preview only: /stuck#bridge, #fix, #built or #result jumps to that screen with sample answers.
const jump = location.hash.slice(1);
if (!LIVE && ["result", "bridge", "fix", "built", "offer"].includes(jump)) { picks = [3, 0, 0, 3, 3, 2]; qi = LAST; score(); show(jump); }
else { track("quiz_view"); show("intro"); }
