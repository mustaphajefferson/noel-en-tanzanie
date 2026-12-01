// ============================================================
//  RÉGLAGES DU SITE : tout ce qu'il faut changer est ici
// ============================================================
window.CONFIG = {
  // Les trois personnes (pour la valise et les idées cadeaux)
  // [À REMPLACER] par les vrais prénoms
  personnes: ["Maman", "Prénom 1", "Prénom 2"],
  maman: "Maman",
  signature: "Prénom 1 & Prénom 2",

  // Le mot au dos de la carte postale. [À REMPLACER]
  cartePostale: "Maman,\nIci il fait froid, il fait gris, et on ne pense qu'à une chose : te retrouver sous les palmiers. Garde-nous une place au soleil, on arrive avec les valises pleines.\nOn t'embrasse fort.",

  // Le vol. [À REMPLACER] par les vraies infos
  vol: {
    arrivee: "2026-12-20T22:45:00+03:00", // atterrissage, heure de Tanzanie
    de: "Paris",
    vers: "Dar es Salaam",
    numero: "XX 000",
  },

  // Une case par jour, débloquée à minuit heure de Tanzanie
  fuseau: "Africa/Dar_es_Salaam",
  annee: 2026,
  nbCases: 24,

  // Base partagée (valise + idées cadeaux).
  // Laisser vide = chaque téléphone garde sa propre liste.
  // Mettre l'adresse d'une Firebase Realtime Database, ex :
  // "https://noel-tanzanie-default-rtdb.europe-west1.firebasedatabase.app"
  base: "",
};
