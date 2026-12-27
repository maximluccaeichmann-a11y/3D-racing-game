# Nightshift

Ein 3D-Arcade-Rennspiel im Browser: zwei Strecken, fünf Gegner, Drift und Nitro. Das fertige Spiel steckt in einer einzigen HTML-Datei und läuft offline.

![Streckenauswahl mit Coral Bay und Skyline Pass](outputs/Nightshift.jpg)

## Über das Projekt

Dieses Spiel wurde **gevibecoded**, der Code ist also mit KI entstanden. Explizit geachtet habe ich dabei auf Performance, Kameraführung, Grafik und Spielprinzipien.

Das Ganze war zum Spaß. Trotzdem habe ich einiges gelernt, was Vibe Coding und Testing angeht.

## Worauf geachtet wurde

- **Performance:** Die Fahrphysik rechnet in festen Schritten von 1/120 s, unabhängig von der Bildrate. Streckenteile außerhalb des Sichtfelds werden nicht gezeichnet, Geometrie wird zusammengefasst, und die Auflösung ist in drei Stufen einstellbar.
- **Kameraführung:** Die Kamera blickt in die kommende Kurve voraus, reagiert auf Driftwinkel und Gefälle und weitet das Sichtfeld mit dem Tempo. Bei aktivierter Systemeinstellung „Bewegung reduzieren“ fallen die Effekte schwächer aus.
- **Grafik:** Eigene Shader für Fahrbahn, Himmel, Wasser und Autos geben jeder Strecke ihren eigenen Look.
- **Spielprinzipien:** Driften lädt Nitro, und ein langer Drift gibt einen kurzen Schub. Die Gegner fahren unterschiedlich stark, und du kannst gegen den Geist deiner Bestzeit antreten.

## Spielen

1. Repository über **Code → Download ZIP** herunterladen und entpacken.
2. `outputs/Nightshift.html` im Browser öffnen.

| Aktion | Tastatur | Gamepad |
| --- | --- | --- |
| Lenken | A / D oder ← / → | Linker Stick |
| Gas / Bremse | W / S oder ↑ / ↓ | RT / LT |
| Drift | Leertaste | X |
| Nitro | V | A |
| Pause | Esc | Start |

Bestzeiten und Einstellungen werden lokal im Browser gespeichert.

## Selbst bauen

Mit installiertem Node.js im Hauptordner ausführen:

```sh
node work/build.cjs
```

Das erzeugt `outputs/Nightshift.html` neu. Weitere Abhängigkeiten gibt es nicht.

- `work/game.js`: Spiellogik, Strecken und Rendering
- `work/base.html`: Oberfläche und CSS
- `work/`: außerdem Three.js und das Pilotenbild

## Bild und Lizenzhinweis

Das Pilotenbild (`work/pilot.png`) ist KI-generiert.

Das Spiel nutzt [Three.js](https://threejs.org/) unter der MIT-Lizenz, siehe [LICENSE-Three.txt](LICENSE-Three.txt).
