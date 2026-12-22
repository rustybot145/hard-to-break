// Free product: "Stuck on a step?" quiz.
// Built on the #1 question in Josh's comments: "I can do step X, but I can't do the next one. What do I do in between?"
// (Demand note, Nov 23 + Dec 22 sweeps). Same format as the Hockey Lab test, without the game test:
// 5 questions -> email to save the result -> why you're stuck (one paragraph) + your next step (a workout from his
// steps) -> "every step has its own wall" -> one plan, every step -> the program (/).
// The steps, doses and names come from guide-data.js (his public reels). The 4 reasons are coaching calls from the
// answers, not scores. ALL COPY IS A DRAFT IN JOSH'S NAME (needs his OK).
import { SKILLS } from "./guide-data.js";

const el = (id) => document.getElementById(id);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LIVE = /(^|\.)hardtobreakprogram\.com$/.test(location.hostname);

// Where it usually pushes back, per skill
const AREA = { handstand: "wrists and shoulders", "front-lever": "shoulders", "muscle-up": "elbows and wrists" };

let qi = 0, picks = [], key = null;
const skill = () => SKILLS[picks[0]];
const stuckAt = () => (picks[1] ?? 0) + 1; // the step they can't do yet, 1-based

// Questions 3-5 add points to the 4 reasons. Highest total wins; a tie goes to question 3 (what happens when they try).
const QUESTIONS = [
  { q: () => "Which skill are you working on?", a: () => SKILLS.map((s) => [s.name, {}]) },
  { q: () => `Which step of the ${skill().name.toLowerCase()} can't you do yet?`, steps: true,
    a: () => skill().steps.map((t, i) => [t.name, {}, `Step ${i + 1}`]) },
  { q: () => `What happens when you try step ${stuckAt()}?`, a: () => [
    ["I can't do even one rep.", { jump: 2 }],
    ["I get 1 or 2, then I'm done.", { testing: 2 }],
    ["Something hurts or feels too tight.", { body: 2 }],
    ["I can do it, but it looks sloppy.", { testing: 1.5 }],
  ] },
  { q: () => "How often do you train it?", a: () => [
    ["Every day.", { body: 1 }],
    ["2 or 3 days a week.", {}],
    ["Whenever I remember.", { plan: 1.5 }],
    ["I just try it now and then.", { testing: 1, plan: 0.5 }],
  ] },
  { q: () => "How do you train it now?", a: () => [
    ["I watch tutorials and try the moves.", { plan: 1 }],
    ["I keep trying the step until I fail.", { testing: 1.5 }],
    ["I do the same workout every time.", { jump: 1 }],
    ["I follow a plan.", {}],
  ] },
];

// What they told us (questions 3 and 4), opening the "why you're stuck" paragraph
const TOLD = [
  (k) => [`you can't do one rep of step ${k} yet`, `you get 1 or 2 reps of step ${k}, then you're done`, `something hurts or feels tight when you try step ${k}`, `you can do step ${k}, but it looks sloppy`],
  () => ["you train it every day", "you train it 2 or 3 days a week", "you train it whenever you remember", "you just try it now and then"],
];

// How they train now (question 5), shown on the "one plan" screen
const TRAIN = [
  "You told me you watch tutorials and try the moves. Tutorials show you the move. They don't tell you how much, how often or when to move up.",
  "You told me you keep trying the step until you fail. That's testing, not training.",
  "You told me you do the same workout every time. Good habit. It just has to change as you get stronger.",
  "You already follow a plan. Make sure it has every step in it.",
];

const low = (dose) => dose.split("–")[0];
const cant = () => picks[2] === 0; // "I can't do even one rep"
// "Add a little each week until you hit 5–10 reps." / "...until you get your very first muscle-up."
const upTo = (t) => t.dose === "1" && t.unit.startsWith("your") ? `Keep at it until you get ${t.unit}.` : `Add a little each week until you hit ${t.dose} ${t.unit}.`;

// The 4 reasons. Each returns the title, the paragraph and the workout for their step.
const RESULTS = {
  jump: (s, k, cur, prev) => ({
    title: k > 1 ? `The jump to step ${k} is too big.` : "Step 1 is a big jump right now.",
    problem: k > 1
      ? `That doesn't mean you're weak. The jump from step ${k - 1} to step ${k} is bigger than it looks, and trying the hard one over and over won't build the strength to get there. You need more out of the step you can already do.`
      : "That doesn't mean you're weak. Step 1 already asks a lot of your body, and trying it over and over won't build the strength to get there. You need a smaller amount, done well, and a little more every week.",
    fix: k > 1 ? `Go back to step ${k - 1} and own it.` : "Do less, and do it well.",
    work: k > 1
      ? [prev.name, `3 sets of ${prev.dose} ${prev.unit}`, "2 days a week", `End each session with 3 fresh tries at step ${k}.`]
      : [cur.name, "3 sets of as much as you can with good form", "2 days a week", upTo(cur)],
  }),
  testing: (s, k, cur, prev) => {
    const t = cant() && prev ? prev : cur;
    return {
    title: "You're testing, not training.",
    problem: `When you try step ${k} until you fail, you're testing what you can do. You're not building anything new. Every failed rep tires you out and teaches your body the sloppy version. You need clean sets, and you need to stop before the move falls apart.`,
    fix: "Stop trying to max it. Train it.",
    work: [t.name, "3 sets of good reps only. Stop each set before it gets sloppy.", "2 days a week", t === cur ? upTo(cur) : `When all 3 sets feel easy, try step ${k}.`],
    };
  },
  body: (s, k, cur, prev) => {
    const area = AREA[s.id], t = prev || cur;
    return {
      title: `Your ${area} aren't ready yet.`,
      problem: `Your muscles get strong faster than your ${area} do. When you push through it, you end up taking days off, and every break puts you back where you started. That's the loop keeping you on step ${k}.`,
      fix: k > 1 ? `Go back to step ${k - 1}, lighter, and let your ${area} catch up.` : `Go lighter, and let your ${area} catch up.`,
      work: [t.name, `3 sets of ${low(t.dose)} ${t.unit}`, "2 days a week, with a day off in between", `Warm up your ${area} for 5 minutes first. Sharp pain? Stop and get it checked.`],
    };
  },
  plan: (s, k, cur, prev) => {
    const t = prev || cur;
    return {
      title: `You don't have a plan for step ${k}.`,
      problem: "Tutorials show you the move, but they don't tell you how many sets, how often, or when you're ready for the next one. So you guess, and guessing is what keeps you stuck.",
      fix: "Pick your days and stick to them.",
      work: [t.name, prev || !cant() ? `3 sets of ${t.dose} ${t.unit}` : "3 sets of as much as you can with good form", "The same 2 days every week",
        prev ? `When all 3 sets feel easy, try step ${k}.` : cant() ? upTo(t) : "When all 3 sets feel easy, move to step 2."],
    };
  },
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
  const Q = [18, 30, 40, 48, 55];
  const AT = { intro: 4, save: 62, result: 72, bridge: 84, fix: 92, built: 100 };
  el("progress").style.width = (name === "quiz" ? Q[qi] : AT[name]) + "%";
  const label = { intro: "Stuck quiz", quiz: "Question " + (qi + 1) + " of 5", save: "Your result", result: "Your result", bridge: "Your fix", fix: "Your fix", built: "Your fix" }[name];
  const bl = el("bar-label");
  if (bl.textContent !== label) { bl.classList.remove("flip"); void bl.offsetWidth; bl.classList.add("flip"); bl.textContent = label; }
  clearTimeout(swapT);
  if (prev && prev !== next && OUT_MS) { prev.classList.add("leave"); swapT = setTimeout(swap, OUT_MS); }
  else swap();
  current = name;
}

function question() {
  const Q = QUESTIONS[qi];
  el("q-text").textContent = Q.q();
  el("q-answers").className = "answers" + (Q.steps ? " steps" : "");
  el("q-answers").replaceChildren(...Q.a().map(([text, , tag], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ghost" + (picks[qi] === i ? " picked" : "");
    b.style.setProperty("--j", Math.min(i, 10));
    if (tag) b.append(Object.assign(document.createElement("small"), { textContent: tag }));
    b.append(text);
    b.onclick = () => {
      if (qi === 0 && picks[0] !== i) picks.length = 0; // new skill: its steps are different
      picks[qi] = i;
      b.classList.add("picked");
      setTimeout(() => { if (qi < QUESTIONS.length - 1) { qi++; question(); } else score(); }, reduce ? 0 : 180);
    };
    return b;
  }));
  el("q-back").hidden = qi === 0;
  show("quiz");
}

function score() {
  const t = { jump: 0, testing: 0, body: 0, plan: 0 };
  for (let i = 2; i < 5; i++) for (const [k, v] of Object.entries(QUESTIONS[i].a()[picks[i]][1])) t[k] += v;
  const first = Object.keys(QUESTIONS[2].a()[picks[2]][1])[0];
  key = Object.keys(t).reduce((best, k) => (t[k] > t[best] || (t[k] === t[best] && k === first) ? k : best), first);
  try { localStorage.setItem("h2b-stuck", JSON.stringify({ skill: skill().id, step: stuckAt(), key, picks, at: Date.now() })); } catch {}
  fill();
  show("save");
}

function fill() {
  const s = skill(), k = stuckAt(), n = s.steps.length, cur = s.steps[k - 1], prev = s.steps[k - 2];
  const r = RESULTS[key](s, k, cur, prev);
  const told = "You told me " + TOLD[0](k)[picks[2]] + " and " + TOLD[1]()[picks[3]] + ". ";
  el("r-where").textContent = `${s.name} · stuck on step ${k}`;
  el("r-title").textContent = r.title;
  el("r-problem").textContent = told + r.problem;
  el("r-fix").textContent = r.fix;
  [el("r-do").textContent, el("r-much").textContent, el("r-often").textContent, el("r-then").textContent] = r.work;

  el("b-head").replaceChildren(
    k < n ? `That gets you past step ${k}.` : `That gets you your first ${s.name.toLowerCase()}.`,
    Object.assign(document.createElement("em"), { textContent: k < n ? `What about step ${k + 1}?` : "What about the next skill?" }));
  el("bridge-you").replaceChildren(...(k < n
    ? ["\u201CYour next wall is step " + (k + 1) + ": ", Object.assign(document.createElement("strong"), { textContent: s.steps[k].name.toLowerCase() }), ".\u201D"]
    : ["\u201CAfter this, there are ", Object.assign(document.createElement("strong"), { textContent: "5 more skills" }), " to learn.\u201D"]));
  el("fix-you").textContent = TRAIN[picks[4]] ?? "";
}

// ---------- email: the same /api/lead as the free guide (skill + the step they're stuck on) ----------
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
        body: JSON.stringify({ email, skill: skill().id, step: stuckAt(), result: key, company: form.company.value }) });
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
