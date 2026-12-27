// Alle Spiele an einer Stelle: Name, Kurztext und Höchstzahl der Spieler. Das Motiv zur id liegt in components/GameArt.jsx.
// max und noTv müssen zu GAMES in server/index.js passen.
// localOnly: gibt es nur an einem Gerät (fehlt in der Online-Auswahl).
// noTv: nicht im Fernseher-Modus, weil der Fernseher nichts zeigen würde, was nicht ohnehin jeder am Handy sieht.
// tag: kleines Schild auf der Kachel.
export const GAMES = [
  { id: "ludo", name: "Mensch ärgere dich nicht", desc: "Würfeln, ziehen, rauswerfen.", max: 4, noTv: true },
  { id: "kniffel", name: "Kniffel", desc: "Würfeln, festhalten, punkten.", max: 10 },
  { id: "phase10", name: "Phase 10", desc: "Phasen sammeln und auslegen.", max: 6 },
  { id: "schwimmen", name: "Schwimmen", desc: "Tauschen und 31 erreichen.", max: 8 },
  { id: "zauberstich", name: "Zauberstich", desc: "Stiche ansagen und genau treffen.", max: 6 },
  { id: "sternbilder", name: "Sternbilder", desc: "Gemeinsam legen, nur mit Hinweisen.", max: 5, tag: "kooperativ" },
  { id: "sudoku", name: "Sudoku Battle", desc: "Dasselbe Sudoku für alle – wer ist schneller?", max: 8, noTv: true },
  { id: "maumau", name: "Mau-Mau", desc: "Karten loswerden, der Bube wünscht.", max: 5 },
  { id: "durak", name: "Durak", desc: "Angreifen, abwehren – oder aufnehmen.", max: 6 },
  { id: "glueck", name: "Glückssträhne", desc: "Karten ziehen, keine Zahl doppelt – wer hat zuerst 200?", max: 8 },
  { id: "eroberung", name: "Eroberungsspiel", desc: "Armeen verteilen, Regionen erobern, geheimen Auftrag erfüllen.", max: 6, localOnly: true },
];
export const ONLINE_GAMES = GAMES.filter((g) => !g.localOnly);
