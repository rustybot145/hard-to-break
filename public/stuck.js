// Free product: "Stuck on a step?" quiz.
// Built on the #1 question in Josh's comments: "I can do step X, but I can't do the next one. What do I do in between?"
// (Demand note, Nov 23 + Dec 22 sweeps). Same format as the Hockey Lab test, without the game test.
// The psychology (like Wyatt's): broad questions about HOW they train, for any skill, so by the result they've said it
// themselves: they make it up as they go. Every screen after that repeats one idea: you can't progress without structure.
// 6 questions -> email -> why you're stuck + one workout + 3 next steps (2 of them: stay consistent, follow a
// structured plan) -> "can you fix it alone?" -> structure, every week -> the live landing page.
// The 4 reasons are coaching calls from the answers, not scores. ALL COPY IS A DRAFT IN JOSH'S NAME (needs his OK).

const el = (id) => document.getElementById(id);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LIVE = /(^|\.)hardtobreakprogram\.com$/.test(location.hostname);

let qi = 0, picks = [], key = null;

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

// What happens when they try (question 3) and how long (question 6): opens the "why you're stuck" paragraph
const TRY = ["you can't do one rep of your next step yet", "you get 1 or 2 reps of your next step, then you're done", "something hurts or feels tight when you try your next step", "you can do your next step, but it looks sloppy"];
const LONG = ["you've been stuck for a few weeks", "you've been stuck for 1 to 3 months", "you've been stuck for more than 3 months", "you've been stuck so long you've lost count"];
// How they decide what to do (question 2): closes the paragraph. This is the "no structure" part.
const DECIDE = [
  "And when you pick what to do by how you feel that day, nothing builds on anything. Random training gets random results.",
  "And copying tutorials shows you the move, but not how much, how often or when to move up. So every week starts from zero.",
  "And trying the skill over and over is a test, not a plan. Nothing in it builds the strength for the next step.",
  "You already follow a plan, which is good. But if you're still stuck, it isn't built for this step.",
];
// How they know they're ready (question 4): the first line on the bridge
const READY = [
  "You told me you move up when it feels easy. That's a guess.",
  "You told me you move up when you hit a set number. Good. Now you need that number for every step.",
  "You told me you don't really know when you're ready to move up.",
  "You told me you just try the next one. That's how you end up stuck on it.",
];
// What they do when it stalls (question 5): shown on the "structure" screen
const STALL = [
  "You told me that when you don't see progress, you find a new tutorial. That's starting over every time.",
  "You told me that when you don't see progress, you train harder. More isn't the fix. The right amount, on schedule, is.",
  "You told me that when you don't see progress, you take a break and start over. That throws away what you built.",
  "You told me that when you don't see progress, you keep doing the same thing. A plan has to get a little harder every week.",
];
// How long (question 6): the line on the bridge
const PULL = ["A few weeks stuck turns into months", "1 to 3 months stuck", "More than 3 months stuck", "You've lost count of how long you've been stuck"];

// The 4 reasons, for any skill. Each returns the title, the reason, the first next step and the workout.
const LAST_CLEAN = "The last step you can do cleanly";
const RESULTS = {
  jump: () => ({
    title: "The jump to your next step is too big.",
    problem: "That doesn't mean you're weak. The jump between two steps is bigger than it looks, and trying the hard one over and over won't build the strength to get there.",
    first: "Go back to the last step you can do cleanly and own it with the workout above.",
    work: [LAST_CLEAN, "3 sets of 5–10 good reps (or 15–30 second holds)", "2 days a week", "End each session with 3 fresh tries at the step you're stuck on."],
  }),
  testing: () => ({
    title: "You're testing, not training.",
    problem: "When you try the step until you fail, you're testing what you can do. You're not building anything new. Every failed rep tires you out and teaches your body the sloppy version.",
    first: "Stop maxing it. Do clean sets, and stop before the move falls apart.",
    work: picks[2] === 0
      ? [LAST_CLEAN, "3 sets of good reps only. Stop each set before it gets sloppy.", "2 days a week", "When all 3 sets feel easy, try your next step again."]
      : ["The step you're stuck on", "3 sets of good reps only. Stop each set before it gets sloppy.", "2 days a week", "Add a little each week."],
  }),
  body: () => ({
    title: "Your joints aren't ready yet.",
    problem: "Your muscles get strong faster than your wrists, elbows and shoulders do. When you push through it, you end up taking days off, and every break puts you back where you started.",
    first: "Go lighter, with a day off in between, and let your joints catch up.",
    work: ["The last step you can do without pain", "3 sets at the easy end: 5 reps or 15-second holds", "2 days a week, with a day off in between", "Warm up the sore spot for 5 minutes first. Sharp pain? Stop and get it checked."],
  }),
  plan: () => ({
    title: "You don't have a plan.",
    problem: "Nobody told you how many sets, how often, or when you're ready for the next step. So you guess, and guessing is what keeps you stuck.",
    first: "Do the workout above. The same one, every session, not something new.",
    work: [LAST_CLEAN, "3 sets of 5–10 reps (or 15–30 second holds)", "The same 2 days every week", "When all 3 sets feel easy, try your next step."],
  }),
};

const SCREENS = ["intro", "quiz", "save", "result", "bridge", "fix", "built"];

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
  const AT = { intro: 4, save: 62, result: 72, bridge: 84, fix: 92, built: 100 };
  el("progress").style.width = (name === "quiz" ? Q[qi] : AT[name]) + "%";
  const label = { intro: "Stuck quiz", quiz: "Question " + (qi + 1) + " of " + QUESTIONS.length, save: "Your result", result: "Your result", bridge: "Your fix", fix: "Your fix", built: "Your fix" }[name];
  const bl = el("bar-label");
  if (bl.textContent !== label) { bl.classList.remove("flip"); void bl.offsetWidth; bl.classList.add("flip"); bl.textContent = label; }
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
  fill();
  show("save");
}

function fill() {
  const r = RESULTS[key]();
  el("r-title").textContent = r.title;
  el("r-problem").textContent = `You told me ${TRY[picks[2]]}, and ${LONG[picks[5]]}. ${r.problem} ${DECIDE[picks[1]]}`;
  [el("r-do").textContent, el("r-much").textContent, el("r-often").textContent, el("r-then").textContent] = r.work;
  el("r-first").textContent = r.first;
  el("b-ready").textContent = READY[picks[3]];
  el("bridge-you").replaceChildren("\u201C" + PULL[picks[5]] + ". ", Object.assign(document.createElement("strong"), { textContent: picks[1] === 3 ? "The wrong plan won't change that." : "Random training won't change that." }), "\u201D");
  el("fix-you").textContent = STALL[picks[4]] ?? "";
}

// ---------- email ----------
// NOTE: /api/lead still expects the free guide's skill + step. Before this goes live it needs a quiz branch
// (source: "quiz") with its own emails; until then a live sign-up would be refused.
el("save-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target, msg = el("save-msg"), button = form.querySelector("button");
  const email = el("email").value.trim();
  msg.hidden = false;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = "Check that email and try again."; return; }
  button.disabled = true; msg.textContent = "Saving…";
  try {
    if (LIVE) {
      const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "quiz", result: key, picks, company: form.company.value }) });
      if (!res.ok) throw new Error(res.status);
    } else await new Promise((r) => setTimeout(r, 400)); // local preview: no emails sent
    msg.hidden = true;
    show("result");
  } catch {
    button.disabled = false; msg.textContent = "That didn't go through. Try again, or skip for now.";
  }
});

el("start").onclick = () => { qi = 0; question(); };
el("q-back").onclick = () => { if (qi > 0) { qi--; question(); } };
el("skip").onclick = () => show("result");
for (const b of document.querySelectorAll("[data-go]")) b.onclick = () => show(b.dataset.go);
show("intro");
