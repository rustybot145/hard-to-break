// Emails for the free "Stuck on a step?" quiz (/stuck). Used by api/lead.js when source = "quiz".
// The quiz's answers come in as picks (6 numbers, 0-3) and result (jump | testing | body | plan).
// Same result copy as public/stuck.js: change one, change the other (test-quiz-emails.js checks the titles match).
// 3 plain-text emails from Josh, no price (the landing page does that):
//   now:      your result: your problem, why it keeps happening, your structure, do this
//   +1 day:   did you train yet? (consistency, the structure is mine)
//   +2 days:  you can't make it up as you go (structure), last one
// ALL COPY IS A DRAFT IN JOSH'S NAME (needs his OK).
const SITE = "https://www.hardtobreakprogram.com";
const BUY = `${SITE}/`; // the live landing page (Josh's video, then the $68)
const DAY = 864e5;
// Same copy as public/stuck.js. A structure = 4 things: what to do, how much, how often, when to move up.
const WELL = "The last step you can do well";
const SAME = "2 days a week. The same days every week.";
const RESULTS = {
  jump: (p) => ({
    title: "The next step is too big a jump.",
    problem: ["You keep trying the hard step.", "But you haven't built the strength for it yet.", "So you stay stuck."],
    first: "Go back to the last step you can do well.",
    work: [WELL, "3 sets of 5–10 reps (or hold for 15–30 seconds)", SAME, "When all 3 sets feel easy, try the next step."],
  }),
  testing: (p) => ({
    title: "You're testing, not training.",
    problem: ["You try the step until you fail.", "That only shows what you can do today.", "It doesn't make you stronger."],
    first: "Stop each set before your form gets sloppy.",
    work: p[2] === 0
      ? [WELL, "3 sets. Stop each set before it gets sloppy.", SAME, "When all 3 sets feel easy, try the next step."]
      : ["The step you're stuck on", "3 sets. Stop each set before it gets sloppy.", SAME, "Add a little each week. Move up when it feels easy."],
  }),
  body: (p) => ({
    title: "Your joints aren't ready yet.",
    problem: ["Your muscles got stronger.", "Your wrists, elbows and shoulders need more time.", "When you push through pain, you take days off. Then you start over."],
    first: "Go easier, and rest a day in between.",
    work: ["The last step you can do with no pain", "3 sets, on the easy side: 5 reps or 15-second holds", "2 days a week, with a rest day in between", "When it feels easy and nothing hurts. Sharp pain? Stop and get it checked."],
  }),
  plan: (p) => ({
    title: "You're guessing.",
    problem: ["No one told you how many sets.", "Or how often.", "Or when to move up.", "So you guess, and guessing keeps you stuck."],
    first: "Do the same workout every time. No new stuff.",
    work: [WELL, "3 sets of 5–10 reps (or hold for 15–30 seconds)", SAME, "When all 3 sets feel easy, try the next step."],
  }),
};

// Question 2: how they decide what to do
const DECIDE = [
  "You told me you do whatever you feel like that day. That's guessing.",
  "You told me you copy tutorials. A tutorial shows you the move. It doesn't tell you how much, how often or when to move up.",
  "You told me you just keep trying the skill. Trying isn't training.",
  "You told me you follow a plan. But it isn't working for this step. It's the wrong structure.",
];
// Question 6: how long they've been stuck
const LONG = [
  "A few weeks stuck turns into months fast.",
  "1 to 3 months stuck turns into a year fast.",
  "More than 3 months stuck turns into a year fast.",
  "That's how people lose count of how long they've been stuck.",
];
// Question 5: what they do when progress stalls
const STALL = ["find a new tutorial", "train harder, more days", "take a break and start over", "keep doing the same thing"];

const KEYS = Object.keys(RESULTS);
const bye = ["", "P.S. Reply stop and I won't email you again."];

// Returns null if the quiz answers aren't valid
function quizEmails(result, picks) {
  if (!KEYS.includes(result)) return null;
  if (!Array.isArray(picks) || picks.length !== 6 || !picks.every((n) => Number.isInteger(n) && n >= 0 && n <= 3)) return null;
  const r = RESULTS[result](picks), [what, much, often, up] = r.work;
  return [
    { subject: "why you're stuck", text: [
      "Hey, it's Josh.", "",
      "Here's your quiz result.", "",
      "YOUR PROBLEM",
      r.title, ...r.problem, "",
      "WHY IT KEEPS HAPPENING",
      picks[1] === 3 ? "You don't have the right structure." : "You don't have a structure.",
      DECIDE[picks[1]], "",
      "THE FIX: A STRUCTURE",
      "A structure tells you 4 things. Here's yours:",
      `What to do: ${what}`,
      `How much: ${much}`,
      `How often: ${often}`,
      `When to move up: ${up}`, "",
      "DO THIS",
      `1. ${r.first}`,
      "2. Do it on the same days every week. Don't skip. Don't switch it up.",
      "3. Get a structure for every step, not just this one.", "",
      "Number 3 is the hard part. Building it yourself means guessing again.", "",
      `I already built it, for every step of every skill: ${BUY}`, "",
      "Talk soon,", "Josh", ...bye] },
    { at: DAY, subject: "did you train yet?", text: [
      "Hey, it's Josh.", "",
      "Quick check: did you do your workout yet?", "",
      "If you did, nice. Do it again on your next day. Same days every week. That's how a structure works.", "",
      `If you didn't, that's normal. Without a structure, it's easy to skip it, or to do something random. ${LONG[picks[5]]}`, "",
      "Hard 2 Break is the structure. What to do, how much, how often and when to move up. For every step of every skill. I've already done the skills, so you don't have to guess.", "",
      BUY, "",
      "Already joined? Ignore this one.", "",
      "Josh", ...bye] },
    { at: 2 * DAY, subject: "you can't make it up as you go", text: [
      "Hey, it's Josh.", "",
      `You told me that when you don't see progress, you ${STALL[picks[4]]}. Most people do that. It feels like progress. It isn't.`, "",
      "You can't make it up as you go and get past a step. Nobody can. You need a structure.", "",
      "You can build it yourself. That's years of guessing.", "Or you can use mine. Every step is already laid out.", "",
      BUY, "",
      "That's my last email about it. Already joined? Ignore this one.", "",
      "Josh", ...bye] },
  ];
}

module.exports = { quizEmails, RESULTS, KEYS };
