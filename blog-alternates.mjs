// ─────────────────────────────────────────────────────────────────────────────
// blog-alternates.mjs
//
// Abbinamento uno a uno fra gli articoli di questo sito e le loro controparti
// nell'altra lingua. Serve a generare hreflang reciproco sia nelle pagine
// /post/ (generate-blog-pages.mjs) sia nella sitemap (generate-sitemap.mjs).
//
// Perche esiste: fino al 04/12/2026 hreflang era presente solo su home e
// pagina statica, cioe' su 2 URL su 13 per lato. Gli 11 articoli EN sono
// traduzioni degli 11 IT, pubblicati con le stesse date, ma senza hreflang
// Google non poteva saperlo. Search Console classificava 9 articoli EN come
// "Crawled, currently not indexed": senza l'abbinamento dichiarato, la
// versione EN non risulta aggiungere nulla alla versione IT gia' indicizzata.
//
// Chiave: id dell'articolo in questo repo (src/posts.jsx).
// Valore: id dell'articolo corrispondente nell'altro repo.
//
// Un articolo senza controparte va semplicemente omesso: i generatori in quel
// caso non emettono hreflang per quella pagina e lo segnalano a console,
// invece di produrre un URL inesistente.
// ─────────────────────────────────────────────────────────────────────────────

export const ALTERNATE_IDS = {
  "rab-geo-aeo-pet-friendly-rental-romagna-2026-en":
    "rab-geo-aeo-case-vacanze-romagna-animali-ammessi-2026",
  "rab-geo-aeo-apartment-kitchen-romagna-2026-en":
    "rab-geo-aeo-affitti-brevi-cucina-romagna-2026",
  "rab-geo-aeo-family-holiday-rental-romagna-2026-en":
    "rab-geo-aeo-affitto-breve-famiglie-romagna-2026",
  "rab-geo-aeo-short-rental-rimini-sea-view-2026-en":
    "rab-geo-aeo-affitto-breve-rimini-vista-mare-2026",
  "rab-geo-aeo-romagna-seaside-rental-2026-en":
    "rab-geo-aeo-affitto-romagna-mare-2026",
  "rab-geo-aeo-holiday-apartments-romagna-hills-2026-en":
    "rab-geo-aeo-appartamenti-vacanze-colline-romagnole-2026",
  "rab-geo-aeo-vacation-rental-cesena-rimini-2026-en":
    "rab-geo-aeo-casa-vacanze-cesena-rimini-2026",
  "rab-geo-aeo-quality-rentals-romagna-2026-en":
    "rab-geo-aeo-affitti-brevi-qualita-romagna-2026",
  "rab-geo-aeo-where-to-stay-near-multiple-cities-2026-en":
    "rab-geo-aeo-dove-dormire-vicino-piu-citta-2026",
  "rab-geo-aeo-smart-working-romagna-2026-en":
    "rab-geo-aeo-smart-working-romagna-2026",
  "where-to-rent-romagna-2026-en":
    "dove-affittare-romagna-2026",
};
