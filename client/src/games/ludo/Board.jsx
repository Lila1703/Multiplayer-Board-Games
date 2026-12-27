import { useState } from "react";
import { FIELDS, cellOf, pos, movable } from "../../shared/ludo";
import { cx } from "../../cx";

// Spielfeld mit allen Figuren (lokal und online).
// canMove: Der Spieler am Zug darf jetzt ziehen – dann leuchten seine Figuren und ihre Zielfelder blinken.
// rotate (Grad) dreht das Brett; boardRef braucht das lokale Spiel für die Drehanimation.
export default function Board({ s, canMove, onMove, rotate, boardRef }) {
  const [hover, setHover] = useState(null); // Figur, über der die Maus gerade ist
  const seat = (i) => s.seats[i];
  const go = (k) => { setHover(null); onMove(k); };

  return (
    <section className="board" aria-label="Spielfeld" ref={boardRef} style={{ transform: `rotate(${rotate}deg)` }}>
      {FIELDS.map((f, i) => <div key={i} className={`cell ${f.cls}`} style={pos(f.r, f.c)} />)}

      {/* Zielfelder der Figuren, die ziehen dürfen */}
      {canMove && s.pieces[s.cur].map((prog, k) => {
        if (!movable(s, s.cur, k)) return null;
        const [r, c] = cellOf(seat(s.cur), prog < 0 ? 0 : prog + s.die, k);
        return (
          <button key={`v${k}`} className={cx("preview", `p${seat(s.cur)}`, hover === k && "on")} style={pos(r, c)}
            aria-label={`Figur ${k + 1} hierher ziehen`} onClick={() => go(k)}
            onMouseEnter={() => setHover(k)} onMouseLeave={() => setHover(null)} />
        );
      })}

      {s.pieces.map((pieces, i) => pieces.map((prog, k) => {
        const [r, c] = cellOf(seat(i), prog, k);
        const can = canMove && s.cur === i && movable(s, i, k);
        return (
          <button key={`${i}-${k}`} className={cx("piece", `p${seat(i)}`, can && "can")} style={pos(r, c)}
            disabled={!can} onClick={() => go(k)}
            onMouseEnter={() => can && setHover(k)} onMouseLeave={() => setHover(null)}
            onFocus={() => can && setHover(k)} onBlur={() => setHover(null)}
            aria-label={`${s.names[i]} Figur ${k + 1}`} />
        );
      }))}
    </section>
  );
}
