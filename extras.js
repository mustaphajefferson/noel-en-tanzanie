// ============================================================
//  Les éléments décoratifs : cachet tournant, ruban, guirlandes,
//  horloges, lexique, carte postale en pointillés, palmiers du bas.
// ============================================================
(() => {
  const C = window.CONFIG, D = window.DESSINS;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const echap = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  $$("[data-signature]").forEach(e => e.textContent = C.signature);
  $$("[data-maman]").forEach(e => e.textContent = C.maman);

  // ---------- cachet rond qui tourne ----------
  $("#badge").innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true">
    <defs><path id="cercle" d="M100 100 m-72 0 a72 72 0 1 1 144 0 a72 72 0 1 1 -144 0"/></defs>
    <circle cx="100" cy="100" r="88" class="badge-bord badge-fond"/><circle cx="100" cy="100" r="56" class="badge-bord"/>
    <g class="badge-rot"><text><textPath href="#cercle" textLength="448">KARIBU · NOËL ${C.annee} · TANZANIA · MAMA · </textPath></text></g>
    <g transform="translate(64 64) scale(.36)">${D.etoile().replace(/<\/?svg[^>]*>/g, "")}</g>
  </svg>`;
  $("#st-hibiscus").innerHTML = D.hibiscus();
  $$("[data-etoile]").forEach(e => e.innerHTML = D.etoile());

  // ---------- ruban défilant ----------
  const mots = ["Karibu Tanzania", "Joyeux Noël", "Krismasi Njema", "Bientôt réunis", "Hakuna matata", `Pour ${C.maman}`, "Sous les palmiers"];
  const bout = mots.map(m => `<span>${echap(m)}</span><i>${D.etoile()}</i>`).join("");
  $("#ruban").innerHTML = bout + bout;

  // ---------- guirlandes d'hibiscus ----------
  const feuille = `<svg class="feuille" viewBox="0 0 100 60" aria-hidden="true"><path filter="url(#encre-leger)" d="M4 30 C 30 2, 70 2, 96 30 C 70 58, 30 58, 4 30Z M10 30 L 88 30"/></svg>`;
  $$(".guirlande").forEach(g => {
    g.innerHTML = [0.6, 0.85, 1.15, 0.85, 0.6].map((t, i) =>
      `${i ? feuille : ""}<span class="fleur" style="--t:${t};--d:${i * 0.4}s">${D.hibiscus()}</span>`).join("") + feuille;
  });

  // ---------- horloges ----------
  function cadran(id) {
    const el = $(id);
    let ticks = "";
    for (let i = 0; i < 12; i++) {
      const a = i * 30 * Math.PI / 180, r1 = i % 3 ? 74 : 66;
      ticks += `M${100 + Math.sin(a) * r1} ${100 - Math.cos(a) * r1} L${100 + Math.sin(a) * 82} ${100 - Math.cos(a) * 82}`;
    }
    el.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><g filter="url(#encre-leger)">
      <circle cx="100" cy="100" r="92" class="c-bord"/><path class="c-ticks" d="${ticks}"/>
      <line class="c-h" x1="100" y1="100" x2="100" y2="56"/><line class="c-m" x1="100" y1="100" x2="100" y2="34"/>
      <circle cx="100" cy="100" r="6" class="c-centre"/></g>
      <g class="c-ciel" transform="translate(100 140) scale(.16) translate(-100 -100)"></g></svg>`;
    return el;
  }
  const horloges = [[cadran("#cadran-paris"), "Europe/Paris", "#heure-paris"], [cadran("#cadran-dar"), C.fuseau, "#heure-dar"]];
  function heures() {
    const now = new Date();
    horloges.forEach(([el, tz, lab]) => {
      const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(now).map(x => [x.type, +x.value]));
      const h = p.hour, m = p.minute;
      $(".c-h", el).setAttribute("transform", `rotate(${(h % 12) * 30 + m / 2} 100 100)`);
      $(".c-m", el).setAttribute("transform", `rotate(${m * 6} 100 100)`);
      const jour = h >= 6 && h < 19;
      const ciel = $(".c-ciel", el);
      if (ciel.dataset.jour !== String(jour)) {
        ciel.dataset.jour = jour;
        ciel.innerHTML = jour ? D.soleil({ graine: 3 }).replace(/<\/?svg[^>]*>/g, "")
          : `<path class="lune" d="M120 30 A 74 74 0 1 0 170 150 A 60 60 0 1 1 120 30Z"/>`;
      }
      $(lab).textContent = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} · ${jour ? "il fait jour" : "il fait nuit"}`;
    });
    // décalage horaire
    const off = (tz) => { const d = new Date(now.toLocaleString("en-US", { timeZone: tz })); return d.getTime(); };
    const diff = Math.round((off(C.fuseau) - off("Europe/Paris")) / 36e5);
    $("#decalage").textContent = `${diff >= 0 ? "+" : ""}${diff} h`;
  }
  heures();
  setInterval(heures, 15000);

  // ---------- lexique swahili ----------
  const lexique = [
    ["Karibu", "Bienvenue", "ka-ri-bou"],
    ["Mama", "Maman", "ma-ma"],
    ["Krismasi Njema", "Joyeux Noël", "kris-ma-si n'djé-ma"],
    ["Nakupenda", "Je t'aime", "na-kou-pen-da"],
    ["Asante sana", "Merci beaucoup", "a-san-té sa-na"],
    ["Pole pole", "Doucement, tranquille", "po-lé po-lé"],
    ["Lala salama", "Dors bien (fais dodo)", "la-la sa-la-ma"],
    ["Tutaonana", "À bientôt", "tou-ta-o-na-na"],
  ];
  $("#lexique").innerHTML = lexique.map(([sw, fr, pr], i) => `
    <button class="mot${i % 3 === 1 ? " corail" : ""}" style="--r:${((i * 53) % 7 - 3) * 0.7}deg" aria-label="${echap(sw)} : ${echap(fr)}">
      <span class="mot-in">
        <span class="mot-face"><span class="mono">N°${String(i + 1).padStart(2, "0")}</span><b>${echap(sw)}</b><span class="mono">swahili</span></span>
        <span class="mot-dos"><b>${echap(fr)}</b><span class="mono">« ${echap(pr)} »</span></span>
      </span>
    </button>`).join("");
  $$("#lexique .mot").forEach(b => b.onclick = () => b.classList.toggle("retourne"));

  // ---------- carte postale ----------
  $("#cp-message").textContent = C.cartePostale || "";
  $("#cp-timbre").innerHTML = `<span class="timbre ouvrable mini"><span class="timbre-int"><span class="mono timbre-pays">Tanzania</span><span class="timbre-motif">${D.hibiscus()}</span><span class="timbre-num">♥</span><span class="mono timbre-mois">Mama</span></span></span>`;

  // dessin en pointillés : on peint une scène en niveaux de gris, puis on la "pointille"
  function pointiller() {
    const cv = $("#pointilles"); if (!cv) return;
    const W = cv.width, H = cv.height;
    const scene = (svgPalm, x, y, w, rot) => {
      const clean = svgPalm.replace(/filter="url\([^)]*\)"/g, "").replace(/class="palme"/g, "").replace(/<svg /, '<svg width="600" height="700" ');
      const style = `<style>.tronc,.coco,.nervure,.foliole{fill:#000}.anneau{fill:none;stroke:#555;stroke-width:2}</style>`;
      return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${w / 600})">${clean.replace(/<svg[^>]*>/, "").replace("</svg>", "")}</g>`;
    };
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <style>.tronc,.coco,.nervure,.foliole{fill:#000}.anneau{fill:none;stroke:#444;stroke-width:3}</style>
      <defs>
        <linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8b8b8"/><stop offset=".7" stop-color="#fafafa"/></linearGradient>
        <linearGradient id="mer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#222"/><stop offset="1" stop-color="#666"/></linearGradient>
        <linearGradient id="sable" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f2f2"/><stop offset="1" stop-color="#c8c8c8"/></linearGradient>
        <radialGradient id="sol" cx=".78" cy=".2" r=".16"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#ciel)"/>
      <rect width="${W}" height="${H}" fill="url(#sol)"/>
      <path d="M0 ${H * 0.62} C ${W * 0.3} ${H * 0.6}, ${W * 0.7} ${H * 0.63}, ${W} ${H * 0.61} L ${W} ${H * 0.75} L 0 ${H * 0.75}Z" fill="url(#mer)"/>
      <path d="M0 ${H * 0.73} C ${W * 0.25} ${H * 0.7}, ${W * 0.55} ${H * 0.76}, ${W} ${H * 0.72} L ${W} ${H} L 0 ${H}Z" fill="url(#sable)"/>
      <path d="M0 ${H * 0.735} C ${W * 0.25} ${H * 0.705}, ${W * 0.55} ${H * 0.765}, ${W} ${H * 0.725}" stroke="#fff" stroke-width="6" fill="none"/>
      ${scene(D.palmier({ graine: 41, hauteur: 560, penche: 150, anime: false }), W * 0.2, -H * 0.06, W * 0.62, 6)}
      ${scene(D.palmier({ graine: 7, hauteur: 470, penche: -60, anime: false, taille: 0.85 }), -W * 0.06, H * 0.12, W * 0.42, -4)}
      ${scene(D.palmier({ graine: 23, hauteur: 380, penche: 40, anime: false, taille: 0.75 }), W * 0.62, H * 0.3, W * 0.3, 2)}
      <ellipse cx="${W * 0.47}" cy="${H * 0.86}" rx="${W * 0.18}" ry="${H * 0.025}" fill="#444"/>
    </svg>`;
    const img = new Image();
    img.onload = () => {
      const tmp = document.createElement("canvas"); tmp.width = W; tmp.height = H;
      const t = tmp.getContext("2d"); t.drawImage(img, 0, 0);
      let px;
      try { px = t.getImageData(0, 0, W, H).data; } catch { return; }
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#fbf7ee"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#1f4fd1";
      let s = 99; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const N = W * H * 0.9;
      for (let i = 0; i < N; i++) {
        const x = rnd() * W, y = rnd() * H;
        const k = ((y | 0) * W + (x | 0)) * 4;
        const sombre = 1 - px[k] / 255;
        if (rnd() < Math.pow(sombre, 1.7) * 0.8 + 0.004) { ctx.beginPath(); ctx.arc(x, y, 0.95, 0, 6.283); ctx.fill(); }
      }
      cv.classList.add("pret");
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  pointiller();

  // ---------- trio de palmiers du bas ----------
  $("#trio").innerHTML = [
    D.palmier({ graine: 61, hauteur: 600, penche: 10, taille: 0.55 }),
    D.palmier({ graine: 62, hauteur: 650, penche: -8, taille: 0.6 }),
    D.palmier({ graine: 63, hauteur: 560, penche: 14, taille: 0.5 }),
  ].join("");
})();
