// Emails for the free "Stuck on a step?" quiz (/stuck). Used by api/lead.js when source = "quiz".
// The quiz's answers come in as picks (6 numbers, 0-3) and result (jump | testing | body | plan).
// Same result copy as public/stuck.js: change one, change the other (test-quiz-emails.js checks the titles match).
// 3 plain-text emails from Josh, no price (the landing page does that):
//   now:      your result: why you're stuck + your workout + your 3 next steps
//   +1 day:   did you train yet? (consistency)
//   +2 days:  you can't make it up as you go (structure), last one
// ALL COPY IS A DRAFT IN JOSH'S NAME (needs his OK).
const SITE = "https://www.hardtobreakprogram.com";
const BUY = `${SITE}/`; // the live landing page (Josh's video, then the $68)
const DAY = 864e5;
const LAST_CLEAN = "the last step you can do cleanly";

const RESULTS = {
  jump: (p) => ({
    title: "The jump to your next step is too big.",
    why: "That doesn't mean you're weak. The jump between two steps is bigger than it looks, and trying the hard one over and over won't build the strength to get there.",
    first: "Go back to the last step you can do cleanly and own it.",
    work: [LAST_CLEAN, "3 sets of 5–10 good reps (or 15–30 second holds)", "2 days a week", "End each session with 3 fresh tries at the step you're stuck on."],
  }),
  testing: (p) => ({
    title: "You're testing, not training.",
    why: "When you try the step until you fail, you're testing what you can do. You're not building anything new. Every failed rep tires you out and teaches your body the sloppy version.",
    first: "Stop maxing it. Do clean sets, and stop before the move falls apart.",
    work: p[2] === 0
      ? [LAST_CLEAN, "3 sets of good reps only. Stop each set before it gets sloppy.", "2 days a week", "When all 3 sets feel easy, try your next step again."]
      : ["the step you're stuck on", "3 sets of good reps only. Stop each set before it gets sloppy.", "2 days a week", "Add a little each week."],
  }),
  body: (p) => ({
    title: "Your joints aren't ready yet.",
    why: "Your muscles get strong faster than your wrists, elbows and shoulders do. When you push through it, you end up taking days off, and every break puts you back where you started.",
    first: "Go lighter, with a day off in between, and let your joints catch up.",
    work: ["the last step you can do without pain", "3 sets at the easy end: 5 reps or 15-second holds", "2 days a week, with a day off in between", "Warm up the sore spot for 5 minutes first. Sharp pain? Stop and get it checked."],
  }),
  plan: (p) => ({
    title: "You don't have a plan.",
    why: "Nobody told you how many sets, how often, or when you're ready for the next step. So you guess, and guessing is what keeps you stuck.",
    first: "Do the workout above. The same one, every session, not something new.",
    work: [LAST_CLEAN, "3 sets of 5–10 reps (or 15–30 second holds)", "The same 2 days every week", "When all 3 sets feel easy, try your next step."],
  }),
};

// Question 2: how they decide what to do
const DECIDE = [
  "And when you pick what to do by how you feel that day, nothing builds on anything. Random training gets random results.",
  "And copying tutorials shows you the move, but not how much, how often or when to move up. So every week starts from zero.",
  "And trying the skill over and over is a test, not a plan. Nothing in it builds the strength for the next step.",
  "You already follow a plan, which is good. But if you're still stuck, it isn't built for this step.",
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
  const r = RESULTS[result](picks), [doIt, much, often, then] = r.work;
  return [
    { subject: "why you're stuck", text: [
      "Hey, it's Josh.", "",
      "Here's your quiz result.", "",
      r.title.toUpperCase(), "",
      `${r.why} ${DECIDE[picks[1]]}`, "",
      "YOUR WORKOUT",
      `Do: ${doIt}`,
      `How much: ${much}`,
      `How often: ${often}`,
      `Then: ${then}`, "",
      "YOUR 3 NEXT STEPS",
      `1. ${r.first}`,
      "2. Stay consistent. Same days every week, for weeks, not days. Don't skip it and don't switch it up.",
      "3. Follow a structured plan. One that tells you what to do, how much and when you're ready for the next step.", "",
      "Number 3 is the one most people skip. It's also why they stay stuck.", "",
      `Want that plan already built for you, for every step of every skill? Here's how: ${BUY}`, "",
      "Talk soon,", "Josh", ...bye] },
    { at: DAY, subject: "did you train yet?", text: [
      "Hey, it's Josh.", "",
      "Quick check: did you do your workout yet?", "",
      "If you did, nice. Do it again on your next training day, and keep the same 2 days every week. That's step 2: stay consistent.", "",
      `If you didn't, that's normal. Without a plan telling you what to do, it's easy to skip it, or to do something random instead. ${LONG[picks[5]]}`, "",
      "Hard 2 Break is the plan. It tells you what to do every session, how much, and when you're ready to move up. Every step, every skill, with my video for every move.", "",
      BUY, "",
      "Already joined? Ignore this one.", "",
      "Josh", ...bye] },
    { at: 2 * DAY, subject: "you can't make it up as you go", text: [
      "Hey, it's Josh.", "",
      `You told me that when you don't see progress, you ${STALL[picks[4]]}. Most people do that. It feels like progress. It isn't.`, "",
      "You can't make it up as you go and expect to get past a step. Nobody can. You need the same plan, on the same days, a little harder every week.", "",
      "That's exactly what Hard 2 Break is.", "",
      BUY, "",
      "That's my last email about it. Already joined? Ignore this one.", "",
      "Josh", ...bye] },
  ];
}

module.exports = { quizEmails, RESULTS, KEYS };
