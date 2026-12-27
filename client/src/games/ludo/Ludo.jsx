import { useState, useRef, useEffect } from "react";
import PlayerSetup from "../../components/PlayerSetup";
import Die3D from "../../components/Die3D";
import { ROLL_MS, addSpins, bounce } from "../../components/dice";
import { createGame, roll, afterWait, move } from "../../shared/ludo";
import Board from "./Board";
import "./Ludo.css";

const WAIT_MS = 900; // so lange bleibt „Kein Zug möglich.“ stehen

// Mensch ärgere dich nicht an einem Gerät. Die Regeln kommen aus shared/ludo.js.
export default function Ludo({ onBack }) {
  const [g, setG] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [spins, setSpins] = useState(0);
  const dieRef = useRef(null);
  const board = useBoardRotation(g ? g.seats[g.cur] : 0);

  if (!g) {
    return (
      <div className="overlay"><div className="card">
        <PlayerSetup title="Mensch ärgere dich nicht" min={2} max={4} onBack={onBack} onStart={(names) => setG(createGame(names))} />
      </div></div>
    );
  }

  function rollDie() {
    if (g.phase !== "roll" || rolling) return;
    const next = roll(g);
    setSpins(addSpins(spins));
    bounce(dieRef.current);
    setG(next);
    setRolling(true);
    setTimeout(() => {
      setRolling(false);
      // Kein Zug möglich: kurz anzeigen, dann nochmal würfeln oder der Nächste ist dran (außer es wurde inzwischen neu gestartet)
      if (next.phase === "wait") setTimeout(() => setG((cur) => (cur === next ? afterWait(next) : cur)), WAIT_MS);
    }, ROLL_MS);
  }

  const allBase = g.pieces[g.cur].every((q) => q < 0);
  const hint = rolling ? "" : g.msg || (g.phase === "move" ? "Tippe auf eine leuchtende Figur oder auf das blinkende Zielfeld."
    : allBase ? `Du brauchst eine 6 (Versuch ${4 - g.tries} von 3).` : "Würfle!");

  return (
    <main>
      <header>
        <button className="ghost" onClick={onBack}>← Spielauswahl</button>
        <h1>Mensch ärgere dich nicht</h1>
        <div className="status" aria-live="polite">
          <span className={`dot p${g.seats[g.cur]}`} /><b>{g.names[g.cur]}</b> ist dran
        </div>
      </header>

      <div className="layout">
        <section className="tray">
          <div className="dicebox"><Die3D value={g.die} spins={spins} innerRef={dieRef} /></div>
          <div className="controls">
            <button className="roll" onClick={rollDie} disabled={g.phase !== "roll" || rolling}>Würfeln</button>
            <p className="hint">{hint}</p>
          </div>
          <button className="ghost" onClick={() => setG(null)}>Neues Spiel</button>
        </section>

        <Board s={g} canMove={g.phase === "move" && !rolling} onMove={(k) => setG(move(g, k))}
          rotate={board.quarters * 90} boardRef={board.ref} />
      </div>

      {g.winner !== null && (
        <div className="overlay"><div className="card">
          <h2>{g.names[g.winner]} gewinnt!</h2>
          <div className="opts">
            <button className="wide" onClick={() => setG(createGame(g.names))}>Nochmal spielen</button>
          </div>
          <button className="ghost" onClick={onBack}>Zur Spielauswahl</button>
        </div></div>
      )}
    </main>
  );
}

// Das Brett dreht sich mit, damit der Spieler am Zug unten links sitzt (Sitz 3 = unten links).
// quarters = aktuelle Drehung in Vierteldrehungen im Uhrzeigersinn; der Wechsel wird animiert.
function useBoardRotation(seat) {
  const ref = useRef(null);
  const quarters = useRef(3);
  const prevBase = useRef(3);
  const base = (3 - seat + 4) % 4;
  useEffect(() => {
    const d = ((base - prevBase.current + 5) % 4) - 1; // kürzeste Richtung: -1, 0, 1 oder 2
    prevBase.current = base;
    if (!d) return;
    const from = quarters.current * 90;
    const to = from + d * 90;
    quarters.current += d;
    const el = ref.current;
    if (!el) return;
    el.style.transform = `rotate(${to}deg)`;
    el.animate([
      { transform: `rotate(${from}deg) scale(1)` },
      { transform: `rotate(${(from + to) / 2}deg) scale(0.7)`, offset: 0.5 },
      { transform: `rotate(${to}deg) scale(1)` },
    ], { duration: 900, delay: 400, easing: "ease-in-out", fill: "backwards" });
  }, [base]);
  return { ref, quarters: quarters.current };
}
