// Spiellogik für Glückssträhne – wird vom Server benutzt (Mischen, Prüfen) und vom Browser (Anzeige).
// Reihum zieht man eine Karte oder hört auf. Wer eine Zahl doppelt hat, fliegt aus der Runde und bekommt 0 Punkte.
// Wer 7 verschiedene Zahlen vor sich liegen hat, beendet die Runde sofort und bekommt 15 Bonuspunkte. Wer zuerst 200 hat, gewinnt.
//
// Karten sind kurze Texte: "n0" … "n12" Zahlen, "+2" … "+10" Pluskarten, "x2" verdoppelt die Zahlen,
// "freeze" (Einfrieren), "three" (Drei ziehen), "chance" (Schutzschild).
import { shuffle } from "./random.js";

export const GOAL = 200;
export const SEVEN = 7; // so viele verschiedene Zahlen beenden die Runde
export const SEVEN_BONUS = 15;

export const isNum = (c) => c[0] === "n";
export const num = (c) => Number(c.slice(1));
export const isMod = (c) => c[0] === "+" || c === "x2";
export const isAction = (c) => c === "freeze" || c === "three" || c === "chance";
export const ACTION_NAMES = { freeze: "Einfrieren", three: "Drei ziehen", chance: "Schutzschild" };
export const cardName = (c) => (isNum(c) ? String(num(c)) : ACTION_NAMES[c] ?? (c === "x2" ? "×2" : c));

// 94 Karten: von jeder Zahl so viele Karten, wie sie zählt (die 0 einmal), dazu 6 Pluskarten und je 3 Aktionskarten
export function fullDeck() {
  const d = ["n0"];
  for (let n = 1; n <= 12; n++) for (let k = 0; k < n; k++) d.push("n" + n);
  d.push("+2", "+4", "+6", "+8", "+10", "x2");
  for (const a of ["freeze", "three", "chance"]) d.push(a, a, a);
  return d;
}


export const uniqueNums = (cards) => new Set(cards.filter(isNum)).size;

// Punkte der Karten vor einem Spieler: Zahlen (×2, falls dabei), dann Pluskarten, dann der Bonus für 7 verschiedene
export function score(cards) {
  let sum = cards.filter(isNum).reduce((a, c) => a + num(c), 0);
  if (cards.includes("x2")) sum *= 2;
  sum += cards.filter((c) => c[0] === "+").reduce((a, c) => a + Number(c.slice(1)), 0);
  if (uniqueNums(cards) >= SEVEN) sum += SEVEN_BONUS;
  return sum;
}
// Was die Runde einem Spieler bringt: Wer doppelt gezogen hat, bekommt nichts
export const roundPoints = (p) => (p.status === "bust" ? 0 : score(p.cards));

// Status in der Runde: "in" (spielt noch), "stayed" (hat aufgehört), "frozen" (eingefroren), "bust" (doppelt – 0 Punkte), "seven" (7 verschiedene)
const active = (s) => s.players.map((p, i) => (p.status === "in" ? i : -1)).filter((i) => i >= 0);
const roundOver = (s) => s.stage !== "play";
const log = (s, text) => { s.log.push(text); if (s.log.length > 8) s.log.shift(); };

function drawCard(s) {
  if (!s.deck.length) { s.deck = shuffle(s.discard); s.discard = []; log(s, "Der Ablagestapel wird neu gemischt."); }
  return s.deck.pop() ?? null; // nur leer, wenn wirklich alle Karten vor den Spielern liegen
}

function startRound(s) {
  s.players = s.names.map(() => ({ cards: [], status: "in" }));
  s.queue = []; s.pending = null; s.result = null; s.stage = "play";
  s.cur = s.starter;
  log(s, `Runde ${s.roundNo} – ${s.names[s.starter]} fängt an.`);
}

// opts.showRisk: Wer dran ist, sieht die Wahrscheinlichkeit einer doppelten Zahl (in der Lobby wählbar, Standard aus)
export function createGlueck(names, opts = {}) {
  const s = { names, showRisk: !!opts?.showRisk, totals: names.map(() => 0), roundNo: 1, starter: 0, deck: shuffle(fullDeck()), discard: [], log: [], winner: null };
  startRound(s);
  return s;
}

function endRound(s) {
  const pts = s.players.map(roundPoints);
  pts.forEach((p, i) => (s.totals[i] += p));
  s.result = { pts, seven: s.players.findIndex((p) => p.status === "seven") };
  s.players.forEach((p) => s.discard.push(...p.cards, ...(p.lost || [])));
  s.queue.forEach((q) => s.discard.push(q.card));
  s.queue = []; s.pending = null;
  // Wer 200 erreicht hat und allein vorne liegt, gewinnt – bei Gleichstand an der Spitze geht es weiter
  const best = Math.max(...s.totals);
  const top = s.totals.map((t, i) => (t === best ? i : -1)).filter((i) => i >= 0);
  if (best >= GOAL && top.length === 1) { s.winner = top[0]; s.stage = "over"; } else s.stage = "between";
}

// Eine Karte an Spieler pi. three = Liste, in der Aktionskarten während „Drei ziehen“ bis zum Schluss warten (sonst null).
function take(s, pi, three) {
  const p = s.players[pi], name = s.names[pi];
  const c = drawCard(s);
  if (c === null) { log(s, "Keine Karten mehr – die Runde endet."); endRound(s); return; }
  if (isNum(c)) {
    if (p.cards.includes(c)) {
      if (p.cards.includes("chance")) {
        p.cards.splice(p.cards.indexOf("chance"), 1);
        s.discard.push(c, "chance");
        log(s, `${name} zieht eine zweite ${num(c)} – das Schutzschild rettet!`);
        return;
      }
      p.cards.push(c); p.status = "bust";
      log(s, `${name} zieht eine zweite ${num(c)} – raus, 0 Punkte!`);
      return;
    }
    p.cards.push(c);
    if (uniqueNums(p.cards) >= SEVEN) {
      p.status = "seven";
      log(s, `${name} hat ${SEVEN} verschiedene Zahlen! +${SEVEN_BONUS} und die Runde ist vorbei.`);
      endRound(s);
      return;
    }
    log(s, `${name} zieht eine ${num(c)}.`);
  } else if (isMod(c)) {
    p.cards.push(c);
    log(s, `${name} zieht ${c === "x2" ? "×2 – die Zahlen zählen doppelt" : c}.`);
  } else if (c === "chance" && !p.cards.includes("chance")) {
    p.cards.push(c);
    log(s, `${name} bekommt ein Schutzschild.`);
  } else {
    // Einfrieren, Drei ziehen oder ein zweites Schutzschild: Der Spieler entscheidet, wen es trifft
    log(s, `${name} zieht „${ACTION_NAMES[c]}“${c === "chance" ? " – hat aber schon eins und muss es abgeben" : ""}.`);
    if (three) three.push(c); else s.queue.unshift({ card: c, owner: pi });
  }
}

// Wen eine Aktionskarte treffen darf
export function targets(s, q) {
  const act = active(s);
  if (q.card === "chance") return act.filter((i) => i !== q.owner && !s.players[i].cards.includes("chance"));
  return act;
}

function apply(s, q, t) {
  const p = s.players[t], from = s.names[q.owner], to = q.owner === t ? "sich selbst" : s.names[t];
  if (q.card === "chance") {
    p.cards.push("chance");
    log(s, `${from} gibt das Schutzschild an ${s.names[t]}.`);
  } else if (q.card === "freeze") {
    p.status = "frozen";
    (p.lost ||= []).push("freeze");
    log(s, `${from} friert ${to} ein – ${roundPoints(p)} Punkte sind sicher.`);
  } else if (q.card === "three") {
    (p.lost ||= []).push("three");
    log(s, `${from} lässt ${to} drei Karten ziehen.`);
    const later = [];
    for (let k = 0; k < 3 && !roundOver(s) && p.status === "in"; k++) take(s, t, later);
    // Aktionskarten aus den drei Karten kommen danach dran – außer der Spieler ist rausgeflogen
    if (roundOver(s) || p.status === "bust") { s.discard.push(...later); return; }
    s.queue.unshift(...later.map((card) => ({ card, owner: t })));
  }
}

// Wartende Aktionskarten abarbeiten. Gibt es nur ein mögliches Ziel, geht es automatisch; sonst wartet s.pending auf eine Wahl.
function settle(s) {
  s.pending = null;
  while (!roundOver(s) && s.queue.length) {
    const q = s.queue[0];
    const opts = s.players[q.owner].status === "bust" ? [] : targets(s, q);
    if (opts.length > 1) { s.pending = q; return; }
    s.queue.shift();
    if (opts.length === 1) apply(s, q, opts[0]);
    else { s.discard.push(q.card); if (q.card === "chance") log(s, "Niemand kann das Schutzschild nehmen – es kommt weg."); }
  }
}

// Der Nächste, der noch spielt (auch wieder der Spieler selbst, wenn sonst keiner mehr dabei ist)
function advance(s) {
  if (roundOver(s) || s.pending) return;
  const n = s.names.length;
  for (let k = 1; k <= n; k++) {
    const i = (s.cur + k) % n;
    if (s.players[i].status === "in") { s.cur = i; return; }
  }
  endRound(s);
}

// Alles ist offen – nur die Reihenfolge des Stapels bleibt geheim. Die Risiko-Zahlen gibt es nur, wenn der Host sie eingeschaltet hat.
export function viewGlueck(s) {
  return { ...s, deck: s.deck.length, discard: s.discard.length, risk: s.showRisk ? riskTable(s) : null };
}

// Für jede Zahl: Wie viele Karten mit ihr liegen noch im Stapel? Das kann jeder am Tisch selbst abzählen, weil alle Karten offen liegen.
// Ist der Stapel leer, wird vor dem nächsten Ziehen der Ablagestapel gemischt – dann zählt der.
function riskTable(s) {
  const pile = s.deck.length ? s.deck : s.discard, left = {};
  for (const c of pile) if (isNum(c)) left[c] = (left[c] || 0) + 1;
  return { left, total: pile.length };
}
// Wie wahrscheinlich ist es, mit der nächsten Karte eine Zahl doppelt zu haben?
export const bustChance = (risk, cards) =>
  risk.total ? [...new Set(cards.filter(isNum))].reduce((a, c) => a + (risk.left[c] || 0), 0) / risk.total : 0;

export function act(st, pi, a) {
  const s = structuredClone(st);
  const err = (error) => ({ error });
  if (a.type === "next") {
    if (s.stage !== "between") return err("Gerade nicht möglich.");
    s.roundNo++; s.starter = (s.starter + 1) % s.names.length;
    startRound(s);
    return { state: s };
  }
  if (s.stage !== "play") return err("Die Runde ist vorbei.");

  if (a.type === "target") {
    const q = s.pending;
    if (!q || q.owner !== pi) return err("Du musst gerade niemanden wählen.");
    if (!targets(s, q).includes(a.target)) return err("Diesen Spieler kannst du nicht wählen.");
    s.queue.shift();
    apply(s, q, a.target);
    settle(s); advance(s);
    return { state: s };
  }

  if (s.pending) return err(`Erst muss ${s.names[s.pending.owner]} wählen.`);
  if (s.cur !== pi) return err("Du bist nicht dran.");
  const p = s.players[pi];
  if (a.type === "draw") {
    take(s, pi, null);
    settle(s); advance(s);
  } else if (a.type === "stay") {
    if (!p.cards.length) return err("In deinem ersten Zug musst du ziehen.");
    p.status = "stayed";
    log(s, `${s.names[pi]} hört auf und sichert ${roundPoints(p)} Punkte.`);
    advance(s);
  } else return err("Unbekannte Aktion.");
  return { state: s };
}
