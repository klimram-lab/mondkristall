# Mondkristall

Ein Flug durch einen Kristall, der unendlich scheint. Entstanden aus [Lichtkörper](https://github.com/klimram-lab/lichtkoerper).

Erster Versuch, Übungsfeld ist der Johnson-Körper J15 mit offenem Spalt.

## So geht es

1. Auf den Kristall tippen, dann in den Kreis: eintauchen.
2. Ziehen dreht den Blick, der Kurs folgt nach. Das erste Tippen zieht den Faden, danach hält Tippen an oder lässt weiterfliegen.
3. Anhalten, warten, bis alles ruhig ist, und einen nahen Mond berühren.

## Die Mathematik

Die vier Quadrate des J15 stehen senkrecht aufeinander. Ihre Spiegelungen lassen sich zu einem unendlichen Gitter auffalten, darin ist der Faden eine einzige ungespiegelte Linie. Ein Dreieck spiegelt das ganze Gitter, es liegt danach um arccos(1/3) = 70,53° gekippt. Der Nordstern steht in Richtung der langen Achse: Quadrate lassen ihn stehen, Dreiecke versetzen ihn um denselben Winkel.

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
