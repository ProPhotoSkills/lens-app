import { Link } from "@tanstack/react-router";
import { History, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { KontoKnopf } from "@/components/konto-knopf";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export const YELLOW = "#f8e800";
// v20: PPS UI-Standard v1 – eine Rundung 12 px, Rand #e7e5e4, Schatten 0 10px 24px
export const KARTE = "rounded-[12px] border border-stone-200 bg-white/95 shadow-[0_10px_24px_rgba(0,0,0,0.18)] backdrop-blur-sm";

/** Seitenrahmen wie PPS Books: gelber PPS-Kopf, Heli-Hintergrund, großes gelbes „Lens“, Fußzeile. */
/** v21: kompakter, Abstand oben wie Scout (Scout ist Vorbild) · v20 (PPS UI-Standard v1): Kopfbereich im Raster 2 : 1 – links Icon + „Lens“ + Satz-Feld, rechts optional der Umschalter (`rechts`). */
export function Rahmen({ untertitel, rechts, children }: { untertitel?: string; rechts?: ReactNode; children: ReactNode }) {
  const { session } = useAuth();
  return (
    <div className="min-h-screen flex flex-col">
      <Header
        right={
          <>
            {session && <Navi />}
            <KontoKnopf />
            <LanguageSwitcher />
          </>
        }
      />
      <main className="flex-1">
        <section
          className="relative overflow-hidden"
          style={{ backgroundImage: "url(/assets/heli-bg.webp)", backgroundSize: "cover", backgroundPosition: "center", minHeight: "calc(100dvh - 64px - 64px)" }}
        >
          <div className="absolute inset-0 bg-white/20" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/35" />
          <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pt-6">
            <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-3 lg:gap-5">
              <div className={`flex min-w-0 flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5 ${rechts ? "lg:col-span-2" : "lg:col-span-3"}`}>
                <h1
                  className="flex shrink-0 items-center gap-3 text-[40px] font-extrabold leading-none tracking-tight sm:text-[48px]"
                  style={{ textShadow: "0 2px 18px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.35)" }}
                >
                  <img src="/icon-192.png" alt="" width={50} height={50} className="h-[36px] w-[36px] rounded-[22%] shadow-[0_2px_10px_rgba(0,0,0,0.35)] sm:h-[43px] sm:w-[43px]" />
                  <span style={{ color: YELLOW }}>Lens</span>
                </h1>
                {untertitel && (
                  <p className="w-full min-w-0 flex-1 rounded-[12px] bg-white/85 px-3 py-2 text-[13px] font-medium leading-[1.35] text-stone-900 shadow-sm">
                    {untertitel}
                  </p>
                )}
              </div>
              {rechts && <div className="min-w-0">{rechts}</div>}
            </div>
            <div className="mt-6">{children}</div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Navi() {
  const { t } = useI18n();
  const cls = "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-stone-800 hover:bg-white/70";
  const aktiv = { className: `${cls} bg-white shadow-sm` };
  return (
    <nav className="mr-1 flex items-center gap-1">
      <Link to="/" className={cls} activeProps={aktiv} activeOptions={{ exact: true }}>
        <Sparkles className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{t("nav.coach")}</span>
      </Link>
      <Link to="/verlauf" search={{ id: undefined }} className={cls} activeProps={aktiv}>
        <History className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{t("nav.history")}</span>
      </Link>
    </nav>
  );
}
