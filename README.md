# Hard 2 Break

Everything online at **https://www.hardtobreakprogram.com** for Josh Heald's **Hard to Break Program** ([@trainerjosh](https://www.instagram.com/trainerjosh/)), a $68 calisthenics program on Whop. One repo, one Vercel project. Built by Truepoint Digital.

| Path | What it is | Whop plan |
|---|---|---|
| `/` | Main sales page | `plan_G1ImiXXj5pKK3` |
| `/stretch` | Sales page for people coming from the free guide (+ stretch routines, blue) | `plan_QEyMeXVQDgVlu` |
| `/bonus` | Sales page with the 2 bonuses, linked from the waitlist emails and stories (purple) | `plan_260bpocwoYkFm` |
| `/guide` | The free product: the "Stuck on a step?" quiz (public/guide.html, with stuck.css and stuck.js). ManyChat sends people here. The old step-by-step guide page was replaced on Dec 22; it is in git history. | |
| `/builder`, `/gear`, `/recovery` | Tools embedded in the Whop program (Workout Builder, Recommended Gear, Stretch Routines). Only whop.com may frame them | |
| `/terms`, `/privacy` | Terms of Use and Privacy Policy | |

Old links still work: `/waitlist` → `/`, `/offer` → `/guide`, `/stuck` → `/guide`, `hard-to-break.vercel.app` → the domain.

## Files

```
public/
  index.html, stretch.html, bonus.html   the three sales pages (same layout; home.css adds the blue/purple versions)
  styles.css, home.css, app.js           sales page styles, sticky buy bar, scroll reveals, value-stack animation
  vsl.js                                 Josh's video player (sound if allowed, else muted + "Tap for sound"; keyboard: Enter/Space)
  inapp.js                               in-app browser fixes (TikTok/Instagram)
  whop-pixel.js, page-track.js           Whop pixel + each sales page's own view/checkout events
  guide.html/.js/.css, guide-data.js     free guide
  pdf/                                   free guide PDFs, one per skill (built by pdf.mjs)
  builder.*, gear.*, recovery.*          Whop tools
  clips/                                 demo clips (m*- lessons, g-* free guide from reels, dw-/r- stretch)
  media/                                 logo, icon, sales video (promo.mp4, no price)
pdf.mjs        rebuilds public/pdf/ from guide-data.js with headless Chrome. Run `node pdf.mjs` after any guide-data.js edit
serve.py       local preview with byte ranges and clean URLs: python3 serve.py 4350
vercel.json    clean URLs, redirects, strict CSP + security headers; t.whop.tw allowed for the pixel
```

No build step, no server code and no dependencies. Plain HTML, CSS and JS.

## Accessibility
Checked with axe-core (WCAG 2.2 AA) at phone and laptop sizes, including the guide finish screen and builder questions. Keep it that way:
- White text on a colored button needs 4.5:1 contrast (the blue is `#106dff`, the purple `#904bff` for that reason).
- One `h1` per screen, every control reachable by keyboard with a visible `:focus-visible` ring, motion off under `prefers-reduced-motion`.

## Rules
- Nothing ships in Josh's name without his OK. Refund line stays "All sales are final". No fake urgency or reference prices (agreement §9).
- The free guide uses only his public Instagram content, never the paid lessons.
- Don't call anything "AI" unless it calls a model (the Workout Builder doesn't).

## Free quiz: "Stuck on a step?" (/guide)
6 broad questions → email (or skip) → why you're stuck + workout + 3 next steps → live landing page.
Emails: `POST /api/lead {email, source: "quiz", result, picks}` saves the Resend contact and sends 3 plain-text emails (now, +1 day, +2 days). The copy is in `api/_quiz.js`. Result titles must match `public/stuck.js`, and `node test-lead.js` checks this.
Env (Vercel): `RESEND_API_KEY`, `RESEND_FROM` (both needed; the API returns 503 without them), optional `RESEND_QUIZ_SEGMENT_ID` (quiz leads list, falls back to `RESEND_SEGMENT_ID`).
Test: `node test-lead.js` (fake Resend, no emails sent).

### Quiz offer, video results and tracking (Dec 22)
- **/stuck ends like Wyatt's Hockey IQ test.**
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
