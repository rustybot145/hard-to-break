// Free product: "Stuck on a step?" quiz.
// Built on the #1 question in Josh's comments: "I can do step X, but I can't do the next one. What do I do in between?"
// (Demand note, Nov 23 + Dec 22 sweeps). Same format as the Hockey Lab test, without the game test.
// The psychology (like Wyatt's): broad questions about HOW they train, so by the result they've said it themselves:
// they make it up as they go. Every screen after that repeats one idea: you can't progress without structure.
// 6 questions -> email -> why you're stuck + one workout + 3 next steps (2 of them: stay consistent, follow a
// structured plan) -> "can you fix it alone?" -> structure, every week -> the live landing page.
// Steps, doses and names come from guide-data.js (his public reels). The 4 reasons are coaching calls from the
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

// Questions 3-5 add points to the 4 reasons. Highest total wins; a tie goes to question 4 (what happens when they try).
const QUESTIONS = [
  { q: () => "Which skill are you working on?", a: () => SKILLS.map((s) => [s.name, {}]) },
  { q: () => `Which step of the ${skill().name.toLowerCase()} can't you do yet?`, steps: true,
    a: () => skill().steps.map((t, i) => [t.name, {}, `Step ${i + 1}`]) },
  { q: () => "When you go to train, how do you decide what to do?", a: () => [
    ["Whatever I feel like that day.", { plan: 1.5 }],
    ["I find a tutorial and copy it.", { plan: 1 }],
    ["I just keep trying the skill.", { testing: 1.5 }],
    ["I follow a written plan.", {}],
  ] },
  { q: () => `What happens when you try step ${stuckAt()}?`, a: () => [
    ["I can't do even one rep.", { jump: 2 }],
    ["I get 1 or 2, then I'm done.", { testing: 2 }],
    ["Something hurts or feels too tight.", { body: 2 }],
    ["I can do it, but it looks sloppy.", { testing: 1.5 }],
  ] },
  { q: () => "When you don't see progress, what do you do?", a: () => [
    ["Find a new tutorial and try that.", { plan: 1 }],
    ["Train harder, more days.", { body: 1, testing: 0.5 }],
    ["Take a break, then start over.", { plan: 1 }],
    ["Keep doing the same thing.", { jump: 1 }],
  ] },
  { q: () => `How long have you been stuck on step ${stuckAt()}?`, a: () => [
    ["A few weeks.", {}], ["1 to 3 months.", {}], ["More than 3 months.", {}], ["I've lost count.", {}],
  ] },
];
const POINTS = [2, 3, 4], TIE = 3, LAST = QUESTIONS.length - 1;

// What happens when they try (question 4) and how long (question 6): opens the "why you're stuck" paragraph
const TRY = (k) => [`you can't do one rep of step ${k} yet`, `you get 1 or 2 reps of step ${k}, then you're done`, `something hurts or feels tight when you try step ${k}`, `you can do step ${k}, but it looks sloppy`];
const LONG = ["you've been stuck for a few weeks", "you've been stuck for 1 to 3 months", "you've been stuck for more than 3 months", "you've been stuck so long you've lost count"];
// How they decide what to do (question 3): closes the paragraph. This is the "no structure" part.
const DECIDE = [
  "And when you pick what to do by how you feel that day, nothing builds on anything. Random training gets random results.",
  "And copying tutorials shows you the move, but not how much, how often or when to move up. So every week starts from zero.",
  "And trying the skill over and over is a test, not a plan. Nothing in it builds the strength for the next step.",
  "You already follow a plan, which is good. But if you're still stuck, it isn't built for this step.",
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

const low = (dose) => dose.split("–")[0];
const cant = () => picks[3] === 0; // "I can't do even one rep"
// "Add a little each week until you hit 5–10 reps." / "...until you get your very first muscle-up."
const upTo = (t) => t.dose === "1" && t.unit.startsWith("your") ? `Keep at it until you get ${t.unit}.` : `Add a little each week until you hit ${t.dose} ${t.unit}.`;

// The 4 reasons. Each returns the title, the reason, the first next step and the workout for their step.
const RESULTS = {
  jump: (s, k, cur, prev) => ({
    title: k > 1 ? `The jump to step ${k} is too big.` : "Step 1 is a big jump right now.",
    problem: k > 1
      ? `That doesn't mean you're weak. The jump from step ${k - 1} to step ${k} is bigger than it looks, and trying the hard one over and over won't build the strength to get there.`
      : "That doesn't mean you're weak. Step 1 already asks a lot of your body, and trying it over and over won't build the strength to get there.",
    first: k > 1 ? `Go back to step ${k - 1} and own it with the workout above.` : "Do less, do it well, and add a little every week.",
    work: k > 1
      ? [prev.name, `3 sets of ${prev.dose} ${prev.unit}`, "2 days a week", `End each session with 3 fresh tries at step ${k}.`]
      : [cur.name, "3 sets of as much as you can with good form", "2 days a week", upTo(cur)],
  }),
  testing: (s, k, cur, prev) => {
    const t = cant() && prev ? prev : cur;
    return {
      title: "You're testing, not training.",
      problem: `When you try step ${k} until you fail, you're testing what you can do. You're not building anything new. Every failed rep tires you out and teaches your body the sloppy version.`,
      first: "Stop maxing it. Do clean sets, and stop before the move falls apart.",
      work: [t.name, "3 sets of good reps only. Stop each set before it gets sloppy.", "2 days a week", t === cur ? upTo(cur) : `When all 3 sets feel easy, try step ${k}.`],
    };
  },
  body: (s, k, cur, prev) => {
    const area = AREA[s.id], t = prev || cur;
    return {
      title: `Your ${area} aren't ready yet.`,
      problem: `Your muscles get strong faster than your ${area} do. When you push through it, you end up taking days off, and every break puts you back where you started.`,
      first: `Go lighter, with a day off in between, and let your ${area} catch up.`,
      work: [t.name, `3 sets of ${low(t.dose)} ${t.unit}`, "2 days a week, with a day off in between", `Warm up your ${area} for 5 minutes first. Sharp pain? Stop and get it checked.`],
    };
  },
  plan: (s, k, cur, prev) => {
    const t = prev || cur;
    return {
      title: `You don't have a plan for step ${k}.`,
      problem: "Nobody told you how many sets, how often, or when you're ready for the next one. So you guess, and guessing is what keeps you stuck.",
      first: "Do the workout above. The same one, every session, not something new.",
      work: [t.name, prev || !cant() ? `3 sets of ${t.dose} ${t.unit}` : "3 sets of as much as you can with good form", "2 days a week",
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
      setTimeout(() => { if (qi < LAST) { qi++; question(); } else score(); }, reduce ? 0 : 180);
    };
    return b;
  }));
  el("q-back").hidden = qi === 0;
  show("quiz");
}

function score() {
  const t = { jump: 0, testing: 0, body: 0, plan: 0 };
  for (const i of POINTS) for (const [k, v] of Object.entries(QUESTIONS[i].a()[picks[i]][1])) t[k] += v;
  const first = Object.keys(QUESTIONS[TIE].a()[picks[TIE]][1])[0];
  key = Object.keys(t).reduce((best, k) => (t[k] > t[best] || (t[k] === t[best] && k === first) ? k : best), first);
  try { localStorage.setItem("h2b-stuck", JSON.stringify({ skill: skill().id, step: stuckAt(), key, picks, at: Date.now() })); } catch {}
  fill();
  show("save");
}

function fill() {
  const s = skill(), k = stuckAt(), n = s.steps.length, cur = s.steps[k - 1], prev = s.steps[k - 2];
  const r = RESULTS[key](s, k, cur, prev);
  el("r-where").textContent = `${s.name} · stuck on step ${k}`;
  el("r-title").textContent = r.title;
  el("r-problem").textContent = `You told me ${TRY(k)[picks[3]]}, and ${LONG[picks[5]]}. ${r.problem} ${DECIDE[picks[2]]}`;
  [el("r-do").textContent, el("r-much").textContent, el("r-often").textContent, el("r-then").textContent] = r.work;
  el("r-first").textContent = r.first;

  el("b-step").textContent = k < n ? `Step ${k + 1} needs a new one. So does every step after it.` : `Every skill after it needs its own plan too.`;
  el("b-now").textContent = `This workout gets you past step ${k}.`;
  el("bridge-you").replaceChildren("\u201C" + PULL[picks[5]] + ". ", Object.assign(document.createElement("strong"), { textContent: picks[2] === 3 ? "The wrong plan won't change that." : "Random training won't change that." }), "\u201D");
  el("fix-you").textContent = STALL[picks[4]] ?? "";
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
