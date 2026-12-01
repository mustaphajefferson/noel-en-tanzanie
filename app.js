(() => {
  const C = window.CONFIG, CONTENU = window.CONTENU;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const APERCU = params.has("apercu"); // ?apercu => toutes les cases ouvertes (pour nous, pas pour Maman)

  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  // ---------- textes de config ----------
  $$("[data-maman]").forEach(e => e.textContent = C.maman);
  $$("[data-enfants]").forEach(e => e.textContent = C.enfants);
  $("[data-de]").textContent = C.vol.de;
  $("[data-vers]").textContent = C.vol.vers;

  // ---------- onglets ----------
  const montrer = (id) => {
    $$(".onglets button").forEach(b => b.setAttribute("aria-selected", b.dataset.onglet === id));
    $$(".panneau").forEach(p => p.hidden = p.id !== id);
    ecrire("onglet", id);
  };
  $$(".onglets button").forEach(b => b.onclick = () => montrer(b.dataset.onglet));
  const initial = location.hash.slice(1) || lire("onglet", "calendrier");
  if ($("#" + initial)?.classList.contains("panneau")) montrer(initial);

  // ---------- date du jour en Tanzanie ----------
  function aujourdhui() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
      timeZone: C.fuseau, year: "numeric", month: "numeric", day: "numeric"
    }).formatToParts(new Date()).map(x => [x.type, +x.value]));
    return { a: p.year, m: p.month, j: p.day };
  }
  function estOuvrable(n) {
    if (APERCU) return true;
    const t = aujourdhui();
    if (t.a > C.annee) return true;
    return t.a === C.annee && t.m === 12 && t.j >= n;
  }

  // ---------- calendrier ----------
  const ouvertes = new Set(lire("ouvertes", []));
  const ordre = (() => { // mélange fixe, toujours le même
    const a = Array.from({ length: C.nbCases }, (_, i) => i + 1);
    let s = 7;
    for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  })();
  const etiquettes = { message: "un mot", musique: "une chanson", photo: "une photo", poeme: "un poème", animation: "surprise" };

  function dessinerGrille() {
    const t = aujourdhui();
    $("#grille").innerHTML = "";
    ordre.forEach((n, i) => {
      const b = document.createElement("button");
      const ok = estOuvrable(n);
      b.className = `case c${i % 4}` + (ok ? "" : " verrou") + (ouvertes.has(n) ? " ouverte" : "")
        + (t.m === 12 && t.j === n && t.a === C.annee ? " aujourdhui" : "");
      b.innerHTML = `<span class="num">${n}</span><span class="etiquette">${ouvertes.has(n) ? etiquettes[CONTENU[n]?.type] || "" : "décembre"}</span>`;
      b.setAttribute("aria-label", ok ? `Ouvrir le ${n} décembre` : `Le ${n} décembre, pas encore`);
      b.onclick = () => ok ? ouvrir(n) : secouer(b);
      $("#grille").appendChild(b);
    });
  }
  function secouer(b) {
    b.classList.remove("secoue"); void b.offsetWidth; b.classList.add("secoue");
  }

  function lienMusique(url) {
    if (!url) return "";
    let m = url.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
    if (m) return `<iframe height="250" src="https://www.youtube-nocookie.com/embed/${m[1]}" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    m = url.match(/open\.spotify\.com\/(?:intl-\w+\/)?(track|album|playlist)\/(\w+)/);
    if (m) return `<iframe height="152" src="https://open.spotify.com/embed/${m[1]}/${m[2]}" allow="autoplay; encrypted-media"></iframe>`;
    return `<p><a href="${url}" target="_blank" rel="noopener">▶ Écouter la chanson</a></p>`;
  }
  const echap = (s = "") => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function ouvrir(n) {
    const c = CONTENU[n] || { type: "message", titre: "Surprise", texte: "Bientôt ici !" };
    $("#f-jour").textContent = `${n} décembre`;
    $("#f-titre").textContent = c.titre || "";
    let h = "";
    if (c.photo) h += `<img src="${echap(c.photo)}" alt="${echap(c.titre || "Photo")}">`;
    if (c.musique) h += lienMusique(c.musique);
    if (c.texte) h += `<p class="${c.type === "poeme" ? "poeme" : ""}">${echap(c.texte)}</p>`;
    $("#f-corps").innerHTML = h;
    $("#f-de").textContent = "— " + (c.de || C.enfants);
    $("#fenetre").showModal();
    animer(c.anim || "etoiles");
    ouvertes.add(n); ecrire("ouvertes", [...ouvertes]);
    dessinerGrille();
  }
  $(".fermer").onclick = () => $("#fenetre").close();
  $("#fenetre").addEventListener("click", e => { if (e.target.id === "fenetre") $("#fenetre").close(); });
  $("#fenetre").addEventListener("close", () => $("#f-corps").innerHTML = ""); // coupe la musique

  // ---------- animations ----------
  const motifs = {
    neige: ["❄", "❅", "❆", "•"], confettis: ["🎉", "✨", "🎊", "⭐"], etoiles: ["⭐", "✨", "🌟"],
    coeurs: ["❤", "💛", "💚", "💙", "🧡"], girafes: ["🌿", "🍃"],
  };
  function animer(type) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const zone = $("#anim");
    if (type === "girafes") {
      ["🦒", "🦒", "🐘", "🦓"].forEach((e, i) => {
        const s = document.createElement("span"); s.className = "traverse"; s.textContent = e;
        s.style.animationDelay = i * 0.9 + "s"; s.style.fontSize = (60 + i * 12) + "px";
        zone.appendChild(s); setTimeout(() => s.remove(), 8000 + i * 900);
      });
    }
    const liste = motifs[type] || motifs.etoiles;
    for (let i = 0; i < 45; i++) {
      const s = document.createElement("span");
      s.textContent = liste[i % liste.length];
      s.style.left = Math.random() * 100 + "vw";
      s.style.fontSize = 14 + Math.random() * 22 + "px";
      s.style.color = ["#d94a38", "#2f8f5b", "#f4b73f", "#3a86c8", "#fff"][i % 5];
      s.style.animationDuration = 3 + Math.random() * 4 + "s";
      s.style.animationDelay = Math.random() * 2 + "s";
      s.style.setProperty("--r", (Math.random() * 720 - 360) + "deg");
      zone.appendChild(s);
      setTimeout(() => s.remove(), 9000);
    }
  }

  // ---------- compte à rebours ----------
  const depart = new Date(C.vol.depart), arrivee = new Date(C.vol.arrivee);
  const fmt = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
  $("[data-infovol]").textContent = `Décollage ${fmt.format(depart)} (heure de Paris) · vol ${C.vol.numero}`;

  function jourLocal(d) { // date "calendrier" en Tanzanie, à minuit UTC
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: C.fuseau, year: "numeric", month: "numeric", day: "numeric" })
      .formatToParts(d).map(x => [x.type, +x.value]));
    return Date.UTC(p.year, p.month - 1, p.day);
  }
  function compterJours(debut, fin, jourSemaine) {
    let n = 0;
    for (let t = debut + 864e5; t < fin; t += 864e5) if (new Date(t).getUTCDay() === jourSemaine) n++;
    return n;
  }
  const nombre = (n) => n.toLocaleString("fr-FR");

  function majDecompte() {
    const now = new Date();
    const ms = arrivee - now;
    if (ms <= 0) {
      $("#horloge").innerHTML = `<p class="arrive">On est là !! 🎄🦒</p>`;
      $("#stats").innerHTML = "";
      return;
    }
    const s = Math.floor(ms / 1000);
    $("[data-j]").textContent = Math.floor(s / 86400);
    $("[data-h]").textContent = Math.floor(s / 3600) % 24;
    $("[data-m]").textContent = Math.floor(s / 60) % 60;
    $("[data-s]").textContent = s % 60;

    const a = jourLocal(now), b = jourLocal(arrivee);
    const dodos = Math.round((b - a) / 864e5);
    const heures = ms / 36e5;
    const stats = [
      ["😴", dodos, dodos > 1 ? "dodos" : "dodo"],
      ["🍕", compterJours(a, b, 5), "vendredis"],
      ["☀️", compterJours(a, b, 0), "dimanches"],
      ["🌅", Math.max(dodos - 1, 0), "levers de soleil sans nous"],
      ["☕", Math.round(heures / 24 * 3), "chai tea à boire en attendant"],
      ["❤️", Math.round(ms / 60000 * 75), "battements de cœur"],
      ["🎵", Math.round(ms / 60000 / 3.5), "chansons à écouter"],
      ["✈️", Math.round((depart - now) / 36e5), "heures avant le décollage"],
    ];
    $("#stats").innerHTML = stats.map(([e, n, t]) => `<div class="stat"><span class="emoji">${e}</span><b>${nombre(Math.max(n, 0))}</b><span>${t}</span></div>`).join("");
  }

  // ---------- listes ----------
  // Pour l'instant les listes sont gardées dans ce navigateur seulement.
  // Elles seront partagées (Maman + nous) une fois la base branchée.
  const Stockage = window.STOCKAGE || {
    partage: false,
    charger: (nom) => lire("liste-" + nom, []),
    sauver: (nom, items) => ecrire("liste-" + nom, items),
    ecouter: () => {},
  };

  function dessinerListe(bloc, items) {
    const ul = $("ul", bloc);
    ul.innerHTML = items.length ? "" : `<li class="vide">Rien pour l'instant…</li>`;
    items.forEach((it, i) => {
      const li = document.createElement("li");
      li.className = it.fait ? "fait" : "";
      li.innerHTML = `<label><input type="checkbox" ${it.fait ? "checked" : ""}><span class="txt">${echap(it.texte)}</span></label><button class="suppr" aria-label="Supprimer">×</button>`;
      $("input", li).onchange = () => { items[i].fait = !items[i].fait; enregistrer(bloc, items); };
      $(".suppr", li).onclick = () => { items.splice(i, 1); enregistrer(bloc, items); };
      ul.appendChild(li);
    });
  }
  function enregistrer(bloc, items) { Stockage.sauver(bloc.dataset.liste, items); dessinerListe(bloc, items); }

  $$("[data-liste]").forEach(async bloc => {
    const nom = bloc.dataset.liste;
    let items = await Stockage.charger(nom);
    dessinerListe(bloc, items);
    Stockage.ecouter(nom, (nv) => { items = nv; dessinerListe(bloc, items); });
    $("form", bloc).onsubmit = (e) => {
      e.preventDefault();
      const champ = $("input", e.target), v = champ.value.trim();
      if (!v) return;
      items.push({ texte: v, fait: false, quand: Date.now() });
      champ.value = "";
      enregistrer(bloc, items);
    };
  });
  $("#etat-sync").textContent = Stockage.partage ? "Listes partagées entre nous trois ✓" : "(Pour l'instant, les listes restent sur ce téléphone. Bientôt partagées !)";

  // ---------- démarrage ----------
  dessinerGrille();
  majDecompte();
  setInterval(majDecompte, 1000);
  setInterval(dessinerGrille, 60000); // débloque la case à minuit sans recharger
})();
