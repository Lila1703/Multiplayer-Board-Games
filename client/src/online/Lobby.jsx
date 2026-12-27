import { useEffect, useState } from "react";
import QRCode from "qrcode";
import GameArt from "../components/GameArt";
import GameTile from "../components/GameTile";
import Choice from "../components/Choice";
import { ONLINE_GAMES as GAMES } from "../games/catalog";
import { LEVELS, LEVEL_NAMES } from "../shared/sudoku";

const GAME_NAMES = Object.fromEntries(GAMES.map((g) => [g.id, g.name]));
// Teilen-Menü des Handys (WhatsApp usw.) – nur auf Touch-Geräten, am Desktop bleibt es bei „Link kopieren“
const canShare = typeof navigator.share === "function" && !!window.matchMedia?.("(pointer: coarse)").matches;

// Lobby eines Spielers: Einladungslink, Mitspieler und – für den Host – Spielauswahl und Start
export function Lobby({ room, me, host, socket, link, opts, setOpt, onLeave }) {
  const share = () => navigator.share({ title: "SynCard", text: `Komm in meinen Raum ${room.code} – wir spielen ${GAME_NAMES[room.game]}:`, url: link })
    .catch(() => {}); // Abbrechen des Teilen-Menüs ist kein Fehler
  return (
    <div className="overlay"><div className="card">
      <div className="lobby-head">
        <GameArt id={room.game} />
        <div>
          <h2>Online spielen</h2>
          <p><b>{GAME_NAMES[room.game]}</b> · Raum <b>{room.code}</b></p>
        </div>
      </div>
      <p>Schick diesen Link an deine Mitspieler:</p>
      <div className="names">
        <input readOnly value={link} aria-label="Einladungslink" onFocus={(e) => e.target.select()} />
      </div>
      <div className="opts">
        {canShare && <button className="wide on" onClick={share}>Teilen</button>}
        <button className="wide" onClick={() => navigator.clipboard?.writeText(link)}>Link kopieren</button>
      </div>
      {room.tv && <p>📺 <b>Fernseher-Modus:</b> Der Tisch ist auf dem Fernseher, deine Karten siehst du hier.</p>}
      <PlayerList room={room} me={me} host={host} socket={socket} />
      {host ? <HostControls room={room} socket={socket} opts={opts} setOpt={setOpt} /> : <p>Warte, bis der Host das Spiel startet …</p>}
      <button className="ghost" onClick={onLeave}>Zurück zur Auswahl</button>
    </div></div>
  );
}

// Lobby auf dem Fernseher: groß, links der QR-Code zum Beitreten, rechts Spieler und Spielauswahl
export function TvLobby({ room, me, socket, link, opts, setOpt, onLeave }) {
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const n = room.players.length;
  const toggleFullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
  return (
    <main className="tv-lobby">
      <section className="tvl-join panel">
        <Qr text={link} />
        <p>Mit dem Handy scannen oder öffnen:</p>
        <p className="tvl-link">{link.replace(/^https?:\/\//, "")}</p>
        <p>Raumcode</p>
        <p className="tvl-code">{room.code}</p>
        {local && <p className="error">Diese Seite läuft über „{location.hostname}“ – so erreichen die Handys sie nicht. Öffne am Fernseher die öffentliche Adresse (Render oder den Tunnel von start.bat).</p>}
      </section>
      <section className="tvl-room panel">
        <div className="lobby-head">
          <GameArt id={room.game} />
          <div>
            <h2>📺 Fernseher-Modus</h2>
            <p><b>{GAME_NAMES[room.game]}</b> · Raum <b>{room.code}</b></p>
          </div>
        </div>
        <p>{n ? `${n} Spieler im Raum:` : "Noch niemand da – scannt den QR-Code!"}</p>
        <PlayerList room={room} me={me} host socket={socket} />
        <HostControls room={room} socket={socket} opts={opts} setOpt={setOpt} />
        <div className="tvl-foot">
          {document.fullscreenEnabled && <button type="button" className="ghost" onClick={toggleFullscreen}>⛶ Vollbild</button>}
          <button type="button" className="ghost" onClick={onLeave}>Zurück zur Auswahl</button>
        </div>
      </section>
    </main>
  );
}

// QR-Code mit dem Einladungslink: Die Handys scannen ihn vom Fernseher ab
function Qr({ text }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let alive = true;
    QRCode.toString(text, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#111317", light: "#ffffff" } })
      .then((x) => alive && setSvg(x)).catch(() => {});
    return () => { alive = false; };
  }, [text]);
  return <div className="tvl-qr" role="img" aria-label="QR-Code mit dem Einladungslink" dangerouslySetInnerHTML={{ __html: svg }} />;
}

// Wer ist im Raum? Der Host kann andere rauswerfen – etwa wen, der gegangen ist und nicht wiederkommt.
function PlayerList({ room, me, host, socket }) {
  return (
    <p className="lobby-players">{room.players.map((p, i) => (
      <span key={i}>
        {p.name}{i === room.host ? (room.tv ? " (Spielleiter)" : " (Host)") : ""}{i === me.index ? " (du)" : ""}{p.connected ? "" : " – offline"}
        {host && i !== me.index && (
          <button type="button" className="kick" title={`${p.name} aus dem Raum entfernen`} aria-label={`${p.name} aus dem Raum entfernen`}
            onClick={() => socket.emit("kick", i)}>✕</button>
        )}
        <br />
      </span>
    ))}</p>
  );
}

// Spielauswahl, Optionen und Start (im Fernseher-Modus am Fernseher und am Handy des ersten Spielers)
function HostControls({ room, socket, opts, setOpt }) {
  const n = room.players.length;
  const blockedForTv = (g) => room.tv && g.noTv;
  return (
    <>
      <p>Spiel:</p>
      <div className="gamepick">
        {GAMES.map((g) => (
          <GameTile key={g.id} compact art={g.id} name={g.name} selected={room.game === g.id}
            disabled={n > g.max || blockedForTv(g)}
            title={blockedForTv(g) ? "Nicht im Fernseher-Modus" : n > g.max ? `Höchstens ${g.max} Spieler` : undefined}
            onClick={() => socket.emit("game", g.id)} />
        ))}
      </div>
      <GameOptions game={room.game} opts={opts} setOpt={setOpt} />
      <div className="opts">
        <button className="wide on" disabled={n < 2} onClick={() => socket.emit("start", opts)}>
          {n < 2 ? "Warte auf Mitspieler …" : "Spiel starten"}
        </button>
      </div>
    </>
  );
}

// Optionen und Kurzbeschreibung des gewählten Spiels
function GameOptions({ game, opts, setOpt }) {
  switch (game) {
    case "phase10":
      return (
        <>
          <p>Spielmodus:</p>
          <Choice value={opts.scoring} onChange={setOpt("scoring")} options={[[false, "Ohne Strafpunkte"], [true, "Mit Strafpunkten"]]} />
          <p>{opts.scoring
            ? "Nach jeder Runde gibt es Strafpunkte für die Karten auf der Hand. Wer Phase 10 schafft, gewinnt (bei Gleichstand: weniger Punkte)."
            : "Keine Punkte: Jeder rückt weiter, sobald er seine Phase geschafft hat. Wer zuerst Phase 10 schafft, gewinnt."}</p>
        </>
      );
    case "zauberstich":
      return (
        <>
          <p>Ansagen:</p>
          <Choice value={opts.noEven} onChange={setOpt("noEven")} options={[[true, "Dürfen nicht aufgehen"], [false, "Frei"]]} />
          <p>{opts.noEven
            ? "Wer zuletzt ansagt, darf nicht so ansagen, dass die Summe aller Ansagen genau der Stichzahl der Runde entspricht – mindestens einer liegt also immer daneben."
            : "Jeder darf frei ansagen, auch der Letzte."}</p>
        </>
      );
    case "sternbilder":
      return (
        <>
          <p>Kooperativ für 2–5 Spieler: Ihr seht alle Karten außer euren eigenen und legt gemeinsam fünf Sternbilder von 1 bis 5 aus – nur mit Hinweisen.</p>
          <p>Hinweise:</p>
          <Choice value={opts.memory} onChange={setOpt("memory")} options={[[false, "Bleiben sichtbar"], [true, "Gedächtnis-Modus (schwer)"]]} />
          <p>{opts.memory
            ? "Wie am Tisch: Ein Hinweis ist nur zu sehen, bis der Empfänger das nächste Mal am Zug war. Danach muss sich jeder selbst merken, was er weiß – oder sich mit der Reihenfolge seiner Karten helfen."
            : "Was dir über deine Karten verraten wurde, bleibt auf den Karten stehen."}</p>
        </>
      );
    case "sudoku":
      return (
        <>
          <p>Alle lösen gleichzeitig dasselbe Sudoku. Jede falsche Zahl kostet eins von drei Leben und 10 Sekunden. Die beste Zeit gewinnt.</p>
          <p>Schwierigkeit:</p>
          <Choice value={opts.difficulty} onChange={setOpt("difficulty")} options={Object.keys(LEVELS).map((l) => [l, LEVEL_NAMES[l]])} />
          <p>{LEVELS[opts.difficulty]} von 81 Zahlen sind vorgegeben.</p>
        </>
      );
    case "maumau":
      return <p>Für 2–5 Spieler: 7 heißt zwei ziehen, 8 heißt aussetzen, der Bube wünscht eine Farbe. Wer alle Karten los ist, ist fertig – der Letzte mit Karten verliert.</p>;
    case "durak":
      return <p>Für 2–6 Spieler mit 36 Karten: Greif deinen Sitznachbarn an. Schlägt er alle Karten, kommen sie weg – sonst nimmt er sie auf. Auch sein anderer Nachbar darf Karten dazulegen, und mit einer Karte gleichen Werts kann der Verteidiger den Angriff weiterschieben. Wer als Letzter Karten hat, ist der Durak.</p>;
    case "glueck":
      return (
        <>
          <p>Für 2–8 Spieler: Reihum ziehst du eine Karte oder hörst auf. Ziehst du eine Zahl doppelt, ist die Runde für dich vorbei – ohne Punkte. Wer 7 verschiedene Zahlen schafft, beendet die Runde und bekommt 15 Bonuspunkte. Wer zuerst 200 Punkte hat, gewinnt.</p>
          <p>Risiko-Anzeige:</p>
          <Choice value={opts.showRisk} onChange={setOpt("showRisk")} options={[[false, "Aus – selbst einschätzen"], [true, "An"]]} />
          <p>{opts.showRisk
            ? "Wer dran ist, sieht, wie wahrscheinlich die nächste Karte eine Zahl ist, die er schon hat."
            : "Wie am Tisch: Wie riskant die nächste Karte ist, muss jeder selbst abschätzen."}</p>
        </>
      );
    default:
      return null;
  }
}
