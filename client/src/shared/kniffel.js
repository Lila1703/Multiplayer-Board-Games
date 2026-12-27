// Spiellogik für Kniffel – wird vom Server (online) und vom Browser (lokal und Anzeige) benutzt.
import { rollDie } from "./random.js";

// Die Felder des Blocks: oben Einser bis Sechser (up), unten die Kombinationen
export const CATS = [
  { id: "1", name: "Einser", up: true }, { id: "2", name: "Zweier", up: true },
  { id: "3", name: "Dreier", up: true }, { id: "4", name: "Vierer", up: true },
  { id: "5", name: "Fünfer", up: true }, { id: "6", name: "Sechser", up: true },
  { id: "tk", name: "Dreierpasch" }, { id: "vk", name: "Viererpasch" },
  { id: "fh", name: "Full House" }, { id: "ks", name: "Kleine Straße" },
  { id: "gs", name: "Große Straße" }, { id: "kn", name: "Kniffel" },
  { id: "ch", name: "Chance" },
];

// Punkte, die diese Würfel im Feld cat bringen
export function score(cat, dice) {
  const cnt = [0, 0, 0, 0, 0, 0, 0]; // cnt[v] = wie oft die Augenzahl v vorkommt
  dice.forEach((v) => cnt[v]++);
  const sum = dice.reduce((a, b) => a + b, 0);
  const max = Math.max(...cnt.slice(1));
  const has = (values) => values.every((v) => cnt[v] > 0);
  switch (cat) {
    case "tk": return max >= 3 ? sum : 0;
    case "vk": return max >= 4 ? sum : 0;
    case "fh": return cnt.includes(3) && cnt.includes(2) ? 25 : 0;
    case "ks": return has([1, 2, 3, 4]) || has([2, 3, 4, 5]) || has([3, 4, 5, 6]) ? 30 : 0;
    case "gs": return has([1, 2, 3, 4, 5]) || has([2, 3, 4, 5, 6]) ? 40 : 0;
    case "kn": return max === 5 ? 50 : 0;
    case "ch": return sum;
    default: return cnt[+cat] * +cat; // Einser bis Sechser
  }
}

// Summen eines Spielers (p.scores = { Feld-id: Punkte })
export const upperSum = (p) => CATS.filter((c) => c.up).reduce((a, c) => a + (p.scores[c.id] || 0), 0);
export const bonus = (p) => (upperSum(p) >= 63 ? 35 : 0);
export const total = (p) => Object.values(p.scores).reduce((a, b) => a + b, 0) + bonus(p);

// ---------- Spielzustand ----------
// held = festgehaltene Würfel, rolledMask = welche Würfel beim letzten Wurf gerollt sind (für die Animation),
// rolls = übrige Würfe im Zug, rolled = in diesem Zug schon gewürfelt, rollId zählt alle Würfe (für die Animation)
const NONE = () => [false, false, false, false, false];

export const createKniffel = (names) => ({
  names, scores: names.map(() => ({})), cur: 0, dice: [1, 1, 1, 1, 1],
  held: NONE(), rolledMask: NONE(), rolls: 3, rolled: false, rollId: 0, over: false,
});

export const kRoll = (s) => ({
  ...s, dice: s.dice.map((v, i) => (s.held[i] ? v : rollDie())),
  rolledMask: s.held.map((h) => !h), rolls: s.rolls - 1, rolled: true, rollId: s.rollId + 1,
});

// Würfel i festhalten oder loslassen (null = gerade nicht erlaubt)
export const kHold = (s, i) =>
  !s.rolled || s.rolls === 0 ? null : { ...s, held: s.held.map((h, k) => (k === i ? !h : h)) };

// Ergebnis in Feld cat eintragen, danach ist der Nächste dran (null = nicht erlaubt)
export function kPick(s, cat) {
  if (!s.rolled || !CATS.some((c) => c.id === cat) || cat in s.scores[s.cur]) return null;
  const scores = s.scores.map((p, i) => (i === s.cur ? { ...p, [cat]: score(cat, s.dice) } : p));
  const over = scores.every((p) => Object.keys(p).length === CATS.length);
  return {
    ...s, scores, over, cur: over ? s.cur : (s.cur + 1) % s.names.length,
    held: NONE(), rolledMask: NONE(), rolls: 3, rolled: false,
  };
}

// Spieler als { name, scores, i } für Block und Rangliste
export const kPlayers = (s) => s.names.map((name, i) => ({ name, scores: s.scores[i], i }));
