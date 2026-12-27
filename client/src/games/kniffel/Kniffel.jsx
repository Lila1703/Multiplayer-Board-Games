import { useState, useRef } from "react";
import PlayerSetup from "../../components/PlayerSetup";
import Die3D from "../../components/Die3D";
import { ROLL_MS, addSpins, bounce } from "../../components/dice";
import { CATS, score, upperSum, bonus, total, createKniffel, kRoll, kHold, kPick, kPlayers } from "../../shared/kniffel";
import { GAMES } from "../catalog";
import { cx } from "../../cx";
import { useActiveColumn } from "./useActiveColumn";
import "./Kniffel.css";

const MAX_PLAYERS = GAMES.find((g) => g.id === "kniffel").max;
const NO_SPINS = [0, 0, 0, 0, 0];

// Kniffel-Würfel: ein Knopf zum Festhalten mit dem 3D-Würfel darin (auch für Online-Kniffel)
export function Die({ value, spins, held, disabled, onClick, innerRef, label }) {
  return (
    <button ref={innerRef} className={cx("die", held && "held")} disabled={disabled} onClick={onClick} aria-label={label}>
      <Die3D value={value} spins={spins} />
    </button>
  );
}

// Kniffel an einem Gerät. Die Regeln kommen aus shared/kniffel.js, hier geht es nur um Anzeige und Animation.
export default function Kniffel({ onBack }) {
  const [s, setS] = useState(() => createKniffel(["Spieler 1"]));
  const [setup, setSetup] = useState(true); // Dialog „Wie viele Spieler?“ ist offen
  const [spins, setSpins] = useState(NO_SPINS);
  const [busy, setBusy] = useState(false); // Würfel rollen noch
  const dieRefs = useRef([]);
  const scrollRef = useActiveColumn(s.cur, s.names.length);
  const players = kPlayers(s);

  const start = (names) => { setS(createKniffel(names)); setSpins(NO_SPINS); setSetup(false); };

  function roll() {
    if (busy || s.rolls === 0) return;
    const next = kRoll(s);
    setSpins(spins.map((k, i) => (s.held[i] ? k : addSpins(k))));
    s.held.forEach((h, i) => !h && bounce(dieRefs.current[i]));
    setS(next);
    setBusy(true);
    setTimeout(() => setBusy(false), ROLL_MS);
  }
  const hold = (i) => { const next = !busy && kHold(s, i); if (next) setS(next); };
  const pick = (cat) => { const next = !busy && kPick(s, cat); if (next) setS(next); };

  const hint = busy ? "" : !s.rolled ? "Würfle zum Start deines Zugs."
    : s.rolls > 0 ? "Tippe auf Würfel, die du behalten willst – oder trage ein Ergebnis ein."
      : "Keine Würfe mehr – wähle ein Feld in der Tabelle.";

  const ranked = [...players].sort((a, b) => total(b) - total(a));
  const winners = ranked.filter((p) => total(p) === total(ranked[0]));

  const row = (c) => (
    <tr key={c.id}>
      <td>{c.name}</td>
      {players.map((p) => {
        const active = p.i === s.cur;
        let content = null;
        if (c.id in p.scores) content = p.scores[c.id];
        else if (active && s.rolled && !busy) {
          const v = score(c.id, s.dice);
          content = <button className={cx("pick", v === 0 && "zero")} onClick={() => pick(c.id)}>{v}</button>;
        }
        return <td key={p.i} className={active ? "active-col" : ""}>{content}</td>;
      })}
    </tr>
  );

  return (
    <main>
      <header>
        {onBack && <button className="ghost" onClick={onBack}>← Spielauswahl</button>}
        <h1>Kniffel</h1>
        <div className="status" aria-live="polite">
          <b>{s.names[s.cur]}</b> ist dran · {s.rolls} {s.rolls === 1 ? "Wurf" : "Würfe"} übrig
        </div>
      </header>

      <div className="layout">
        <section className="tray dock" aria-label="Würfel">
          <div className="dice">
            {s.dice.map((v, i) => (
              <Die key={i} value={v} spins={spins[i]} held={s.held[i]}
                disabled={!s.rolled || busy} label={`Würfel ${i + 1}`}
                innerRef={(el) => (dieRefs.current[i] = el)} onClick={() => hold(i)} />
            ))}
          </div>
          <div className="controls">
            <button className="roll" onClick={roll} disabled={busy || s.rolls === 0}>
              {s.rolled ? "Nochmal würfeln" : "Würfeln"}
            </button>
            <p className="hint">{hint}</p>
          </div>
          <button className="ghost" onClick={() => setSetup(true)}>Neues Spiel</button>
        </section>

        <section className="sheet kn">
          <div className="scroll" ref={scrollRef}>
            <table style={{ "--cols": players.length }}>
              <thead>
                <tr>
                  <th>Kategorie</th>
                  {players.map((p) => <th key={p.i} className={p.i === s.cur ? "active" : ""}>{p.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {CATS.filter((c) => c.up).map(row)}
                <tr>
                  <td>Bonus (ab 63)</td>
                  {players.map((p) => <td key={p.i}>{bonus(p) || `${upperSum(p)}/63`}</td>)}
                </tr>
                <tr className="sep"><td colSpan={players.length + 1} /></tr>
                {CATS.filter((c) => !c.up).map(row)}
                <tr className="sum">
                  <td>Gesamt</td>
                  {players.map((p) => <td key={p.i}>{total(p)}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {setup && (
        <div className="overlay"><div className="card">
          <PlayerSetup title="Kniffel" min={1} max={MAX_PLAYERS} onStart={start} onBack={onBack} />
        </div></div>
      )}
      {!setup && s.over && (
        <div className="overlay"><div className="card">
          <h2>{winners.map((p) => p.name).join(" und ")} {winners.length > 1 ? "gewinnen" : "gewinnt"}!</h2>
          <p>{ranked.map((p) => <span key={p.i}>{p.name}: <b>{total(p)}</b><br /></span>)}</p>
          <div className="opts">
            <button className="wide" onClick={() => start(s.names)}>Nochmal spielen</button>
          </div>
        </div></div>
      )}
    </main>
  );
}
