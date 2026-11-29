// Foto vorbereiten – passiert KOMPLETT im Browser, bevor irgendetwas das Gerät verlässt
// (Datenschutz-Konzept, Abschnitt 1 + 5):
//   1. EXIF lokal lesen (nur Kamera, Brennweite, Blende, Zeit, ISO – kein GPS, keine Seriennummer)
//   2. Foto auf max. 1600 px neu zeichnen → das neue JPEG hat KEINE Metadaten mehr (GPS, Seriennummer, XMP …)
//   3. kleines Vorschaubild (96 px) – wird nur gespeichert, wenn der Nutzer es ankreuzt
// Hochgeladen wird erst beim Klick auf „Bewerten“ (lens.ts → bewerte).
// EXIF-Leser übernommen aus DUMMY_pps-lens_v2.html (ImageLab.readExif/formatExif).
//
// v15 Bild-Eingang (Konzept 23_lens-…/KONZEPT_startansicht-und-bildformate_v3.md, Eric 28.11.):
//   - Grenzen: normale Bilder max. 20 MB, RAW und TIFF max. 150 MB („Kamera RAW eben 150“)
//   - JPEG/PNG/WebP/AVIF/GIF: Browser selbst (wie bisher) · HEIC: nur wo der Browser es kann (Safari) – kein eigener Decoder
//   - TIFF: erst der Browser (Safari), sonst Paket „tiff“ (MIT) · RAW: eingebettetes Vorschau-JPEG der Kamera (eigener Code)
//   - EXIF für TIFF/RAW/HEIC über „exifr“ (MIT), nur Kamera/Brennweite/Blende/Zeit/ISO
//   - zusätzlich ein Arbeitsbild (max. 4096 px) für das Look-Studio – bleibt nur im Speicher des Geräts

import type { Exif } from "@/lib/lens";

export const MAX_KANTE = 1600;
const THUMB_BREITE = 96;
const MAX_ZEICHEN = 5_800_000; // Tor nimmt bis 6 000 000

type Roh = { make?: string; model?: string; exposure?: number; fnumber?: number; iso?: number; focal?: number; exifPtr?: number };

export function leseExif(buf: ArrayBuffer): Roh | null {
  try {
    const v = new DataView(buf);
    if (v.getUint16(0) !== 0xffd8) return null;
    let o = 2;
    while (o < v.byteLength - 4) {
      const marker = v.getUint16(o);
      const len = v.getUint16(o + 2);
      if (marker === 0xffe1 && v.getUint32(o + 4) === 0x45786966) {
        const t = o + 10;
        const le = v.getUint16(t) === 0x4949;
        const u16 = (p: number) => v.getUint16(p, le);
        const u32 = (p: number) => v.getUint32(p, le);
        const out: Roh = {};
        const readIfd = (ifd: number) => {
          const n = u16(t + ifd);
          for (let i = 0; i < n; i++) {
            const e = t + ifd + 2 + i * 12;
            const tag = u16(e);
            const type = u16(e + 2);
            const cnt = u32(e + 4);
            const vo = e + 8;
            const size = ({ 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1 } as Record<number, number>)[type] || 1;
            const ptr = cnt * size > 4 ? t + u32(vo) : vo;
            const str = () => {
              let s = "";
              for (let k = 0; k < cnt - 1; k++) s += String.fromCharCode(v.getUint8(ptr + k));
              return s.trim();
            };
            const rat = () => u32(ptr) / (u32(ptr + 4) || 1);
            if (tag === 0x010f) out.make = str();
            else if (tag === 0x0110) out.model = str();
            else if (tag === 0x8769) out.exifPtr = u32(vo);
            else if (tag === 0x829a) out.exposure = rat();
            else if (tag === 0x829d) out.fnumber = rat();
            else if (tag === 0x8827) out.iso = type === 3 ? u16(vo) : u32(vo);
            else if (tag === 0x920a) out.focal = rat();
          }
        };
        readIfd(u32(t + 4));
        if (out.exifPtr) readIfd(out.exifPtr);
        return out;
      }
      if ((marker & 0xff00) !== 0xff00) break;
      o += 2 + len;
    }
  } catch {
    /* kaputte EXIF ignorieren */
  }
  return null;
}

export function formatExif(x: Roh | null): Exif | null {
  if (!x) return null;
  const cam = [x.make, x.model].filter(Boolean).join(" ").replace(/^(\w+)\s+\1/i, "$1");
  const e: Exif = {
    camera: cam || "–",
    focal: x.focal ? `${Math.round(x.focal)} mm` : "–",
    aperture: x.fnumber ? `f/${+x.fnumber.toFixed(1)}` : "–",
    shutter: x.exposure ? (x.exposure >= 1 ? `${x.exposure.toFixed(1)} s` : `1/${Math.round(1 / x.exposure)} s`) : "–",
    iso: x.iso ? `ISO ${x.iso}` : "–",
  };
  return Object.values(e).every((w) => w === "–") ? null : e;
}

export type BildArt = "normal" | "tiff" | "raw";

export type Vorbereitet = {
  name: string;
  bild: string; // data:image/jpeg;base64 – ohne Metadaten, max. 1600 px
  thumb: string; // 96 px
  exif: Exif | null;
  breite: number;
  hoehe: number;
  /** v15: Arbeitsbild für das Look-Studio (max. 4096 px), nur im Speicher */
  arbeit: HTMLCanvasElement;
  art: BildArt;
};

export const MB = 1024 * 1024;
export const MAX_BYTES = 20 * MB; // Eric 28.11.: 20 MB
export const MAX_BYTES_GROSS = 150 * MB; // Eric 28.11.: RAW (und TIFF) 150 MB
export const MAX_ARBEIT = 4096;

const RAW = /\.(dng|cr2|cr3|crw|nef|nrw|arw|srf|sr2|raf|orf|rw2|rwl|pef|srw|3fr|fff|iiq|erf|mef|mos|x3f|kdc|dcr)$/i;
const TIFF = /\.tiff?$/i;
const NORMAL = /\.(jpe?g|png|webp|heic|heif|avif|gif|bmp)$/i;

/** für <input accept>: Android zeigt RAW/TIFF nur, wenn die Endungen ausdrücklich dastehen */
export const ACCEPT =
  "image/*,.heic,.heif,.tif,.tiff,.dng,.cr2,.cr3,.crw,.nef,.nrw,.arw,.srf,.sr2,.raf,.orf,.rw2,.rwl,.pef,.srw,.3fr,.fff,.iiq,.erf,.mef,.mos,.x3f,.kdc,.dcr";

export function bildArt(f: File): BildArt {
  if (RAW.test(f.name)) return "raw";
  if (TIFF.test(f.name) || f.type === "image/tiff") return "tiff";
  return "normal";
}

export function maxBytes(f: File): number {
  return bildArt(f) === "normal" ? MAX_BYTES : MAX_BYTES_GROSS;
}

export function istBild(f: File): boolean {
  return f.type.startsWith("image/") || NORMAL.test(f.name) || TIFF.test(f.name) || RAW.test(f.name);
}

type Quelle = CanvasImageSource & { width: number; height: number };

async function dekodieren(file: Blob): Promise<Quelle> {
  // createImageBitmap dreht nach der EXIF-Ausrichtung (Standard „from-image“)
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file);
    } catch {
      /* z. B. HEIC in Chrome → Fallback */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return Object.assign(img, { width: img.naturalWidth, height: img.naturalHeight });
  } finally {
    URL.revokeObjectURL(url);
  }
}

function leinwand(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("kein Canvas");
  return [c, ctx];
}

function zeichne(quelle: CanvasImageSource, w: number, h: number, qualitaet: number): string {
  const [c, ctx] = leinwand(w, h);
  ctx.fillStyle = "#fff"; // transparente PNGs bekommen weißen Grund
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(quelle, 0, 0, w, h);
  return c.toDataURL("image/jpeg", qualitaet);
}

/** Arbeitsbild: auf max. MAX_ARBEIT px verkleinert, optional nach EXIF-Ausrichtung gedreht (1–8) */
function arbeitsbild(q: Quelle, orientierung = 1): HTMLCanvasElement {
  const f = Math.min(1, MAX_ARBEIT / Math.max(q.width, q.height));
  const w = Math.max(1, Math.round(q.width * f));
  const h = Math.max(1, Math.round(q.height * f));
  const quer = orientierung >= 5 && orientierung <= 8;
  const [c, ctx] = leinwand(quer ? h : w, quer ? w : h);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  switch (orientierung) {
    case 2: ctx.setTransform(-1, 0, 0, 1, w, 0); break;
    case 3: ctx.setTransform(-1, 0, 0, -1, w, h); break;
    case 4: ctx.setTransform(1, 0, 0, -1, 0, h); break;
    case 5: ctx.setTransform(0, 1, 1, 0, 0, 0); break;
    case 6: ctx.setTransform(0, 1, -1, 0, h, 0); break;
    case 7: ctx.setTransform(0, -1, -1, 0, h, w); break;
    case 8: ctx.setTransform(0, -1, 1, 0, 0, w); break;
    default: break;
  }
  ctx.drawImage(q, 0, 0, w, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return c;
}

// ---------- TIFF (Paket „tiff“, MIT) ----------
async function tiffDekodieren(buf: ArrayBuffer): Promise<{ q: Quelle; orientierung: number }> {
  const { decode } = await import("tiff");
  const ifd = decode(new Uint8Array(buf), { pages: [0] })[0];
  if (!ifd) throw new Error("format");
  const w = ifd.width;
  const h = ifd.height;
  const n = ifd.samplesPerPixel || 1;
  const bits = ifd.bitsPerSample;
  const foto = Number(ifd.get(262) ?? 2); // PhotometricInterpretation
  const d = ifd.data as ArrayLike<number>;
  if (!w || !h || !d || ifd.planarConfiguration === 2) throw new Error("format");
  const wert = (v: number) =>
    bits === 8 ? v : bits === 16 ? v / 257 : bits === 32 || bits === 64 ? Math.max(0, Math.min(255, v * 255)) : v;
  const [c, ctx] = leinwand(w, h);
  const img = ctx.createImageData(w, h);
  const o = img.data;
  const pal = ifd.palette;
  for (let i = 0, p = 0; i < w * h; i++, p += 4) {
    const b = i * n;
    if (foto === 3 && pal) {
      const e = pal[d[b]] ?? [0, 0, 0];
      o[p] = e[0] / 257; o[p + 1] = e[1] / 257; o[p + 2] = e[2] / 257;
    } else if (n >= 3) {
      o[p] = wert(d[b]); o[p + 1] = wert(d[b + 1]); o[p + 2] = wert(d[b + 2]);
    } else {
      let g = wert(d[b]);
      if (foto === 0) g = 255 - g; // WhiteIsZero
      o[p] = o[p + 1] = o[p + 2] = g;
    }
    o[p + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return { q: c, orientierung: Number(ifd.orientation || 1) };
}

// ---------- RAW: größtes eingebettetes Vorschau-JPEG suchen ----------
type Fund = { start: number; ende: number; w: number; h: number };

/** Ein JPEG ab Position s durchgehen (Marker → Scans → EOI). Nur Baseline/erweitert/progressiv, kein verlustfreies JPEG (= Sensordaten). */
function jpegAb(u: Uint8Array, s: number): Fund | null {
  const n = u.length;
  let o = s + 2;
  let w = 0;
  let h = 0;
  let ok = false;
  while (o + 4 < n) {
    if (u[o] !== 0xff) return null;
    const m = u[o + 1];
    if (m === 0xff) { o++; continue; }
    if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { o += 2; continue; }
    if (m === 0xd9) return ok && w && h ? { start: s, ende: o + 2, w, h } : null;
    const L = (u[o + 2] << 8) | u[o + 3];
    if (L < 2) return null;
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      if (m !== 0xc0 && m !== 0xc1 && m !== 0xc2) return null; // z. B. 0xC3 verlustfrei = Rohdaten
      h = (u[o + 5] << 8) | u[o + 6];
      w = (u[o + 7] << 8) | u[o + 8];
      ok = true;
    }
    if (m === 0xda) {
      let p = o + 2 + L;
      while (p + 1 < n) {
        if (u[p] === 0xff) {
          const x = u[p + 1];
          if (x === 0x00 || (x >= 0xd0 && x <= 0xd7) || x === 0xff) { p += x === 0xff ? 1 : 2; continue; }
          break; // nächster Marker
        }
        p++;
      }
      if (p + 1 >= n) return null;
      o = p;
      continue;
    }
    o += 2 + L;
  }
  return null;
}

export function rawVorschauFinden(u: Uint8Array): Fund | null {
  let best: Fund | null = null;
  for (let i = 0; i + 3 < u.length; i++) {
    if (u[i] !== 0xff || u[i + 1] !== 0xd8 || u[i + 2] !== 0xff) continue;
    const f = jpegAb(u, i);
    if (!f) continue;
    if (!best || f.w * f.h > best.w * best.h) best = f;
    i = f.ende - 1;
  }
  return best;
}

/** EXIF-Ausrichtung aus einem JPEG-Stück (APP1) – 1 wenn keine da */
function jpegOrientierung(u: Uint8Array): number {
  const v = new DataView(u.buffer, u.byteOffset, u.byteLength);
  let o = 2;
  while (o + 4 < u.length) {
    const marker = v.getUint16(o);
    const len = v.getUint16(o + 2);
    if (marker === 0xffe1 && v.getUint32(o + 4) === 0x45786966) {
      const t = o + 10;
      const le = v.getUint16(t) === 0x4949;
      const ifd = t + v.getUint32(t + 4, le);
      const anz = v.getUint16(ifd, le);
      for (let i = 0; i < anz; i++) {
        const e = ifd + 2 + i * 12;
        if (v.getUint16(e, le) === 0x0112) return v.getUint16(e + 8, le);
      }
      return 1;
    }
    if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) break;
    o += 2 + len;
  }
  return 1;
}

async function exifrLesen(buf: ArrayBuffer): Promise<{ roh: Roh | null; orientierung: number }> {
  try {
    const exifr = (await import("exifr")).default;
    const x = (await exifr.parse(buf, {
      pick: ["Make", "Model", "ExposureTime", "FNumber", "ISO", "FocalLength", "Orientation"],
      gps: false,
      translateValues: false,
    })) as Record<string, unknown> | undefined;
    if (!x) return { roh: null, orientierung: 1 };
    const zahl = (k: string) => (typeof x[k] === "number" ? (x[k] as number) : undefined);
    return {
      roh: {
        make: typeof x.Make === "string" ? x.Make.trim() : undefined,
        model: typeof x.Model === "string" ? x.Model.trim() : undefined,
        exposure: zahl("ExposureTime"),
        fnumber: zahl("FNumber"),
        iso: zahl("ISO"),
        focal: zahl("FocalLength"),
      },
      orientierung: zahl("Orientation") ?? 1,
    };
  } catch {
    return { roh: null, orientierung: 1 };
  }
}

async function rawDekodieren(buf: ArrayBuffer, orientierungRaw: number): Promise<{ q: Quelle; orientierung: number }> {
  const u = new Uint8Array(buf);
  const f = rawVorschauFinden(u);
  if (!f || Math.max(f.w, f.h) < 640) throw new Error("raw_vorschau");
  const stueck = u.subarray(f.start, f.ende);
  const eigene = jpegOrientierung(stueck);
  const q = await dekodieren(new Blob([stueck], { type: "image/jpeg" }));
  // Hat das Vorschau-JPEG eine eigene Ausrichtung, dreht der Browser schon selbst
  return { q, orientierung: eigene !== 1 ? 1 : orientierungRaw };
}

/** wirft "zu_gross", "format" (Browser kann es nicht lesen, z. B. HEIC in Chrome) oder "raw_vorschau" */
export async function vorbereiten(file: File): Promise<Vorbereitet> {
  const art = bildArt(file);
  if (file.size > maxBytes(file)) throw new Error("zu_gross");
  const buf = await file.arrayBuffer();
  let exif = formatExif(leseExif(buf));
  let orientierung = 1;
  let q: Quelle;
  if (art === "raw") {
    const e = await exifrLesen(buf);
    exif = formatExif(e.roh);
    const r = await rawDekodieren(buf, e.orientierung);
    q = r.q;
    orientierung = r.orientierung;
  } else {
    if (!exif) exif = formatExif((await exifrLesen(buf)).roh); // HEIC (Safari), TIFF, PNG …
    try {
      q = await dekodieren(file);
    } catch {
      if (art !== "tiff") throw new Error("format");
      try {
        const r = await tiffDekodieren(buf);
        q = r.q;
        orientierung = r.orientierung;
      } catch (err) {
        console.warn("[lens] TIFF", err);
        throw new Error("format");
      }
    }
  }
  const arbeit = arbeitsbild(q, orientierung);
  if ("close" in q && typeof (q as ImageBitmap).close === "function") (q as ImageBitmap).close();
  const f = Math.min(1, MAX_KANTE / Math.max(arbeit.width, arbeit.height));
  const w = Math.max(1, Math.round(arbeit.width * f));
  const h = Math.max(1, Math.round(arbeit.height * f));
  let bild = zeichne(arbeit, w, h, 0.86);
  if (bild.length > MAX_ZEICHEN) bild = zeichne(arbeit, w, h, 0.7);
  const th = Math.max(1, Math.round((THUMB_BREITE * h) / w));
  const thumb = zeichne(arbeit, THUMB_BREITE, th, 0.7);
  return { name: file.name, bild, thumb, exif, breite: w, hoehe: h, arbeit, art };
}

/** v15: Beispielfoto (Startansicht) als Arbeitsbild laden */
export async function ladeArbeitsbild(url: string): Promise<HTMLCanvasElement> {
  const res = await fetch(url);
  const q = await dekodieren(await res.blob());
  const c = arbeitsbild(q);
  if ("close" in q && typeof (q as ImageBitmap).close === "function") (q as ImageBitmap).close();
  return c;
}
