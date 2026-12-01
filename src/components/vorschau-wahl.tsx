import { ImageIcon, ImageOff } from "lucide-react";

import { useI18n } from "@/lib/i18n";
import { setzeVorschau } from "@/lib/vorschau";

/** v12: Wahl „mit Vorschau / ohne Bild“ – zwei große Karten, nichts vorausgewählt */
export function VorschauOptionen({ wert, onWahl }: { wert: boolean | null; onWahl: (v: boolean) => void }) {
  const { t } = useI18n();
  const opt = (v: boolean) => {
    const an = wert === v;
    const Icon = v ? ImageIcon : ImageOff;
    return (
      <button
        type="button"
        onClick={() => onWahl(v)}
        aria-pressed={an}
        className={`flex w-full items-start gap-3 rounded-[12px] border-2 p-3 text-left transition ${an ? "border-stone-800 bg-[#fffbd1]" : "border-stone-200 bg-white hover:border-stone-400"}`}
      >
        <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${v ? "bg-[#f8e800]" : "bg-stone-200"}`}>
          <Icon className="h-4 w-4 text-stone-900" />
        </span>
        <span>
          <span className="block text-sm font-semibold text-stone-900">{t(v ? "vorschau.ja" : "vorschau.nein")}</span>
          <span className="block text-xs leading-relaxed text-stone-600">{t(v ? "vorschau.jaText" : "vorschau.neinText")}</span>
        </span>
      </button>
    );
  };
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {opt(true)}
      {opt(false)}
    </div>
  );
}

/** Eigene Karte für alle, die schon zugestimmt haben, aber noch nicht gewählt */
export function VorschauKarte() {
  const { t } = useI18n();
  return (
    <div className="rounded-[12px] border border-amber-300 bg-white/95 p-5 shadow-lg">
      <div className="font-semibold text-stone-900">{t("vorschau.title")}</div>
      <p className="mt-1 mb-3 text-sm text-stone-600">{t("vorschau.hint")}</p>
      <VorschauOptionen wert={null} onWahl={setzeVorschau} />
    </div>
  );
}
