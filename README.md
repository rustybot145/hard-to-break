# Hard 2 Break

Everything online at **https://www.hardtobreakprogram.com** for Josh Heald's **Hard to Break Program** ([@trainerjosh](https://www.instagram.com/trainerjosh/)), a $68 calisthenics program on Whop. One repo, one Vercel project. Built by Truepoint Digital.

| Path | What it is | Whop plan |
|---|---|---|
| `/` | Main sales page | `plan_G1ImiXXj5pKK3` |
| `/stretch` | Sales page for people coming from the free guide (+ stretch routines, blue) | `plan_QEyMeXVQDgVlu` |
| `/bonus` | Sales page with the 2 bonuses, linked from the waitlist emails and stories (purple) | `plan_260bpocwoYkFm` |
| `/guide` | Free step-by-step guide (handstand, front lever, muscle-up, from his public reels only). No popup or promo video: it reads as completely free. The finish screen has the PDF, the program offer (→ `/stretch`) and an optional review link (Whop free product page) | |
| `/builder`, `/gear`, `/recovery` | Tools embedded in the Whop program (Workout Builder, Recommended Gear, Stretch Routines). Only whop.com may frame them | |
| `/terms`, `/privacy` | Terms of Use and Privacy Policy | |

Old links still work: `/waitlist` → `/`, `/offer` → `/guide`, `hard-to-break.vercel.app` → the domain.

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

## Free quiz: "Stuck on a step?" (/stuck)
6 broad questions → email (or skip) → why you're stuck + workout + 3 next steps → live landing page.
Emails: `POST /api/lead {email, source: "quiz", result, picks}` saves the Resend contact and sends 3 plain-text emails (now, +1 day, +2 days). The copy is in `api/_quiz.js`. Result titles must match `public/stuck.js`, and `node test-lead.js` checks this.
Env (Vercel): `RESEND_API_KEY`, `RESEND_FROM` (both needed; the API returns 503 without them), optional `RESEND_QUIZ_SEGMENT_ID` (quiz leads list, falls back to `RESEND_SEGMENT_ID`).
Test: `node test-lead.js` (fake Resend, no emails sent).
