(() => {
  const C = window.CONFIG, CONTENU = window.CONTENU, D = window.DESSINS, S = window.STOCKAGE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const APERCU = new URLSearchParams(location.search).has("apercu"); // ?apercu : tous les jours ouverts
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const echap = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MOIS = "décembre";

  // ---------- textes ----------
  $$("[data-maman]").forEach(e => e.textContent = C.maman);
  $$("[data-annee]").forEach(e => e.textContent = C.annee);
  $("[data-de]").textContent = C.vol.de;
  $("[data-vers]").textContent = C.vol.vers;
  $("[data-numero]").textContent = C.vol.numero;
  const arrivee = new Date(C.vol.arrivee);
  $("[data-arrivee]").textContent = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: C.fuseau }).format(arrivee);

  // ---------- dessins ----------
  $("#hero-palmier").innerHTML = D.palmier({ graine: 11, hauteur: 470, penche: 60 });
  $("#hero-palmier-2").innerHTML = D.palmier({ graine: 29, hauteur: 330, penche: -45, taille: 0.85 });
  $("#hero-soleil").innerHTML = D.soleil({ graine: 4 });
  $$(".frise").forEach(el => el.innerHTML = D.vagues(3));

  function cadreOndule(svg) {
    const r = svg.getBoundingClientRect();
    const W = Math.round(r.width), H = Math.round(r.height);
    if (!W || !H) return;
    const m = 10, amp = 5, pas = 26;
    const cote = (x1, y1, x2, y2) => {
      const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(L / pas)) * 2;
      const ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy, ny = ux;
      let d = "";
      for (let i = 1; i <= n * 4; i++) {
        const t = i / (n * 4), o = Math.sin(t * n * Math.PI) * amp;
        d += ` L${(x1 + ux * L * t + nx * o).toFixed(1)} ${(y1 + uy * L * t + ny * o).toFixed(1)}`;
      }
      return d;
    };
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = `<path filter="url(#encre-leger)" d="M${m} ${m}${cote(m, m, W - m, m)}${cote(W - m, m, W - m, H - m)}${cote(W - m, H - m, m, H - m)}${cote(m, H - m, m, m)}Z"/>`;
  }
  const cadres = () => $$(".cadre-ondule").forEach(cadreOndule);
  addEventListener("resize", cadres);

  // ---------- dates ----------
  function aujourdhui() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: C.fuseau, year: "numeric", month: "numeric", day: "numeric" })
      .formatToParts(new Date()).map(x => [x.type, +x.value]));
    return { a: p.year, m: p.month, j: p.day };
  }
  function ouvrable(n) {
    if (APERCU) return true;
    const t = aujourdhui();
    return t.a > C.annee || (t.a === C.annee && t.m === 12 && t.j >= n);
  }
  const estAujourdhui = (n) => { const t = aujourdhui(); return t.a === C.annee && t.m === 12 && t.j === n; };

  // ---------- planche de timbres ----------
  const vus = new Set(lire("vus", []));
  const motifs = [
    () => D.palmier({ graine: 5, hauteur: 520, penche: 40, palmes: 9, anime: false }),
    () => D.soleil({ graine: 8 }), () => D.hibiscus(), () => D.etoile(),
    () => D.palmier({ graine: 17, hauteur: 480, penche: -40, palmes: 9, anime: false }),
    () => D.soleil({ graine: 21, rayons: 12 }),
  ];
  const motif = (n) => motifs[(n * 5) % motifs.length]();
  const timbre = (n, cls = "") => `
    <span class="timbre-int">
      <span class="mono timbre-pays">Tanzania</span>
      <span class="timbre-motif">${motif(n)}</span>
      <span class="timbre-num">${n}</span>
      <span class="mono timbre-mois">déc. ${String(C.annee).slice(2)}</span>
    </span>`;

  function planche() {
    let h = "";
    for (let n = 1; n <= C.nbCases; n++) {
      const ok = ouvrable(n), auj = estAujourdhui(n);
      const cls = ["timbre", ok ? "ouvrable" : "ferme", vus.has(n) ? "vu" : "", auj ? "aujourdhui" : "", n % 3 === 0 ? "corail" : ""].join(" ");
      h += `<a class="${cls}" href="#jour/${n}" data-n="${n}" aria-label="${n} ${MOIS}${ok ? "" : ", pas encore"}" style="--r:${((n * 37) % 7 - 3) * 0.6}deg">
        ${timbre(n)}
        ${auj && !vus.has(n) ? `<span class="cachet mono">Aujourd'hui</span>` : ""}
        ${vus.has(n) ? `<svg class="oblit" viewBox="0 0 100 40" aria-hidden="true"><path d="M0 8q6-6 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0M0 20q6-6 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0M0 32q6-6 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0"/></svg>` : ""}
      </a>`;
    }
    $("#planche").innerHTML = h;
    $$("#planche .ferme").forEach(a => a.onclick = (e) => {
      e.preventDefault();
      a.classList.remove("non"); void a.offsetWidth; a.classList.add("non");
    });
  }

  // ---------- page d'un jour ----------
  function lecteur(lien) {
    if (!lien) return "";
    let m = lien.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
    if (m) return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" title="Musique" allow="autoplay; encrypted-media" allowfullscreen></iframe></div>`;
    m = lien.match(/open\.spotify\.com\/(?:intl-\w+\/)?(track|album|playlist)\/(\w+)/);
    if (m) return `<iframe class="spotify" src="https://open.spotify.com/embed/${m[1]}/${m[2]}" title="Musique" height="152" allow="autoplay; encrypted-media"></iframe>`;
    return `<a class="bouton" href="${echap(lien)}" target="_blank" rel="noopener">Écouter ↗</a>`;
  }
  const blocs = {
    pensee: b => `<blockquote class="bloc pensee">${echap(b.texte)}</blockquote>`,
    lettre: b => `<div class="bloc lettre"><p>${echap(b.texte)}</p>${b.de || C.signature ? `<p class="signe">${echap(b.de || C.signature)}</p>` : ""}</div>`,
    photo: b => `<figure class="bloc photo"><div class="photo-cadre"><img src="${echap(b.src)}" alt="${echap(b.legende || "Photo")}" loading="lazy"></div>${b.legende ? `<figcaption>${echap(b.legende)}</figcaption>` : ""}</figure>`,
    musique: b => `<div class="bloc musique"><p class="mono">♫ La chanson du jour</p>${lecteur(b.lien)}${b.note ? `<p>${echap(b.note)}</p>` : ""}</div>`,
    poeme: b => `<div class="bloc poeme"><p>${echap(b.texte)}</p></div>`,
  };

  function pageJour(n) {
    const c = CONTENU[n];
    $("#jour-timbre").innerHTML = `<span><span class="timbre ouvrable grand${n % 3 === 0 ? " corail" : ""}">${timbre(n)}</span><span class="cachet-anim mono">Dar es Salaam<br>${n} déc.</span></span>`;
    $("#jour-date").textContent = `${n} ${MOIS} ${C.annee}`;
    $("#jour-titre").textContent = c.titre;
    $("#jour-pos").textContent = `${String(n).padStart(2, "0")} / ${C.nbCases}`;
    $("#jour-corps").innerHTML = c.blocs.map(b => (blocs[b.type] || blocs.lettre)(b)).join(`<div class="sep">${D.etoile()}</div>`);
    const prec = n > 1 ? `<a href="#jour/${n - 1}" class="mono">← ${n - 1} déc.</a>` : "<span></span>";
    const suiv = n < C.nbCases && ouvrable(n + 1) ? `<a href="#jour/${n + 1}" class="mono">${n + 1} déc. →</a>` : `<span class="mono gris">${n < C.nbCases ? "La suite demain" : "Joyeux Noël"}</span>`;
    $("#jour-suite").innerHTML = prec + suiv;
    vus.add(n); ecrire("vus", [...vus]);
    animer(c.anim);
  }

  // ---------- navigation ----------
  function route() {
    const m = location.hash.match(/^#jour\/(\d+)/);
    const n = m && +m[1];
    if (n && n >= 1 && n <= C.nbCases && ouvrable(n)) {
      $("#vue-accueil").hidden = true; $("#vue-jour").hidden = false;
      pageJour(n);
      scrollTo(0, 0);
    } else {
      const venaitDunJour = !$("#vue-jour").hidden;
      $("#vue-jour").hidden = true; $("#vue-accueil").hidden = false;
      planche(); cadres();
      const cible = m ? $("#calendrier") : location.hash && $(location.hash.replace(/[^#\w-]/g, ""));
      if (cible) cible.scrollIntoView({ behavior: venaitDunJour ? "instant" : "smooth" });
    }
  }
  addEventListener("hashchange", route);

  // ---------- animations ----------
  function animer(type) {
    if (!type || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const zone = $("#anim");
    const formes = { soleils: [D.soleil], petales: [D.hibiscus], etoiles: [D.etoile] }[type] || [D.etoile];
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("span");
      s.innerHTML = formes[i % formes.length]({ graine: i + 2 });
      s.className = i % 3 ? "" : "corail";
      s.style.left = Math.random() * 100 + "vw";
      s.style.width = s.style.height = 16 + Math.random() * 26 + "px";
      s.style.animationDuration = 5 + Math.random() * 5 + "s";
      s.style.animationDelay = Math.random() * 2.5 + "s";
      s.style.setProperty("--r", (Math.random() * 540 - 270) + "deg");
      s.style.setProperty("--x", (Math.random() * 120 - 60) + "px");
      zone.appendChild(s);
      setTimeout(() => s.remove(), 13000);
    }
  }

  // ---------- compte à rebours ----------
  function decompte() {
    const ms = arrivee - Date.now();
    const s = Math.max(0, Math.floor(ms / 1000));
    const j = Math.floor(s / 86400);
    $("[data-j]").textContent = j;
    $("[data-h]").textContent = String(Math.floor(s / 3600) % 24).padStart(2, "0");
    $("[data-m]").textContent = String(Math.floor(s / 60) % 60).padStart(2, "0");
    $("[data-s]").textContent = String(s % 60).padStart(2, "0");
    const debut = Date.UTC(C.annee, 10, 30, 21); // 1er déc. minuit, heure de Dar
    const prog = Math.min(1, Math.max(0, (Date.now() - debut) / (arrivee - debut)));
    const arc = $("#arc-vol"), av = $("#avion-mobile");
    if (arc && av && arc.getTotalLength) {
      const L = arc.getTotalLength(), pt = arc.getPointAtLength(L * prog), pt2 = arc.getPointAtLength(Math.min(L, L * prog + 2));
      const ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI + 90;
      av.style.left = (pt.x / 600 * 100) + "%"; av.style.top = (pt.y / 120 * 100) + "%";
      av.style.transform = `translate(-50%, -50%) rotate(${ang}deg)`;
      $("#progression").textContent = `${Math.round(prog * 100)} % du chemin`;
    }
    $("[data-jrestant]").textContent = ms > 0 ? `J-${j + (s % 86400 ? 1 : 0)}` : "On est là";
  }

  // ---------- qui es-tu ----------
  let moi = lire("moi", null);
  if (moi !== null && !C.personnes[moi]) moi = null;
  function dessinerQui() {
    $("#qui-choix").innerHTML = C.personnes.map((p, i) =>
      `<button class="puce${i === moi ? " actif" : ""}" data-i="${i}">${echap(p)}</button>`).join("");
    $$("#qui-choix button").forEach(b => b.onclick = () => { moi = +b.dataset.i; ecrire("moi", moi); dessinerQui(); dessinerListes(S.etatCourant); });
  }

  // ---------- valise & cadeaux ----------
  const tri = (o) => Object.entries(o || {}).sort((a, b) => (a[1].quand || 0) - (b[1].quand || 0));
  function dessinerListes(etat) {
    if (!etat) return;
    S.etatCourant = etat;
    const par = (i) => (i !== undefined && C.personnes[i]) ? `<span class="par mono">${echap(C.personnes[i])}</span>` : "";

    // valise : une colonne par personne
    $("#valises").innerHTML = C.personnes.map((p, i) => {
      const items = tri(etat.valise).filter(([, it]) => it.pour === i);
      const faits = items.filter(([, it]) => it.pris).length;
      const titre = i === 0 ? `Ce que ${echap(p)} veut qu'on ramène` : `Le sac de ${echap(p)}`;
      return `<div class="carte-valise${i === 0 ? " maman" : ""}">
        <svg class="cadre-ondule" aria-hidden="true"></svg>
        <p class="mono compte">${faits}/${items.length}</p>
        <h4>${titre}</h4>
        <ul>${items.map(([k, it]) => `<li class="${it.pris ? "pris" : ""}">
            <label><input type="checkbox" data-k="${k}" ${it.pris ? "checked" : ""}><span>${echap(it.texte)}</span></label>
            ${it.par !== it.pour ? par(it.par) : ""}<button class="suppr" data-k="${k}" aria-label="Supprimer">×</button></li>`).join("")
          || `<li class="vide">${i === 0 ? "Rien de demandé pour l'instant." : "Sac vide pour l'instant."}</li>`}</ul>
        <form data-pour="${i}"><input maxlength="140" placeholder="${i === 0 ? "Une chose à ramener…" : "J'emporte…"}" aria-label="Ajouter"><button aria-label="Ajouter">+</button></form>
      </div>`;
    }).join("");
    $$("#valises input[type=checkbox]").forEach(c => c.onchange = () => S.modifier("valise", c.dataset.k, { pris: c.checked }));
    $$("#valises .suppr").forEach(b => b.onclick = () => S.supprimer("valise", b.dataset.k));
    $$("#valises form").forEach(f => f.onsubmit = (e) => {
      e.preventDefault(); const v = $("input", f).value.trim(); if (!v) return;
      S.ajouter("valise", { pour: +f.dataset.pour, texte: v, pris: false, par: moi ?? -1 });
    });

    // cadeaux : une carte par personne, visible par tous
    const toutes = tri(etat.cadeaux);
    $("#cadeaux").innerHTML = C.personnes.map((p, i) => {
      const idees = toutes.filter(([, c]) => c.pour === i);
      return `<div class="carte-cadeau${i === 0 ? " plein" : ""}">
        <span class="carte-soleil">${D.soleil({ graine: 13 + i })}</span>
        <p class="mono">Pour</p><h4>${echap(p)}</h4>
        <ul>${idees.map(([k, c]) => `<li><span>${echap(c.texte)}</span>${par(c.par)}<button class="suppr" data-k="${k}" aria-label="Supprimer">×</button></li>`).join("") || `<li class="vide">Aucune idée pour l'instant.</li>`}</ul>
        <form data-pour="${i}"><input maxlength="140" placeholder="Une idée pour ${echap(p)}…" aria-label="Idée pour ${echap(p)}"><button aria-label="Ajouter">+</button></form>
      </div>`;
    }).join("");
    $$("#cadeaux .suppr").forEach(b => b.onclick = () => S.supprimer("cadeaux", b.dataset.k));
    $$("#cadeaux form").forEach(f => f.onsubmit = (e) => {
      e.preventDefault(); const v = $("input", f).value.trim(); if (!v) return;
      S.ajouter("cadeaux", { pour: +f.dataset.pour, texte: v, par: moi ?? -1 });
    });
    $("#etat-sync").textContent = !S.partage ? "Listes enregistrées sur cet appareil seulement (bientôt partagées)"
      : S.erreur ? "Connexion perdue, réessaie dans un instant" : "Partagé en direct entre nous trois";
    $$("#valises .cadre-ondule").forEach(cadreOndule);
  }

  // garde le focus sur le champ après ajout
  document.addEventListener("submit", (e) => {
    const nom = e.target.closest("#valises") ? "valises" : "cadeaux", pour = e.target.dataset.pour;
    requestAnimationFrame(() => $(`#${nom} form[data-pour="${pour}"] input`)?.focus());
  });

  // ---------- démarrage ----------
  dessinerQui();
  S.abonner(dessinerListes);
  route();
  decompte();
  setInterval(decompte, 1000);
  setInterval(() => { if (!$("#vue-accueil").hidden) planche(); }, 60000);
  if (document.fonts) document.fonts.ready.then(cadres);
})();
