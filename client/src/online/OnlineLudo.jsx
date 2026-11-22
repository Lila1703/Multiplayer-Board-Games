import { useState, useRef, useEffect } from "react";
import Die3D from "../components/Die3D";
import { ROLL_MS, addSpins, bounce } from "../components/dice";
import Board from "../games/ludo/Board";
import { GameHeader, AfterGame } from "./GameParts";
import "../games/ludo/Ludo.css";

export default function OnlineLudo({ room, me, socket, onLeave }) {
  const s = room.state;
  const myTurn = s.cur === me.index;
  const [settled, setSettled] = useState(true); // Würfel ist zur Ruhe gekommen
  const [spins, setSpins] = useState(0);
  const dieRef = useRef(null);
  const lastRoll = useRef(s.rollId);

  // Neuer Wurf (von wem auch immer): Würfel drehen und hüpfen lassen
  useEffect(() => {
    if (s.rollId === lastRoll.current) return;
    lastRoll.current = s.rollId;
    setSpins((x) => addSpins(x));
    bounce(dieRef.current);
    setSettled(false);
    const t = setTimeout(() => setSettled(true), ROLL_MS);
    return () => clearTimeout(t);
  }, [s.rollId]);

  const playing = settled && s.winner === null;
  const canMove = myTurn && s.phase === "move" && playing;
  const canRoll = myTurn && s.phase === "roll" && playing;
  const who = room.players[s.cur];
  const hint = s.winner !== null ? "" : s.msg || (!settled ? "" : myTurn
    ? (s.phase === "move" ? "Tippe auf eine leuchtende Figur oder auf das blinkende Zielfeld." : "Du bist dran – würfle!")
    : `${who.name} ist dran …`);
  // Das Brett ist so gedreht, dass der eigene Sitz unten links ist
  const rotate = ((3 - s.seats[me.index] + 4) % 4) * 90;

  return (
    <main>
      <GameHeader title={`Online · Raum ${room.code}`} onLeave={onLeave}>
        <span className={`dot p${s.seats[s.cur]}`} /><b>{who.name}</b> ist dran{who.connected ? "" : " (offline)"}
      </GameHeader>

      <div className="layout">
        <section className="tray">
          <div className="dicebox"><Die3D value={s.die} spins={spins} innerRef={dieRef} /></div>
          <div className="controls">
            <button className="roll" disabled={!canRoll} onClick={() => socket.emit("roll")}>Würfeln</button>
            <p className="hint">{hint}</p>
          </div>
          <p className="hint">
            {room.players.map((p, i) => (
              <span key={i}><span className={`dot p${s.seats[i]}`} />{p.name}{i === me.index ? " (du)" : ""}{p.connected ? "" : " – offline"}<br /></span>
            ))}
          </p>
        </section>

        <Board s={s} canMove={canMove} onMove={(k) => socket.emit("move", k)} rotate={rotate} />
      </div>

      {s.winner !== null && settled && (
        <div className="overlay"><div className="card">
          <h2>{s.names[s.winner]} gewinnt!</h2>
          <AfterGame me={me} socket={socket} />
          <button className="ghost" onClick={onLeave}>Raum verlassen</button>
        </div></div>
      )}
    </main>
  );
}
