import f0 from "@/assets/retrato-93dv-3cr.jpg";
import f1 from "@/assets/retrato-99r3-1tl.jpg";
import greatGrandparent0 from "@/assets/retrato-kl83-g8d.jpg";
import greatGrandparent1 from "@/assets/retrato-9kfk-fjx.jpg";
import familyNext0 from "@/assets/retrato-l2mq-cnf.jpg";
import familyNext1 from "@/assets/retrato-l2mq-cgg.jpg";
import familyNext2 from "@/assets/retrato-l2sf-1ck.jpg";
import familyNext3 from "@/assets/retrato-mbtf-bq4.jpg";
import familyNext4 from "@/assets/retrato-9k92-98n.jpg";
import family0 from "@/assets/retrato-kcvc-k45.jpg";
import family1 from "@/assets/retrato-kd32-dx8.jpg";
import family2 from "@/assets/retrato-l2sn-mvd.jpg";
import img11 from "@/assets/felipe-iii.jpg";
import img12 from "@/assets/maria-de-brabante.jpg";
import img9 from "@/assets/juan-sin-tierra.jpg";
import img10 from "@/assets/isabel-de-angulema.jpg";
import img7 from "@/assets/luis-viii.jpg";
import img8 from "@/assets/blanca-de-castilla.jpg";
import img0 from "@/assets/louis-ix-biblia-moralizada.jpg";
import img1 from "@/assets/enrique-iii.jpg";
import img2 from "@/assets/eduardo-i.png";
import img3 from "@/assets/leonor-de-castilla.jpg";
import img4 from "@/assets/leonor-de-provenza.jpg";
import img5 from "@/assets/blanca-de-artois.jpg";
import img6 from "@/assets/margarita-de-provenza.jpg";

interface HistoricalPortrait {
  url: string;
  alt: string;
  caption: string;
  source: string;
  sourceLabel: string;
}

const portraits: Readonly<Record<string, HistoricalPortrait>> = {
  "L2SN-XY4": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L2SN-XY4", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "L2SN-5TR": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L2SN-5TR", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "M925-92T": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/M925-92T", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "LTVM-H9H": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/LTVM-H9H", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "L2SJ-9JV": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L2SJ-9JV", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "GGRZ-82K": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/GGRZ-82K", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "LCM7-8MJ": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/LCM7-8MJ", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "LCMH-365": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/LCMH-365", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "L2SJ-QSH": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L2SJ-QSH", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "LKRN-S2X": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L2SN-947": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "GD7J-QQ1": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L2SN-97D": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L2SN-MRG": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L2SN-93L": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "GQKG-X6R": { url: import.meta.env.BASE_URL + "portraits/GQKG-X6R.jpg", alt: "Retrato de Rafael René del Río Huidobro", caption: "Fotografía del archivo familiar aportada por Ricardo del Río.", source: "https://www.familysearch.org/es/tree/person/GQKG-X6R", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "L2SN-MP1": { url: import.meta.env.BASE_URL + "portraits/L2SN-MP1.jpg", alt: "Fotografía de Sergio Del Rio Huidobro", caption: "Fotografía asociada al perfil de Sergio en FamilySearch, observada el 26 de diciembre de 2026.", source: "https://www.familysearch.org/es/tree/person/L2SN-MP1", sourceLabel: "FamilySearch · L2SN-MP1" },
  "L2SN-7XW": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L2SN-WTT": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L2SN-WXB": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L2SN-W89": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L2SN-WPT": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L5YB-NWK": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L2SV-Z1D": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "GHZS-G92": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L2SV-DQR": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "GDCG-KKM": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L2SV-D5S": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "I3963": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "I3964": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "93DV-3CR": { url: f0, alt: "Retrato de Miguel Huidobro González", caption: "Retrato del archivo familiar identificado por nombre en el árbol ilustrado Del Río Hall de 2020.", source: "https://www.familysearch.org/es/tree/person/93DV-3CR", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "99R3-1TL": { url: f1, alt: "Retrato de Salvador Darqui Leguía", caption: "Retrato del archivo familiar identificado por nombre en el árbol ilustrado Del Río Hall de 2020.", source: "https://www.familysearch.org/es/tree/person/99R3-1TL", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "KL83-G8D": {
    url: greatGrandparent0,
    alt: "Retrato familiar de Charles James Hall Sculthorpe",
    caption: "Retrato identificado en el árbol ilustrado de la familia Del Río Hall de 2020.",
    source: "https://www.familysearch.org/es/tree/person/KL83-G8D",
    sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch",
  },
  "9KFK-FJX": {
    url: greatGrandparent1,
    alt: "Retrato familiar de Emilia María de la Paz de la Isla Kennedy",
    caption: "Retrato identificado en el árbol ilustrado de la familia Del Río Hall de 2020.",
    source: "https://www.familysearch.org/es/tree/person/9KFK-FJX",
    sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch",
  },
  "L2MQ-CNF": {
    url: familyNext0,
    alt: "Retrato familiar de Juan del Río Huidobro",
    caption: "Imagen del archivo familiar aportada por Ricardo del Río.",
    source: "https://www.familysearch.org/es/tree/person/L2MQ-CNF",
    sourceLabel: "Archivo familiar del Río · ficha en FamilySearch",
  },
  "L2MQ-CGG": {
    url: familyNext1,
    alt: "Retrato familiar de Raquel Hall Huidobro",
    caption: "Imagen del archivo familiar aportada por Ricardo del Río.",
    source: "https://www.familysearch.org/es/tree/person/L2MQ-CGG",
    sourceLabel: "Archivo familiar del Río · ficha en FamilySearch",
  },
  "L2SF-1CK": {
    url: familyNext2,
    alt: "Retrato familiar de Salvador Fortino del Río Darqui",
    caption: "Imagen del archivo familiar aportada por Ricardo del Río.",
    source: "https://www.familysearch.org/es/tree/person/L2SF-1CK",
    sourceLabel: "Archivo familiar del Río · ficha en FamilySearch",
  },
  "MBTF-BQ4": {
    url: familyNext3,
    alt: "Retrato familiar de Carlos Hall de la Isla",
    caption: "Imagen del archivo familiar aportada por Ricardo del Río.",
    source: "https://www.familysearch.org/es/tree/person/MBTF-BQ4",
    sourceLabel: "Archivo familiar del Río · ficha en FamilySearch",
  },
  "9K92-98N": {
    url: familyNext4,
    alt: "Retrato familiar de Raquel Huidobro Cano",
    caption: "Imagen del archivo familiar aportada por Ricardo del Río.",
    source: "https://www.familysearch.org/es/tree/person/9K92-98N",
    sourceLabel: "Archivo familiar del Río · ficha en FamilySearch",
  },
  "KCVC-K45": {
    url: family0,
    alt: "Fotografía familiar de Miguel Ángel Huidobro Azúa",
    caption: "Fotografía del archivo familiar aportada por Ricardo del Río.",
    source: "https://www.familysearch.org/es/tree/person/KCVC-K45",
    sourceLabel: "Archivo familiar del Río · ficha en FamilySearch",
  },
  "KD32-DX8": {
    url: family1,
    alt: "Fotografía familiar de Luz Edelmira Cano Romero",
    caption: "Fotografía del archivo familiar aportada por Ricardo del Río.",
    source: "https://www.familysearch.org/es/tree/person/KD32-DX8",
    sourceLabel: "Archivo familiar del Río · ficha en FamilySearch",
  },
  "L2SN-MVD": {
    url: family2,
    alt: "Fotografía familiar de Eulalia Huidobro Cano",
    caption: "Fotografía del archivo familiar aportada por Ricardo del Río.",
    source: "https://www.familysearch.org/es/tree/person/L2SN-MVD",
    sourceLabel: "Archivo familiar del Río · ficha en FamilySearch",
  },
  "LZPK-PLF": {
    url: img7,
    alt: "Representación de Luis VIII el León, rey de Francia",
    caption: "Miniatura del siglo XVI basada en el gran sello real, del Recueil des rois de France de Jean du Tillet (BnF, manuscrito Français 2848, fol. 150). No es un retrato contemporáneo.",
    source: "https://commons.wikimedia.org/wiki/File:Louis_VIII_le_Lion.jpg",
    sourceLabel: "Bibliothèque nationale de France / Wikimedia Commons · Dominio público",
  },
  "9HK3-SWC": {
    url: img8,
    alt: "Miniatura atribuida a Blanca de Castilla, reina de Francia",
    caption: "Detalle de la Biblia moralizada de Toledo (ca. 1227-1234), Morgan Library, MS M.240, fol. 8r. La figura se identifica tradicionalmente con Blanca de Castilla.",
    source: "https://commons.wikimedia.org/wiki/File:Blancheofcastile.jpg",
    sourceLabel: "Morgan Library & Museum / Wikimedia Commons · Dominio público",
  },
  "LBYQ-Z26": {
    url: img9,
    alt: "Miniatura de Juan sin Tierra, rey de Inglaterra",
    caption: "Detalle de la Historia Anglorum de Matthew Paris (1250–1259), British Library, Royal MS 14 C VII, fol. 9r. Es una representación posterior a su muerte.",
    source: "https://commons.wikimedia.org/wiki/File:John_of_England_(John_Lackland).jpg",
    sourceLabel: "British Library / Wikimedia Commons · Dominio público",
  },
  "MF7F-HQF": {
    url: img10,
    alt: "Efigie funeraria de Isabel de Angulema",
    caption: "Detalle de la efigie de Isabel de Angulema en la abadía real de Fontevraud, Francia.",
    source: "https://commons.wikimedia.org/wiki/File:IsabelledAngouleme.jpg",
    sourceLabel: "Foto: UAltmann / Wikimedia Commons · Dominio público",
  },
  "9HMM-VB6": {
    url: img11,
    alt: "Miniatura medieval de la coronación de Felipe III de Francia",
    caption: "Coronación de Felipe III el Atrevido en las Grandes Crónicas de Francia. Bibliothèque nationale de France, manuscrito Français 73, fol. 298v.",
    source: "https://commons.wikimedia.org/wiki/File:Couronnement_de_Philippe_III.jpg",
    sourceLabel: "Bibliothèque nationale de France / Wikimedia Commons · Dominio público",
  },
  "2Z3H-71Z": {
    url: img12,
    alt: "Detalle de la coronación de María de Brabante",
    caption: "Detalle de la coronación de María de Brabante, iluminada por Jean Fouquet en el siglo XV. Grandes Crónicas de Francia, BnF, manuscrito Français 6465, fol. 292.",
    source: "https://commons.wikimedia.org/wiki/File:Maria_of_Brabant.jpg",
    sourceLabel: "Bibliothèque nationale de France / Wikimedia Commons · Dominio público",
  },
  "LHWP-6YX": {
    url: img0,
    alt: "Miniatura medieval atribuida a Luis IX de Francia",
    caption: "Detalle de la Biblia moralizada de Toledo (ca. 1227–1234). La Morgan Library identifica al rey como posiblemente Luis IX.",
    source: "https://commons.wikimedia.org/wiki/File:Saintlouis.jpg",
    sourceLabel: "Wikimedia Commons · Dominio público",
  },
  "9SS7-5BT": {
    url: img1,
    alt: "Miniatura medieval de Enrique III de Inglaterra",
    caption: "Enrique III con la abadía de Westminster. Matthew Paris, Historia Anglorum, siglo XIII; British Library, Royal MS 14 C VII, f. 9r.",
    source: "https://commons.wikimedia.org/wiki/File:BL_MS_Royal_14_C_VII_f.9_(Henry_III).jpg",
    sourceLabel: "British Library / Wikimedia Commons · Dominio público",
  },
  "LYWX-CBR": {
    url: img2,
    alt: "Miniatura medieval de Eduardo I de Inglaterra",
    caption: "Representación del siglo XIV; Biblioteca Bodleiana, manuscrito Rawlinson C. 292, f. 9r.",
    source: "https://commons.wikimedia.org/wiki/File:Edward_1.png",
    sourceLabel: "Biblioteca Bodleiana / Wikimedia Commons · Dominio público",
  },
  "9CQX-DXX": {
    url: img3,
    alt: "Réplica de la efigie funeraria de Leonor de Castilla",
    caption: "Réplica en yeso de su efigie funeraria conservada en el Victoria and Albert Museum. El bronce original de William Torel está en Westminster.",
    source: "https://commons.wikimedia.org/wiki/File:Replica_of_effigy_of_Eleanor_of_Castile,_V%26A_London_03.jpg",
    sourceLabel: "Foto: 14GTR / Wikimedia Commons · CC0",
  },
  "9HD3-MC1": {
    url: img4,
    alt: "Miniatura medieval de Leonor de Provenza",
    caption: "Detalle atribuido a Matthew Paris, siglo XIII; British Library, Royal MS 14 C VII, f. 134v.",
    source: "https://commons.wikimedia.org/wiki/File:Eleonor_Provence.jpg",
    sourceLabel: "British Library / Wikimedia Commons · Dominio público",
  },
  "L41W-5SK": {
    url: img5,
    alt: "Dibujo de un sello de Blanca de Artois",
    caption: "Dibujo de un sello de la reina de Navarra publicado por Paul Laplagne Barris a fines del siglo XIX. No es un retrato.",
    source: "https://commons.wikimedia.org/wiki/File:Blanche_of_Artois.jpg",
    sourceLabel: "Bibliothèque nationale de France / Wikimedia Commons · Dominio público",
  },
  "L8WY-WSB": {
    url: img6,
    alt: "Grabado de Margarita de Provenza, Luis IX y Blanca de Castilla",
    caption: "Grabado de Eugène Devéria, 1839. Escena con Margarita de Provenza, Luis IX y Blanca de Castilla; no es una imagen contemporánea.",
    source: "https://commons.wikimedia.org/wiki/File:Gravure_Louis_IX_Marguerite_Blanche_par_Deveria.jpg",
    sourceLabel: "Bibliothèque nationale de France / Wikimedia Commons · Dominio público",
  },
};

export function historicalPortrait(fsId?: string): HistoricalPortrait | undefined {
  return fsId && Object.hasOwn(portraits, fsId) ? portraits[fsId] : undefined;
}
