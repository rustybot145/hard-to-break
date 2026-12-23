// One tracker for the sales pages and the quiz: every event goes to the Whop pixel and the Meta pixel.
//   h2b.track("quiz_start")                                  -> Whop event "quiz_start" + Meta custom event "quiz_start"
//   h2b.track("quiz_email", data, "Lead")                    -> also Meta's standard "Lead" event (ads can optimize for it)
// Meta standard events used: PageView (every page), ViewContent (sales page, quiz offer), Lead (quiz email),
// InitiateCheckout (any buy click). The purchase itself happens on Whop's checkout, which Whop records on its own.
// Off the live domain nothing is sent: events are only logged to the console and to window.h2b.log, so local tests
// never land in Josh's numbers. Add ?debug to a live URL to see the same log there.
(function () {
  // Josh's Meta pixel ID (Meta Events Manager > Data sources > the pixel > its ID, digits only). Empty = Meta stays off.
  const META_PIXEL_ID = "";

  const LIVE = /(^|\.)hardtobreakprogram\.com$/.test(location.hostname);
  const DEBUG = !LIVE || /[?&]debug\b/.test(location.search);
  const META = LIVE && /^\d{6,20}$/.test(META_PIXEL_ID);

  // Where the visit came from (ad, story link, DM): kept for the whole visit and added to every event and checkout link.
  const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"];
  let src = {};
  try { src = JSON.parse(sessionStorage.getItem("h2b-src") || "{}"); } catch {}
  const q = new URLSearchParams(location.search);
  if (KEYS.some((k) => q.has(k))) { src = {}; KEYS.forEach((k) => q.get(k) && (src[k] = q.get(k).slice(0, 120))); }
  try { sessionStorage.setItem("h2b-src", JSON.stringify(src)); } catch {}

  // Whop pixel: the sales pages load whop-pixel.js themselves; any other page (the quiz) gets it here, live only.
  if (LIVE && !window.whop) { const s = document.createElement("script"); s.src = "whop-pixel.js"; document.head.append(s); }

  // Meta pixel: Meta's standard loader, kept in this file because the site's CSP allows no inline scripts.
  if (META) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", META_PIXEL_ID);
    fbq("track", "PageView");
  }

  // the same moment under the Whop pixel's own standard names, so Whop's dashboard funnel fills in too
  const WHOP_STD = { ViewContent: "view_content", InitiateCheckout: "initiate_checkout", Lead: "lead" };
  const log = [];
  const page = location.pathname.replace(/\/$/, "") || "/";
  function track(name, data, standard) {
    const d = Object.assign({ page }, src, data || {});
    log.push({ t: Date.now(), name, standard: standard || null, data: d });
    if (DEBUG) console.info("[track]", name, standard ? "(Meta " + standard + ")" : "", d);
    if (!LIVE) return;
    try { window.hlTrack && hlTrack("step", Object.assign({ name }, d)); } catch {} // first-party funnel log (t.js -> /api/t)
    try { window.whop && whop.track(name, d); if (standard && WHOP_STD[standard]) whop.track(WHOP_STD[standard], d); } catch {}
    if (META) try {
      if (standard) fbq("track", standard, d, { eventID: name + "-" + Date.now() });
      fbq("trackCustom", name, d);
    } catch {}
  }
  // Checkout links carry the visit's source to Whop, so Whop's own sales report shows which ad or link sold.
  function checkout(href) {
    try { const u = new URL(href); Object.entries(src).forEach(([k, v]) => k !== "fbclid" && u.searchParams.set(k, v)); return u.href; }
    catch { return href; }
  }
  window.h2b = { track, checkout, log, live: LIVE };
})();
