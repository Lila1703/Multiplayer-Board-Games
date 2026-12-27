# 🃏 SynCard

Karten-, Würfel- und Brettspiele für Freunde, im Browser und am Handy. Einer erstellt einen Raum und schickt den Einladungslink herum, alle anderen spielen auf ihrem eigenen Gerät mit. Man braucht keine App und kein Konto.

---

## Inhalt

- [Die Spiele](#die-spiele)
- [Fernseher-Modus](#fernseher-modus)
- [Installation](#installation)
  - [Variante A: Hosting bei Render](#variante-a-hosting-bei-render)
  - [Variante B: Auf dem eigenen PC mit start.bat](#variante-b-auf-dem-eigenen-pc-mit-startbat)
- [Projektaufbau](#projektaufbau)

---

## Die Spiele

| Spiel | Art | Spieler | Online | An einem Gerät |
|---|---|---|---|---|
| Mensch ärgere dich nicht | Brettspiel | 2–4 | ✅ | ✅ |
| Kniffel | Würfelspiel | 1–10 | ✅ | ✅ |
| Phase 10 | Kartenspiel | 2–6 | ✅ | – |
| Schwimmen (31) | Kartenspiel | 2–8 | ✅ | – |
| Zauberstich | Stichspiel mit Ansagen | 2–6 | ✅ | – |
| Sternbilder | Kooperatives Kartenspiel | 2–5 | ✅ | – |
| Sudoku Battle | Rätsel-Wettrennen | 2–8 | ✅ | – |
| Mau-Mau | Kartenspiel | 2–5 | ✅ | – |
| Durak | Kartenspiel | 2–6 | ✅ | – |
| Glückssträhne | Kartenspiel mit Risiko | 2–8 | ✅ | – |
| Eroberungsspiel | Strategiespiel | 2–6 | – | ✅ |

Online braucht jedes Spiel mindestens 2 Spieler. Kniffel kann man an einem Gerät auch allein spielen.

### Mensch ärgere dich nicht
Der Klassiker. Mit einer 6 kommst du aus dem Haus. Landest du auf einer gegnerischen Figur, fliegt sie raus. Wer zuerst alle vier Figuren im Ziel hat, gewinnt.

### Kniffel
Du würfelst bis zu dreimal pro Zug und kannst dazwischen beliebige Würfel festhalten. Danach trägst du das Ergebnis in ein freies Feld ein: Einer bis Sechser, Dreier- und Viererpasch, Full House, kleine und große Straße, Kniffel oder Chance. Wer im oberen Block 63 Punkte erreicht, bekommt 35 Bonuspunkte. Am Ende gewinnt die höchste Gesamtpunktzahl.

### Phase 10
Es gibt 108 Karten: Zahlen von 1 bis 12 in vier Farben, dazu 8 Joker und 4 Aussetzen-Karten. In jedem Zug ziehst du eine Karte (vom Stapel oder vom Ablagestapel) und legst danach eine ab. Ziel ist es, nacheinander die zehn Phasen zu erfüllen:

1. 2 Drillinge
2. Drilling + Viererfolge
3. Vierling + Viererfolge
4. Siebenerfolge
5. Achterfolge
6. Neunerfolge
7. 2 Vierlinge
8. 7 Karten einer Farbe
9. Fünfling + Zwilling
10. Fünfling + Drilling

Hast du deine Phase ausgelegt, darfst du Karten bei dir und bei anderen anlegen. Liegt in einer Folge ein Joker an der Stelle einer Zahl, die du auf der Hand hast, kannst du ihn austauschen. Wer zuerst Phase 10 schafft, gewinnt.
**Option Strafpunkte:** Alle Karten, die am Ende einer Runde noch auf der Hand sind, zählen als Minuspunkte: 1–9 zählen 5, 10–12 zählen 10, Aussetzen zählt 15 und ein Joker 25. Schaffen mehrere gleichzeitig Phase 10, gewinnt, wer die wenigsten Strafpunkte hat.

### Schwimmen (31)
Gespielt wird mit einem Skatblatt (32 Karten). Jeder hat 3 Karten auf der Hand, und 3 weitere liegen offen in der Mitte. In deinem Zug hast du vier Möglichkeiten:
- **Tauschen:** eine Karte deiner Hand gegen eine aus der Mitte.
- **Alle tauschen:** deine ganze Hand gegen die Mitte.
- **Schieben:** nichts tun. Schieben alle hintereinander, kommen drei neue Karten in die Mitte.
- **Zumachen:** Jeder andere ist noch genau einmal dran, dann wird aufgedeckt.

Es zählt die höchste Summe einer Farbe: Ass 11, Bildkarten und 10 zählen 10, die anderen Karten ihren Zahlenwert. Drei gleiche Werte zählen 30,5, drei Asse („Feuer“) zählen 33. Wer 31 oder Feuer hat, deckt sofort auf. Wer am Ende einer Runde am wenigsten hat, verliert ein Leben. Bei Feuer verlieren alle anderen ein Leben. Nach 3 Leben „schwimmst“ du, und beim nächsten Verlust bist du raus. Wer als Letzter übrig bleibt, gewinnt.
Liegen 7, 8 und 9 in der Mitte, darfst du sie gegen drei neue Karten tauschen lassen.

### Zauberstich
Ein Stichspiel mit Ansagen und 60 Karten: Zahlen von 1 bis 13 in Rot, Blau, Grün und Gelb, dazu 4 Zauberhüte und 4 Nieten. In Runde 1 bekommt jeder eine Karte, in Runde 2 zwei und so weiter. Die oberste Karte des restlichen Stapels bestimmt den Trumpf. Ist sie ein Zauberhut, wählt der Geber die Trumpffarbe.
- **Ansagen:** Vor jeder Runde sagt jeder an, wie viele Stiche er machen wird.
- **Spielen:** Du musst die angespielte Farbe bedienen, wenn du kannst. Zauberhüte und Nieten darfst du immer spielen. Den Stich gewinnt der erste Zauberhut, sonst der höchste Trumpf, sonst die höchste Karte der angespielten Farbe.
- **Punkte:** Liegst du mit deiner Ansage genau richtig, bekommst du 20 Punkte plus 10 pro Stich. Liegst du daneben, verlierst du 10 Punkte pro Stich Abweichung.

**Option „Ansagen dürfen nicht aufgehen“** (Standard): Wer als Letzter ansagt, darf keine Zahl nennen, bei der die Summe aller Ansagen genau der Zahl der Stiche entspricht. So liegt in jeder Runde mindestens einer daneben.

### Sternbilder
Ein kooperatives Spiel: Ihr gewinnt oder verliert gemeinsam. **Du siehst die Karten aller Mitspieler, nur deine eigenen nicht.** Zusammen baut ihr fünf Sternbilder auf, eins pro Farbe (Rot, Blau, Grün, Gelb, Weiß), jeweils in der Reihenfolge 1 bis 5.

In deinem Zug machst du genau eine dieser drei Sachen:
- **Hinweis geben:** Du zeigst einem Mitspieler alle seine Karten einer bestimmten Farbe oder Zahl. Das kostet einen der 8 Hinweise.
- **Abwerfen:** Du legst eine eigene Karte ab und bekommst dafür einen Hinweis zurück.
- **Anlegen:** Du spielst eine eigene Karte aus. Passt sie nicht, zieht eine Wolke auf. Bei 3 Wolken ist der Himmel verdeckt und das Spiel verloren.

Wer ein Sternbild mit der 5 vollendet, bekommt einen Hinweis zurück. Ist der Stapel leer, kommt jeder noch einmal dran. Am Ende zählen die angelegten Karten, maximal 25 Punkte.
**Option Gedächtnis-Modus:** Hinweise verschwinden wieder, sobald du das nächste Mal dran warst. Du musst sie dir also merken.

### Sudoku Battle
Alle lösen gleichzeitig dasselbe Sudoku, und die Zeit läuft für alle ab demselben Moment. Jedes Rätsel wird neu erzeugt und hat genau eine Lösung. Vor dem Start wählt der Spielleiter die Schwierigkeit: **Leicht** (40 von 81 Zahlen vorgegeben), **Mittel** (32) oder **Schwer** (26).

- Eine richtige Zahl bleibt stehen. Eine falsche wird rot markiert, kostet ein Leben und 10 Sekunden Strafzeit.
- Jeder hat 3 Leben. Beim dritten Fehler bist du raus.
- Du siehst bei den anderen nur, wie weit sie sind, aber nicht ihr Gitter.

Die Partie endet, sobald niemand mehr spielt. Der Spielleiter kann sie auch vorher mit **Partie jetzt auswerten** beenden. In der Rangliste stehen zuerst alle, die fertig geworden sind, sortiert nach ihrer Zeit inklusive Strafzeit. Danach kommen die anderen, sortiert nach der Zahl richtig ausgefüllter Felder.

### Mau-Mau
Gespielt wird mit einem Skatblatt (32 Karten), jeder bekommt 5. Du legst eine Karte, die in Farbe oder Wert zur obersten Karte passt. Kannst oder willst du nicht legen, ziehst du eine Karte. Passt danach eine deiner Karten, darfst du sie noch legen, sonst ist der Nächste dran.
- **7:** Der Nächste muss 2 Karten ziehen oder selbst eine 7 legen. Dann muss der Übernächste 4 ziehen, und so weiter.
- **8:** Der Nächste setzt aus.
- **Bube:** Passt auf alles außer auf einen Buben und auf eine offene 7. Wer ihn legt, wünscht sich eine Farbe.

Wer nur noch eine Karte hat, bekommt automatisch ein „Mau!“ angezeigt. Wer alle Karten los ist, ist fertig und bekommt einen Platz. Gespielt wird weiter, bis nur noch einer Karten hat: Er hat verloren. Ist der Stapel leer, wird der Ablagestapel neu gemischt.

### Durak
Gespielt wird mit 36 Karten (6 bis Ass), jeder bekommt 6. Die unterste Karte des Stapels liegt offen und bestimmt den Trumpf. Wer den niedrigsten Trumpf hat, greift zuerst an.
- **Angreifen:** Der Angreifer legt seinem Nachbarn eine beliebige Karte hin. Danach dürfen er und der andere Nachbar des Verteidigers nur Karten mit Werten dazulegen, die schon auf dem Tisch liegen. Erlaubt sind höchstens 6 Angriffskarten und nie mehr offene Karten, als der Verteidiger auf der Hand hat.
- **Abwehren:** Der Verteidiger schlägt jede Karte mit einer höheren Karte derselben Farbe oder mit einem Trumpf. Hat er alles geschlagen und legt niemand mehr etwas dazu, kommen die Karten weg und er greift als Nächster an.
- **Aufnehmen:** Kann oder will der Verteidiger nicht schlagen, nimmt er alle Karten auf. Die Angreifer dürfen vorher noch Karten dazulegen. Beim nächsten Angriff wird er übersprungen.
- **Schieben:** Solange noch keine Karte geschlagen ist, darf der Verteidiger eine Karte mit demselben Wert dazulegen. Dann muss sein nächster Nachbar alles abwehren, falls der genug Karten dafür hat, und wer geschoben hat, greift mit an.

Nach jedem Angriff ziehen alle wieder auf 6 Karten nach, der Verteidiger als Letzter. Ist der Stapel leer und hat jemand keine Karten mehr, ist er fertig. Wer als Letzter Karten auf der Hand hat, ist der **Durak**. Werden die letzten beiden gleichzeitig fertig, gibt es keinen Durak.

### Glückssträhne
Im Stapel liegen die Zahlen 0 bis 12, von jeder Zahl so viele Karten, wie sie wert ist (die 12 also zwölfmal). Reihum ziehst du eine Karte oder hörst auf und sicherst deine Punkte. Ziehst du eine Zahl, die schon vor dir liegt, bist du raus und bekommst in dieser Runde 0 Punkte. Wer 7 verschiedene Zahlen vor sich hat, beendet die Runde sofort für alle und bekommt 15 Bonuspunkte.
- **Pluskarten** (+2 bis +10) zählen obendrauf, **×2** verdoppelt die Summe deiner Zahlen.
- **Einfrieren:** Ein Spieler deiner Wahl (auch du selbst) muss aufhören und behält seine Punkte.
- **Drei ziehen:** Ein Spieler deiner Wahl muss drei Karten nacheinander ziehen.
- **Schutzschild:** Rettet dich einmal vor einer doppelten Zahl. Hast du schon eins, musst du das zweite abgeben.

Wer am Ende einer Runde 200 Punkte oder mehr hat, gewinnt. Bei Gleichstand an der Spitze wird weitergespielt.
**Option Risiko-Anzeige** (Standard: aus): Wer dran ist, sieht, wie wahrscheinlich die nächste Karte eine doppelte Zahl ist. Ohne die Anzeige muss jeder das selbst einschätzen.

### Eroberungsspiel
Ein Strategiespiel auf einer Weltkarte mit 49 Gebieten in 8 Regionen, gespielt abwechselnd an einem Gerät. Die Gebiete werden zufällig verteilt, auf jedem steht anfangs eine Armee. Die übrigen Startarmeen setzt ihr reihum, jeweils drei.

Jeder Zug hat drei Schritte:
- **Verstärken:** Du bekommst ein Drittel deiner Gebietszahl als Armeen (mindestens 3), dazu den Bonus jeder Region, die dir ganz gehört.
- **Angreifen:** Aus einem Gebiet mit mindestens 2 Armeen greifst du ein fremdes Nachbargebiet an; gestrichelte Linien sind Seewege. Du würfelst mit bis zu 3 Würfeln, der Verteidiger mit bis zu 2. Die höchsten Würfel werden paarweise verglichen, bei Gleichstand gewinnt der Verteidiger. „Bis zum Ende“ würfelt so lange, bis das Gebiet erobert ist oder du nur noch eine Armee hast.
- **Verschieben:** Einmal Armeen zwischen zwei eigenen Gebieten verschieben, die über eigene Gebiete verbunden sind.

Wer in einem Zug mindestens ein Gebiet erobert, bekommt eine Karte. Drei gleiche oder drei verschiedene Symbole (Joker passen immer) tauschst du gegen 4, 6, 8, 10, 12, 15 und danach je 5 Armeen mehr. Ab 5 Karten musst du tauschen.

Jeder bekommt zu Beginn einen **geheimen Auftrag**, z. B. zwei bestimmte Regionen erobern, 31 Gebiete besetzen oder einen bestimmten Mitspieler ausschalten. Er wird erst nach „Die anderen schauen weg“ angezeigt. Wer seinen Auftrag zuerst erfüllt oder alle anderen ausschaltet, gewinnt. Zu zweit spielen neutrale graue Armeen mit, die nie angreifen.

Die Regionsboni, die Aufträge und einige Extra-Startarmeen für benachteiligte Sitzplätze sind so eingestellt, dass in Tausenden simulierten Partien kein Platz und kein Auftrag deutlich im Vorteil war. Die Karte entsteht aus den gemeinfreien Ländergrenzen von Natural Earth.

---

## Fernseher-Modus

Ihr sitzt zusammen im Wohnzimmer und habt einen Fernseher oder Beamer? Dann kann ein Laptop am Fernseher den gemeinsamen Tisch groß zeigen, während jeder an seinem Handy spielt und dort seine Karten sieht.

1. Den Laptop per HDMI an den Fernseher anschließen und SynCard öffnen.
2. **Online spielen** → **📺 Dieses Gerät ist der Fernseher** wählen und ein Spiel antippen.
3. Die Handys scannen den QR-Code auf dem Fernseher (oder geben den Raumcode ein).
4. Am Fernseher oder am Handy des ersten Spielers (Spielleiter) auf **Spiel starten** tippen. Mit **Vollbild** verschwinden die Browserleisten.

Der Fernseher spielt nicht mit und bekommt vom Server keine einzige Handkarte zu sehen. Bei Sternbilder zeigt er alle Hände verdeckt, nur mit den Hinweisen, die jeder über seine Karten bekommen hat. Spielauswahl, „Nochmal spielen“ und „Zurück zur Lobby“ gehen am Fernseher und beim Spielleiter.

Möglich sind alle Online-Spiele außer *Mensch ärgere dich nicht* und *Sudoku Battle*: Bei diesen beiden sieht man am Handy ohnehin schon alles.

**Wichtig:** Öffne SynCard am Laptop über die öffentliche Adresse (Render oder die Tunnel-Adresse von `start.bat`), nicht über `localhost`. Sonst steht `localhost` im QR-Code, und die Handys finden den Raum nicht.

---

## Installation

Es gibt zwei Wege, SynCard zu betreiben:

| | Render | Eigener PC (start.bat) |
|---|---|---|
| Adresse | fest, z. B. `https://syncard.onrender.com` | ändert sich bei jedem Start (`https://….trycloudflare.com`) |
| PC muss laufen | nein | ja, solange gespielt wird |
| Kosten | kostenlos | kostenlos |
| Nachteil | schläft nach 15 Min. ohne Besucher ein, der erste Aufruf dauert dann ca. 1 Minute | Fenster muss offen bleiben |

### Variante A: Hosting bei Render

Render ist mit dem GitHub-Konto verbunden und liest die Datei [`render.yaml`](render.yaml) im Repo. Darin steht schon alles, was Render braucht: Build-Befehl, Start-Befehl, Region Frankfurt und den kostenlosen Plan.

**Einmalig einrichten:**
1. Auf [render.com](https://render.com) mit dem GitHub-Konto anmelden.
2. **New → Blueprint** wählen und dieses Repository auswählen.
3. Render zeigt den Dienst aus `render.yaml` an. Mit **Apply** bestätigen.
4. Nach ein paar Minuten läuft die Seite unter der angezeigten `onrender.com`-Adresse.

**Danach:** Jeder Push auf `main` löst automatisch einen neuen Build aus. Den Fortschritt und die Logs findest du im Render-Dashboard unter dem Dienst.

> Die Adresse ergibt sich aus `name:` in der `render.yaml` (dort steht `syncard`) und wird beim ersten Anlegen des Dienstes festgelegt. Ist der Name bei Render schon vergeben, bekommt der Dienst eine andere Adresse. Welche das ist, steht im Render-Dashboard.

### Variante B: Auf dem eigenen PC mit start.bat

Damit läuft der Server auf deinem Windows-PC. Über einen kostenlosen Cloudflare-Tunnel bekommt er eine öffentliche https-Adresse, die deine Freunde von überall öffnen können. Du musst dafür keine Ports freigeben und nichts am Router einstellen.

**Voraussetzungen:**
- Windows 10 oder 11 mit **winget** (ist bei aktuellen Windows-Versionen dabei)
- Internetverbindung

Alles andere (Node.js, cloudflared, die npm-Pakete) installiert das Skript beim ersten Start selbst.

**Einrichten:**
1. Das Repository herunterladen, entweder mit `git clone …` oder auf GitHub über **Code → Download ZIP** (danach entpacken).
2. Im Ordner doppelt auf **`start.bat`** klicken.
3. Beim ersten Mal fragt winget eventuell nach Administratorrechten, um Node.js und cloudflared zu installieren. Das bestätigen.
   Meldet das Skript danach *„wurde installiert, wird aber noch nicht gefunden“*: Fenster schließen und `start.bat` noch einmal starten. Windows kennt die neuen Programme erst in einem neuen Fenster.

**Was beim Start passiert** (die Schritte stehen auch im Fenster):

| Schritt | Was passiert |
|---|---|
| 1/6 | Node.js prüfen und bei Bedarf installieren |
| 2/6 | cloudflared prüfen und bei Bedarf installieren |
| 3/6 | npm-Pakete installieren (nur beim ersten Mal, dauert 1–3 Minuten) |
| 4/6 | Webseite bauen, aber nur wenn sich in `client/src` etwas geändert hat |
| 5/6 | Server auf Port 3001 starten |
| 6/6 | Tunnel starten und warten, bis die Adresse im Internet erreichbar ist |

Danach:
- Die Adresse (`https://….trycloudflare.com`) erscheint im Fenster, liegt **in der Zwischenablage** und öffnet sich automatisch im Browser.
- **Öffne selbst diese Adresse, nicht `localhost`.** Dann stimmen auch die Einladungslinks, die du an andere schickst.
- **Lass das Fenster offen**, solange gespielt wird. Mit **Enter** beendest du Server und Tunnel.

**Beenden, falls das Fenster einfach geschlossen wurde:** `stop.bat` ausführen. Das Skript beendet Server und Tunnel im Hintergrund. Die Prozess-IDs dafür stehen in `.run-pids`.

**Ohne Doppelklick:** `start.bat` ruft nur `start.ps1` auf. Direkt geht es so:
```powershell
powershell -ExecutionPolicy Bypass -File start.ps1        # starten
powershell -ExecutionPolicy Bypass -File start.ps1 -Stop  # beenden
```

**Wenn etwas nicht klappt:**

| Meldung | Lösung |
|---|---|
| *Port 3001 ist schon belegt* | `stop.bat` ausführen, oder das Programm beenden, das den Port nutzt |
| *Der DNS-Server deines Netzwerks kennt die Adresse nicht* | In den Windows-Netzwerkeinstellungen als DNS-Server `1.1.1.1` und `1.0.0.1` eintragen |
| *Der Tunnel liefert keine Adresse* | Internetverbindung und Firewall prüfen |
| *Der Server hat sich sofort beendet* | Die Fehlermeldung steht im Fenster. Das komplette Log liegt in `%TEMP%\syncard-server.log` (und `.err`) |

Das Log des Tunnels liegt in `%TEMP%\syncard-tunnel.log`.

### Nur lokal (ohne Tunnel)

Wer nur im eigenen WLAN spielen oder entwickeln will:
```bash
npm install
npm run build      # installiert und baut den Client nach client/dist
npm start          # Server auf http://localhost:3001
```
Andere Geräte im selben WLAN erreichen den Server über die IP-Adresse des PCs, z. B. `http://192.168.0.42:3001`.

---

## Projektaufbau

Technik: **JavaScript** durchgehend, im Browser **React 19** mit **Vite**, auf dem Server **Node.js** mit **Express** und **Socket.IO**. Es gibt keine Datenbank: Die Räume liegen nur im Arbeitsspeicher des Servers und werden eine Stunde, nachdem der Letzte gegangen ist, gelöscht.

```
├── server/index.js          Node-Server (Express + Socket.IO): Räume, Lobby, Spielleiter,
│                            Wiederverbinden, Fernseher-Modus, Spielzüge aller Online-Spiele
├── client/                  React-App (Vite)
│   ├── public/              Logo und Favicons
│   └── src/
│       ├── App.jsx          Hauptmenü: lokal oder online spielen, Auswahl der lokalen Spiele
│       ├── cx.js            Hilfsfunktion zum Zusammensetzen von CSS-Klassen
│       ├── games/
│       │   ├── catalog.js   Liste aller Spiele: Name, Kurztext, Höchstzahl der Spieler, noTv, localOnly
│       │   ├── kniffel/     Kniffel an einem Gerät (der Würfel Die wird auch online benutzt)
│       │   ├── ludo/        Mensch ärgere dich nicht an einem Gerät, Board.jsx = Spielfeld (auch online)
│       │   └── eroberung/   Eroberungsspiel (wird erst geladen, wenn man es öffnet)
│       ├── online/
│       │   ├── Online.jsx   Verbindung zum Server, Startseite (Name, Beitreten, Raum erstellen), Verlassen
│       │   ├── Lobby.jsx    Lobby am Handy und am Fernseher: Spielauswahl, Optionen, QR-Code, Spielerliste
│       │   ├── GameParts.jsx    Bausteine aller Online-Spiele: Kopfzeile, „Nochmal spielen“, „Nächste Runde“
│       │   ├── PlayingCard.jsx  Spielkarte mit französischem Blatt (Schwimmen, Mau-Mau, Durak) und die
│       │   │                    verdeckten Hände der Spieler (Rückseite mit Logo: CardBack.css)
│       │   └── Online<Spiel>.jsx + <Spiel>.css   Online-Ansicht jedes Spiels
│       ├── shared/          Spiellogik ohne React, die Server und Browser gemeinsam nutzen
│       │   ├── <spiel>.js   Regeln eines Spiels
│       │   ├── cards.js     Französisches Blatt: Farben, Kartennamen, Skatblatt
│       │   └── random.js    Mischen und Würfeln
│       └── components/      GameTile und GameArt (Kacheln und Motive der Spiele), Die3D + dice.js
│                            (3D-Würfel und Würfelanimation), PlayerSetup (Namen für lokale Spiele),
│                            Choice (Umschalter mit mehreren Knöpfen)
├── render.yaml              Konfiguration für Render
├── start.bat / start.ps1    Lokal starten inkl. Cloudflare-Tunnel
└── stop.bat                 Lokalen Server und Tunnel beenden
```

Der Server entscheidet über alle Spielzüge (Mischen, Regeln prüfen). Der Browser schickt nur Aktionen, z. B. „Karte ziehen“. Der Server prüft sie mit der Spiellogik und schickt danach jedem Spieler über die `view`-Funktion des Spiels nur das, was er sehen darf. Die Regeln jedes Spiels stehen in `client/src/shared/<spiel>.js`. Die lokalen Spiele nutzen dieselbe Spiellogik.

**Neues Online-Spiel hinzufügen:**
1. **Spiellogik** in `client/src/shared/<spiel>.js` anlegen: `create…(names, opts)`, `act(state, spieler, aktion)` (liefert `{ state }` oder `{ error }`) und `view…(state, spieler)`.
2. **Server** (`server/index.js`): das Spiel in die Tabelle `GAMES` eintragen, mit `max`, `create`, `view`, einem eigenen Ereignis `event: "<kürzel>:act"` und `act`. Neue Optionen kommen zusätzlich in `readOptions`.
3. **Katalog** (`games/catalog.js`): Eintrag mit `id`, `name`, `desc` und `max` (muss zu `GAMES` im Server passen).
4. **Ansicht** `online/Online<Spiel>.jsx` bauen (Kopfzeile und Endknöpfe gibt es fertig in `GameParts.jsx`) und in `Online.jsx` in `VIEWS` eintragen. Optionen für die Lobby kommen in `GameOptions` in `Lobby.jsx` und in `DEFAULT_OPTIONS` in `Online.jsx`.
5. **Motiv** für die Kachel in `components/GameArt.jsx` ergänzen.

Die Partie gilt als beendet, sobald der Zustand `stage: "over"` hat. Für den Fernseher-Modus bekommt die Ansicht `me.tv` (die eigene Hand ausblenden) und die `view`-Funktion den Spielerindex `-1` (keine Hand verraten). Soll das Spiel nicht im Fernseher-Modus laufen, bekommt es `noTv: true` in `GAMES` (Server) und in `games/catalog.js`.
