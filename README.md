# Hard 2 Break

Everything online at **https://www.hardtobreakprogram.com** for Josh Heald's **Hard to Break Program** ([@trainerjosh](https://www.instagram.com/trainerjosh/)), a $68 calisthenics program on Whop. One repo, one Vercel project. Built by Truepoint Digital.

| Path | What it is | Whop plan |
|---|---|---|
| `/` | Main sales page (2 free gifts for the next 30 buyers) | `plan_260bpocwoYkFm` |
| `/stretch` | Sales page for people coming from the free guide (+ stretch routines, blue) | `plan_QEyMeXVQDgVlu` |
| `/bonus` | Sales page with the 2 bonuses, linked from the waitlist emails and stories (purple) | `plan_260bpocwoYkFm` |
| `/guide` | The original free step-by-step guide as it was on Dec 5 (commit 815b5f1): each skill's steps with Back/Next, the PDF, the /stretch offer on the finish screen. No Yes/No, no how-it-works or sales video, no email form. Put back Dec 23 (Ben). api/lead.js still accepts the old guide form but nothing posts to it. | |
| `/quiz` | The free "Stuck on a step?" quiz (public/quiz.html, with stuck.css and stuck.js). New link Dec 23. `/free` is the same quiz with no email step (for the email list). | |
| `/builder`, `/gear`, `/recovery` | Tools embedded in the Whop program (Workout Builder, Recommended Gear, Stretch Routines). Only whop.com may frame them | |
| `/terms`, `/privacy` | Terms of Use and Privacy Policy | |

Old links still work: `/waitlist` → `/`, `/offer` → `/guide`, `/stuck` → `/quiz`, `hard-to-break.vercel.app` → the domain.

## Files

```
public/
  index.html, stretch.html, bonus.html   the three sales pages (same layout; home.css adds the blue/purple versions)
  styles.css, home.css, app.js           sales page styles, sticky buy bar, scroll reveals, value-stack animation
  vsl.js                                 Josh's video player (sound if allowed, else muted + "Tap for sound"; keyboard: Enter/Space)
  inapp.js                               in-app browser fixes (TikTok/Instagram)
  whop-pixel.js, page-track.js           Whop pixel + each sales page's own view/checkout events
  guide.html, guide.js, guide.css, guide-data.js   the free guide (/guide); pdf.mjs rebuilds its PDFs
  quiz.html, stuck.css, stuck.js        the free quiz (/quiz, and /free with no email step)
  track.js, t.js                         pixel/event helper (window.h2b) and first-party tracking (/api/t)
  pdf/                                   the free guide's PDFs
  builder.*, gear.*, recovery.*          Whop tools
  clips/                                 demo clips for the Whop tools (m*- lessons, dw-/r- stretch)
  media/                                 logo (logo-sm.png for the quiz bar), icon, sales video, Michael's video + captions (.vtt), Ben's clip
serve.py       local preview with byte ranges and clean URLs: python3 serve.py 4350
vercel.json    clean URLs, redirects, strict CSP + security headers; media/clips/gear/recovery/pdf cached 1 week
api/           lead.js (quiz -> Resend list), whop.js (buyers off the list), t.js + events.js (tracking), _quiz.js, _store.js
scripts/       whop-setup.sh (one-time webhook setup), whop-backfill.js (past buyers)
test-lead.js, test-whop.js   run with node, no network
```

No build step and no dependencies. Plain HTML, CSS and JS, plus small Vercel functions in api/.
Media is cached for a week: when you replace a file in media/ or clips/, bump its `?v=` in the HTML (or give it a new name).
Secrets live only in Vercel env vars and the Mac Keychain (resend-api-key, whop-api-key-josh), never in this repo.

## Accessibility
Checked with axe-core (WCAG 2.1 AA + best practice) at phone and laptop sizes on every sales page, the legal pages and every quiz screen (Dec 22: clean). Michael's video has captions (media/michael-testimonial.vtt); Josh's sales video has captions burned in. Every page links to Terms and Privacy; Terms has an accessibility contact. Keep it that way:
- White text on a colored button needs 4.5:1 contrast (the blue is `#106dff`, the purple `#904bff` for that reason).
- One `h1` per screen, every control reachable by keyboard with a visible `:focus-visible` ring, motion off under `prefers-reduced-motion`.

## Rules
- Nothing ships in Josh's name without his OK. Refund line stays "All sales are final". No fake urgency or reference prices (agreement §9).
- Don't call anything "AI" unless it calls a model (the Workout Builder doesn't).

## Free quiz: "Stuck on a step?" (/quiz)
6 broad questions → email (or skip) → why you're stuck + workout + 3 next steps → live landing page.
Emails: `POST /api/lead {email, source: "quiz", consent, result, picks}` saves the contact to the Resend "Hard 2 Break email list", tagged h2b_source/h2b_result/h2b_lead_at. **No emails are sent** (Ben, Dec 22) unless `RESEND_QUIZ_SEND=on` and `RESEND_FROM` are set; then the 3 emails in `api/_quiz.js` go out. Result titles must match `public/stuck.js`, and `node test-lead.js` checks this.
Env (Vercel): `RESEND_API_KEY`, `RESEND_QUIZ_SEGMENT_ID` (set).
Test: `node test-lead.js` (fake Resend, no emails sent).

### Quiz offer, video results and tracking (Dec 22)
- **The quiz (/quiz) ends like Wyatt's Hockey IQ test.**
  - The last screen is "There are 2 ways to fix it":
    - 1. Build your own plan (dimmed).
    - 2. Use Josh's proven structure (lit up): its benefits, 🎁 Free gift #1 Stretch routines, 🎁 Free gift #2 Bonus video module, Ben's muscle-up clip and quote, and Michael's quote.
  - Then "Want to see what's inside?" and the glowing button to the live landing page, where the price, the checkout and the 2 gifts are.
  - The in-quiz checkout screen was dropped (Ben, Dec 22). It's in git history (f08491c) if wanted back.
- **The waitlist bonus is on the main sales page.** It covers the Stretch routines and the Bonus video module. Every buy link on `/` and in the quiz goes to `plan_260bpocwoYkFm` (Hard 2 Break + Bonus Material).
- **Tracking (`public/track.js`)** sends each event to the Whop pixel and the Meta pixel. On localhost it only logs to the console and `h2b.log`; add `?debug` on the live site to see the log there.
  - **Turn Meta on:** put the pixel ID in `META_PIXEL_ID` at the top of track.js. The CSP in vercel.json already allows Meta.
  - **Quiz events:** quiz_view, quiz_start, quiz_answer (q, a), quiz_complete (result), quiz_email (Lead), quiz_skip_email, quiz_screen_<name> (offer = ViewContent), quiz_proof_video, quiz_see_more, quiz_video_play/10/25/50/75, quiz_offer_shown, checkout_quiz (InitiateCheckout, $68), quiz_to_sales_page.
  - **Sales page events:** view_sales_page (ViewContent), checkout_sales_page (InitiateCheckout), video_25/50/75/100.
  - **UTM and fbclid** are kept for the visit and added to every event. The UTM tags are also added to the Whop checkout links.

## Buyers come off the email list (Whop webhook)

`POST /api/whop` gets Whop's `payment.succeeded` webhook. It checks the signature (WHOP_WEBHOOK_SECRET), then in Resend tags the buyer `h2b_buyer_at` and takes them off the "Hard 2 Break email list" (RESEND_QUIZ_SEGMENT_ID). People who were never in Resend aren't added. Only an exact email match works.
Setup (once): `zsh scripts/whop-setup.sh` asks for Josh's Whop API key, creates the webhook, puts its secret in Vercel and runs `scripts/whop-backfill.js` (past buyers). Tests: `node test-whop.js`.
