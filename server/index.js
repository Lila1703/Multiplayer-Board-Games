// SynCard-Server: liefert die gebaute Webseite aus und verwaltet über Socket.IO Räume, Lobby und alle Online-Spiele.
// Der Server entscheidet über jeden Spielzug. Die Regeln stehen in client/src/shared/<spiel>.js.
import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { randomBytes } from "crypto";
import { Server } from "socket.io";
import { createGame, roll, afterWait, move, movable } from "../client/src/shared/ludo.js";
import { createKniffel, kRoll, kHold, kPick } from "../client/src/shared/kniffel.js";
import { createPhase10, act as phase10Act, viewP10 } from "../client/src/shared/phase10.js";
import { createSchwimmen, act as schwimmenAct, viewSchwimmen } from "../client/src/shared/schwimmen.js";
import { createZauberstich, act as zauberstichAct, collect, viewZauberstich } from "../client/src/shared/zauberstich.js";
import { createSternbilder, act as sternbilderAct, viewSternbilder } from "../client/src/shared/sternbilder.js";
import { createSudoku, act as sudokuAct, viewSudoku } from "../client/src/shared/sudoku.js";
import { createMauMau, act as mauMauAct, viewMauMau } from "../client/src/shared/maumau.js";
import { createDurak, act as durakAct, viewDurak } from "../client/src/shared/durak.js";
import { createGlueck, act as glueckAct, viewGlueck } from "../client/src/shared/glueck.js";

const PORT = process.env.PORT || 3001;
const ROOM_TTL = 60 * 60 * 1000; // leere Räume werden nach einer Stunde gelöscht
const SHOW_MS = 1800; // so lange bleiben „Kein Zug möglich“ (Ludo) und ein voller Stich (Zauberstich) liegen
const CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // ohne I und O, die man mit 1 und 0 verwechselt

// ---------- Die Spiele ----------
// max: höchstens so viele Spieler (muss zu games/catalog.js passen)
// noTv: nicht im Fernseher-Modus, weil der Fernseher nichts zeigen würde, was nicht ohnehin jeder am Handy sieht
// create(namen, optionen, jetzt): Startzustand
// view(zustand, i): was Spieler i sehen darf – nur die eigene Hand; i = -1 ist der Fernseher und sieht keine Hand
// event + act: Die Kartenspiele schicken jeden Zug als Aktion { type, … } über ein eigenes Ereignis.
//   act(zustand, i, aktion, jetzt) liefert { state } oder { error }.
// hostOnly: Aktionen, die nur der Host schicken darf (mit Fehlermeldung); after(raum): läuft nach jedem gültigen Zug
const GAMES = {
  ludo: { max: 4, noTv: true, create: createGame },
  kniffel: { max: 10, create: createKniffel },
  phase10: { max: 6, create: createPhase10, view: viewP10, event: "p:act", act: phase10Act },
  schwimmen: { max: 8, create: createSchwimmen, view: viewSchwimmen, event: "s:act", act: schwimmenAct },
  zauberstich: {
    max: 6, create: createZauberstich, view: viewZauberstich, event: "w:act", act: zauberstichAct,
    // Ein voller Stich bleibt kurz liegen, damit alle ihn sehen, dann wird er eingesammelt
    after: (r) => { if (r.state.stage === "show") later(r, SHOW_MS, collect); },
  },
  sternbilder: { max: 5, create: createSternbilder, view: viewSternbilder, event: "sb:act", act: sternbilderAct },
  // Sudoku Battle: Alle spielen gleichzeitig, die Zeit misst der Server
  sudoku: {
    max: 8, noTv: true, create: createSudoku, view: viewSudoku, event: "su:act", act: sudokuAct,
    hostOnly: { finish: "Nur der Host kann die Partie auswerten." },
  },
  maumau: { max: 5, create: createMauMau, view: viewMauMau, event: "mm:act", act: mauMauAct },
  durak: { max: 6, create: createDurak, view: viewDurak, event: "dk:act", act: durakAct },
  glueck: { max: 8, create: createGlueck, view: viewGlueck, event: "gl:act", act: glueckAct },
};
const isGame = (id) => typeof id === "string" && Object.hasOwn(GAMES, id);

// Optionen aus der Lobby (nur die bekannten, mit Standardwerten)
const readOptions = (o) => ({
  scoring: !!o.scoring, // Phase 10: mit Strafpunkten
  noEven: o.noEven !== false, // Zauberstich: Ansagen dürfen nicht aufgehen
  memory: !!o.memory, // Sternbilder: Gedächtnis-Modus
  difficulty: ["leicht", "mittel", "schwer"].includes(o.difficulty) ? o.difficulty : "mittel", // Sudoku
  showRisk: !!o.showRisk, // Glückssträhne: Risiko beim Ziehen anzeigen
});

// ---------- Räume ----------
// Ein Raum: { code, game, players, state, opts, tv, kicked }
//   players: { token, name, sid, connected, left } – sid = aktuelle Socket-Verbindung, left = hat die laufende Partie verlassen
//   state: Spielzustand (null = Lobby), tv: der Fernseher (nur im Fernseher-Modus), kicked: Tokens rausgeworfener Spieler
const rooms = new Map();

function newCode() {
  let code;
  do code = Array.from({ length: 4 }, () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]).join("");
  while (rooms.has(code));
  return code;
}
const newToken = () => randomBytes(8).toString("hex");

// Host ist der erste Spieler, der noch da ist. Ist der erste offline oder hat die Partie verlassen,
// übernimmt der nächste – sonst käme niemand mehr zurück in die Lobby. Im Fernseher-Modus ist auch der Fernseher Host.
function hostIndex(r) {
  const i = r.players.findIndex((p) => !p.left && p.connected);
  return i >= 0 ? i : r.players.findIndex((p) => !p.left);
}
const isHost = (r, p) => !!p && (p === r.tv || (r.players.includes(p) && r.players.indexOf(p) === hostIndex(r)));

// Ist niemand mehr verbunden, wird der Raum nach ROOM_TTL gelöscht (falls bis dahin keiner zurückkommt)
const isEmpty = (r) => r.players.every((p) => !p.connected) && !r.tv?.connected;
function cleanUpLater(r) {
  if (isEmpty(r)) setTimeout(() => { if (isEmpty(r)) rooms.delete(r.code); }, ROOM_TTL);
}

// Schickt jedem im Raum den aktuellen Stand. Jeder bekommt nur zu sehen, was er sehen darf (view des Spiels).
// „you“ ist der eigene Platz – der verschiebt sich, wenn jemand vor einem den Raum verlässt.
function push(r) {
  const base = {
    code: r.code, game: r.game, tv: !!r.tv, host: hostIndex(r),
    players: r.players.map((p) => ({ name: p.name, connected: !!p.connected })),
  };
  const view = GAMES[r.game].view;
  const stateFor = (i) => (view && r.state ? view(r.state, i) : r.state);
  r.players.forEach((p, i) => p.sid && io.to(p.sid).emit("room", { ...base, you: i, state: stateFor(i) }));
  if (r.tv?.sid) io.to(r.tv.sid).emit("room", { ...base, you: -1, state: stateFor(-1) });
}

// Führt step nach einer Pause aus – aber nur, wenn sich der Spielstand bis dahin nicht geändert hat
function later(r, ms, step) {
  const st = r.state;
  setTimeout(() => { if (r.state === st) { r.state = step(st); push(r); } }, ms);
}

// Nimmt den Socket eines Spielers aus dem Raum (beim Rauswerfen gehört er zu einer anderen Verbindung)
function detach(r, p) {
  const s = p.sid && io.sockets.sockets.get(p.sid);
  if (s) { s.leave(r.code); s.data.reset?.(); }
  p.sid = null; p.connected = false;
}

// ---------- Webserver ----------
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "../client/dist");
const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static(dist));
app.use((_req, res) => res.sendFile(path.join(dist, "index.html"))); // jede andere Adresse zeigt die App

// Ereignisse, die der Fernseher schicken darf (er spielt nicht mit, ist aber Host)
const LOBBY_EVENTS = ["create", "join", "start", "lobby", "game", "kick", "leave"];

io.on("connection", (socket) => {
  let room = null, me = null; // Raum und Platz dieser Verbindung (me ist ein Spieler oder der Fernseher)
  socket.data.reset = () => { room = null; me = null; };

  // Spielzüge vom Fernseher werden verworfen
  socket.use((packet, next) => {
    if (me && room && me === room.tv && !LOBBY_EVENTS.includes(packet[0])) {
      const ack = packet[packet.length - 1];
      if (typeof ack === "function") ack({ error: "Der Fernseher spielt nicht mit." });
      return;
    }
    next();
  });

  // ----- Lobby -----
  function enter(r, p) {
    room = r; me = p;
    p.connected = true; p.sid = socket.id;
    socket.join(r.code);
  }

  function join(r, name, token, ack) {
    // Der Fernseher meldet sich mit seinem Token wieder an
    if (token && r.tv?.token === token) {
      enter(r, r.tv);
      ack({ code: r.code, token, index: -1, tv: true });
      return push(r);
    }
    if (token && r.kicked?.has(token)) return ack({ error: "Der Host hat dich aus dem Raum entfernt.", kicked: true });
    let p = token && r.players.find((x) => x.token === token); // Wiederverbinden
    if (!p) {
      if (r.state) return ack({ error: "Das Spiel läuft schon." });
      if (r.players.length >= GAMES[r.game].max) return ack({ error: "Der Raum ist voll." });
      p = { token: newToken(), name: (name || "").trim().slice(0, 16) || `Spieler ${r.players.length + 1}` };
      r.players.push(p);
    }
    p.left = false;
    enter(r, p);
    ack({ code: r.code, token: p.token, index: r.players.indexOf(p) });
    push(r);
  }

  socket.on("create", ({ name, game, tv }, ack) => {
    const r = { code: newCode(), game: isGame(game) ? game : "ludo", players: [], state: null, tv: null };
    rooms.set(r.code, r);
    if (!tv) return join(r, name, null, ack);
    // Fernseher-Modus: Wer den Raum erstellt, spielt nicht mit, sondern zeigt den Tisch
    if (GAMES[r.game].noTv) r.game = Object.keys(GAMES).find((g) => !GAMES[g].noTv);
    r.tv = { token: newToken() };
    enter(r, r.tv);
    ack({ code: r.code, token: r.tv.token, index: -1, tv: true });
    push(r);
  });

  socket.on("join", ({ code, name, token }, ack) => {
    const r = rooms.get(String(code || "").toUpperCase());
    if (!r) return ack({ error: "Raum nicht gefunden." });
    join(r, name, token, ack);
  });

  // Der Host wählt in der Lobby ein anderes Spiel
  socket.on("game", (game) => {
    if (!room || !isHost(room, me) || room.state || !isGame(game) || room.players.length > GAMES[game].max) return;
    if (room.tv && GAMES[game].noTv) return;
    room.game = game; room.opts = undefined;
    push(room);
  });

  // Spiel starten – auch „Nochmal spielen“. Dabei kommen keine Optionen mit: Dann gilt die letzte Wahl.
  socket.on("start", (opts) => {
    if (!room || !isHost(room, me) || room.players.length < 2) return;
    if (opts && typeof opts === "object") room.opts = readOptions(opts);
    room.state = GAMES[room.game].create(room.players.map((p) => p.name), room.opts, Date.now());
    push(room);
  });

  // Alle zurück in die Lobby desselben Raums, dort wählt der Host das nächste Spiel.
  // Geht nach Spielende und auch mittendrin – dann bricht der Host die laufende Partie für alle ab.
  socket.on("lobby", () => {
    if (!room || !isHost(room, me)) return;
    room.state = null;
    room.players = room.players.filter((p) => !p.left); // wer die Partie aufgegeben hat, ist nicht mehr dabei
    push(room);
  });

  // Der Host wirft in der Lobby jemanden raus, z. B. wen, der gegangen ist und nicht wiederkommt
  socket.on("kick", (i) => {
    const r = room, p = Number.isInteger(i) && r?.players[i];
    if (!p || !isHost(r, me) || r.state || p === me) return;
    (r.kicked ||= new Set()).add(p.token); // sein Handy soll sich nicht von selbst wieder anmelden
    if (p.sid) io.to(p.sid).emit("kicked");
    detach(r, p);
    r.players.splice(i, 1);
    push(r); cleanUpLater(r);
  });

  // Bewusst gegangen (Zurück / Verlassen): In der Lobby ist man sofort raus, in einer laufenden Partie beim nächsten „Zurück zur Lobby“
  socket.on("leave", () => {
    const r = room, p = me;
    if (!r || !p) return;
    detach(r, p);
    if (p !== r.tv) {
      if (r.state) p.left = true;
      else r.players.splice(r.players.indexOf(p), 1);
    }
    push(r); cleanUpLater(r);
  });

  // Verbindung weg (Handy gesperrt, WLAN weg …): Der Platz bleibt frei, bis man wiederkommt
  socket.on("disconnect", () => {
    const r = room;
    if (!r || !me || me.sid !== socket.id) return;
    me.connected = false;
    push(r); cleanUpLater(r);
  });

  // ----- Mensch ärgere dich nicht -----
  const ludoTurn = () => {
    const s = room?.game === "ludo" && room.state;
    return s && s.winner === null && room.players[s.cur] === me ? s : null;
  };
  socket.on("roll", () => {
    const s = ludoTurn();
    if (!s || s.phase !== "roll") return;
    room.state = roll(s);
    push(room);
    // Kein Zug möglich: kurz anzeigen, dann nochmal würfeln oder der Nächste ist dran
    if (room.state.phase === "wait") later(room, SHOW_MS, afterWait);
  });
  socket.on("move", (k) => {
    const s = ludoTurn();
    if (!s || s.phase !== "move" || !movable(s, s.cur, k)) return;
    room.state = move(s, k);
    push(room);
  });

  // ----- Kniffel -----
  const kniffelTurn = () => {
    const s = room?.game === "kniffel" && room.state;
    return s && !s.over && room.players[s.cur] === me ? s : null;
  };
  // Jede Kniffel-Funktion liefert den neuen Zustand oder null, wenn der Zug nicht erlaubt ist
  const kniffel = (next) => { if (next) { room.state = next; push(room); } };
  socket.on("k:roll", () => {
    const s = kniffelTurn();
    if (s && s.rolls > 0) kniffel(kRoll(s));
  });
  socket.on("k:hold", (i) => {
    const s = kniffelTurn();
    if (s && Number.isInteger(i) && i >= 0 && i < 5) kniffel(kHold(s, i));
  });
  socket.on("k:pick", (cat) => {
    const s = kniffelTurn();
    if (s) kniffel(kPick(s, String(cat)));
  });

  // ----- Kartenspiele und Sudoku: ein Ereignis pro Spiel, die Aktion prüft die Spiellogik -----
  for (const [id, game] of Object.entries(GAMES)) {
    if (!game.event) continue;
    socket.on(game.event, (action, ack) => {
      const r = room;
      if (r?.game !== id || !r.state || !action) return ack?.({ error: "Dieses Spiel läuft gerade nicht." });
      const hostOnly = game.hostOnly && Object.hasOwn(game.hostOnly, action.type) && game.hostOnly[action.type];
      if (hostOnly && !isHost(r, me)) return ack?.({ error: hostOnly });
      const res = game.act(r.state, r.players.indexOf(me), action, Date.now());
      if (res.error) return ack?.({ error: res.error });
      r.state = res.state;
      push(r);
      ack?.({ wrong: !!res.wrong }); // wrong: Sudoku meldet so eine falsche Zahl
      game.after?.(r);
    });
  }
});

server.listen(PORT, "0.0.0.0", () => console.log(`Server läuft auf http://localhost:${PORT}`));
