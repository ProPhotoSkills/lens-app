import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Camera, History, SlidersHorizontal, Sparkles, UserRound } from "lucide-react";

import { UntenLeiste } from "@/components/unten-leiste";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { useModus, type Modus } from "@/lib/modus";

// v23 (Eric 04.12.: „Books und Lens bitte genauso“ wie Scout v21): Handy-Leiste unten
// KI-Bewertung · Look-Studio · Foto (gelb, Mitte: Foto wählen) · Verlauf · Konto
export const LENS_FOTO = "lens:foto";

export function LensLeiste() {
  const { t } = useI18n();
  const { session, abmelden } = useAuth();
  const navigate = useNavigate();
  const pfad = useRouterState({ select: (s) => s.location.pathname });
  const [modus, setModus] = useModus();
  const start = pfad === "/";
  const anmelden = () => void navigate({ to: "/anmelden", search: { weiter: undefined } });
  const zuStart = (m: Modus) => {
    setModus(m);
    if (start) window.scrollTo({ top: 0, behavior: "smooth" });
    else void navigate({ to: "/" });
  };
  return (
    <UntenLeiste
      label="Lens"
      punkte={[
        { id: "bewertung", label: t("mode.rate"), icon: Sparkles, aktiv: start && modus === "bewertung", onClick: () => zuStart("bewertung") },
        { id: "studio", label: t("mode.studio"), icon: SlidersHorizontal, aktiv: start && modus === "studio", onClick: () => zuStart("studio") },
        {
          id: "foto",
          label: t("nav.photo"),
          icon: Camera,
          mitte: true,
          onClick: () => {
            if (!session) return anmelden();
            setModus("bewertung");
            if (start) window.dispatchEvent(new Event(LENS_FOTO)); // öffnet direkt die Foto-Auswahl (gleicher Tipp)
            else void navigate({ to: "/" });
          },
        },
        { id: "verlauf", label: t("nav.history"), icon: History, aktiv: pfad.startsWith("/verlauf"), onClick: () => void navigate({ to: "/verlauf", search: { id: undefined } }) },
        {
          id: "konto",
          label: session ? t("nav.account") : t("auth.login"),
          icon: UserRound,
          aktiv: ["/anmelden", "/registrieren", "/passwort"].some((p) => pfad.startsWith(p)),
          onClick: () => {
            if (!session) return anmelden();
            if (window.confirm(`${session.user.email}\n${t("auth.logout")}?`)) void abmelden();
          },
        },
      ]}
    />
  );
}
