// Zufall für alle Spiele (Server und Browser)

// Mischt das Array an Ort und Stelle (Fisher-Yates) und gibt es zurück
export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Ein Würfelwurf: 1 bis 6
export const rollDie = () => 1 + Math.floor(Math.random() * 6);
