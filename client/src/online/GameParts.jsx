// Bausteine, die alle Online-Spiele gemeinsam haben

// Kopfzeile: „Verlassen“, Titel und Statuszeile (live: ob Screenreader Änderungen der Statuszeile vorlesen)
export function GameHeader({ title, onLeave, live = "polite", children }) {
  return (
    <header>
      <button className="ghost" onClick={onLeave}>← Verlassen</button>
      <h1>{title}</h1>
      <div className="status" aria-live={live}>{children}</div>
    </header>
  );
}

// Partie vorbei: Der Host startet neu oder geht mit allen zurück in die Lobby, die anderen warten auf ihn
export function AfterGame({ me, socket }) {
  if (!me.host) return <p>Warte auf den Host …</p>;
  return (
    <div className="opts">
      <button className="wide on" onClick={() => socket.emit("start")}>Nochmal spielen</button>
      <button className="wide" onClick={() => socket.emit("lobby")}>Etwas anderes spielen</button>
    </div>
  );
}

// Runde vorbei: Die nächste starten die Spieler am Handy, der Fernseher zeigt nur einen Hinweis
export function NextRound({ tv, label = "Nächste Runde", onNext }) {
  if (tv) return <p>Die nächste Runde startet ihr am Handy.</p>;
  return <div className="opts"><button className="wide on" onClick={onNext}>{label}</button></div>;
}
