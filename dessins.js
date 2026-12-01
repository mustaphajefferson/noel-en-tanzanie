// ============================================================
//  Dessins générés : palmier à l'encre, soleil ondulé, hibiscus,
//  vagues. Tout est en SVG, tracé "à la main" avec un peu de hasard.
// ============================================================
window.DESSINS = (() => {
  const NS = "http://www.w3.org/2000/svg";
  // hasard reproductible
  const graine = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const f = (n) => n.toFixed(1);

  // ---------- une palme ----------
  function palme(rnd, ang, L, droop, densite = 19) {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      pts.push([Math.cos(ang) * L * t, Math.sin(ang) * L * t + droop * L * t * t]);
    }
    const spine = "M" + pts.map(p => f(p[0]) + " " + f(p[1])).join(" L");
    let folioles = "";
    for (let i = 2; i < densite; i++) {
      const t = i / densite;
      const k = Math.min(19, Math.floor(t * 20));
      const [x, y] = pts[k], [x2, y2] = pts[k + 1];
      const ta = Math.atan2(y2 - y, x2 - x);
      const len = L * 0.3 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (0.75 + rnd() * 0.5) + 4;
      for (const cote of [-1, 1]) {
        const a = ta + cote * (0.95 - 0.45 * t) + (rnd() - 0.5) * 0.3;
        const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len + len * 0.28;
        const cx = x + Math.cos(a) * len * 0.5, cy = y + Math.sin(a) * len * 0.5 + len * 0.05;
        folioles += `M${f(x)} ${f(y)} Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`;
      }
    }
    return { spine, folioles };
  }

  // ---------- palmier complet ----------
  // anime: chaque palme reçoit une classe pour se balancer en CSS
  function palmier({ graine: s = 3, hauteur = 520, penche = 40, palmes = 11, taille = 1, anime = true } = {}) {
    const rnd = graine(s);
    const W = 600, H = 700, bx = 300, by = 680;
    const cx = bx + penche, cy = by - hauteur;
    // tronc : deux bords courbes + anneaux
    const c1x = bx - 10 + penche * 0.1, c1y = by - hauteur * 0.5;
    let tronc = "";
    const anneaux = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const x = (1 - t) ** 2 * bx + 2 * (1 - t) * t * c1x + t * t * cx;
      const y = (1 - t) ** 2 * by + 2 * (1 - t) * t * c1y + t * t * cy;
      const w = 16 - 8 * t;
      anneaux.push([x, y, w]);
    }
    const gauche = anneaux.map(([x, y, w]) => `${f(x - w)} ${f(y)}`).join(" L");
    const droite = anneaux.slice().reverse().map(([x, y, w]) => `${f(x + w)} ${f(y)}`).join(" L");
    tronc = `<path class="tronc" d="M${gauche} L${droite} Z"/>`;
    let marques = "";
    anneaux.forEach(([x, y, w], i) => {
      if (i % 1 === 0 && i < 25) marques += `M${f(x - w + 2)} ${f(y + 1 + rnd() * 2)} Q${f(x)} ${f(y + 4)} ${f(x + w * (0.2 + rnd() * 0.5))} ${f(y + 1)}`;
    });
    let crown = "";
    for (let i = 0; i < palmes; i++) {
      const base = -Math.PI / 2 + (i / (palmes - 1) - 0.5) * Math.PI * 1.45 + (rnd() - 0.5) * 0.3;
      const L = (165 + rnd() * 85) * taille * (1 - Math.abs(Math.sin(base + Math.PI / 2)) * 0.1);
      const droop = 0.12 + rnd() * 0.3 + Math.abs(Math.cos(base)) * 0.45;
      const { spine, folioles } = palme(rnd, base, L, droop);
      const del = (rnd() * -4).toFixed(2), dur = (3.5 + rnd() * 2.5).toFixed(2);
      crown += `<g class="${anime ? "palme" : ""}" style="animation-delay:${del}s;animation-duration:${dur}s">
        <path class="foliole" d="${folioles}"/><path class="nervure" d="${spine}"/></g>`;
    }
    // noix de coco
    const coco = [[-8, 10], [7, 12], [0, 18]].map(([dx, dy]) => `<circle class="coco" cx="${cx + dx}" cy="${cy + dy}" r="8"/>`).join("");
    return `<svg class="palmier" viewBox="0 0 ${W} ${H}" xmlns="${NS}" aria-hidden="true">
      <g filter="url(#encre)">
        ${tronc}<path class="anneau" d="${marques}"/>
        <g class="couronne" style="transform-origin:${cx}px ${cy}px">
          <g transform="translate(${cx} ${cy})">${crown}</g>${coco}
        </g>
      </g></svg>`;
  }

  // ---------- soleil aux rayons ondulés ----------
  function soleil({ rayons = 14, graine: s = 5 } = {}) {
    const rnd = graine(s);
    let d = "";
    const R0 = 26, R1 = 92;
    for (let i = 0; i < rayons; i++) {
      const a = (i / rayons) * Math.PI * 2;
      const w = 0.13;
      const pts = [];
      for (let j = 0; j <= 8; j++) {
        const t = j / 8, r = R0 + (R1 - R0 + rnd() * 10) * t;
        const wig = Math.sin(t * Math.PI * 2.2) * 0.12;
        pts.push([a + wig + w * (1 - t * 0.85), r]);
      }
      const back = [];
      for (let j = 8; j >= 0; j--) {
        const t = j / 8, r = R0 + (R1 - R0) * t;
        const wig = Math.sin(t * Math.PI * 2.2) * 0.12;
        back.push([a + wig - w * (1 - t * 0.85), r]);
      }
      d += "M" + [...pts, ...back].map(([an, r]) => `${f(100 + Math.cos(an) * r)} ${f(100 + Math.sin(an) * r)}`).join(" L") + "Z";
    }
    let coeur = "";
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2, r = i % 2 ? 9 : 20;
      coeur += (i ? " L" : "M") + `${f(100 + Math.cos(a) * r)} ${f(100 + Math.sin(a) * r)}`;
    }
    return `<svg class="soleil" viewBox="0 0 200 200" aria-hidden="true"><g filter="url(#encre-leger)"><circle cx="100" cy="100" r="34" class="plein"/><path class="plein" d="${d}"/><path class="creux" d="${coeur}Z"/></g></svg>`;
  }

  // ---------- hibiscus ----------
  function hibiscus() {
    let p = "";
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 360;
      p += `<path transform="rotate(${a} 100 100)" d="M100 100 C 70 70, 62 30, 84 18 C 92 30, 100 22, 104 14 C 116 22, 126 30, 120 46 C 134 52, 128 78, 100 100Z"/>`;
    }
    return `<svg class="hibiscus" viewBox="0 0 200 200" aria-hidden="true"><g filter="url(#encre-leger)" class="plein">${p}
      <path class="pistil" d="M100 100 L 150 44"/><circle cx="150" cy="44" r="5"/><circle cx="142" cy="40" r="3.5"/><circle cx="153" cy="53" r="3.5"/>
      <circle cx="100" cy="100" r="10" class="creux"/></g></svg>`;
  }

  // ---------- vagues ----------
  function vagues(n = 3) {
    let d = "";
    for (let k = 0; k < n; k++) {
      d += `M0 ${20 + k * 14}`;
      for (let i = 0; i < 12; i++) d += ` q 12.5 -9 25 0 t 25 0`;
    }
    return `<svg class="vagues" viewBox="0 0 600 ${30 + n * 14}" preserveAspectRatio="none" aria-hidden="true"><path filter="url(#encre-leger)" d="${d}"/></svg>`;
  }

  // ---------- étoile ----------
  function etoile() {
    return `<svg class="etoile" viewBox="0 0 200 200" aria-hidden="true"><path class="plein" filter="url(#encre-leger)" d="M100 14 C108 70 130 92 186 100 C130 108 108 130 100 186 C92 130 70 108 14 100 C70 92 92 70 100 14Z"/></svg>`;
  }

  return { palmier, soleil, hibiscus, vagues, etoile };
})();
