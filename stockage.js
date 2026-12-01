// ============================================================
//  Stockage de la valise et des idées cadeaux.
//  - Avec CONFIG.base (Firebase Realtime Database) : partagé entre
//    tout le monde, mis à jour en direct.
//  - Sans : gardé dans ce navigateur seulement.
// ============================================================
window.STOCKAGE = (() => {
  const base = (window.CONFIG.base || "").replace(/\/$/, "");
  const CLE = "noel-donnees";
  let etat = { valise: {}, cadeaux: {} };
  const abonnes = [];
  const prevenir = () => abonnes.forEach(cb => cb(etat));
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  const local = {
    charger() { try { etat = Object.assign({ valise: {}, cadeaux: {} }, JSON.parse(localStorage.getItem(CLE))); } catch {} prevenir(); },
    sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch {} },
  };

  async function envoyer(chemin, methode, corps) {
    const r = await fetch(`${base}/noel/${chemin}.json`, { method: methode, body: corps === undefined ? undefined : JSON.stringify(corps) });
    if (!r.ok) throw new Error("base " + r.status);
  }

  function ecouterBase() {
    const appliquer = (chemin, data, fusion) => {
      const morceaux = chemin.split("/").filter(Boolean);
      if (!morceaux.length) { etat = fusion ? Object.assign(etat, data) : Object.assign({ valise: {}, cadeaux: {} }, data || {}); }
      else {
        let o = etat;
        for (let i = 0; i < morceaux.length - 1; i++) o = o[morceaux[i]] ??= {};
        const k = morceaux.at(-1);
        if (data === null) delete o[k];
        else if (fusion) o[k] = Object.assign(o[k] || {}, data);
        else o[k] = data;
      }
      etat.valise ||= {}; etat.cadeaux ||= {};
      prevenir();
    };
    const es = new EventSource(`${base}/noel.json`);
    es.addEventListener("put", e => { const m = JSON.parse(e.data); appliquer(m.path, m.data, false); });
    es.addEventListener("patch", e => { const m = JSON.parse(e.data); appliquer(m.path, m.data, true); });
    es.onerror = () => { STOCKAGE.erreur = true; prevenir(); };
  }

  const api = {
    partage: !!base,
    erreur: false,
    abonner(cb) { abonnes.push(cb); cb(etat); },
    ajouter(coll, obj) {
      const k = id(); obj.quand = Date.now();
      etat[coll][k] = obj; prevenir();
      base ? envoyer(`${coll}/${k}`, "PUT", obj).catch(() => { api.erreur = true; prevenir(); }) : local.sauver();
    },
    modifier(coll, k, patch) {
      Object.assign(etat[coll][k], patch); prevenir();
      base ? envoyer(`${coll}/${k}`, "PATCH", patch).catch(() => { api.erreur = true; prevenir(); }) : local.sauver();
    },
    supprimer(coll, k) {
      delete etat[coll][k]; prevenir();
      base ? envoyer(`${coll}/${k}`, "DELETE").catch(() => { api.erreur = true; prevenir(); }) : local.sauver();
    },
  };
  const STOCKAGE = api;
  base ? ecouterBase() : local.charger();
  return api;
})();
