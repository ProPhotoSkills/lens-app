// v15 Bildmaschine für das Look-Studio (Konzept 23_lens-…/KONZEPT_looks-preset-studio_v2.md, Eric 28.11.:
// „so Regler haben, 5 Regler, Kleinregler, wo wir an dem Bild rumdrehen können und das dann abspeichern können“).
// Alles läuft im Gerät (WebGL, ein Shader) – kein Upload, keine KI, keine Kosten.
// Reihenfolge wie Lightroom: Schärfe/Klarheit → Weißabgleich → Belichtung → Tonwerte → Dynamik/Sättigung → Schwarzweiß
//   → Look (mit Stärke) → Körnung → Vignette.

export type SwFilter = "keiner" | "rot" | "gelb" | "gruen" | "blau";

export type Einstellungen = {
  belichtung: number; // −2 … +2 Blenden
  kontrast: number; // −100 … +100 (alle folgenden ebenso, außer wo anders vermerkt)
  lichter: number;
  tiefen: number;
  temperatur: number;
  saettigung: number;
  sw: boolean;
  swFilter: SwFilter;
  dynamik: number;
  toenung: number;
  weiss: number;
  schwarz: number;
  klarheit: number;
  koernung: number; // 0 … 100
  vignette: number;
  schaerfe: number; // 0 … 100
  look: number; // 0 = ohne, 1–11 = LOOKS
  lookStaerke: number; // 0 … 100
  /** v16 Low Color: Farbton der Hauptfarbe 0–1 (0 = Rot, 0,33 = Grün, 0,6 = Blau) und ob automatisch gewählt */
  lowHue: number;
  lowAuto: boolean;
};

export const NEUTRAL: Einstellungen = {
  belichtung: 0, kontrast: 0, lichter: 0, tiefen: 0, temperatur: 0, saettigung: 0, sw: false, swFilter: "keiner",
  dynamik: 0, toenung: 0, weiss: 0, schwarz: 0, klarheit: 0, koernung: 0, vignette: 0, schaerfe: 0, look: 0, lookStaerke: 100,
  lowHue: 0.33, lowAuto: true,
};

export const SW_MISCHUNG: Record<SwFilter, [number, number, number]> = {
  keiner: [0.2126, 0.7152, 0.0722],
  rot: [0.6, 0.3, 0.1],
  gelb: [0.4, 0.5, 0.1],
  gruen: [0.2, 0.65, 0.15],
  blau: [0.15, 0.25, 0.6],
};

type V3 = [number, number, number];
export type LookDef = {
  id: number;
  name: string;
  /** zwei Farben für das kleine Vorschau-Feld in der Look-Leiste */
  farben: [string, string];
  kon: number; sat: number; mul: V3; schatten: V3; lichter: V3; split: number; fade: number;
  sw: boolean; swMix: V3; korn: number; vign: number;
  /** v16: Helligkeit des Looks (+ heller / − dunkler, für High-Key/Low-Key) */
  hell?: number;
  /** v16: Low Color – nur die Hauptfarbe bleibt (kräftiger), der Rest wird fast grau */
  low?: boolean;
};

// IDs und Namen wie PRESETS in lens.ts und im Tor lens-gate (die KI empfiehlt einen davon als „Passender Look“).
// v16 (Eric 29.11.): keine Namen aktiver Kamerafirmen („Leica … geht nicht“) → 5 heißt jetzt „Monochrome Street Contrast“.
// Filmnamen wie Kodak 2383 oder Velvia sind laut Eric in Ordnung. Neu: Velvia, Cinematic, Low Color, High-Key, Low-Key.
const N: V3 = [0, 0, 0];
const E: V3 = [1, 1, 1];
export const LOOKS: LookDef[] = [
  { id: 1, name: "CyberRain Teal & Amber", farben: ["#0f766e", "#f59e0b"], kon: 0.25, sat: 0.1, mul: E, schatten: [-0.06, 0.03, 0.07], lichter: [0.08, 0.03, -0.06], split: 1, fade: 0.1, sw: false, swMix: SW_MISCHUNG.keiner, korn: 0, vign: -0.15 },
  { id: 2, name: "Golden Skin Soft Glow", farben: ["#b45309", "#fde68a"], kon: -0.15, sat: 0.05, mul: [1.06, 1.0, 0.9], schatten: [0.03, 0.01, -0.02], lichter: [0.05, 0.03, -0.02], split: 0.8, fade: 0.25, sw: false, swMix: SW_MISCHUNG.keiner, korn: 0, vign: -0.1 },
  { id: 3, name: "CineLog Kodak 2383", farben: ["#134e4a", "#fdba74"], kon: 0.35, sat: -0.1, mul: [1.02, 1.0, 0.97], schatten: [-0.04, 0.02, 0.05], lichter: [0.06, 0.03, -0.03], split: 0.9, fade: 0.12, sw: false, swMix: SW_MISCHUNG.keiner, korn: 0.15, vign: -0.2 },
  { id: 4, name: "Nordic Mist & Peaks", farben: ["#64748b", "#e2e8f0"], kon: -0.2, sat: -0.3, mul: [0.94, 1.0, 1.08], schatten: [-0.01, 0.01, 0.03], lichter: [0.0, 0.01, 0.02], split: 0.6, fade: 0.35, sw: false, swMix: SW_MISCHUNG.keiner, korn: 0, vign: 0 },
  { id: 5, name: "Monochrome Street Contrast", farben: ["#0c0a09", "#e7e5e4"], kon: 0.5, sat: 0, mul: E, schatten: N, lichter: N, split: 0, fade: 0, sw: true, swMix: SW_MISCHUNG.gelb, korn: 0.35, vign: -0.25 },
  { id: 6, name: "Anamorphic Night Drift", farben: ["#1e3a8a", "#f472b6"], kon: 0.3, sat: 0.15, mul: [0.92, 0.97, 1.12], schatten: [-0.02, 0.0, 0.08], lichter: [0.08, 0.0, 0.04], split: 1, fade: 0.05, sw: false, swMix: SW_MISCHUNG.keiner, korn: 0, vign: -0.35 },
  // Velvia (Diafilm): sehr satte Farben, kräftige Blau- und Grüntöne, harter Kontrast, tiefe Schatten mit leichtem Blau
  { id: 7, name: "Velvia", farben: ["#1d4ed8", "#16a34a"], kon: 0.35, sat: 0.45, mul: [1.0, 1.01, 1.04], schatten: [-0.01, -0.01, 0.03], lichter: [0.02, 0.01, -0.01], split: 0.5, fade: 0, sw: false, swMix: SW_MISCHUNG.keiner, korn: 0, vign: -0.1, hell: -0.05 },
  // Cinematic: zurückgenommene Farben, weiche Kurve, petrol Schatten und warme Lichter, dunkler Rand
  { id: 8, name: "Cinematic", farben: ["#155e75", "#fb923c"], kon: 0.15, sat: -0.2, mul: [1.0, 0.99, 0.98], schatten: [-0.04, 0.02, 0.04], lichter: [0.05, 0.02, -0.03], split: 0.9, fade: 0.18, sw: false, swMix: SW_MISCHUNG.keiner, korn: 0.08, vign: -0.3 },
  // Low Color: die vorherrschende (oder gewählte) Farbe bleibt und wird kräftiger, alles andere fast grau
  { id: 9, name: "Low Color", farben: ["#78716c", "#16a34a"], kon: 0.15, sat: 0, mul: E, schatten: N, lichter: N, split: 0, fade: 0.05, sw: false, swMix: SW_MISCHUNG.keiner, korn: 0, vign: -0.1, low: true },
  // High-Key: hell, wenig Kontrast, kaum Schatten, Farben zurückgenommen – Histogramm rechts
  { id: 10, name: "High-Key", farben: ["#f5f5f4", "#ffffff"], kon: -0.35, sat: -0.3, mul: E, schatten: N, lichter: N, split: 0, fade: 0.12, sw: false, swMix: SW_MISCHUNG.keiner, korn: 0, vign: 0, hell: 0.6 },
  // Low-Key: dunkel, harter Kontrast, tiefe Schatten, wenige helle Stellen bleiben – Histogramm links
  { id: 11, name: "Low-Key", farben: ["#0c0a09", "#57534e"], kon: 0.55, sat: -0.2, mul: E, schatten: N, lichter: N, split: 0, fade: 0, sw: false, swMix: SW_MISCHUNG.keiner, korn: 0.05, vign: -0.5, hell: -0.45 },
];

const VERTEX = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_bild;
uniform vec2 u_px;
uniform float u_bel, u_kon, u_lich, u_tief, u_weiss, u_schwarz, u_temp, u_toen, u_sat, u_dyn, u_klar, u_schaerf, u_korn, u_vign;
uniform float u_sw;
uniform vec3 u_swMix;
uniform float u_lookS, u_lKon, u_lSat, u_lFade, u_lSplit, u_lSw, u_lKorn, u_lVign, u_lHell, u_lLow, u_lHue;
uniform vec3 u_lMul, u_lSchatten, u_lLichter, u_lSwMix;

float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

float sKurve(float x, float k) {
  x = clamp(x, 0.0, 1.0);
  if (k >= 0.0) return mix(x, x * x * (3.0 - 2.0 * x), k);
  return mix(x, 0.5 + (x - 0.5) * 0.55, -k);
}

vec3 kontrast(vec3 c, float k) {
  float l = luma(c);
  float n = sKurve(l, k);
  return c * (n / max(l, 0.0001));
}

vec3 rgb2hsv(vec3 c) {
  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + 1e-10)), d / (q.x + 1e-10), q.x);
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec3 c = texture2D(u_bild, v_uv).rgb;

  // Schärfe (4 Nachbarn, 1 px)
  if (u_schaerf > 0.0) {
    vec3 n = texture2D(u_bild, v_uv + vec2(u_px.x, 0.0)).rgb + texture2D(u_bild, v_uv - vec2(u_px.x, 0.0)).rgb
           + texture2D(u_bild, v_uv + vec2(0.0, u_px.y)).rgb + texture2D(u_bild, v_uv - vec2(0.0, u_px.y)).rgb;
    c = c + (c - n * 0.25) * u_schaerf * 1.5;
  }
  // Klarheit: Mitteltonkontrast gegen eine grobe Unschärfe (8 Proben, ca. 0,7 % der Bildbreite)
  if (u_klar != 0.0) {
    vec2 r = vec2(0.007, 0.007 * u_px.y / u_px.x);
    vec3 b = texture2D(u_bild, v_uv + vec2(r.x, 0.0)).rgb + texture2D(u_bild, v_uv - vec2(r.x, 0.0)).rgb
           + texture2D(u_bild, v_uv + vec2(0.0, r.y)).rgb + texture2D(u_bild, v_uv - vec2(0.0, r.y)).rgb
           + texture2D(u_bild, v_uv + r * 0.7).rgb + texture2D(u_bild, v_uv - r * 0.7).rgb
           + texture2D(u_bild, v_uv + vec2(r.x, -r.y) * 0.7).rgb + texture2D(u_bild, v_uv + vec2(-r.x, r.y) * 0.7).rgb;
    float l = luma(c);
    float mitte = 1.0 - pow(abs(l * 2.0 - 1.0), 2.0);
    c += (l - luma(b * 0.125)) * u_klar * 1.2 * mitte;
  }
  c = clamp(c, 0.0, 1.0);

  // Weißabgleich + Belichtung (linear)
  vec3 lin = pow(c, vec3(2.2));
  lin *= vec3(1.0 + 0.25 * u_temp + 0.06 * u_toen, 1.0 - 0.12 * u_toen, 1.0 - 0.25 * u_temp + 0.06 * u_toen);
  lin *= exp2(u_bel);
  c = pow(max(lin, 0.0), vec3(1.0 / 2.2));

  // Tonwerte auf der Helligkeit (Farbton bleibt)
  float l = luma(c);
  float x = l;
  x += u_tief * 0.3 * (1.0 - smoothstep(0.0, 0.55, x));
  x += u_lich * 0.3 * smoothstep(0.45, 1.0, x);
  x += u_schwarz * 0.12 * (1.0 - smoothstep(0.0, 0.3, x));
  x += u_weiss * 0.12 * smoothstep(0.7, 1.0, x);
  x = sKurve(x, u_kon * 0.8);
  c = c * (x / max(l, 0.0001));

  // Dynamik + Sättigung
  l = luma(c);
  float s = max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b);
  c = mix(vec3(l), c, 1.0 + u_dyn * (1.0 - clamp(s, 0.0, 1.0)));
  c = mix(vec3(l), c, 1.0 + u_sat);

  // Schwarzweiß mit Farbfilter
  if (u_sw > 0.5) c = vec3(dot(c, u_swMix));

  // Look
  if (u_lookS > 0.0) {
    vec3 k = c;
    if (u_lSw > 0.5) k = vec3(dot(k, u_lSwMix));
    k *= u_lMul;
    if (u_lHell != 0.0) k = pow(clamp(k, 0.0, 1.0), vec3(1.0 / (1.0 + u_lHell)));
    k = kontrast(k, u_lKon);
    float lk = luma(k);
    k = mix(vec3(lk), k, 1.0 + u_lSat);
    // Low Color: Abstand zum Farbton der Hauptfarbe (rund ±30°) → diese Farbe kräftiger, Rest fast grau
    if (u_lLow > 0.5) {
      vec3 hsv = rgb2hsv(clamp(k, 0.0, 1.0));
      float d = abs(hsv.x - u_lHue);
      d = min(d, 1.0 - d);
      float w = (1.0 - smoothstep(0.045, 0.09, d)) * smoothstep(0.08, 0.22, hsv.y);
      k = mix(vec3(luma(k)), k, mix(0.06, 1.35, w));
    }
    lk = luma(clamp(k, 0.0, 1.0));
    k += u_lSplit * (u_lSchatten * (1.0 - lk) * (1.0 - lk) + u_lLichter * lk * lk);
    k = mix(k, vec3(0.08) + k * 0.9, u_lFade);
    c = mix(c, k, u_lookS);
  }

  // Körnung
  float korn = u_korn + u_lKorn * u_lookS;
  if (korn > 0.0) {
    float lg = luma(clamp(c, 0.0, 1.0));
    c += (hash(gl_FragCoord.xy) - 0.5) * korn * 0.16 * (1.0 - abs(lg * 2.0 - 1.0) * 0.5);
  }
  // Vignette (negativ = dunkler Rand, wie Lightroom)
  float vg = u_vign + u_lVign * u_lookS;
  if (vg != 0.0) {
    float d = distance(v_uv, vec2(0.5)) * 1.414;
    c *= 1.0 + vg * smoothstep(0.35, 1.0, d) * 0.8;
  }
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

type Uniforms = Record<string, WebGLUniformLocation | null>;

function shader(gl: WebGLRenderingContext, art: number, quelle: string): WebGLShader {
  const s = gl.createShader(art);
  if (!s) throw new Error("webgl");
  gl.shaderSource(s, quelle);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("Shader: " + gl.getShaderInfoLog(s));
  return s;
}

export class Bildmaschine {
  private gl: WebGLRenderingContext;
  private u: Uniforms = {};
  private tex: WebGLTexture | null = null;
  readonly maxTextur: number;

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true, premultipliedAlpha: false, antialias: false });
    if (!gl) throw new Error("webgl");
    this.gl = gl;
    this.maxTextur = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const p = gl.createProgram();
    if (!p) throw new Error("webgl");
    gl.attachShader(p, shader(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(p, shader(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("Programm: " + gl.getProgramInfoLog(p));
    gl.useProgram(p);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, "a_pos");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of [
      "u_bild", "u_px", "u_bel", "u_kon", "u_lich", "u_tief", "u_weiss", "u_schwarz", "u_temp", "u_toen", "u_sat", "u_dyn", "u_klar",
      "u_schaerf", "u_korn", "u_vign", "u_sw", "u_swMix", "u_lookS", "u_lKon", "u_lSat", "u_lFade", "u_lSplit", "u_lSw", "u_lKorn",
      "u_lVign", "u_lMul", "u_lSchatten", "u_lLichter", "u_lSwMix", "u_lHell", "u_lLow", "u_lHue",
    ]) this.u[n] = gl.getUniformLocation(p, n);
  }

  /** Bild als Textur laden; die Leinwand bekommt dessen Größe */
  setzeBild(quelle: HTMLCanvasElement): void {
    const gl = this.gl;
    this.canvas.width = quelle.width;
    this.canvas.height = quelle.height;
    if (this.tex) gl.deleteTexture(this.tex);
    this.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, quelle);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  zeichne(e: Einstellungen): void {
    const gl = this.gl;
    const u = this.u;
    const h = (n: number) => n / 100;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.uniform1i(u.u_bild, 0);
    gl.uniform2f(u.u_px, 1 / this.canvas.width, 1 / this.canvas.height);
    gl.uniform1f(u.u_bel, e.belichtung);
    gl.uniform1f(u.u_kon, h(e.kontrast));
    gl.uniform1f(u.u_lich, h(e.lichter));
    gl.uniform1f(u.u_tief, h(e.tiefen));
    gl.uniform1f(u.u_weiss, h(e.weiss));
    gl.uniform1f(u.u_schwarz, h(e.schwarz));
    gl.uniform1f(u.u_temp, h(e.temperatur));
    gl.uniform1f(u.u_toen, h(e.toenung));
    gl.uniform1f(u.u_sat, h(e.saettigung));
    gl.uniform1f(u.u_dyn, h(e.dynamik));
    gl.uniform1f(u.u_klar, h(e.klarheit));
    gl.uniform1f(u.u_schaerf, h(e.schaerfe));
    gl.uniform1f(u.u_korn, h(e.koernung));
    gl.uniform1f(u.u_vign, h(e.vignette));
    gl.uniform1f(u.u_sw, e.sw ? 1 : 0);
    gl.uniform3fv(u.u_swMix, SW_MISCHUNG[e.swFilter] ?? SW_MISCHUNG.keiner);
    const L = LOOKS.find((x) => x.id === e.look);
    gl.uniform1f(u.u_lookS, L ? h(e.lookStaerke) : 0);
    const l = L ?? LOOKS[0];
    gl.uniform1f(u.u_lKon, l.kon);
    gl.uniform1f(u.u_lSat, l.sat);
    gl.uniform1f(u.u_lFade, l.fade);
    gl.uniform1f(u.u_lSplit, l.split);
    gl.uniform1f(u.u_lSw, l.sw ? 1 : 0);
    gl.uniform1f(u.u_lKorn, l.korn);
    gl.uniform1f(u.u_lVign, l.vign);
    gl.uniform3fv(u.u_lMul, l.mul);
    gl.uniform3fv(u.u_lSchatten, l.schatten);
    gl.uniform3fv(u.u_lLichter, l.lichter);
    gl.uniform3fv(u.u_lSwMix, l.swMix);
    gl.uniform1f(u.u_lHell, l.hell ?? 0);
    gl.uniform1f(u.u_lLow, l.low ? 1 : 0);
    gl.uniform1f(u.u_lHue, e.lowHue);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  freigeben(): void {
    if (this.tex) this.gl.deleteTexture(this.tex);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

/** Kopie auf max. `kante` px (für Vorschau bzw. Speichern) */
export function verkleinert(q: HTMLCanvasElement, kante: number): HTMLCanvasElement {
  const f = Math.min(1, kante / Math.max(q.width, q.height));
  if (f === 1) return q;
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(q.width * f));
  c.height = Math.max(1, Math.round(q.height * f));
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("kein Canvas");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(q, 0, 0, c.width, c.height);
  return c;
}

/** Fertiges Bild in eigener (unsichtbarer) Leinwand rechnen und als JPEG liefern */
export async function exportiere(arbeit: HTMLCanvasElement, e: Einstellungen, maxKante: number): Promise<{ blob: Blob; breite: number; hoehe: number }> {
  const c = document.createElement("canvas");
  const m = new Bildmaschine(c);
  try {
    const q = verkleinert(arbeit, Math.min(maxKante, m.maxTextur));
    m.setzeBild(q);
    m.zeichne(e);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.92));
    if (!blob) throw new Error("export");
    return { blob, breite: c.width, hoehe: c.height };
  } finally {
    m.freigeben();
  }
}

export function istNeutral(e: Einstellungen): boolean {
  return (Object.keys(NEUTRAL) as (keyof Einstellungen)[]).every((k) => k === "lookStaerke" || k === "lowHue" || k === "lowAuto" || e[k] === NEUTRAL[k]);
}

/** v16 Low Color „Auto“: häufigste kräftige Farbe im Bild (Farbton 0–1). Gewichtet nach Sättigung × Helligkeit. */
export function hauptfarbe(q: HTMLCanvasElement): number {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = Math.max(1, Math.round((64 * q.height) / q.width));
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return 0.33;
  ctx.drawImage(q, 0, 0, c.width, c.height);
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  const bins = new Array<number>(36).fill(0);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
    const s = max ? delta / max : 0;
    if (s < 0.2 || max < 0.15) continue;
    let h = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
    h = (h * 60 + 360) % 360;
    bins[Math.floor(h / 10) % 36] += s * max;
  }
  let best = -1, bi = 12;
  for (let i = 0; i < 36; i++) {
    const v = bins[(i + 35) % 36] * 0.5 + bins[i] + bins[(i + 1) % 36] * 0.5;
    if (v > best) { best = v; bi = i; }
  }
  return best <= 0 ? 0.33 : (bi * 10 + 5) / 360;
}

/** v16 Low Color: feste Farben zur Auswahl (Farbton 0–1) */
export const LOW_FARBEN: { key: string; hue: number; css: string }[] = [
  { key: "rot", hue: 0.0, css: "#dc2626" },
  { key: "orange", hue: 0.08, css: "#ea580c" },
  { key: "gelb", hue: 0.15, css: "#eab308" },
  { key: "gruen", hue: 0.33, css: "#16a34a" },
  { key: "cyan", hue: 0.5, css: "#0891b2" },
  { key: "blau", hue: 0.61, css: "#2563eb" },
  { key: "magenta", hue: 0.85, css: "#c026d3" },
];
