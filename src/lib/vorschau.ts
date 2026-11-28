import { useEffect, useState } from "react";

import { load, save } from "@/lib/storage";

// v12 (Eric 26.11.: „wenn du hier ja sagst, dann gibt's auch 'ne Vorschau und du hast 'ne Historie … ansonsten …
// nehmen das Bild, beantworten das und dann ist es weg“): EINE Wahl vorneweg statt Haken bei jedem Foto.
//   true  = mit Vorschau: zu jeder Bewertung wird ein kleines Vorschaubild (96 px) im Verlauf gespeichert
//   false = ohne Bild: Foto wird nur bewertet und verworfen, im Verlauf stehen nur Punkte und Tipps
//   null  = noch nicht gewählt → App fragt einmal
// Gespeichert auf dem Gerät; änderbar im Verlauf unter „Deine Daten“. Das Tor speichert das Bild nur, wenn die App
// verlaufBild: true schickt (unverändert seit lens-gate v2).
const KEY = "ppsl_vorschau";
const hoerer = new Set<(v: boolean | null) => void>();

export function setzeVorschau(v: boolean): void {
  save(KEY, v);
  hoerer.forEach((f) => f(v));
}

export function useVorschau(): boolean | null {
  const [v, setV] = useState<boolean | null>(null);
  useEffect(() => {
    const x = load<unknown>(KEY, null);
    setV(typeof x === "boolean" ? x : null);
    hoerer.add(setV);
    return () => {
      hoerer.delete(setV);
    };
  }, []);
  return v;
}
