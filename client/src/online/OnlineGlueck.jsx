import { useEffect, useState } from "react";
import { GOAL, SEVEN, SEVEN_BONUS, ACTION_NAMES, isNum, num, isMod, uniqueNums, roundPoints, targets, bustChance, cardName } from "../shared/glueck";
import "./Schwimmen.css"; // Grundlayout (.sw: Panels, Knöpfe, Regeln, Ergebnisliste)
import "./Glueck.css";

// Jede Zahl hat ihre eigene Farbe, damit man doppelte auf einen Blick sieht
const NUM_COLORS = ["#6b7280", "#c0392b", "#d35400", "#b7791f", "#5a8f29", "#1e8449", "#138d75", "#1f7a9c", "#2e5fa8", "#5b3fa0", "#8e3a99", "#b03a6f", "#7a2e1f"];
const ICONS = { freeze: "❄️", three: "🎴", chance: "🛡️" };

function GCard({ c, bust }) {
  if (isNum(c)) {
    const n = num(c);
    return (
      <span className={"gcard num" + (bust ? " bust" : "")} style={{ "--c": NUM_COLORS[n] }} aria-label={`${n}${bust ? " (doppelt)" : ""}`}>
        <span className="corner" aria-hidden="true">{n}</span><b aria-hidden="true">{n}</b>
      </span>
    );
  }
  if (isMod(c)) return <span className="gcard mod" aria-label={cardName(c)}><b aria-hidden="true">{cardName(c)}</b></span>;
  return (
    <span className={"gcard act " + c} aria-label={ACTION_NAMES[c]}>
      <span className="icon" aria-hidden="true">{ICONS[c]}</span><small aria-hidden="true">{ACTION_NAMES[c]}</small>
    </span>
  );
}

// Karten vor einem Spieler: Zahlen aufsteigend (die doppelte rot dahinter), dann Pluskarten, dann das Schutzschild
function Cards({ p }) {
  const nums = p.cards.filter(isNum), dup = p.status === "bust" ? nums[nums.length - 1] : null;
  const ordered = [...new Set(nums)].sort((a, b) => num(a) - num(b));
  const rest = p.cards.filter((c) => !isNum(c)).sort((a, b) => (a === "chance") - (b === "chance"));
  return (
    <div className="gl-cards">
      {ordered.map((c) => <GCard key={c} c={c} />)}
      {dup && <GCard key={dup + "-dup"} c={dup} bust />}
      {rest.map((c) => <GCard key={c} c={c} />)}
      {!p.cards.length && <span className="gl-empty">noch keine Karten</span>}
    </div>
  );
}

const STATUS = { stayed: "✋ aufgehört", frozen: "❄️ eingefroren", bust: "💥 doppelt – 0", seven: `⭐ ${SEVEN} Zahlen!` };

export default function OnlineGlueck({ room, me, socket, onLeave }) {
  const s = room.state;
  const mine = me.index;
  const tv = !!me.tv; // Fernseher: zeigt nur den Tisch, keine Knöpfe
  const playing = s.stage === "play";
  const actor = s.pending ? s.pending.owner : s.cur; // wer gerade etwas tun muss
  const myTurn = playing && !s.pending && s.cur === mine;
  const choosing = playing && s.pending?.owner === mine;
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false); // verhindert Doppeltippen, bis der Server geantwortet hat
  useEffect(() => { setErr(""); setBusy(false); }, [s.cur, s.roundNo, s.stage, s.pending, s.log.length]);

  const act = (a) => { setBusy(true); socket.emit("gl:act", a, (res) => { setBusy(false); setErr(res?.error || ""); }); };
  const who = room.players[actor];
  const p = mine >= 0 ? s.players[mine] : null;
  const risk = p ? Math.round(bustChance(s.risk, p.cards) * 100) : 0;
  const shield = p?.cards.includes("chance");
  const hint = err || (!p || !playing ? ""
    : choosing ? ""
    : myTurn ? (p.cards.length ? "Noch eine Karte ziehen – oder aufhören und die Punkte sichern?" : "Dein erster Zug: Zieh eine Karte.")
    : p.status === "bust" ? "Doppelt gezogen – diese Runde gibt es für dich keine Punkte."
    : p.status === "stayed" ? `Du hast aufgehört: ${roundPoints(p)} Punkte sind sicher.`
    : p.status === "frozen" ? `Du wurdest eingefroren: ${roundPoints(p)} Punkte sind sicher.`
    : s.pending ? `${who.name} wählt, wen ${ACTION_NAMES[s.pending.card]} trifft …`
    : `${who.name} ist dran …`);

  return (
    <main className={"sw gl" + (tv ? " tv" : "")}>
      <header>
        <button className="ghost" style={{ margin: 0 }} onClick={onLeave}>← Verlassen</button>
        <h1>Glückssträhne · {room.code}</h1>
        <div className="status" aria-live="polite">
          {playing && <><b>{who.name}</b> {s.pending ? "wählt ein Ziel" : "ist dran"}{who.connected ? "" : " (offline)"} · </>}Runde {s.roundNo} · Ziel {GOAL}
        </div>
      </header>

      <section className="gl-lanes">
        {room.players.map((pl, i) => {
          const q = s.players[i];
          const live = roundPoints(q);
          return (
            <div key={i} className={"gl-lane" + (playing && i === actor ? " active" : "") + (q.status !== "in" ? " " + q.status : "")}>
              <div className="gl-head">
                <span className="gl-name">{pl.name}{i === mine ? " (du)" : ""}{pl.connected ? "" : " – offline"}</span>
                {q.status !== "in" && <span className="tag closed">{STATUS[q.status]}</span>}
                {q.status === "in" && i === s.starter && <span className="tag">fängt an</span>}
                <span className="gl-round" title="Punkte in dieser Runde">{q.status === "bust" ? "0" : `+${live}`}</span>
                <span className="gl-total" title="Gesamtpunkte">{s.totals[i]}</span>
              </div>
              <div className="gl-meter" title={`${s.totals[i]} von ${GOAL} Punkten`}>
                <span style={{ width: `${Math.min(100, (s.totals[i] / GOAL) * 100)}%` }} />
              </div>
              <div className="gl-body">
                <Cards p={q} />
                <span className="gl-dots" title={`${uniqueNums(q.cards)} von ${SEVEN} verschiedenen Zahlen`}>
                  {Array.from({ length: SEVEN }, (_, k) => <i key={k} className={k < uniqueNums(q.cards) ? "on" : ""} />)}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      <section className="panel felt gl-table">
        <div className="gl-pile" aria-label={`Stapel: ${s.deck} Karten`}><span>{s.deck}</span></div>
        <ol className="gl-log" aria-live="polite">
          {s.log.slice(-5).map((l, k, a) => <li key={s.log.length - a.length + k} className={k === a.length - 1 ? "new" : ""}>{l}</li>)}
        </ol>
      </section>

      {/* dock: Auf dem Handy kleben die Knöpfe am unteren Bildschirmrand (index.css) */}
      {!tv && p && <section className="panel dock">
        <h3>Deine Runde <span className="points">· {p.status === "bust" ? 0 : roundPoints(p)} Punkte</span>
          {myTurn && p.cards.length > 0 && <span className="gl-risk"> · Risiko {shield ? "🛡️ geschützt" : `${risk} %`}</span>}</h3>
        {choosing && (
          <>
            <p className="gl-ask">{s.pending.card === "chance" ? "Du hast schon ein Schutzschild – wem gibst du das zweite?"
              : s.pending.card === "freeze" ? "❄️ Einfrieren: Wer muss aufhören? (Seine Punkte sind dann sicher.)"
              : "🎴 Drei ziehen: Wer muss drei Karten ziehen?"}</p>
            <div className="row">
              {targets(s, s.pending).map((t) => (
                <button key={t} disabled={busy} className={t === mine ? "" : "go"} onClick={() => act({ type: "target", target: t })}>
                  {t === mine ? "mich selbst" : s.names[t]}
                </button>
              ))}
            </div>
          </>
        )}
        {myTurn && (
          <div className="row">
            <button className="go" disabled={busy} onClick={() => act({ type: "draw" })}>Karte ziehen</button>
            <button disabled={busy || !p.cards.length} onClick={() => act({ type: "stay" })}>Aufhören · {roundPoints(p)} sichern</button>
          </div>
        )}
        <p className="msg">{hint}</p>
      </section>}

      {!tv && <section className="panel rules">
        <h3>Regeln</h3>
        <p>Im Stapel sind die Zahlen 0 bis 12 – von jeder so viele Karten, wie sie zählt (die 12 also zwölfmal). Reihum ziehst du <b>eine Karte</b> oder <b>hörst auf</b> und sicherst deine Punkte.
          Ziehst du eine Zahl, die du schon hast, bist du raus und bekommst in dieser Runde <b>0 Punkte</b>. Wer <b>{SEVEN} verschiedene Zahlen</b> schafft, beendet sofort die Runde für alle und bekommt {SEVEN_BONUS} Bonuspunkte.
          Pluskarten zählen obendrauf, <b>×2</b> verdoppelt die Summe deiner Zahlen. Aktionskarten: <b>❄️ Einfrieren</b> – ein Spieler deiner Wahl (auch du) muss aufhören und behält seine Punkte.
          <b> 🎴 Drei ziehen</b> – ein Spieler deiner Wahl muss drei Karten nacheinander ziehen. <b>🛡️ Schutzschild</b> – rettet dich einmal vor einer doppelten Zahl; ein zweites musst du abgeben.
          Wer am Ende einer Runde {GOAL} Punkte oder mehr hat, gewinnt – bei Gleichstand wird weitergespielt.</p>
      </section>}

      {!playing && s.result && (
        <div className="overlay"><div className="card sw-result">
          <h2>{s.stage === "over" ? `🏆 ${s.names[s.winner]} gewinnt mit ${s.totals[s.winner]} Punkten!`
            : s.result.seven >= 0 ? `⭐ ${s.names[s.result.seven]} hat ${SEVEN} verschiedene Zahlen!`
            : `Runde ${s.roundNo} vorbei`}</h2>
          <div className="results">
            {s.names.map((_, i) => i).sort((a, b) => s.totals[b] - s.totals[a]).map((i) => (
              <div key={i} className={"res" + (s.players[i].status === "bust" ? " lost" : "")}>
                <div className="res-head">
                  <b>{s.names[i]}</b>
                  <span>{s.players[i].status === "bust" ? "doppelt · 0" : `+${s.result.pts[i]}`} → <b>{s.totals[i]}</b></span>
                </div>
                <Cards p={s.players[i]} />
                <div className="gl-meter"><span style={{ width: `${Math.min(100, (s.totals[i] / GOAL) * 100)}%` }} /></div>
              </div>
            ))}
          </div>
          {s.stage === "between" && Math.max(...s.totals) >= GOAL && <p>Gleichstand an der Spitze – es geht noch eine Runde weiter!</p>}
          {s.stage === "between" && (tv ? <p>Die nächste Runde startet ihr am Handy.</p>
            : <div className="opts"><button className="wide on" onClick={() => act({ type: "next" })}>Nächste Runde</button></div>)}
          {s.stage === "over" && (me.host
            ? <div className="opts"><button className="wide on" onClick={() => socket.emit("start")}>Nochmal spielen</button><button className="wide" onClick={() => socket.emit("lobby")}>Etwas anderes spielen</button></div>
            : <p>Warte auf den Host …</p>)}
          <button className="ghost" onClick={onLeave}>Raum verlassen</button>
        </div></div>
      )}
    </main>
  );
}
