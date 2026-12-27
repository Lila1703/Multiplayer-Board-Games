import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import OnlineLudo from "./OnlineLudo";
import OnlineKniffel from "./OnlineKniffel";
import OnlinePhase10 from "./OnlinePhase10";
import OnlineSchwimmen from "./OnlineSchwimmen";
import OnlineZauberstich from "./OnlineZauberstich";
import OnlineSternbilder from "./OnlineSternbilder";
import OnlineSudoku from "./OnlineSudoku";
import OnlineMauMau from "./OnlineMauMau";
import OnlineDurak from "./OnlineDurak";
import OnlineGlueck from "./OnlineGlueck";
import { Lobby, TvLobby } from "./Lobby";
import GameTile from "../components/GameTile";
import Choice from "../components/Choice";
import { ONLINE_GAMES as GAMES } from "../games/catalog";
import "./Tv.css";

// Ansicht jedes Online-Spiels
const VIEWS = {
  ludo: OnlineLudo, kniffel: OnlineKniffel, phase10: OnlinePhase10, schwimmen: OnlineSchwimmen, zauberstich: OnlineZauberstich,
  sternbilder: OnlineSternbilder, sudoku: OnlineSudoku, maumau: OnlineMauMau, durak: OnlineDurak, glueck: OnlineGlueck,
};
// Optionen, die der Host in der Lobby wählt (der Server prüft sie noch einmal)
const DEFAULT_OPTIONS = {
  scoring: false, // Phase 10: mit Strafpunkten?
  noEven: true, // Zauberstich: Ansagen dürfen nicht aufgehen?
  memory: false, // Sternbilder: Gedächtnis-Modus (Hinweise verschwinden wieder)?
  difficulty: "mittel", // Sudoku Battle: leicht, mittel oder schwer
  showRisk: false, // Glückssträhne: Risiko einer doppelten Zahl anzeigen? (Standard: selbst einschätzen)
};

const socket = io({ autoConnect: false });
// Raumcode aus dem Einladungslink (…#join=ABCD)
const hashCode = () => (location.hash.startsWith("#join=") ? location.hash.slice(6).toUpperCase() : "");
// Gespeicherter Name. Der frühere Vorgabewert „Spieler“ zählt nicht als eigener Name – sonst heißen am Ende alle so.
const savedName = () => { const n = (localStorage.getItem("name") || "").trim(); return n === "Spieler" ? "" : n; };
const forgetRoom = () => { localStorage.removeItem("session"); history.replaceState(null, "", location.pathname); };

// Läuft gerade eine Partie? (Kniffel und Ludo melden das Ende anders als die übrigen Spiele)
function isRunning(room) {
  const s = room?.state;
  if (!s) return false;
  if (room.game === "kniffel") return !s.over;
  if (room.game === "ludo") return s.winner === null;
  return s.stage !== "over";
}

// Online spielen: Startseite (Name, Beitreten, Raum erstellen), Lobby und das laufende Spiel
export default function Online({ onBack }) {
  const [room, setRoom] = useState(null); // Stand vom Server
  const [me, setMe] = useState(null); // eigener Platz: { code, token, index, tv }
  const [asking, setAsking] = useState(false); // Rückfrage „Spiel verlassen?“ ist offen
  const [error, setError] = useState("");
  const [name, setName] = useState(savedName);
  const [askName, setAskName] = useState(() => !savedName()); // Dialog „Wie heißt du?“, solange noch kein Name bekannt ist
  const [code, setCode] = useState(hashCode());
  const [opts, setOpts] = useState(DEFAULT_OPTIONS);
  const setOpt = (key) => (value) => setOpts((o) => ({ ...o, [key]: value }));
  // Fernseher-Modus: Dieses Gerät erstellt den Raum und zeigt nur den Tisch, gespielt wird an den Handys (die Wahl merkt sich das Gerät)
  const [tvMode, setTvMode] = useState(() => localStorage.getItem("tv") === "1");
  const chooseTv = (on) => { setTvMode(on); if (on) localStorage.setItem("tv", "1"); else localStorage.removeItem("tv"); };

  useEffect(() => {
    // Nach dem Neuladen oder Wiederverbinden zurück in den gespeicherten Raum
    const rejoin = () => {
      const s = JSON.parse(localStorage.getItem("session") || "null");
      if (!s || (hashCode() && hashCode() !== s.code)) return;
      socket.emit("join", { code: s.code, token: s.token, name }, (res) => {
        if (!res.error) return setMe(res);
        localStorage.removeItem("session");
        if (res.kicked) { forgetRoom(); setCode(""); setError(res.error); }
      });
    };
    // Der eigene Platz kommt mit jedem Update mit – er verschiebt sich, wenn jemand weiter vorne den Raum verlässt.
    // Ist die Partie inzwischen vorbei, hat sich eine offene Rückfrage „Spiel verlassen?“ erledigt.
    const onRoom = (r) => {
      setRoom(r);
      setMe((m) => (m && !m.tv && r.you !== undefined && r.you !== m.index ? { ...m, index: r.you } : m));
      if (!isRunning(r)) setAsking(false);
    };
    const onKicked = () => {
      forgetRoom();
      setRoom(null); setMe(null); setCode(""); setAsking(false);
      setError("Der Host hat dich aus dem Raum entfernt.");
    };
    socket.on("connect", rejoin);
    socket.on("room", onRoom);
    socket.on("kicked", onKicked);
    socket.connect();
    return () => { socket.off("connect", rejoin); socket.off("room", onRoom); socket.off("kicked", onKicked); socket.disconnect(); };
  }, []);

  // Raum erstellen ("create") oder beitreten ("join")
  const enter = (event, payload) => {
    if (!payload.tv) localStorage.setItem("name", name);
    socket.emit(event, { ...payload, name }, (res) => {
      if (res.error) return setError(res.error);
      setError(""); setMe(res);
      localStorage.setItem("session", JSON.stringify({ code: res.code, token: res.token }));
      history.replaceState(null, "", `#join=${res.code}`);
    });
  };
  const leave = () => {
    if (me) socket.emit("leave"); // sonst bliebe man als „offline“ in der Spielerliste stehen
    forgetRoom();
    onBack();
  };
  // Mitten in einer Partie erst nachfragen: Wer geht, kann in diese Partie nicht wieder einsteigen.
  const askLeave = () => (isRunning(room) ? setAsking(true) : leave());
  // Der Fernseher bleibt auch in der Lobby an – dort hängt der QR-Code zum Beitreten
  useWakeLock(!!(room && me && (room.state || me.tv)));
  useTvZoom(!!me?.tv);
  // Host: der erste Spieler, der noch da ist (sagt der Server), im Fernseher-Modus auch der Fernseher selbst
  const host = !!me && (!!me.tv || (room?.host ?? 0) === me.index);
  const link = room ? `${location.origin}${location.pathname}#join=${room.code}` : "";

  // ----- Laufendes Spiel -----
  if (room && me && room.state) {
    const View = VIEWS[room.game];
    return (
      <>
        <View room={room} me={{ ...me, host }} socket={socket} onLeave={askLeave} />
        {asking && isRunning(room) && (
          <LeaveDialog host={host} onStay={() => setAsking(false)} onLeave={leave}
            onLobby={() => { socket.emit("lobby"); setAsking(false); }} />
        )}
      </>
    );
  }

  // ----- Lobby -----
  if (room && me) {
    const props = { room, me, socket, link, opts, setOpt, onLeave: leave };
    return me.tv ? <TvLobby {...props} /> : <Lobby {...props} host={host} />;
  }

  // ----- Startseite: Name eintragen, dann mit Code beitreten oder ein Spiel antippen (erstellt einen Raum) -----
  return (
    <main className="hub">
      <header>
        <button className="ghost" onClick={leave}>← Hauptmenü</button>
        <h1>Online spielen</h1>
      </header>
      <h2 className="section-label">Fernseher-Modus</h2>
      <div className="tvswitch">
        <Choice value={tvMode} onChange={chooseTv} options={[[false, "Ich spiele mit"], [true, "📺 Dieses Gerät ist der Fernseher"]]} />
        <p>{tvMode
          ? "Dieses Gerät zeigt den Tisch groß auf dem Fernseher oder Beamer und spielt nicht mit. Alle anderen spielen am Handy und sehen dort ihre Karten."
          : "Ihr sitzt zusammen und habt einen Fernseher oder Beamer? Schließ einen Laptop an und wähle dort „Dieses Gerät ist der Fernseher“."}</p>
      </div>
      {!tvMode && (
        <>
          <h2 className="section-label">Dein Name</h2>
          <input className="field" value={name} maxLength={16} aria-label="Dein Name" onFocus={(e) => e.target.select()} onChange={(e) => setName(e.target.value)} />
          <h2 className="section-label">Mit Code beitreten</h2>
          <div className="joinrow">
            {/* Die Handytastatur soll den Code nicht „korrigieren“; Enter tritt bei */}
            <input className="field" value={code} maxLength={4} placeholder="Raumcode" aria-label="Raumcode"
              autoCapitalize="characters" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go"
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => { if (e.key === "Enter") enter("join", { code }); }} />
            <button type="button" onClick={() => enter("join", { code })}>Beitreten</button>
          </div>
        </>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <h2 className="section-label">{tvMode ? "Raum für den Fernseher erstellen" : "Oder neuen Raum erstellen"}</h2>
      <div className="games">
        {GAMES.map((g) => (
          <GameTile key={g.id} art={g.id} name={g.name} desc={g.desc} meta={tvMode && g.noTv ? "Nicht im Fernseher-Modus" : `2–${g.max} Spieler`} tag={g.tag}
            disabled={tvMode && g.noTv} onClick={() => enter("create", { game: g.id, tv: tvMode })} />
        ))}
      </div>
      {/* Auch der Fernseher fragt einmal nach einem Namen – er wird dort nirgends angezeigt, das ist nur einfacher */}
      {askName && (
        <NameDialog name={name} setName={setName} onCancel={leave}
          onDone={(n) => { setName(n); localStorage.setItem("name", n); setAskName(false); }} />
      )}
    </main>
  );
}

// Rückfrage „Spiel verlassen?“ mitten in einer Partie.
// Der Host kann stattdessen mit allen zurück in die Lobby und dort ein anderes Spiel wählen.
function LeaveDialog({ host, onStay, onLobby, onLeave }) {
  return (
    <div className="overlay"><div className="card">
      <h2>Spiel verlassen?</h2>
      {host ? (
        <>
          <p>Die Partie läuft noch. <b>Zurück zur Lobby</b> beendet sie für alle: Ihr bleibt zusammen im Raum und du kannst ein anderes Spiel wählen.</p>
          <p>Gehst du zum <b>Hauptmenü</b>, verlässt du den Raum und kannst in diese Partie nicht wieder einsteigen.</p>
          <div className="opts">
            <button className="wide on" onClick={onStay}>Weiterspielen</button>
            <button className="wide" onClick={onLobby}>Zurück zur Lobby</button>
            <button className="wide" onClick={onLeave}>Zum Hauptmenü</button>
          </div>
        </>
      ) : (
        <>
          <p>Die Partie läuft noch. Wenn du gehst, kannst du in diese Partie nicht wieder einsteigen.</p>
          <div className="opts">
            <button className="wide on" onClick={onStay}>Weiterspielen</button>
            <button className="wide" onClick={onLeave}>Verlassen</button>
          </div>
        </>
      )}
    </div></div>
  );
}

// Dialog „Wie heißt du?“ beim ersten Besuch
function NameDialog({ name, setName, onDone, onCancel }) {
  const submit = (e) => {
    e.preventDefault();
    const n = name.trim();
    if (n) onDone(n);
  };
  return (
    <div className="overlay">
      <form className="card" onSubmit={submit}>
        <h2>Wie heißt du?</h2>
        <p>Unter diesem Namen sehen dich deine Mitspieler.</p>
        <div className="names">
          <input autoFocus value={name} maxLength={16} placeholder="Dein Name" aria-label="Dein Name" enterKeyHint="done"
            autoComplete="off" onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="opts"><button type="submit" className="wide on" disabled={!name.trim()}>Weiter</button></div>
        <button type="button" className="ghost" onClick={onCancel}>Zurück zum Hauptmenü</button>
      </form>
    </div>
  );
}

// Fernseher-Modus: Die ganze Seite wird so vergrößert, dass sie sich wie ein Fenster von etwa 1200 × 720 verhält –
// so passt der Tisch auf jeden Fernseher und ist vom Sofa aus lesbar. Kleiner als normal wird nie.
function useTvZoom(active) {
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const fit = () => root.style.setProperty("--tvz", String(Math.max(1, Math.min(innerWidth / 1200, innerHeight / 720))));
    fit();
    root.classList.add("tv-mode");
    addEventListener("resize", fit);
    return () => { removeEventListener("resize", fit); root.classList.remove("tv-mode"); root.style.removeProperty("--tvz"); };
  }, [active]);
}

// Hält den Bildschirm wach, solange active gilt – sonst sperrt das Handy beim Warten auf die anderen, und man gilt als offline.
// Der Browser gibt die Sperre frei, sobald die Seite in den Hintergrund geht; beim Zurückkommen wird sie deshalb neu angefordert.
function useWakeLock(active) {
  useEffect(() => {
    if (!active || !navigator.wakeLock) return; // nicht jeder Browser kann das, und nur über https
    let lock = null, gone = false;
    const request = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock.request("screen").then((l) => (gone ? l.release() : void (lock = l))).catch(() => { }); // z. B. im Stromsparmodus nicht erlaubt
    };
    request();
    document.addEventListener("visibilitychange", request);
    return () => { gone = true; document.removeEventListener("visibilitychange", request); lock?.release().catch(() => { }); };
  }, [active]);
}
