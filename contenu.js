// ============================================================
//  LE CONTENU DU CALENDRIER : une entrée par jour
//
//  type possible : "message", "musique", "photo", "poeme", "animation"
//  - titre   : le petit titre affiché en haut
//  - texte   : le message / poème (les retours à la ligne comptent)
//  - photo   : chemin d'une image, ex. "assets/photos/jour3.jpg"
//  - musique : lien YouTube ou Spotify (lien de partage normal)
//  - anim    : "neige", "confettis", "girafes", "etoiles", "coeurs"
//  - de      : qui l'envoie (facultatif)
//
//  Tout ce qui est marqué [À REMPLACER] est provisoire.
// ============================================================
window.CONTENU = {
  1: { type: "message", titre: "Jour 1, c'est parti !", anim: "etoiles",
       texte: "Coucou Maman !\nÀ partir d'aujourd'hui, chaque matin une petite case s'ouvre rien que pour toi.\nOn arrive bientôt, et en attendant on t'envoie un bout de nous tous les jours. [À REMPLACER]" },
  2: { type: "musique", titre: "Une chanson pour ta journée",
       musique: "https://www.youtube.com/watch?v=yXQViqx6GMY",
       texte: "Celle-là elle nous fait penser à toi. Monte le son ! [À REMPLACER]" },
  3: { type: "poeme", titre: "Un petit poème",
       texte: "Sous le Kilimandjaro,\nles jours fondent comme du chocolat chaud,\nencore quelques dodos,\net on sera là, nos sacs sur le dos.\n\nOn t'apporte du froid de décembre,\ndes câlins en trop dans nos chambres,\net tous les « tu nous manques »\nqu'on n'a pas su te rendre. [À REMPLACER]" },
  4: { type: "photo", titre: "Souvenir", photo: "assets/photo-exemple.svg",
       texte: "Tu te souviens de ce jour-là ? [À REMPLACER par une vraie photo]" },
  5: { type: "animation", titre: "Les girafes sont prévenues", anim: "girafes",
       texte: "On a envoyé un message aux girafes : elles préparent l'accueil." },
  6: { type: "message", titre: "Une petite pensée", de: "le petit frère", anim: "coeurs",
       texte: "Message du petit frère. [À REMPLACER]" },
  7: { type: "musique", titre: "Dimanche en musique", musique: "", texte: "[À REMPLACER]" },
  8: { type: "poeme", titre: "Poème du jour", texte: "[À REMPLACER]" },
  9: { type: "photo", titre: "Photo mystère", photo: "assets/photo-exemple.svg", texte: "[À REMPLACER]" },
  10: { type: "animation", titre: "Il neige… à Dar ?", anim: "neige", texte: "Petit flocon d'importation française, livré directement chez toi." },
  11: { type: "message", titre: "Une petite pensée", anim: "coeurs", texte: "[À REMPLACER]" },
  12: { type: "musique", titre: "Une chanson", musique: "", texte: "[À REMPLACER]" },
  13: { type: "poeme", titre: "Poème du jour", texte: "[À REMPLACER]" },
  14: { type: "photo", titre: "Souvenir", photo: "assets/photo-exemple.svg", texte: "[À REMPLACER]" },
  15: { type: "animation", titre: "Confettis !", anim: "confettis", texte: "Plus que quelques jours. On fait la fête en avance." },
  16: { type: "message", titre: "Une petite pensée", texte: "[À REMPLACER]" },
  17: { type: "musique", titre: "Une chanson", musique: "", texte: "[À REMPLACER]" },
  18: { type: "poeme", titre: "Poème du jour", texte: "[À REMPLACER]" },
  19: { type: "photo", titre: "Souvenir", photo: "assets/photo-exemple.svg", texte: "[À REMPLACER]" },
  20: { type: "animation", titre: "Valises bouclées", anim: "etoiles", texte: "[À REMPLACER]" },
  21: { type: "message", titre: "On arrive !", anim: "coeurs", texte: "[À REMPLACER]" },
  22: { type: "musique", titre: "Une chanson", musique: "", texte: "[À REMPLACER]" },
  23: { type: "poeme", titre: "Poème du jour", texte: "[À REMPLACER]" },
  24: { type: "animation", titre: "Joyeux Noël Maman", anim: "confettis", texte: "[À REMPLACER]" },
};
