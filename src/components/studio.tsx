// v15 Look-Studio: Looks + Regler wie Lightroom direkt am Foto (Eric 28.11.: „5 Regler, Kleinregler, wo wir an dem Bild
// rumdrehen können und das dann abspeichern können … Schwarz-Weiß, Sättigung … die üblichen Sachen“).
// Alles im Gerät (WebGL) – kein Upload, verbraucht keine Bewertung.
import { ChevronDown, Download, Eye, RotateCcw, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { KARTE } from "@/components/rahmen";
import { Bildmaschine, exportiere, hauptfarbe, istNeutral, LOOKS, LOW_FARBEN, NEUTRAL, verkleinert, type Einstellungen, type SwFilter } from "@/lib/bildmaschine";
import { useI18n } from "@/lib/i18n";

const VORSCHAU_KANTE = 1600;
const UEBER = "text-[11px] font-semibold uppercase tracking-wider text-stone-500";

type Props = {
  arbeit: HTMLCanvasElement | null;
  name: string;
  /** Look, den die KI empfohlen hat (1–6) – bekommt das Schild „KI-Tipp“ */
  empfohlen?: number;
  /** Look beim Öffnen vorwählen */
  startLook?: number;
  maxKante: number;
  istPro: boolean;
  hinweis?: ReactNode;
};

export function Studio({ arbeit, name, empfohlen, startLook, maxKante, istPro, hinweis }: Props) {
  const { t } = useI18n();
  const leinwand = useRef<HTMLCanvasElement>(null);
  const maschine = useRef<Bildmaschine | null>(null);
  const [fehler, setFehler] = useState(false);
  const [e, setE] = useState<Einstellungen>({ ...NEUTRAL, look: startLook ?? 0 });
  const [vorher, setVorher] = useState(false);
  const [mehr, setMehr] = useState(false);
  const [speichert, setSpeichert] = useState(false);
  const [gespeichert, setGespeichert] = useState<string | null>(null);
  const vorschau = useMemo(() => (arbeit ? verkleinert(arbeit, VORSCHAU_KANTE) : null), [arbeit]);
  // v16 Low Color „Auto“: häufigste kräftige Farbe im Bild
  const autoHue = useMemo(() => (vorschau ? hauptfarbe(vorschau) : 0.33), [vorschau]);
  const wirk: Einstellungen = { ...e, lowHue: e.lowAuto ? autoHue : e.lowHue };

  useEffect(() => {
    if (startLook !== undefined) setE((x) => ({ ...x, look: startLook }));
  }, [startLook]);

  // Maschine anlegen / Bild laden
  useEffect(() => {
    if (!leinwand.current || !vorschau) return;
    try {
      if (!maschine.current) maschine.current = new Bildmaschine(leinwand.current);
      maschine.current.setzeBild(vorschau);
      setFehler(false);
    } catch (err) {
      console.warn("[lens] Studio", err);
      setFehler(true);
    }
  }, [vorschau]);

  useEffect(
    () => () => {
      maschine.current?.freigeben();
      maschine.current = null;
    },
    [],
  );

  // Zeichnen (höchstens einmal pro Bildschirmbild)
  useEffect(() => {
    const m = maschine.current;
    if (!m || !vorschau) return;
    const id = requestAnimationFrame(() => m.zeichne(vorher ? NEUTRAL : wirk));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [e, vorher, vorschau, autoHue]);

  const setze = <K extends keyof Einstellungen>(k: K, v: Einstellungen[K]) => {
    setGespeichert(null);
    setE((x) => ({ ...x, [k]: v }));
  };

  async function speichern() {
    if (!arbeit) return;
    setSpeichert(true);
    try {
      const { blob, breite, hoehe } = await exportiere(arbeit, wirk, maxKante);
      const datei = `${name.replace(/\.[^.]+$/, "") || "foto"}_lens.jpg`;
      const f = new File([blob], datei, { type: "image/jpeg" });
      const touch = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
      const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
      if (touch && nav.canShare?.({ files: [f] })) {
        await navigator.share({ files: [f] }).catch(() => undefined);
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = datei;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      }
      setGespeichert(t("studio.saved", { w: breite, h: hoehe }));
    } catch (err) {
      console.warn("[lens] Speichern", err);
    } finally {
      setSpeichert(false);
    }
  }

  const knopf = (an: boolean) =>
    `rounded-[8px] border px-2.5 py-1.5 text-xs font-medium ${an ? "border-stone-800 bg-stone-800 text-white" : "border-stone-300 bg-white text-stone-700 hover:bg-stone-100"}`;

  return (
    <div className={`${KARTE} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 px-4 py-3">
        <h2 className="flex min-w-0 items-center gap-2 truncate text-sm font-semibold text-stone-900">
          <Sparkles className="h-4 w-4 shrink-0" /> {t("studio.title")}
        </h2>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            title={t("studio.beforeHint")}
            onPointerDown={() => setVorher(true)}
            onPointerUp={() => setVorher(false)}
            onPointerLeave={() => setVorher(false)}
            onPointerCancel={() => setVorher(false)}
            onContextMenu={(ev) => ev.preventDefault()}
            className={`${knopf(vorher)} inline-flex select-none items-center gap-1`}
          >
            <Eye className="h-3 w-3" /> {t("studio.before")}
          </button>
          <button
            type="button"
            disabled={istNeutral(e)}
            onClick={() => {
              setGespeichert(null);
              setE({ ...NEUTRAL });
            }}
            className={`${knopf(false)} inline-flex items-center gap-1 disabled:opacity-40`}
          >
            <RotateCcw className="h-3 w-3" /> {t("studio.reset")}
          </button>
        </div>
      </div>

      <div className="flex min-h-40 justify-center bg-stone-900">
        {fehler ? (
          <p className="p-6 text-sm text-stone-200">{t("studio.noWebgl")}</p>
        ) : !vorschau ? (
          <p className="p-6 text-sm text-stone-300">{t("studio.loading")}</p>
        ) : null}
        <canvas ref={leinwand} className={fehler || !vorschau ? "hidden" : "block max-h-[62vh] w-auto max-w-full"} />
      </div>

      <div className="space-y-5 p-4 sm:p-5">
        {hinweis}

        {/* Looks */}
        <div>
          <div className={`mb-2 ${UEBER}`}>{t("studio.looks")}</div>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            <LookKnopf aktiv={e.look === 0} titel={t("studio.none")} farben={["#d6d3d1", "#fafaf9"]} onClick={() => setze("look", 0)} />
            {LOOKS.map((l) => (
              <LookKnopf
                key={l.id}
                aktiv={e.look === l.id}
                titel={l.name}
                farben={l.farben}
                schild={empfohlen === l.id ? t("studio.ki") : undefined}
                onClick={() => setze("look", l.id)}
              />
            ))}
          </div>
          {/* v16 Low Color: Hauptfarbe wählen (Auto = häufigste Farbe im Bild) */}
          {e.look === 9 && (
            <div className="mt-3">
              <div className="mb-1.5 text-xs font-medium text-stone-700">{t("studio.lowColor")}</div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={e.lowAuto}
                  onClick={() => setze("lowAuto", true)}
                  className={`${knopf(e.lowAuto)} inline-flex items-center gap-1.5`}
                >
                  <span className="h-3 w-3 rounded-full border border-white/60" style={{ backgroundColor: `hsl(${Math.round(autoHue * 360)} 75% 45%)` }} />
                  {t("studio.c.auto")}
                </button>
                {LOW_FARBEN.map((f) => {
                  const an = !e.lowAuto && Math.abs(e.lowHue - f.hue) < 0.001;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      aria-pressed={an}
                      title={t(`studio.c.${f.key}`)}
                      onClick={() => {
                        setGespeichert(null);
                        setE((x) => ({ ...x, lowAuto: false, lowHue: f.hue }));
                      }}
                      className={`h-7 w-7 rounded-full border-2 ${an ? "border-stone-900 ring-2 ring-[#f8e800]" : "border-white shadow"}`}
                      style={{ backgroundColor: f.css }}
                    >
                      <span className="sr-only">{t(`studio.c.${f.key}`)}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[11px] text-stone-500">{t("studio.lowHint")}</p>
            </div>
          )}
          {e.look > 0 && (
            <div className="mt-3">
              <Regler titel={t("studio.strength")} wert={e.lookStaerke} min={0} max={100} null={100} einheit="%" onChange={(v) => setze("lookStaerke", v)} />
            </div>
          )}
        </div>

        {/* 5 Hauptregler */}
        <div>
          <div className={`mb-2 ${UEBER}`}>{t("studio.basics")}</div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            <Regler titel={t("studio.exposure")} wert={e.belichtung} min={-2} max={2} schritt={0.05} null={0} komma onChange={(v) => setze("belichtung", v)} />
            <Regler titel={t("studio.contrast")} wert={e.kontrast} onChange={(v) => setze("kontrast", v)} />
            <Regler titel={t("studio.highlights")} wert={e.lichter} onChange={(v) => setze("lichter", v)} />
            <Regler titel={t("studio.shadows")} wert={e.tiefen} onChange={(v) => setze("tiefen", v)} />
            <Regler titel={t("studio.temp")} wert={e.temperatur} verlauf="linear-gradient(90deg,#3b82f6,#e7e5e4,#f59e0b)" onChange={(v) => setze("temperatur", v)} />
            <Regler titel={t("studio.saturation")} wert={e.saettigung} verlauf="linear-gradient(90deg,#a8a29e,#e7e5e4,#ec4899)" onChange={(v) => setze("saettigung", v)} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" aria-pressed={e.sw} onClick={() => setze("sw", !e.sw)} className={knopf(e.sw)}>
              {t("studio.bw")}
            </button>
            {e.sw && (
              <>
                <span className="ml-1 text-[11px] text-stone-500">{t("studio.filter")}</span>
                {(["keiner", "rot", "gelb", "gruen", "blau"] as SwFilter[]).map((f) => (
                  <button key={f} type="button" aria-pressed={e.swFilter === f} onClick={() => setze("swFilter", f)} className={knopf(e.swFilter === f)}>
                    {t(`studio.f.${f}`)}
                  </button>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Mehr Regler */}
        <div>
          <button type="button" onClick={() => setMehr(!mehr)} className={`inline-flex items-center gap-1 ${UEBER} hover:text-stone-800`}>
            <ChevronDown className={`h-3.5 w-3.5 transition ${mehr ? "rotate-180" : ""}`} /> {t("studio.more")}
          </button>
          {mehr && (
            <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              <Regler titel={t("studio.vibrance")} wert={e.dynamik} onChange={(v) => setze("dynamik", v)} />
              <Regler titel={t("studio.tint")} wert={e.toenung} verlauf="linear-gradient(90deg,#22c55e,#e7e5e4,#d946ef)" onChange={(v) => setze("toenung", v)} />
              <Regler titel={t("studio.whites")} wert={e.weiss} onChange={(v) => setze("weiss", v)} />
              <Regler titel={t("studio.blacks")} wert={e.schwarz} onChange={(v) => setze("schwarz", v)} />
              <Regler titel={t("studio.clarity")} wert={e.klarheit} onChange={(v) => setze("klarheit", v)} />
              <Regler titel={t("studio.vignette")} wert={e.vignette} onChange={(v) => setze("vignette", v)} />
              <Regler titel={t("studio.grain")} wert={e.koernung} min={0} onChange={(v) => setze("koernung", v)} />
              <Regler titel={t("studio.sharpen")} wert={e.schaerfe} min={0} onChange={(v) => setze("schaerfe", v)} />
            </div>
          )}
          <p className="mt-2 text-[11px] text-stone-400">{t("studio.resetHint")}</p>
        </div>

        {/* Speichern */}
        <div className="flex flex-wrap items-center gap-3 border-t border-stone-200 pt-4">
          <button
            type="button"
            disabled={!arbeit || speichert || fehler}
            onClick={() => void speichern()}
            className="inline-flex items-center gap-2 rounded-[8px] bg-stone-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-700 disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> {speichert ? t("studio.saving") : t("studio.save")}
          </button>
          <div className="text-xs text-stone-500">
            {gespeichert ?? t("studio.size", { px: maxKante })}
            {!istPro && !gespeichert && <span className="text-stone-400"> · {t("studio.sizePro")}</span>}
          </div>
        </div>
        <p className="text-[11px] text-stone-400">{t("studio.local")}</p>
      </div>
    </div>
  );
}

function LookKnopf({ aktiv, titel, farben, schild, onClick }: { aktiv: boolean; titel: string; farben: [string, string]; schild?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={aktiv}
      onClick={onClick}
      className={`relative w-24 shrink-0 rounded-[12px] border p-1.5 text-left transition ${aktiv ? "border-stone-800 ring-2 ring-[#f8e800]" : "border-stone-200 hover:border-stone-400"}`}
    >
      <span className="block h-10 w-full rounded-[8px]" style={{ background: `linear-gradient(135deg, ${farben[0]}, ${farben[1]})` }} />
      <span className="mt-1 block text-[10px] font-medium leading-tight text-stone-800">{titel}</span>
      {schild && <span className="absolute -right-1 -top-1.5 rounded-full bg-[#f8e800] px-1.5 py-0.5 text-[9px] font-bold text-stone-900 shadow">{schild}</span>}
    </button>
  );
}

function Regler({
  titel, wert, onChange, min = -100, max = 100, schritt = 1, null: nullWert = 0, komma, einheit, verlauf,
}: {
  titel: string; wert: number; onChange: (v: number) => void; min?: number; max?: number; schritt?: number; null?: number;
  komma?: boolean; einheit?: string; verlauf?: string;
}) {
  const anzeige = komma ? `${wert > 0 ? "+" : ""}${wert.toFixed(2).replace(".", ",")}` : `${wert > 0 && min < 0 ? "+" : ""}${Math.round(wert)}${einheit ?? ""}`;
  return (
    <label className="block" onDoubleClick={() => onChange(nullWert)}>
      <span className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium text-stone-700">{titel}</span>
        <span className={`font-mono ${wert === nullWert ? "text-stone-400" : "font-semibold text-stone-900"}`}>{anzeige}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={schritt}
        value={wert}
        onChange={(ev) => onChange(Number(ev.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full accent-stone-800"
        style={{ background: verlauf ?? "#e7e5e4" }}
      />
    </label>
  );
}
