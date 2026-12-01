// ============================================================
//  LE CONTENU DU CALENDRIER
//
//  Chaque jour a un titre et une liste de "blocs", affichés dans l'ordre
//  sur la page du jour. Types de blocs :
//    { type: "lettre",  texte: "...", de: "..." }
//    { type: "photo",   src: "assets/photos/jour3.jpg", legende: "..." }
//    { type: "musique", lien: "lien YouTube ou Spotify", note: "..." }
//    { type: "poeme",   texte: "..." }
//    { type: "pensee",  texte: "..." }            (une phrase courte, en grand)
//  anim (facultatif) : "petales", "soleils", "etoiles"
//
//  Tout ce qui est marqué [À REMPLACER] est provisoire.
// ============================================================
const A_REMPLACER = "[À REMPLACER]";

window.CONTENU = {
  1: {
    titre: "Le premier timbre",
    anim: "soleils",
    blocs: [
      { type: "pensee", texte: "Plus que quelques semaines, et on est sous les palmiers avec toi." },
      { type: "lettre", de: "Prénom 1 & Prénom 2",
        texte: "Chère Maman,\n\nÀ partir d'aujourd'hui, un timbre s'ouvre chaque matin, rien que pour toi. Derrière chacun, un petit bout de nous : un mot, une chanson, une photo, un poème.\n\nOn compte les jours autant que toi.\n\n" + A_REMPLACER },
      { type: "musique", lien: "https://www.youtube.com/watch?v=yXQViqx6GMY", note: "La chanson du jour. " + A_REMPLACER },
    ],
  },
  2: {
    titre: "Un poème pour commencer",
    anim: "petales",
    blocs: [
      { type: "poeme",
        texte: "Sous le Kilimandjaro,\nles jours fondent comme du chocolat chaud.\nEncore quelques dodos,\net on sera là, nos sacs sur le dos.\n\nOn t'apporte le froid de décembre,\ndes câlins en trop dans nos chambres,\net tous les « tu nous manques »\nqu'on n'a pas su te rendre." },
      { type: "photo", src: "assets/photo-exemple.svg", legende: "Une photo souvenir. " + A_REMPLACER },
    ],
  },
};

// Jours pas encore écrits : contenu provisoire
for (let j = 1; j <= 24; j++) {
  if (!window.CONTENU[j]) window.CONTENU[j] = {
    titre: "Jour " + j,
    anim: ["soleils", "petales", "etoiles"][j % 3],
    blocs: [
      { type: "pensee", texte: "Une petite pensée pour le " + j + " décembre. " + A_REMPLACER },
      { type: "lettre", de: "Prénom 1 & Prénom 2", texte: "Le message du jour. " + A_REMPLACER },
    ],
  };
}
