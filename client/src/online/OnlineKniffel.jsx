import { useState, useRef, useEffect } from "react";
import { Die } from "../games/kniffel/Kniffel";
import { useActiveColumn } from "../games/kniffel/useActiveColumn";
import { ROLL_MS, addSpins, bounce } from "../components/dice";
import { CATS, score, upperSum, bonus, total, kPlayers } from "../shared/kniffel";
import { cx } from "../cx";
import { GameHeader, AfterGame } from "./GameParts";

export default function OnlineKniffel({ room, me, socket, onLeave }) {
  const s = room.state;
  const tv = !!me.tv; // Fernseher: zeigt Würfel und Block, gewürfelt wird am Handy
  const myTurn = s.cur === me.index && !s.over;
  const [spins, setSpins] = useState([0, 0, 0, 0, 0]);
  const [settled, setSettled] = useState(true); // Würfel sind zur Ruhe gekommen
  const dieRefs = useRef([]);
  const lastRoll = useRef(s.rollId);
  const scrollRef = useActiveColumn(s.cur, s.names.length);

  // Neuer Wurf: die gerollten Würfel drehen und hüpfen lassen
  useEffect(() => {
    if (s.rollId === lastRoll.current) return;
    lastRoll.current = s.rollId;
    setSpins((sp) => sp.map((k, i) => (s.rolledMask[i] ? addSpins(k) : k)));
    s.rolledMask.forEach((rolled, i) => rolled && bounce(dieRefs.current[i]));
    setSettled(false);
    const t = setTimeout(() => setSettled(true), ROLL_MS);
    return () => clearTimeout(t);
  }, [s.rollId]);

  const players = kPlayers(s);
  // Spalten der Tabelle: die eigene ganz links (bleibt beim seitlichen Scrollen stehen), danach die anderen in Zugreihenfolge.
  // Der Fernseher hat keine eigene Spalte: alle der Reihe nach.
  const cols = tv ? players : players.map((_, k) => players[(me.index + k) % players.length]);
  const own = (p) => p.i === me.index && "own";
  const who = room.players[s.cur];
  const canRoll = myTurn && s.rolls > 0 && settled;
  const canPick = myTurn && s.rolled && settled;
  const hint = !settled ? ""
    : tv ? (s.over ? "" : !s.rolled ? `${who.name} würfelt …` : `${who.name} überlegt …`)
    : !myTurn ? `${who.name} ist dran …`
    : !s.rolled ? "Du bist dran – würfle!"
    : s.rolls > 0 ? "Tippe auf Würfel, die du behalten willst – oder trage ein Ergebnis ein."
    : "Keine Würfe mehr – wähle ein Feld in der Tabelle.";

  const row = (c) => (
    <tr key={c.id}>
      <td>{c.name}</td>
      {cols.map((p) => {
        const active = p.i === s.cur;
        let content = null;
        if (c.id in p.scores) content = p.scores[c.id];
        else if (active && s.rolled && settled && !s.over) {
          // Vorschau nur in der Spalte des Spielers am Zug – für alle sichtbar, anklicken kann nur er
          const v = score(c.id, s.dice);
          content = canPick
            ? <button className={cx("pick", v === 0 && "zero")} onClick={() => socket.emit("k:pick", c.id)}>{v}</button>
            : <span className={cx("peek", v === 0 && "zero")}>{v}</span>;
        }
        return <td key={p.i} className={cx(own(p), active && "active-col")}>{content}</td>;
      })}
    </tr>
  );

  const ranked = [...players].sort((a, b) => total(b) - total(a));
  const winners = ranked.filter((p) => total(p) === total(ranked[0]));

  return (
    <main className={tv ? "kn-tv tv" : undefined}>
      <GameHeader title={`Online Kniffel · ${room.code}`} onLeave={onLeave}>
        <b>{who.name}</b> ist dran{who.connected ? "" : " (offline)"} · {s.rolls} {s.rolls === 1 ? "Wurf" : "Würfe"} übrig
      </GameHeader>

      <div className="layout">
        <section className={cx("tray", !tv && "dock")} aria-label="Würfel">
          <div className="dice">
            {s.dice.map((v, i) => (
              <Die key={i} value={v} spins={spins[i]} held={s.held[i]} label={`Würfel ${i + 1}`}
                disabled={!myTurn || !s.rolled || s.rolls === 0 || !settled}
                innerRef={(el) => (dieRefs.current[i] = el)} onClick={() => socket.emit("k:hold", i)} />
            ))}
          </div>
          <div className="controls">
            {!tv && (
              <button className="roll" disabled={!canRoll} onClick={() => socket.emit("k:roll")}>
                {s.rolled ? "Nochmal würfeln" : "Würfeln"}
              </button>
            )}
            <p className="hint">{hint}</p>
          </div>
        </section>

        <section className="sheet kn"><div className="scroll" ref={scrollRef}><table style={{ "--cols": players.length }}>
          <thead><tr><th>Kategorie</th>
            {cols.map((p) => (
              <th key={p.i} className={cx(own(p), p.i === s.cur && "active")}>
                {p.name}{p.i === me.index && <span className="lg-only"> (du)</span>}
              </th>
            ))}
          </tr></thead>
          <tbody>
            {CATS.filter((c) => c.up).map(row)}
            <tr><td>Bonus (ab 63)</td>{cols.map((p) => <td key={p.i} className={cx(own(p))}>{bonus(p) || `${upperSum(p)}/63`}</td>)}</tr>
            <tr className="sep"><td colSpan={players.length + 1} /></tr>
            {CATS.filter((c) => !c.up).map(row)}
            <tr className="sum"><td>Gesamt</td>{cols.map((p) => <td key={p.i} className={cx(own(p))}>{total(p)}</td>)}</tr>
          </tbody>
        </table></div></section>
      </div>

      {s.over && settled && (
        <div className="overlay"><div className="card">
          <h2>{winners.map((p) => p.name).join(" und ")} {winners.length > 1 ? "gewinnen" : "gewinnt"}!</h2>
          <p>{ranked.map((p) => <span key={p.i}>{p.name}: <b>{total(p)}</b><br /></span>)}</p>
          <AfterGame me={me} socket={socket} />
          <button className="ghost" onClick={onLeave}>Raum verlassen</button>
        </div></div>
      )}
    </main>
  );
}
