import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ImagePlus, RotateCcw, Sparkles, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Bewertung, FotoBuehne, HistogrammKarte } from "@/components/ergebnis";
import { EinwilligungKarte, Kontingent, KontingentKarte } from "@/components/hinweise";
import { Installieren } from "@/components/installieren";
import { KARTE, Rahmen } from "@/components/rahmen";
import { useAuth } from "@/lib/auth";
import { ACCEPT, istBild, ladeArbeitsbild, maxBytes, MB, vorbereiten, type Vorbereitet } from "@/lib/bild";
import { BEISPIEL_BILD, beispielErgebnis } from "@/lib/beispiel";
import { Studio } from "@/components/studio";
import { useI18n } from "@/lib/i18n";
import { bewerte, type Ergebnis } from "@/lib/lens";
import { useStand } from "@/lib/stand";
import { VorschauKarte } from "@/components/vorschau-wahl";
import { useVorschau } from "@/lib/vorschau";
import { useModus, type Modus } from "@/lib/modus";
import { TITEL_DE, useTitelMitSlogan } from "@/lib/titel";
import { LENS_FOTO } from "@/components/lens-leiste";

// Startseite: nicht angemeldet → kurze Vorstellung + Anmelden/Registrieren · angemeldet → KI-Foto-Coach
// (Tab „KI-Foto-Coach“ aus DUMMY_pps-lens_v2.html; Beispielbilder, Portfolio-Knopf und Challenge-Knopf entfallen im MVP)
export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: TITEL_DE }] }),
  component: Start,
});

function Start() {
  const { t } = useI18n();
  useTitelMitSlogan(); // v24
  const { bereit, session } = useAuth();
  if (bereit && session) return <Coach />;
  if (!bereit) return <Rahmen untertitel={t("start.about")}>{null}</Rahmen>;
  return <BeispielStart />;
}


/** v15: Umschalter KI-Bewertung | Look-Studio · v20: PPS UI-Standard – gelbe Fläche, aktiv schwarz, volle Breite der rechten Spalte */
function ModusWahl({ modus, setModus }: { modus: Modus; setModus: (m: Modus) => void }) {
  const { t } = useI18n();
  const k = (an: boolean) =>
    `inline-flex flex-1 items-center justify-center gap-1.5 rounded-[8px] px-3 py-2 text-sm font-bold transition ${an ? "bg-[#111] text-white shadow" : "text-stone-900 hover:bg-black/5"}`;
  return (
    <div className="flex w-full rounded-[12px] bg-[#f8e800] p-[5px] shadow-[0_10px_24px_rgba(0,0,0,0.18)]" role="tablist">
      <button type="button" role="tab" aria-selected={modus === "bewertung"} onClick={() => setModus("bewertung")} className={k(modus === "bewertung")}>
        <Sparkles className="h-4 w-4" /> {t("mode.rate")}
      </button>
      <button type="button" role="tab" aria-selected={modus === "studio"} onClick={() => setModus("studio")} className={k(modus === "studio")}>
        <SlidersHorizontal className="h-4 w-4" /> {t("mode.studio")}
      </button>
    </div>
  );
}

/** v15: Schild „Beispiel“ + Satz über der Beispiel-Bewertung */
function BeispielSchild() {
  const { t } = useI18n();
  return (
    <div className="flex items-start gap-2 rounded-[12px] border border-stone-300 bg-[#fffbd1]/95 p-3 text-sm text-stone-800 shadow-lg">
      <span className="shrink-0 rounded-full bg-[#f8e800] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-stone-900">{t("beispiel.badge")}</span>
      <span>{t("beispiel.right")}</span>
    </div>
  );
}

/** v15: Arbeitsbild des Beispielfotos (für das Look-Studio) einmal laden */
function useBeispielArbeit(aktiv: boolean): HTMLCanvasElement | null {
  const [c, setC] = useState<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!aktiv || c) return;
    let lebt = true;
    ladeArbeitsbild(BEISPIEL_BILD)
      .then((x) => lebt && setC(x))
      .catch((err) => console.warn("[lens] Beispiel", err));
    return () => {
      lebt = false;
    };
  }, [aktiv, c]);
  return c;
}

/** v15 Startansicht Variante 2 (Eric 28.11.): alle Felder sofort sichtbar – Beispielfoto mit Beispiel-Bewertung, Anmelden im Fotofeld */
function BeispielStart() {
  const { t, lang } = useI18n();
  const [modus, setModus] = useModus(); // v23: gemeinsam mit der Handy-Leiste
  const [look, setLook] = useState<number | undefined>(undefined);
  const e = beispielErgebnis(lang);
  const arbeit = useBeispielArbeit(modus === "studio");
  const anmelden: ReactNode = (
    <div className={`${KARTE} p-5 sm:p-6`}>
      <p className="text-sm font-medium text-stone-900">{t("beispiel.login")}</p>
      <ul className="mt-4 space-y-2.5">
        {["start.p1", "start.p2", "start.p3"].map((k) => (
          <li key={k} className="flex items-start gap-2.5 text-sm text-stone-800">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f8e800]">
              <Check className="h-3 w-3 text-stone-900" />
            </span>
            {t(k)}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-stone-500">{t("start.plans")}</p>
      <p className="mt-1 text-[11px] text-stone-400">{t("coach.formats")}</p>
      <div className="mt-3">
        <Installieren />
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link to="/anmelden" search={{ weiter: undefined }} className="inline-flex items-center rounded-[8px] bg-stone-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-700">
          {t("auth.login")}
        </Link>
        <Link to="/registrieren" search={{ weiter: undefined }} className="inline-flex items-center rounded-[8px] border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-100">
          {t("auth.register")}
        </Link>
      </div>
    </div>
  );
  return (
    <Rahmen untertitel={t("start.about")} rechts={<ModusWahl modus={modus} setModus={setModus} />}>
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div className="min-w-0 space-y-5 lg:col-span-2">
        {modus === "studio" ? (
          <Studio arbeit={arbeit} name="heli-beispiel.jpg" empfohlen={e.preset} startLook={look} maxKante={2048} istPro={false} />
        ) : (
          <FotoBuehne src={BEISPIEL_BILD} titel={t("beispiel.title")} exif={null} markers={e.markers} />
        )}
        {anmelden}
        {modus === "bewertung" && <HistogrammKarte src={BEISPIEL_BILD} />}
      </div>
      <aside className="min-w-0 space-y-5">
        <BeispielSchild />
        <Bewertung
          e={e}
          onLook={(id) => {
            setLook(id);
            setModus("studio");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </aside>
    </div>
    </Rahmen>
  );
}

type Meldung = { art: "fehler" | "ok"; text: string } | { art: "kontingent"; limit: number };

/** 1. des nächsten Monats, z. B. „1. Dezember“ – dann gibt es wieder Bewertungen */
function naechsterMonat(lang: string): string {
  const d = new Date();
  const n = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  const loc: Record<string, string> = { de: "de-DE", en: "en-GB", fr: "fr-FR", it: "it-IT", es: "es-ES", pt: "pt-PT", el: "el-GR", ja: "ja-JP" };
  return n.toLocaleDateString(loc[lang] ?? "en-GB", { day: "numeric", month: "long" });
}

function Coach() {
  const { t, lang } = useI18n();
  const { abmelden } = useAuth();
  const { stand, fehler: standFehler, laden, setStand } = useStand();
  const eingabe = useRef<HTMLInputElement>(null);
  const [foto, setFoto] = useState<Vorbereitet | null>(null);
  const [liest, setLiest] = useState(false);
  const [rechte, setRechte] = useState(false);
  const vorschau = useVorschau(); // v12: Wahl vorneweg statt Haken pro Foto
  const [laeuft, setLaeuft] = useState(false);
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const [meldung, setMeldung] = useState<Meldung | null>(null);
  const [ziehen, setZiehen] = useState(false);
  const [modus, setModus] = useModus(); // v23: gemeinsam mit der Handy-Leiste // v15
  const [studioLook, setStudioLook] = useState<number | undefined>(undefined);
  const beispielArbeit = useBeispielArbeit(!foto && modus === "studio");
  // v23: gelber Foto-Knopf der Handy-Leiste öffnet die Foto-Auswahl
  useEffect(() => {
    const f = () => eingabe.current?.click();
    window.addEventListener(LENS_FOTO, f);
    return () => window.removeEventListener(LENS_FOTO, f);
  }, []);

  const einwilligung = !!stand?.einwilligung;
  const leer = !!stand && stand.genutzt >= stand.limit; // Kontingent für diesen Monat aufgebraucht

  async function waehle(f: File | undefined) {
    if (!f) return;
    setMeldung(null);
    setErgebnis(null);
    if (!istBild(f)) return setMeldung({ art: "fehler", text: t("err.notImage") });
    // v15: 20 MB, RAW/TIFF 150 MB (Eric 28.11.)
    if (f.size > maxBytes(f)) return setMeldung({ art: "fehler", text: t("err.tooBig", { mb: Math.round(maxBytes(f) / MB) }) });
    setLiest(true);
    try {
      setFoto(await vorbereiten(f));
      setRechte(false);
    } catch (err) {
      console.warn(err);
      setFoto(null);
      const grund = err instanceof Error ? err.message : "";
      setMeldung({
        art: "fehler",
        text:
          grund === "zu_gross"
            ? t("err.tooBig", { mb: Math.round(maxBytes(f) / MB) })
            : grund === "raw_vorschau"
              ? t("err.rawPreview")
              : t("err.format"),
      });
    } finally {
      setLiest(false);
      if (eingabe.current) eingabe.current.value = "";
    }
  }

  async function bewerten() {
    if (!foto || !rechte) return;
    setLaeuft(true);
    setMeldung(null);
    const r = await bewerte({
      bild: foto.bild,
      rechte: true,
      exif: foto.exif,
      dateiname: foto.name,
      thumb: foto.thumb,
      verlaufBild: vorschau === true,
      sprache: lang,
    });
    setLaeuft(false);
    if (r.daten) {
      const { stand: neu, ...e } = r.daten;
      setErgebnis(e);
      if (stand) setStand({ ...stand, ...neu });
      setMeldung({ art: "ok", text: t("coach.done") });
      return;
    }
    const roh = r.roh ?? {};
    if (r.status === 402) {
      setMeldung({ art: "kontingent", limit: Number(roh.limit ?? stand?.limit ?? 20) });
      void laden();
    } else if (r.status === 428) void laden(); // zeigt die Einwilligung wieder
    else if (r.status === 422) setMeldung({ art: "fehler", text: t("err.kein_foto") });
    else if (r.status === 401) {
      setMeldung({ art: "fehler", text: t("err.login") });
      await abmelden();
    } else if (r.status === 0) setMeldung({ art: "fehler", text: t("err.offline") });
    else setMeldung({ art: "fehler", text: t("err.generic", { f: String(roh.hinweis ?? r.fehler ?? r.status) }) });
  }

  function neu() {
    setFoto(null);
    setErgebnis(null);
    setStudioLook(undefined);
    setMeldung(null);
    eingabe.current?.click();
  }

  const titel = ergebnis?.title ?? foto?.name ?? t("coach.pick");

  /** v15: „Im Look-Studio ausprobieren“ */
  function zumStudio(id: number) {
    setStudioLook(id);
    setModus("studio");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <Rahmen untertitel={t("start.about")} rechts={<ModusWahl modus={modus} setModus={setModus} />}>
      {/* v9: Plan + Kontingent als kleiner Kasten oben rechts (Eric 26.11.) */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <Installieren />
        <div className="ml-auto">
          <Kontingent />
        </div>
      </div>

      <input
        ref={eingabe}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        onChange={(e) => void waehle(e.target.files?.[0])}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="min-w-0 space-y-5 lg:col-span-2">
          {/* v15: Look-Studio – mit eigenem Foto, sonst am Beispielfoto */}
          {modus === "studio" && (
            <Studio
              arbeit={foto ? foto.arbeit : beispielArbeit}
              name={foto ? foto.name : "heli-beispiel.jpg"}
              empfohlen={ergebnis?.preset ?? (foto ? undefined : 1)}
              startLook={studioLook}
              maxKante={stand?.plan === "pro" ? 4096 : 2048}
              istPro={stand?.plan === "pro"}
              hinweis={
                foto ? (
                  foto.art === "raw" ? <p className="text-xs text-stone-500">{t("studio.raw")}</p> : null
                ) : (
                  <p className="flex items-center gap-2 text-xs text-stone-600">
                    <span className="rounded-full bg-[#f8e800] px-2 py-0.5 text-[10px] font-bold uppercase text-stone-900">{t("beispiel.badge")}</span>
                    <button type="button" onClick={() => eingabe.current?.click()} className="font-semibold underline underline-offset-2">
                      {t("coach.pick")}
                    </button>
                  </p>
                )
              }
            />
          )}
          {modus === "bewertung" && <>
          {/* v10: Der Foto-Bereich ist IMMER sichtbar. Geht gerade kein Foto, steht genau hier warum + was zu tun ist
              (Eric 26.11.: „er zeigt nicht an, dass ich hier was dazuladen kann“) */}
          {!foto && !stand && !standFehler ? (
            <div className={`${KARTE} p-6 text-sm text-stone-500`}>{t("hist.loading")}</div>
          ) : !foto && !stand ? (
            <div className={`${KARTE} space-y-3 p-5`}>
              <p className="text-sm text-red-700">
                {standFehler === "offline" ? t("err.offline") : standFehler === "anmeldung" ? t("err.login") : t("err.generic", { f: standFehler ?? "" })}
              </p>
              <button type="button" onClick={() => void laden()} className="inline-flex items-center gap-2 rounded-[8px] bg-stone-800 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700">
                <RotateCcw className="h-4 w-4" /> {t("coach.retry")}
              </button>
            </div>
          ) : !foto && !einwilligung ? (
            <EinwilligungKarte />
          ) : !foto && vorschau === null ? (
            <VorschauKarte />
          ) : !foto && leer && stand ? (
            <div className="space-y-2">
              <KontingentKarte limit={stand.limit} />
              <p className="rounded-[8px] bg-white/90 px-3 py-2 text-xs text-stone-600">{t("coach.resetOn", { d: naechsterMonat(lang) })}</p>
            </div>
          ) : !foto ? (
            <button
              type="button"
              disabled={liest}
              onClick={() => eingabe.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setZiehen(true);
              }}
              onDragLeave={() => setZiehen(false)}
              onDrop={(e) => {
                e.preventDefault();
                setZiehen(false);
                void waehle(e.dataTransfer.files?.[0]);
              }}
              className={`${KARTE} flex w-full flex-col items-center justify-center gap-3 border-2 border-dashed px-6 py-16 text-center transition disabled:cursor-not-allowed disabled:opacity-60 ${
                ziehen ? "border-stone-800 bg-[#fffbd1]" : "border-stone-300 hover:border-stone-500"
              }`}
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f8e800]">
                <ImagePlus className="h-7 w-7 text-stone-900" />
              </span>
              <span className="text-base font-semibold text-stone-900">
                {liest ? t("coach.reading") : t("coach.drop")}
              </span>
              <span className="max-w-md text-sm text-stone-500">{t("coach.local")}</span>
              <span className="max-w-md text-[11px] text-stone-400">{t("coach.formats")}</span>
            </button>
          ) : (
            <FotoBuehne src={foto.bild} titel={titel} exif={ergebnis?.exif ?? foto.exif} laeuft={laeuft} markers={ergebnis?.markers} />
          )}

          {/* v8: Grund direkt beim Foto zeigen, warum „Bewerten“ noch nicht geht (Eric 26.11.: Knopf blieb grau, Hinweis stand nur oben) */}
          {foto && !ergebnis && stand && !einwilligung && <EinwilligungKarte />}
          {foto && !ergebnis && stand && einwilligung && leer && <KontingentKarte limit={stand.limit} />}
          {foto && !ergebnis && !stand && (
            <p className={`${KARTE} p-4 text-sm text-red-700`}>
              {standFehler === "offline" ? t("err.offline") : standFehler === "anmeldung" ? t("err.login") : standFehler ? t("err.generic", { f: standFehler }) : t("hist.loading")}
            </p>
          )}

          {foto && !ergebnis && (
            <div className={`${KARTE} space-y-3 p-5`}>
              <label className="flex items-start gap-2.5 text-sm text-stone-800">
                <input type="checkbox" checked={rechte} onChange={(e) => setRechte(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-stone-800" />
                <span>
                  {t("coach.rights")}{" "}
                  <Link to="/nutzungsbedingungen" className="text-stone-500 underline underline-offset-2">{t("coach.rightsTerms")}</Link>
                </span>
              </label>
              <p className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
                {vorschau ? t("vorschau.an") : t("vorschau.aus")}
                <Link to="/verlauf" search={{ id: undefined }} className="underline underline-offset-2">
                  {t("vorschau.aendern")}
                </Link>
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  disabled={!rechte || laeuft || !einwilligung || leer}
                  onClick={() => void bewerten()}
                  className="inline-flex items-center gap-2 rounded-[8px] bg-stone-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-700 disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" /> {laeuft ? t("coach.rating") : t("coach.rate")}
                </button>
                <button
                  type="button"
                  disabled={laeuft}
                  onClick={neu}
                  className="inline-flex items-center gap-2 rounded-[8px] border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-100 disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" /> {t("coach.other")}
                </button>
              </div>
            </div>
          )}

          {ergebnis && (
            <button
              type="button"
              onClick={neu}
              className="inline-flex items-center gap-2 rounded-[8px] bg-stone-800 px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-stone-700"
            >
              <ImagePlus className="h-4 w-4" /> {t("coach.other")}
            </button>
          )}

          <HistogrammKarte src={foto?.bild ?? null} />
          </>}

          {meldung?.art === "kontingent" && !leer && <KontingentKarte limit={meldung.limit} />}
          {meldung && meldung.art !== "kontingent" && (
            <p role="status" className={`rounded-[8px] px-4 py-3 text-sm shadow ${meldung.art === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>
              {meldung.text}{" "}
              {meldung.art === "ok" && (
                <Link to="/verlauf" search={{ id: undefined }} className="font-semibold underline underline-offset-2">
                  {t("nav.history")}
                </Link>
              )}
            </p>
          )}
        </div>

        <aside className="min-w-0">
          {/* v15: ohne eigenes Ergebnis die Beispiel-Bewertung (Variante 2) */}
          {ergebnis ? (
            <Bewertung e={ergebnis} onLook={zumStudio} />
          ) : (
            <div className="space-y-4">
              {foto && <div className={`${KARTE} p-5 text-sm text-stone-500`}>{t("score.empty")}</div>}
              <BeispielSchild />
              <Bewertung e={beispielErgebnis(lang)} onLook={zumStudio} />
            </div>
          )}
        </aside>
      </div>
    </Rahmen>
  );
}
