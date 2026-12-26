# Mondkristall

Ein Flug durch einen Kristall, der unendlich scheint. Entstanden aus [Lichtkörper](https://github.com/klimram-lab/lichtkoerper).

Erster Versuch, Übungsfeld ist der Johnson-Körper J15, jeder andere Körper lässt sich wählen.

## So geht es

1. Auf den Kristall tippen, dann in den Kreis: eintauchen.
2. Durch die golden leuchtende Fläche fliegen, bis die Sonne im Ring steht. Ziehen lenkt, Tippen gibt Schub, Festhalten bremst. Zwei Finger tippen (oder Rechtsklick) öffnet das Menü, auch im Flug.
3. Nach dem Sieg erwachen die Spiegel. Tippen zeigt den einen Kristall mit dem ganzen Weg.

## Das Ziel

Der Stern soll in den Ring. Das Spiel beginnt in einem Gitter, das ein- bis viermal gespiegelt ist.

## Die Mathematik

`gridFaces` in `src/geo.js` sucht für jeden Körper die größte Gruppe von Flächen, die paarweise parallel sind oder sich unter 180°/k schneiden. Ihre Spiegelungen lassen sich lückenlos auffalten, darin ist der Faden eine einzige ungespiegelte Linie. Jede andere Fläche spiegelt das ganze Gitter mitsamt dem Stern. Beim J15 bilden die vier Quadrate das Gitter, ein Dreieck kippt es um arccos(1/3) = 70,53°.

## Aufbau

- `src/`: Quelltext (`moon.js` Mond, Faden, Echo und Ausstieg, `geo.js` Geometrie, `world.js` Welten, `shader.js` Spiegelung und Masterfilter, `app.js`, `flight.js`, `ui.js`, `ui.html`)
- `python3 build.py` baut daraus die fertige App im Hauptordner. Es braucht nur Python 3.
- `node test_geo.js` und `node test_trails.js` prüfen Geometrie und Lichtwege.

## Lizenz

Programmcode: MIT-Lizenz, © 2026 Günter Hageneder (siehe LICENSE).

Nicht unter MIT:
- `src/data.json`: Ausgangsdaten von George W. Hart, Virtual Polyhedra (https://georgehart.com/virtual-polyhedra/vp.html), nachgerechnet, nur nichtkommerzielle Nutzung.
- `snd/waves.mp3`: „oceanwavescrushing.wav“ von Luftrum, CC BY 4.0, bearbeitet (https://freesound.org/people/Luftrum/sounds/48412/)
- `snd/rain.mp3`: „rain ambience“ von alex36917, CC BY 4.0, bearbeitet (https://freesound.org/people/alex36917/sounds/524605/)
- `snd/birds.mp3`: kvgarlic, CC0 (https://freesound.org/people/kvgarlic/sounds/156826/)
- `snd/stream.mp3`: gluckose, CC0 (https://freesound.org/people/gluckose/sounds/333987/)
- `snd/thunder.mp3`, `snd/chat.mp3`, `snd/fire.mp3`: aus der Sammlung Moodist (https://github.com/remvze/moodist, npm „sounds-for-focus“), dort Pixabay Content License oder CC0, zugeschnitten

## Der Stein

Unter „Spiel“: „Flächen antippen“ deckt Flächen der gewohnten Ansicht zu oder wieder auf (farbig oder dunkel), „Räume ablesen“ zeigt leise, wie viele Spiegelräume der Körper hergibt, die rote Nabelschnur führt im Flug zum Ausgangspunkt. Zugedecktes wird mit Presets gespeichert.

## Orte, Luft und schwingende Regler

Neuer Ort „Felsentempel“. Unter „Raum“ lassen sich Libellen, Kirschblüten, Funken, Regen, Blitze und Nordlicht zuschalten. Unter „Licht“ ein Wort antippen und nach oben ziehen: Der Regler schwingt mit weichem Zufall, die zwei Griffe stellen den Rahmen.

## Zusätzliche Spiele (Menü „Spiel“)

- **Alle Facetten:** Jede angetippte Fläche wird zum Spiegel oder wieder blind; die Liste zeigt alle Raumzahlen des Körpers zum Abhaken. Mit Rundflug und Fliegen geht es durch die Räume.
- **Kristalle andocken** (Reiter „Körper“): Bis zu vier Körper mit gleich großen regelmäßigen Flächen hängen aneinander; die Berührfläche ist ein Tor statt eines Spiegels. „Fertig“ nimmt den Verbund in die normale Ansicht mit (Speichern, Senden); „Anbauten abnehmen“ macht ihn rückgängig.
