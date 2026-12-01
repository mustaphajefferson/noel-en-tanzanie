// ============================================================
//  Dessins générés : palmier à l'encre, soleil ondulé, hibiscus,
//  vagues. Tout est en SVG, tracé "à la main" avec un peu de hasard.
// ============================================================
window.DESSINS = (() => {
  const NS = "http://www.w3.org/2000/svg";
  // hasard reproductible
  const graine = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const f = (n) => n.toFixed(1);

  // ---------- une palme (forme pleine, coup de pinceau) ----------
  // a : direction de départ ; L : longueur ; chute : combien la pointe retombe
  function palme(rnd, a, L, chute) {
    const P0 = [0, 0];
    const P1 = [Math.cos(a) * L * 0.55, Math.sin(a) * L * 0.55 - L * 0.22];
    const P2 = [Math.cos(a) * L * 0.95, Math.sin(a) * L * 0.95 + L * chute];
    const pt = (t) => [
      (1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0],
      (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1],
    ];
    // nervure : forme effilée pleine
    const n = 24, g = [], d = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, [x, y] = pt(t), [x2, y2] = pt(Math.min(1, t + 0.01));
      const ta = Math.atan2(y2 - y, x2 - x), w = 4.2 * (1 - t) + 0.6;
      g.push([x + Math.cos(ta - Math.PI / 2) * w, y + Math.sin(ta - Math.PI / 2) * w]);
      d.push([x + Math.cos(ta + Math.PI / 2) * w, y + Math.sin(ta + Math.PI / 2) * w]);
    }
    const nervure = "M" + [...g, ...d.reverse()].map(p => f(p[0]) + " " + f(p[1])).join(" L") + "Z";
    // folioles : petites lames pleines, pendantes, plus longues au milieu
    let folioles = "";
    const nb = 22;
    for (let i = 2; i <= nb; i++) {
      const t = i / nb, [x, y] = pt(t), [x2, y2] = pt(Math.min(1, t + 0.02));
      const ta = Math.atan2(y2 - y, x2 - x);
      const lg = L * (0.07 + 0.3 * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 0.8) * (0.85 + rnd() * 0.3);
      for (const cote of [-1, 1]) {
        // les folioles partent vers l'avant et retombent avec la gravité
        let ang = ta + cote * (0.62 + rnd() * 0.18);
        let ex = x + Math.cos(ang) * lg, ey = y + Math.sin(ang) * lg;
        ey += lg * 0.55; ex += Math.cos(ta) * lg * 0.25;
        const mx = x + (ex - x) * 0.45 + Math.cos(ta) * lg * 0.08, my = y + (ey - y) * 0.45 - lg * 0.12;
        const w = 2.6 + 1.6 * (1 - t);
        const nx = Math.cos(ta) * w, ny = Math.sin(ta) * w;
        folioles += `M${f(x - nx)} ${f(y - ny)} Q${f(mx - nx * 0.6)} ${f(my - ny * 0.6)} ${f(ex)} ${f(ey)} Q${f(mx + nx * 0.8)} ${f(my + ny * 0.8)} ${f(x + nx)} ${f(y + ny)}Z`;
      }
    }
    return { nervure, folioles };
  }

  // ---------- palmier complet ----------
  function palmier({ graine: s = 3, hauteur = 520, penche = 40, taille = 1, anime = true } = {}) {
    const rnd = graine(s);
    const W = 600, H = 700, bx = 300, by = 690;
    const cx = bx + penche, cy = by - hauteur;
    const c1x = bx - penche * 0.35, c1y = by - hauteur * 0.55;
    const anneaux = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      anneaux.push([
        (1 - t) ** 2 * bx + 2 * (1 - t) * t * c1x + t * t * cx,
        (1 - t) ** 2 * by + 2 * (1 - t) * t * c1y + t * t * cy,
        15 - 7 * t + (i === 0 ? 4 : 0),
      ]);
    }
    const gauche = anneaux.map(([x, y, w]) => `${f(x - w)} ${f(y)}`).join(" L");
    const droite = anneaux.slice().reverse().map(([x, y, w]) => `${f(x + w)} ${f(y)}`).join(" L");
    const tronc = `<path class="tronc" d="M${gauche} L${droite} Z"/>`;
    let marques = "";
    anneaux.forEach(([x, y, w], i) => {
      if (i > 0 && i < 29) marques += `M${f(x - w + 1.5)} ${f(y)} q${f(w * 0.6)} ${f(3 + rnd() * 2)} ${f(w * (0.9 + rnd() * 0.6))} ${f(-1 + rnd() * 2)}`;
    });
    // couronne : palmes réparties en éventail, les basses retombent fort
    const angles = [-178, -150, -122, -98, -78, -55, -28, -2, 155, 30];
    const chutes =  [0.55, 0.42, 0.3, 0.18, 0.18, 0.3, 0.42, 0.55, 0.85, 0.85];
    let crown = "";
    angles.forEach((deg, i) => {
      const a = (deg + (rnd() - 0.5) * 8) * Math.PI / 180;
      const L = (i >= 8 ? 150 : 175 + rnd() * 50) * taille;
      const { nervure, folioles } = palme(rnd, a, L, chutes[i] + (rnd() - 0.5) * 0.1);
      const del = (rnd() * -5).toFixed(2), dur = (4 + rnd() * 2.5).toFixed(2);
      crown += `<g class="${anime ? "palme" : ""}" style="animation-delay:${del}s;animation-duration:${dur}s"><path class="foliole" d="${folioles}"/><path class="nervure" d="${nervure}"/></g>`;
    });
    // les palmes basses (index 8 et 9) sont dessinées en premier, derrière
    const coco = [[-9, 12], [8, 13], [-1, 21]].map(([dx, dy]) => `<circle class="coco" cx="${f(cx + dx)}" cy="${f(cy + dy)}" r="9"/>`).join("");
    return `<svg class="palmier" viewBox="0 0 ${W} ${H}" xmlns="${NS}" aria-hidden="true">
      <g filter="url(#encre)">
        ${tronc}<path class="anneau" d="${marques}"/>
        <g class="couronne" style="transform-origin:${cx}px ${cy}px">
          <g transform="translate(${f(cx)} ${f(cy)})">${crown}</g>${coco}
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
