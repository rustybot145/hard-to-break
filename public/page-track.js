// Sales pages (/; /bonus and /stretch now redirect to /): the visit and each buy click, through track.js (Whop pixel + Meta pixel).
// <body data-track="sales_page" data-plan="plan_..."> names the page and its Whop plan, so each page's sales stay separate.
// Events: view_<track> (+ ViewContent), checkout_<track> (+ InitiateCheckout, $68), video_25/50/75/100 on Josh's video.
document.addEventListener("DOMContentLoaded", () => {
  const { track: name, plan } = document.body.dataset;
  const t = (...a) => window.h2b && h2b.track(...a);
  const price = { value: 68, currency: "USD", variant_id: plan, content_ids: [plan], content_type: "product" };
  t(`view_${name}`, price, "ViewContent");
  document.querySelectorAll('a[href^="https://whop.com/checkout/"]').forEach((a) => {
    if (window.h2b) a.href = h2b.checkout(a.href); // the ad or link that brought them rides along to Whop
    a.addEventListener("click", () => t(`checkout_${name}`, price, "InitiateCheckout"));
  });
  // how much of Josh's video they watch with sound on (the muted autoplay preview doesn't count)
  const v = document.querySelector("video[data-vsl]"), hit = new Set();
  v?.addEventListener("timeupdate", () => {
    if (!v.duration || v.muted) return;
    for (const p of [25, 50, 75, 100]) if (!hit.has(p) && v.currentTime / v.duration >= p / 100 - 0.01) { hit.add(p); t(`video_${p}`, { video: "promo" }); }
  });
});
