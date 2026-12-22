// Emails for the free "Stuck on a step?" quiz (/stuck). Used by api/lead.js when source = "quiz".
// The quiz's answers come in as picks (6 numbers, 0-3) and result (jump | testing | body | plan).
// Same result copy as public/stuck.js: change one, change the other (test-quiz-emails.js checks the titles match).
// 3 plain-text emails from Josh, no price (the landing page does that):
//   now:      your result: your problem, why you're stuck, what you need to do
//   +1 day:   did you train yet? (consistency, the structure is mine)
//   +2 days:  you can't make it up as you go (structure), last one
// ALL COPY IS A DRAFT IN JOSH'S NAME (needs his OK).
const SITE = "https://www.hardtobreakprogram.com";
const BUY = `${SITE}/`; // the live landing page (Josh's video, then the $68)
const DAY = 864e5;
// Same copy as public/stuck.js.
const RESULTS = {
  jump: (p) => ({
    title: "The next step is too big a jump.",
    problem: ["You keep trying the hard step.", "But you haven't built the strength for it yet.", "So you stay stuck."],
    first: "Go back to the last step you can do well. Get strong there before you try the hard one again.",
  }),
  testing: (p) => ({
    title: "You're testing, not training.",
    problem: ["You try the step until you fail.", "That only shows what you can do today.", "It doesn't make you stronger."],
    first: "Stop trying the step until you fail. Do clean reps, and stop before your form gets sloppy.",
  }),
  body: (p) => ({
    title: "Your joints aren't ready yet.",
    problem: ["Your muscles got stronger.", "Your wrists, elbows and shoulders need more time.", "When you push through pain, you take days off. Then you start over."],
    first: "Go easier, and rest a day in between. Let your joints catch up. Sharp pain? Stop and get it checked.",
  }),
  plan: (p) => ({
    title: "You're guessing.",
    problem: ["No one told you how many sets.", "Or how often.", "Or when to move up.", "So you guess, and guessing keeps you stuck."],
    first: "Pick one workout and do it every time. Stop switching to new stuff.",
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
  const r = RESULTS[result](picks);
  return [
    { subject: "why you're stuck", text: [
      "Hey, it's Josh.", "",
      "Here's your quiz result.", "",
      "YOUR PROBLEM",
      r.title, "",
      "WHY YOU'RE STUCK",
      [...r.problem, picks[1] === 3 ? "And you don't have the right structure." : "And you don't have a structure.", DECIDE[picks[1]]].join(" "), "",
      "WHAT YOU NEED TO DO",
      `1. ${r.first}`,
      "2. Stay consistent. Same days every week. Don't skip. Don't switch it up.",
      "3. Follow a structure. It tells you what to do, how much, how often and when to move up, for every step.", "",
      "Number 3 is the hard part. Building it yourself means guessing again.", "",
      `I already built it, for every step of every skill: ${BUY}`, "",
      "Talk soon,", "Josh", ...bye] },
    { at: DAY, subject: "did you start yet?", text: [
      "Hey, it's Josh.", "",
      "Quick check: did you start on number 1 yet?", "",
      "If you did, nice. Keep going on the same days every week. That's number 2: stay consistent.", "",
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
