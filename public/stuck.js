// Free product: "Stuck on a step?" quiz.
// Built on the #1 question in Josh's comments: "I can do step X, but I can't do the next one. What do I do in between?"
// (Demand note, Nov 23 + Dec 22 sweeps). Same format as the Hockey Lab test, without the game test.
// The psychology (like Wyatt's): broad questions about HOW they train, for any skill, so by the result they've said it
// themselves: they make it up as they go. Every screen after that repeats one idea: you can't progress without structure.
// 6 questions -> email -> result: your problem, why you're stuck, what you can do today (a workout)
// -> "But what can I do in the future?" -> stop guessing, follow a structure, every step needs its own -> "Where do I
// get one?" -> "There are 2 ways to fix it" (Wyatt's layout: build your own, dim; Josh's proven structure, lit up, with
// 2 free gifts, Ben's muscle-up clip and Michael's quote) -> the live landing page (price and checkout are there).
// Every screen ends on an open question, and the button is the answer.
// The 4 reasons are coaching calls from the answers, not scores. ALL COPY IS A DRAFT IN JOSH'S NAME (needs his OK).

const el = (id) => document.getElementById(id);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LIVE = /(^|\.)hardtobreakprogram\.com$/.test(location.hostname);

let qi = 0, picks = [], key = null;
// Tracking (track.js: Whop pixel + Meta pixel, live site only; logged to the console here). Every screen, every answer,
// the email, the video and the buy click, so the drop-off at each step shows up.
const track = (...a) => window.h2b?.track(...a);
// Emails: the quiz's 3 emails (api/lead.js + api/_quiz.js) need the Resend keys (RESEND_API_KEY, RESEND_FROM) in Vercel.
// Until they're set, the email step only pretends and the result still shows. Set true once they're back.
const EMAIL_ON = true; // saves the email to Resend; api/lead.js sends nothing unless RESEND_QUIZ_SEND=on
// /free is the same quiz for people already on the email list: no email step, straight to the result.
// (vercel.json rewrites /free to this page; ?noemail does the same for local preview.)
const NO_EMAIL = location.pathname.replace(/\/$/, "") === "/free" || new URLSearchParams(location.search).has("noemail");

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
// The 4 reasons, for any skill. Like Wyatt's result: why you're stuck -> what it looks like -> what to do -> today's
// workout (named, step by step) -> every week after that. "work" is the short version the first email uses (api/_quiz.js).
const WARM = "Warm up for 5 minutes: wrist circles, arm circles and a few easy reps.";
const REST = "Rest 2 minutes between sets.";
const RESULTS = {
  jump: () => ({
    title: "The next step is too big a jump.",
    problem: ["You keep trying the hard step.", "But you haven't built the strength for it yet.", "So you stay stuck."],
    looks: "You try the new step. You get close, but you can't hold it or finish the rep. Next time, the same thing happens. Weeks go by, and nothing changes.",
    how: "Go back to the last step you can do well. Make it strong until it feels easy. Then the next step stops feeling like a jump.",
    name: "Build the bridge",
    steps: [WARM, "Do the last step you can do well: 3 sets of 5–10 reps, or hold it for 15–30 seconds.", REST + " Stop each set with 1 or 2 good reps left.", "At the end, try the hard step one time, just to feel it. Only once. Don't grind it."],
    week: [SAME, "Move up when all 3 sets feel easy."],
    work: [WELL, "3 sets of 5–10 reps (or hold for 15–30 seconds)", SAME, "Move up when all 3 sets feel easy."],
  }),
  testing: () => {
    const easy = picks[2] === 0; // can't do one rep yet: train the step before it
    return {
      title: "You're testing, not training.",
      problem: ["You try the step until you fail.", "That only shows what you can do today.", "It doesn't make you stronger."],
      looks: "You try the skill over and over. You get a rep or two, then it falls apart. You finish tired, but no stronger than when you started.",
      how: "Stop going until you fail. Do clean sets, and stop each one before it gets sloppy. Clean reps make you stronger. Failed reps just make you tired.",
      name: "Clean sets only",
      steps: [WARM, (easy ? "Do the last step you can do well" : "Do the step you're stuck on") + ": 3 sets. Stop each set while it still looks good.", REST + " If a rep breaks down, that set is over.", "Film one set. Watch it. If your form broke, stop one rep earlier next time."],
      week: [SAME, easy ? "Move up when all 3 sets feel easy." : "Add a little each week: 1 more rep, or 5 more seconds."],
      work: easy
        ? [WELL, "3 sets. Stop each set before it gets sloppy.", SAME, "Move up when all 3 sets feel easy."]
        : ["The step you're stuck on", "3 sets. Stop each set before it gets sloppy.", SAME, "Add a little each week. Move up when it feels easy."],
    };
  },
  body: () => ({
    title: "Your joints aren't ready yet.",
    problem: ["Your muscles got stronger.", "Your wrists, elbows and shoulders need more time.", "When you push through pain, you take days off. Then you start over."],
    looks: "Your wrists, elbows or shoulders feel sore or tight after you train. Some days you have to skip. Then you start over, and it happens again.",
    how: "Train on the easy side, so your joints can catch up to your muscles. Warm up your joints every time. Pain means stop, not push harder.",
    name: "Joint-safe day",
    steps: ["Warm up for 5–10 minutes: wrist circles, arm circles and light band pulls.", "Do the last step you can do with no pain: 3 sets of 5 reps, or 15-second holds.", REST + " If anything hurts, stop for today.", "Finish with 5 minutes of easy stretching for your wrists and shoulders."],
    week: ["2 days a week, with a rest day in between.", "Move up when it feels easy and nothing hurts. Sharp pain? Stop and get it checked."],
    work: ["The last step you can do with no pain", "3 sets, on the easy side: 5 reps or 15-second holds", "2 days a week, with a rest day in between", "Move up when it feels easy and nothing hurts. Sharp pain? Stop and get it checked."],
  }),
  plan: () => ({
    title: "You're guessing.",
    problem: ["No one told you how many sets.", "Or how often.", "Or when to move up.", "So you guess, and guessing keeps you stuck."],
    looks: "Every workout is different. Some days you do a lot, some days a little. You never know if it's too much or too little, so you can't tell if you're getting better.",
    how: "Pick one step. Do the same sets on the same days. Write it down. When it feels easy, move up. That's a structure.",
    name: "Same plan, every time",
    steps: [WARM, "Do the last step you can do well: 3 sets of 5–10 reps, or hold it for 15–30 seconds.", REST, "Write down what you did. Next time, try to beat it by 1 rep or a few seconds."],
    week: [SAME, "Move up when all 3 sets feel easy."],
    work: [WELL, "3 sets of 5–10 reps (or hold for 15–30 seconds)", SAME, "Move up when all 3 sets feel easy."],
  }),
};

const SCREENS = ["intro", "quiz", "save", "result", "bridge", "fix"];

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
    el("page-h1").hidden = name === "intro"; // the intro has its own h1; other screens get this one for screen readers
    enter(next);
    window.scrollTo(0, 0);
    const h = next.querySelector("h1,h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  };
  // Front-loaded: big jumps on the first questions, small ones near the end, so it feels quick.
  const Q = [14, 24, 33, 41, 48, 55];
  const AT = { intro: 4, save: 62, result: 74, bridge: 87, fix: 100 };
  el("progress").style.width = (name === "quiz" ? Q[qi] : AT[name]) + "%";
  const label = { intro: "Stuck quiz", quiz: "Question " + (qi + 1) + " of " + QUESTIONS.length, save: "Your result", result: "Your result", bridge: "The future", fix: "Your fix" }[name];
  const bl = el("bar-label");
  if (bl.textContent !== label) { bl.classList.remove("flip"); void bl.offsetWidth; bl.classList.add("flip"); bl.textContent = label; }
  if (name !== current && name !== "quiz") track("quiz_screen_" + name, { result: key || undefined }, name === "fix" ? "ViewContent" : undefined);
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
  track("quiz_complete", { result: key, version: NO_EMAIL ? "free" : "guide" });
  fill();
  show(NO_EMAIL ? "result" : "save");
}

function fill() {
  const r = RESULTS[key]();
  const none = picks[1] === 3 ? "And you don't have the right structure." : "And you don't have a structure.";
  el("r-title").textContent = r.title;
  el("r-problem").textContent = [...r.problem, none, DECIDE[picks[1]], LONG[picks[5]]].join(" ");
  el("r-looks").textContent = r.looks;
  el("r-how").textContent = r.how;
  el("r-name").textContent = r.name;
  const li = (x) => Object.assign(document.createElement("li"), { textContent: x });
  el("r-steps").replaceChildren(...r.steps.map(li));
  el("r-week").replaceChildren(...r.week.map(li));
  el("b-ready").textContent = READY[picks[3]];
  el("fix-for").textContent = "Your problem: " + r.title[0].toLowerCase() + r.title.slice(1).replace(/\.$/, "");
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
    if (LIVE && EMAIL_ON) {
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
for (const b of document.querySelectorAll("[data-go]")) b.onclick = () => show(b.dataset.go);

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
// the button goes to the live landing page (price, checkout and the 2 gifts are there)
if (!LIVE) el("to-program").href = "/"; // local preview: the local landing page (with the gifts), not the live one
el("to-program").addEventListener("click", () => track("quiz_to_sales_page", { result: key }));

// Michael's video (media/michael-testimonial.mp4, from Josh's DM, 2:42): "Watch Michael's video" under his quote opens
// it in a popup. It only downloads when tapped.
const mw = el("m-watch"), md = el("m-dialog"), mv = el("m-video");
mw.addEventListener("click", () => {
  if (!mv.src) mv.src = mv.dataset.src;
  md.showModal(); mv.play().catch(() => {});
  track("quiz_michael_video");
});
const closeM = () => { mv.pause(); if (md.open) md.close(); };
md.addEventListener("click", (e) => { if (e.target === md || e.target.closest("[data-close]")) closeM(); });
md.addEventListener("close", () => mv.pause());

// Local preview only: /guide#bridge, #fix or #result jumps to that screen with sample answers.
const jump = location.hash.slice(1);
if (!LIVE && ["result", "bridge", "fix"].includes(jump)) { picks = [3, 0, 0, 3, 3, 2]; qi = LAST; score(); show(jump); }
else { track("quiz_view", { version: NO_EMAIL ? "free" : "guide" }); show("intro"); }
