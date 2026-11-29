// v15 Startansicht Variante 2 (Eric 28.11.: „v2“, „Heli-Foto … PPS Assets ohne Abdunklung“):
// Beispielfoto + feste Beispiel-Bewertung, damit man vor dem Anmelden sieht, was Lens liefert.
// Foto: public/beispiel/heli-beispiel.webp (aus 0_grundlagen/10_assets/dateien/pps-assets_v1/images/heli-bg.webp, 1600 px, ohne Metadaten).
// ACHTUNG: Die Texte hat Claude geschrieben (28.11.2026), NICHT die KI. Sobald Eric das Foto einmal echt bewerten lässt
// (Admin-Konto, kostet nichts), die Werte hier durch die echte Antwort von lens-gate ersetzen.
import type { Lang } from "@/lib/i18n";
import type { Ergebnis } from "@/lib/lens";

export const BEISPIEL_BILD = "/beispiel/heli-beispiel.webp";

const SCORES = { comp: 7.6, light: 8.6, sharp: 7.4, color: 8.2, total: 8.0 };
const XY: [number, number, "staerke" | "problem" | "hinweis", "comp" | "light" | "sharp" | "color"][] = [
  [0.41, 0.38, "staerke", "light"],
  [0.4, 0.77, "staerke", "color"],
  [0.8, 0.45, "hinweis", "comp"],
];
const ICONS = ["fa-crop-simple", "fa-sun", "fa-sliders"];

type Text = {
  title: string;
  notes: Record<"comp" | "light" | "sharp" | "color", string>;
  summary: string;
  merksatz: string;
  tips: [string, string][];
  marker: [string, string, string];
};

const TEXT: Record<Lang, Text> = {
  de: {
    title: "Heli im Gegenlicht",
    notes: {
      comp: "Heli links der Mitte, das Seil führt den Blick zur Last. Rechts bleibt viel ungenutzter Himmel.",
      light: "Sonne als Stern direkt hinter dem Motiv – mutig und gelungen. Das Zentrum frisst leicht aus.",
      sharp: "Rotorblätter mit leichter Bewegungsunschärfe, das passt. Die Rumpfkante ist etwas weich.",
      color: "Petrolblau und Orange sind Komplementärfarben – dieser Kontrast trägt das Bild.",
    },
    summary: "Starkes Gegenlichtbild mit klarer Idee: Der Heli steht direkt vor der Sonne, der Stern gibt Energie, die orange Last am Seil setzt den Farbakzent gegen das Petrolblau. Abzüge gibt es für den vielen leeren Himmel rechts und die etwas weiche Rumpfkante.",
    merksatz: "Gegenlicht ist kein Fehler – es ist eine Entscheidung.",
    tips: [
      ["Enger schneiden", "Schneide rechts etwa ein Drittel Himmel weg (z. B. 4:5 hochkant). Dann sitzen Heli und Last auf der linken Drittellinie und das Bild wird dichter."],
      ["Sonnenstern bewusst bauen", "Mit f/11–f/16 wird der Stern klarer und die Strahlen länger. Stell dich so, dass die Sonne gerade noch am Rumpf vorbeiblitzt."],
      ["Lichter schützen", "Belichtung um −0,3 bis −0,7 EV korrigieren und eine Serie machen. Mit RAW holst du im Zentrum wieder Zeichnung zurück."],
    ],
    marker: ["Sonnenstern hinter dem Heli", "Orange Last – starker Farbakzent", "Viel leerer Himmel"],
  },
  en: {
    title: "Helicopter against the sun",
    notes: {
      comp: "Helicopter left of centre, the cable leads the eye to the load. Lots of unused sky on the right.",
      light: "The sun as a starburst right behind the subject – bold and well done. The centre clips slightly.",
      sharp: "Slight motion blur on the rotor blades works well. The edge of the fuselage is a little soft.",
      color: "Teal blue and orange are complementary colours – that contrast carries the picture.",
    },
    summary: "A strong backlit shot with a clear idea: the helicopter sits right in front of the sun, the starburst adds energy, and the orange load on the cable sets the colour accent against the teal sky. Points lost for the large empty sky on the right and the slightly soft fuselage edge.",
    merksatz: "Backlight isn't a mistake – it's a decision.",
    tips: [
      ["Crop tighter", "Cut about a third of the sky on the right (e.g. 4:5 portrait). Helicopter and load then sit on the left third line and the image gets denser."],
      ["Build the starburst on purpose", "At f/11–f/16 the star gets crisper and the rays longer. Position yourself so the sun just peeks past the fuselage."],
      ["Protect the highlights", "Dial in −0.3 to −0.7 EV and shoot a series. With RAW you can recover detail in the centre."],
    ],
    marker: ["Sunburst behind the helicopter", "Orange load – strong colour accent", "Lots of empty sky"],
  },
  fr: {
    title: "Hélico à contre-jour",
    notes: {
      comp: "L'hélico est à gauche du centre, le câble guide le regard vers la charge. Beaucoup de ciel inutilisé à droite.",
      light: "Le soleil en étoile juste derrière le sujet – audacieux et réussi. Le centre est légèrement brûlé.",
      sharp: "Un léger flou de bougé sur les pales, ça fonctionne. Le bord du fuselage est un peu mou.",
      color: "Le bleu pétrole et l'orange sont complémentaires – ce contraste porte l'image.",
    },
    summary: "Une photo à contre-jour forte avec une idée claire : l'hélico se place juste devant le soleil, l'étoile apporte de l'énergie et la charge orange au bout du câble crée l'accent de couleur sur le bleu pétrole. Des points en moins pour le grand ciel vide à droite et le bord du fuselage un peu mou.",
    merksatz: "Le contre-jour n'est pas une erreur – c'est une décision.",
    tips: [
      ["Recadrer plus serré", "Coupe environ un tiers du ciel à droite (p. ex. 4:5 vertical). L'hélico et la charge se placent alors sur le tiers gauche et l'image gagne en densité."],
      ["Construire l'étoile volontairement", "À f/11–f/16, l'étoile devient plus nette et les rayons plus longs. Place-toi pour que le soleil dépasse tout juste du fuselage."],
      ["Protéger les hautes lumières", "Corrige l'exposition de −0,3 à −0,7 IL et fais une série. Avec le RAW, tu récupères du détail au centre."],
    ],
    marker: ["Étoile solaire derrière l'hélico", "Charge orange – fort accent de couleur", "Beaucoup de ciel vide"],
  },
  it: {
    title: "Elicottero in controluce",
    notes: {
      comp: "Elicottero a sinistra del centro, il cavo guida lo sguardo verso il carico. A destra molto cielo inutilizzato.",
      light: "Il sole a stella proprio dietro il soggetto – audace e riuscito. Il centro è leggermente bruciato.",
      sharp: "Un leggero mosso sulle pale funziona. Il bordo della fusoliera è un po' morbido.",
      color: "Blu petrolio e arancione sono complementari – questo contrasto regge l'immagine.",
    },
    summary: "Una foto in controluce forte con un'idea chiara: l'elicottero è proprio davanti al sole, la stella dà energia e il carico arancione appeso al cavo crea l'accento di colore sul blu petrolio. Punti in meno per il tanto cielo vuoto a destra e il bordo della fusoliera un po' morbido.",
    merksatz: "Il controluce non è un errore – è una scelta.",
    tips: [
      ["Ritaglia più stretto", "Taglia circa un terzo di cielo a destra (ad es. 4:5 verticale). Elicottero e carico finiscono sulla linea del terzo sinistro e l'immagine diventa più densa."],
      ["Costruisci la stella di proposito", "Con f/11–f/16 la stella diventa più nitida e i raggi più lunghi. Posizionati in modo che il sole spunti appena dalla fusoliera."],
      ["Proteggi le luci", "Correggi l'esposizione di −0,3/−0,7 EV e scatta una serie. Con il RAW recuperi dettaglio al centro."],
    ],
    marker: ["Stella solare dietro l'elicottero", "Carico arancione – forte accento di colore", "Molto cielo vuoto"],
  },
  es: {
    title: "Helicóptero a contraluz",
    notes: {
      comp: "El helicóptero a la izquierda del centro, el cable lleva la mirada hasta la carga. A la derecha queda mucho cielo sin usar.",
      light: "El sol como estrella justo detrás del motivo – atrevido y logrado. El centro se quema un poco.",
      sharp: "Un ligero desenfoque de movimiento en las palas funciona bien. El borde del fuselaje está algo blando.",
      color: "El azul petróleo y el naranja son complementarios – ese contraste sostiene la imagen.",
    },
    summary: "Una foto a contraluz potente con una idea clara: el helicóptero está justo delante del sol, la estrella aporta energía y la carga naranja del cable pone el acento de color sobre el azul petróleo. Resta el mucho cielo vacío a la derecha y el borde algo blando del fuselaje.",
    merksatz: "El contraluz no es un error: es una decisión.",
    tips: [
      ["Recorta más ajustado", "Quita aproximadamente un tercio del cielo a la derecha (p. ej. 4:5 vertical). El helicóptero y la carga quedan en el tercio izquierdo y la imagen gana densidad."],
      ["Construye la estrella a propósito", "Con f/11–f/16 la estrella es más nítida y los rayos más largos. Colócate para que el sol asome justo por el fuselaje."],
      ["Protege las altas luces", "Corrige la exposición entre −0,3 y −0,7 EV y haz una serie. Con RAW recuperas detalle en el centro."],
    ],
    marker: ["Estrella solar detrás del helicóptero", "Carga naranja: fuerte acento de color", "Mucho cielo vacío"],
  },
  pt: {
    title: "Helicóptero em contraluz",
    notes: {
      comp: "Helicóptero à esquerda do centro, o cabo leva o olhar até à carga. À direita sobra muito céu sem uso.",
      light: "O sol em estrela mesmo atrás do motivo – ousado e bem conseguido. O centro queima ligeiramente.",
      sharp: "Um leve arrastamento nas pás funciona bem. A aresta da fuselagem está um pouco suave.",
      color: "Azul petróleo e laranja são cores complementares – esse contraste sustenta a imagem.",
    },
    summary: "Uma foto em contraluz forte com uma ideia clara: o helicóptero está mesmo à frente do sol, a estrela dá energia e a carga laranja no cabo cria o acento de cor sobre o azul petróleo. Perde pontos pelo muito céu vazio à direita e pela aresta da fuselagem algo suave.",
    merksatz: "Contraluz não é um erro – é uma decisão.",
    tips: [
      ["Corta mais apertado", "Retira cerca de um terço do céu à direita (p. ex. 4:5 vertical). O helicóptero e a carga ficam na linha do terço esquerdo e a imagem ganha densidade."],
      ["Constrói a estrela de propósito", "Com f/11–f/16 a estrela fica mais nítida e os raios mais longos. Posiciona-te para que o sol espreite mesmo junto à fuselagem."],
      ["Protege os realces", "Corrige a exposição entre −0,3 e −0,7 EV e faz uma série. Com RAW recuperas detalhe no centro."],
    ],
    marker: ["Estrela solar atrás do helicóptero", "Carga laranja – forte acento de cor", "Muito céu vazio"],
  },
  el: {
    title: "Ελικόπτερο κόντρα στον ήλιο",
    notes: {
      comp: "Το ελικόπτερο αριστερά του κέντρου, το συρματόσχοινο οδηγεί το βλέμμα στο φορτίο. Δεξιά μένει πολύς αχρησιμοποίητος ουρανός.",
      light: "Ο ήλιος σαν αστέρι ακριβώς πίσω από το θέμα – τολμηρό και πετυχημένο. Το κέντρο «καίγεται» ελαφρά.",
      sharp: "Η ελαφριά θόλωση κίνησης στα πτερύγια ταιριάζει. Η άκρη της ατράκτου είναι λίγο μαλακή.",
      color: "Το πετρόλ μπλε και το πορτοκαλί είναι συμπληρωματικά – αυτή η αντίθεση κρατά την εικόνα.",
    },
    summary: "Δυνατή φωτογραφία κόντρα στο φως με καθαρή ιδέα: το ελικόπτερο στέκεται ακριβώς μπροστά στον ήλιο, το αστέρι δίνει ενέργεια και το πορτοκαλί φορτίο στο συρματόσχοινο βάζει τη χρωματική έμφαση πάνω στο πετρόλ μπλε. Χάνει πόντους για τον πολύ άδειο ουρανό δεξιά και τη λίγο μαλακή άκρη της ατράκτου.",
    merksatz: "Το κόντρα φως δεν είναι λάθος – είναι επιλογή.",
    tips: [
      ["Πιο σφιχτό κάδρο", "Κόψε περίπου το ένα τρίτο του ουρανού δεξιά (π.χ. 4:5 κάθετο). Ελικόπτερο και φορτίο κάθονται τότε στην αριστερή γραμμή των τρίτων και η εικόνα γίνεται πιο πυκνή."],
      ["Χτίσε το αστέρι συνειδητά", "Με f/11–f/16 το αστέρι γίνεται πιο καθαρό και οι ακτίνες μακρύτερες. Στάσου έτσι ώστε ο ήλιος να μόλις ξεπροβάλλει από την άτρακτο."],
      ["Προστάτεψε τα φωτεινά", "Διόρθωσε την έκθεση κατά −0,3 έως −0,7 EV και τράβηξε σειρά. Με RAW ανακτάς λεπτομέρεια στο κέντρο."],
    ],
    marker: ["Ηλιακό αστέρι πίσω από το ελικόπτερο", "Πορτοκαλί φορτίο – έντονη χρωματική έμφαση", "Πολύς άδειος ουρανός"],
  },
  ja: {
    title: "逆光のヘリコプター",
    notes: {
      comp: "ヘリは中央より左、ワイヤーが視線を吊り荷へ導きます。右側に使われていない空が多く残っています。",
      light: "被写体の真後ろに光芒の太陽 ― 大胆で見事です。中心部はわずかに白飛びしています。",
      sharp: "ローターのわずかなブレは効果的です。機体の輪郭がやや甘めです。",
      color: "ティールブルーとオレンジは補色の関係 ― このコントラストが写真を支えています。",
    },
    summary: "明確な狙いのある力強い逆光写真です。ヘリが太陽の真正面に入り、光芒がエネルギーを与え、ワイヤーの先のオレンジの吊り荷がティールブルーの空に色のアクセントを加えています。右側の広い空白と、やや甘い機体の輪郭が減点ポイントです。",
    merksatz: "逆光は失敗ではない ― 選択だ。",
    tips: [
      ["もっとタイトにトリミング", "右側の空を約 3 分の 1 カットしましょう（例：4:5 縦位置）。ヘリと吊り荷が左の三分割線に乗り、密度のある画になります。"],
      ["光芒を意図して作る", "f/11〜f/16 にすると光芒がくっきりし、光条も長くなります。太陽が機体からわずかにのぞく位置に立ちましょう。"],
      ["ハイライトを守る", "露出を −0.3〜−0.7 EV 補正して連写しましょう。RAW なら中心部のディテールを取り戻せます。"],
    ],
    marker: ["ヘリの後ろの光芒", "オレンジの吊り荷 ― 強い色のアクセント", "広い空白の空"],
  },
};

export function beispielErgebnis(lang: Lang): Ergebnis {
  const x = TEXT[lang] ?? TEXT.en;
  return {
    id: "beispiel",
    title: x.title,
    exif: { camera: "–", focal: "–", aperture: "–", shutter: "–", iso: "–" },
    scores: SCORES,
    notes: x.notes,
    summary: x.summary,
    merksatz: x.merksatz,
    tips: x.tips.map(([label, text], i) => ({ icon: ICONS[i], label, text })),
    preset: 1,
    markers: XY.map(([mx, my, art, kat], i) => ({ x: mx, y: my, art, kat, label: x.marker[i] })),
  };
}
