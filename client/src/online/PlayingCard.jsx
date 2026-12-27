import { SUITS, SUIT_NAMES, RANKS, isRed, suit, rank, cardName, cardCount } from "../shared/cards";
import { cx } from "../cx";
import "./Schwimmen.css"; // Aussehen der Karten (.scard)
import "./CardBack.css"; // Rückseite und Fächer der Mitspieler (.scard.back, .handbacks)

const CORNERS = ["tl", "tr", "bl", "br"];

// Spielkarte mit französischem Blatt. suitIndex = Farbe 0–3, rankText = Aufschrift in den Ecken (z. B. "10" oder "D").
// sel = ausgewählt, small = klein, className = zusätzliche Klassen, children = Zusätze auf der Karte.
// Ohne onClick ist die Karte nur Anzeige.
export function PlayingCard({ suitIndex, rankText, label, sel, small, className, onClick, children }) {
  return (
    <button className={cx("scard", isRed(suitIndex) && "red", sel && "sel", small && "small", className)}
      disabled={!onClick} onClick={onClick} aria-label={label} aria-pressed={onClick ? !!sel : undefined}>
      {CORNERS.map((c) => <span key={c} className={"corner " + c} aria-hidden="true">{rankText}</span>)}
      <span className="suit" aria-hidden="true">{SUITS[suitIndex]}</span>
      {children}
    </button>
  );
}

// Verdeckte Hand eines Spielers: so viele Rückseiten, wie er Karten hat, aufgefächert wie am Tisch.
// Die Zahl steht nur noch im Tooltip und für Screenreader da.
export function HandBacks({ count }) {
  if (!count) return null;
  const mid = (count - 1) / 2;
  const spread = Math.max(mid, 3); // wenige Karten stehen fast gerade, erst ab sieben ist der Fächer ganz offen
  return (
    <div className="handbacks" role="img" aria-label={cardCount(count)} title={cardCount(count)} style={{ "--n": Math.max(count - 1, 1) }}>
      {Array.from({ length: count }, (_, i) => <span key={i} className="scard back" style={{ "--t": (i - mid) / spread }} />)}
    </div>
  );
}

// Farbe als Symbol mit Namen („♥ Herz“), z. B. für Trumpf oder Wunschfarbe
export function SuitName({ suitIndex }) {
  return <span className={cx("mm-suit", isRed(suitIndex) && "red")}>{SUITS[suitIndex]} {SUIT_NAMES[suitIndex]}</span>;
}

// Karte des Skatblatts (Schwimmen, Mau-Mau)
export function SkatCard({ id, ...rest }) {
  return <PlayingCard suitIndex={suit(id)} rankText={RANKS[rank(id)]} label={cardName(id)} {...rest} />;
}
