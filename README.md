# Mondkristall

Ein Flug durch einen Kristall, der unendlich scheint. Entstanden aus [Lichtkörper](https://github.com/klimram-lab/lichtkoerper).

## So geht es

Auf den Kristall tippen, dann in den Kreis: eintauchen. Ziehen lenkt, Tippen gibt Schub, Festhalten bremst. Zwei Finger tippen (oder Rechtsklick) öffnet das Menü.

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

## Orte, Luft und schwingende Regler

Neuer Ort „Felsentempel“. Unter „Raum“ lassen sich Libellen, Kirschblüten, Funken, Regen, Blitze und Nordlicht zuschalten. Unter „Licht“ ein Wort antippen und nach oben ziehen: Der Regler schwingt mit weichem Zufall, die zwei Griffe stellen den Rahmen.

