// Google Analytics für PPS Lens (lens.prophotoskills.workers.dev) – lens-app v17 (Eric 29.11.2026: „Tags setzen wie Books“).
// Eigener Datenstrom „https://lens.prophotoskills.workers.dev/“, Stream-ID 16440710052
// (Quelle: Brain 0_grundlagen/02_infrastruktur/google-analytics/Google Alle seiten.rtf).
// Wie books-app: direkt gtag.js mit config (GTM-T9NKW3CD ist angelegt, wird nicht gebraucht).
// Lädt NUR nach „Akzeptieren“ im Cookie-Hinweis.

export const GA_ID = "G-B0DR6PC7S8";

export const CONSENT_KEY = "ppsl_cookie_consent";
/** "all" = Analytics erlaubt, "essential" = nur notwendige */
export type Consent = "all" | "essential";

export function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "all" || v === "essential" ? v : null;
  } catch {
    return null;
  }
}

export function loadAnalytics(): void {
  if (!GA_ID) return;
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (document.getElementById("ppsl-gtag")) return;
  const w = window as unknown as { dataLayer: unknown[]; gtag?: (...args: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", GA_ID);
  const s = document.createElement("script");
  s.id = "ppsl-gtag";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
}
