import { useSyncExternalStore } from "react";

// v23: Modus der Startseite (KI-Bewertung | Look-Studio) gemeinsam für Umschalter oben und Handy-Leiste unten
export type Modus = "bewertung" | "studio";
let aktuell: Modus = "bewertung";
const hoerer = new Set<() => void>();

export function setzeModus(m: Modus) {
  if (aktuell === m) return;
  aktuell = m;
  hoerer.forEach((f) => f());
}

export function useModus(): [Modus, (m: Modus) => void] {
  const m = useSyncExternalStore(
    (f) => {
      hoerer.add(f);
      return () => hoerer.delete(f);
    },
    () => aktuell,
    () => "bewertung" as Modus,
  );
  return [m, setzeModus];
}
