import { useEffect } from "react";

import { useI18n } from "@/lib/i18n";

// v24 (Eric 04.12.): Tab-Titel „Name – Slogan“, folgt der gewählten Sprache.
// Server-HTML, og:title und Manifest tragen die deutsche Fassung.
export const SLOGAN: Record<string, string> = {"de": "dein KI-Guide für bessere Bilder", "en": "your AI guide to better photos", "fr": "ton guide IA pour de meilleures photos", "it": "la tua guida IA per foto migliori", "es": "tu guía de IA para mejores fotos", "pt": "o teu guia de IA para melhores fotos", "el": "ο οδηγός AI σου για καλύτερες φωτογραφίες", "ja": "より良い写真のためのAIガイド"};
export const TITEL_DE = `PPS Lens – ${SLOGAN.de}`;

export function useTitelMitSlogan() {
  const { lang } = useI18n();
  useEffect(() => {
    document.title = `PPS Lens – ${SLOGAN[lang] ?? SLOGAN.de}`;
  }, [lang]);
}
