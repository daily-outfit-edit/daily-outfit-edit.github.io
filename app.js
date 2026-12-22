// Static outfit pages. /<account>/?look=N shows one look; /<account>/ lists all, newest first.
// Data lives in /data.json — the daily generator only appends to it and adds images.
(function () {
  const SOFT = "#5f544b";
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const account = location.pathname.split("/").filter(Boolean)[0]?.toLowerCase();
  const root = document.getElementById("app");
  const footer = `<p class="foot">as an amazon associate i earn from qualifying purchases.<br>images are ai-generated outfit ideas.</p>`;

  fetch("/data.json?v=" + Date.now()).then((r) => r.json()).then((DATA) => {
    const acct = DATA[account];
    if (!acct) { root.innerHTML = `<h1 class="name">not found</h1>`; return; }
    document.body.style.background = acct.bg || "#c9b9a7";
    const base = `/${account}/`;
    const render = () => {
      const n = Number(new URLSearchParams(location.search).get("look"));
      const o = Number.isInteger(n) && n > 0 ? acct.outfits[n - 1] : null;
      if (!o) {
        document.title = `${acct.name} · ${acct.tagline}`;
        const cards = acct.outfits.map((x, i) => ({ x, i })).reverse().map(({ x, i }) =>
          `<a class="tile" href="${base}?look=${i + 1}"><img src="${esc(x.img)}" alt="${esc(x.title)}" loading="lazy"><span>look ${pad(i + 1)} — ${esc(x.title)}</span></a>`).join("");
        root.innerHTML = `<h1 class="name">${esc(acct.name)}</h1><p class="tagline">${esc(acct.tagline)} ✦ tap a look</p><div class="grid">${cards}</div>${footer}`;
      } else {
        document.title = `look ${pad(n)} · ${o.title}`;
        const items = o.items.map((it, i) =>
          `<li><a class="piece" href="${esc(it.url)}" target="_blank" rel="sponsored noopener noreferrer"><span class="num">${pad(i + 1)}</span><span class="lbl">${esc(it.label)}</span><span class="shop">shop →</span></a></li>`).join("");
        const prev = n > 1 ? `<a href="${base}?look=${n - 1}">← look ${pad(n - 1)}</a>` : "<span></span>";
        const next = n < acct.outfits.length ? `<a href="${base}?look=${n + 1}">look ${pad(n + 1)} →</a>` : "<span></span>";
        root.innerHTML = `<div class="top"><a href="${base}">← all looks</a><span>${esc(acct.name)}</span></div>
          <h1 class="kicker">look ${pad(n)}</h1><h2 class="title">${esc(o.title)}</h2>
          <img class="hero" src="${esc(o.img)}" alt="${esc(o.title)}">
          <p class="kicker mt">the pieces</p><ol class="pieces">${items}</ol>
          <div class="nav">${prev}${next}</div>${footer}`;
      }
      window.scrollTo(0, 0);
    };
    render();
  }).catch(() => { root.innerHTML = `<p class="tagline">couldn't load looks — refresh</p>`; });
})();
