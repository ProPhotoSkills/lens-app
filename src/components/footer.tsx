import { Link } from "@tanstack/react-router";

import { cookieEinstellungenOeffnen } from "@/components/cookie-banner";
import { useI18n } from "@/lib/i18n";
import { WEB_VERSION, useAppVersion } from "@/lib/version";
import { LensLeiste } from "@/components/lens-leiste";

/**
 * Schlichte Fußzeile. Bewusst NICHT die große PPS-Fußzeile aus dem KI-Coach:
 * die verlinkt auf Next Level, OnLocation, MemberAbo und den Shop – das ist in
 * einer späteren Android-Hülle laut Google-Play-Regel nicht erlaubt (wie bei PPS Books).
 * Erlaubt: Impressum, Datenschutz, Hilfe/Kontakt.
 */
export function Footer() {
  const { lang, t } = useI18n();
  const de = lang === "de";
  const app = useAppVersion(); // nur in der Android-App, sonst null
  return (
    <footer className="bg-[#292524] pb-[68px] text-sm text-stone-300 sm:pb-0">
      {/* v23: Handy-Leiste unten (nur unter 640 px) */}
      <LensLeiste />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3">
        <span>
          © 2026 ProPhotoSkills ·{" "}
          {/* v21: Version dezent (Eric: das gelbe Schild war zu fett) – gleich wie Scout v17 */}
          <span className="ml-0.5 text-[11px] font-medium opacity-60">Lens v{WEB_VERSION}</span>
          {app && <span className="ml-2 text-xs opacity-60">{app}</span>}
        </span>
        <nav className="flex flex-wrap gap-4">
          <a className="hover:text-white" href={de ? "https://prophotoskills.com/impressum/" : "https://prophotoskills.com/site-notice/"} target="_blank" rel="noreferrer">
            {t("footer.imprint")}
          </a>
          {/* v5: Datenschutz-Hinweise und Nutzungsbedingungen von PPS Lens als eigene Seiten (verlinken weiter auf die PPS-Datenschutzerklärung) */}
          <Link className="hover:text-white" to="/datenschutz">
            {t("footer.privacy")}
          </Link>
          <Link className="hover:text-white" to="/nutzungsbedingungen">
            {t("legal.terms")}
          </Link>
          <button type="button" className="hover:text-white" onClick={cookieEinstellungenOeffnen}>
            {t("cookie.settings")}
          </button>
          <Link className="hover:text-white" to="/konto-loeschen">
            {t("footer.deleteAccount")}
          </Link>
          <a className="hover:text-white" href="mailto:support@prophotoskills.com">
            {t("footer.help")}
          </a>
        </nav>
      </div>
    </footer>
  );
}
