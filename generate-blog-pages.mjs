// ─────────────────────────────────────────────────────────────────────────────
// generate-blog-pages.mjs
//
// Genera una pagina HTML statica per ciascun articolo attivo del blog (letti da
// src/posts.jsx) e la salva in public/post/{slug}.html. Ogni pagina è un URL
// individuale, condivisibile e citabile, con link alla home, link interno al
// blog e un CTA verso il profilo Instagram @luceacollection_.
//
// Stesso pattern già validato su Casa Cavour (chat Casa-Cavour, settembre 2026),
// adattato a Romagna Affitti Brevi: qui esiste solo Instagram, nessun Facebook.
//
// Perché esiste: il blog è renderizzato solo lato client (React, stato
// "selected" in App.jsx), quindi oggi nessun articolo ha un indirizzo proprio.
// generate-blog-noscript.mjs risolve la leggibilità del testo per i crawler
// senza JS sull'unico URL della home, ma non risolve condivisibilità né link
// interni tra articoli: per questo serve un URL dedicato per articolo.
//
// Si esegue automaticamente ad ogni build (vedi package.json: "build"), quindi
// resta sempre sincronizzato con posts.jsx, sia per gli articoli esistenti che
// per ogni nuovo articolo pubblicato in futuro. Non richiede alcun passo
// manuale aggiuntivo.
//
// Nota sullo slug: l'id di un articolo in posts.jsx è pensato come chiave
// interna per React, non come URL pubblico. Per questo lo slug del file viene
// derivato con normalizzazione (minuscolo, spazi/accenti rimossi), invece di
// usare l'id grezzo. Il campo id originale non viene toccato.
// ─────────────────────────────────────────────────────────────────────────────

import { readFileSync, writeFileSync, copyFileSync, unlinkSync, mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { ALTERNATE_IDS } from "./blog-alternates.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const POSTS_PATH = join(ROOT, "src", "posts.jsx");
const OUT_DIR = join(ROOT, "public", "post");

const SITE_URL = "https://www.romagna-short-stay.com";
// Rimando incrociato verso Casa Cavour, laboratorio GEO/AEO dello stesso
// gruppo. Un solo articolo di destinazione, definito qui: per cambiarlo
// basta questa costante, non va toccato il markup piu' sotto.
const CASA_CAVOUR_URL = "https://en.casa-cavour.com/";
const CASA_CAVOUR_POST_URL = "https://en.casa-cavour.com/post/geo-aeo-where-to-stay-romagna-hills-2026-en.html";
const CASA_CAVOUR_POST_ANCHOR = "Where to stay to visit the Romagna hills";

const ALT_SITE_URL = "https://www.romagna-affitti-brevi.it";
const LANG = "en";
const ALT_LANG = "it";

// Tracciamento GA4: copiato da index.html (dal tag gtag fino a "<!-- /tracciamento GA4 -->"),
// così le pagine /post/ registrano visite, referral AI e download con la stessa configurazione della home.
function readGaTracking() {
  const html = readFileSync(join(ROOT, "index.html"), "utf8");
  // Il blocco GA4 inizia dallo <script> che contiene window.dataLayer, non dal
  // tag async: il Consent Mode va dichiarato PRIMA che gtag.js venga caricato,
  // quindi il tag async e' l'ultimo elemento del blocco e non il primo.
  // Cercando il tag async le pagine /post uscirebbero senza consent e senza
  // gtag('config'), cioe' senza tracciamento.
  const dataLayerPos = html.indexOf("window.dataLayer");
  const start = dataLayerPos === -1 ? -1 : html.lastIndexOf("<script", dataLayerPos);
  const END_MARKER = "<!-- /tracciamento GA4 -->";
  const end = html.indexOf(END_MARKER);
  if (start === -1 || end === -1 || end < start) {
    throw new Error("generate-blog-pages: blocco di tracciamento GA4 non trovato in index.html");
  }
  return html.slice(start, end + END_MARKER.length);
}
const GA_TRACKING = readGaTracking();
const INSTAGRAM_URL = "https://www.instagram.com/luceacollection_/";

function isSocialBlock(b) {
  if (b.tipo === "titoletto" && b.testo.trim().toLowerCase() === "follow us") return true;
  if (b.tipo === "link" && b.testo.includes("instagram.com")) return true;
  return false;
}

function isBlogHomeLink(b) {
  return b.tipo === "link" && b.testo.includes("romagna-short-stay.com/#blog");
}

// L'articolo ha tipicamente un link verso #blog sotto "Leggi anche", senza
// etichetta (quindi renderizzato come URL grezzo): qui viene rimosso e
// reinserito con etichetta corretta, stessa correzione già applicata su
// Casa Cavour.
// The "Read also" links (2 per article, to genuinely related articles, with
// a short label on the topic covered) are now hand-written directly in
// posts.jsx, right after the "Read also" paragraph. This script no longer
// generates them: it passes them through unchanged, identical both here and
// in the React live rendering.
//
// Safety net: if an article has no link after "Read also" (doesn't happen
// today for any of the 10, but could for a future new article), a single
// "All articles" button toward #blog is inserted. Any #blog link written by
// mistake elsewhere in the content is removed regardless, to avoid
// duplicates with this fallback.
const FALLBACK_ALL_ARTICLES = { tipo: "link", testo: `${SITE_URL}/#blog`, etichetta: "All articles" };

function buildContenuto(post) {
  const filtered = post.contenuto.filter((b) => !isSocialBlock(b) && !isBlogHomeLink(b));

  const idx = filtered.findIndex((b) => b.tipo === "titoletto" && b.testo.trim().toLowerCase() === "read also");
  if (idx === -1) {
    filtered.push(FALLBACK_ALL_ARTICLES);
    return filtered;
  }
  let cursor = idx + 1;
  if (filtered[cursor] && filtered[cursor].tipo === "paragrafo") cursor++;
  const hasRelatedLinks = filtered[cursor] && filtered[cursor].tipo === "link";
  if (!hasRelatedLinks) {
    filtered.splice(cursor, 0, FALLBACK_ALL_ARTICLES);
  }
  return filtered;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(str) {
  return escapeHtml(str);
}

// Sintassi per i link interni tra articoli, usata dentro il campo "testo" dei
// blocchi paragrafo in posts.jsx: [[etichetta visibile|id-articolo-target]].
// Stessa sintassi e stessa implementazione validate su Casa Cavour IT/EN/NL e
// su RAB IT, interpretata anche dal rendering React live (src/App.jsx).
const INTERNAL_LINK_RE = /\[\[([^\]|]+)\|([^\]]+)\]\]/g;

function renderParagraphWithLinks(testo, idToSlug) {
  let result = "";
  let lastIndex = 0;
  let match;
  INTERNAL_LINK_RE.lastIndex = 0;
  while ((match = INTERNAL_LINK_RE.exec(testo)) !== null) {
    const [full, label, targetId] = match;
    result += escapeHtml(testo.slice(lastIndex, match.index));
    const slug = idToSlug.get(targetId);
    if (!slug) {
      throw new Error(
        `generate-blog-pages: internal link to id "${targetId}" not found among active posts (label: "${label}"). Fix the id in posts.jsx.`
      );
    }
    const href = `${SITE_URL}/post/${slug}.html`;
    result += `<a class="inline-link" href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
    lastIndex = INTERNAL_LINK_RE.lastIndex;
  }
  result += escapeHtml(testo.slice(lastIndex));
  return result;
}

function slugify(id) {
  return String(id)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });
  } catch {
    return iso;
  }
}

async function loadPosts() {
  const tmpPath = join(ROOT, "src", `_posts-tmp-pages-${Date.now()}.mjs`);
  copyFileSync(POSTS_PATH, tmpPath);
  try {
    const mod = await import(pathToFileURL(tmpPath).href);
    return mod.posts;
  } finally {
    unlinkSync(tmpPath);
  }
}

function renderContentBlock(b, idToSlug) {
  if (b.tipo === "paragrafo") {
    return `      <p>${renderParagraphWithLinks(b.testo, idToSlug)}</p>`;
  }
  if (b.tipo === "titoletto") {
    return `      <h2>${escapeHtml(b.testo)}</h2>`;
  }
  if (b.tipo === "link") {
    const label = b.etichetta ? b.etichetta : b.testo;
    return `      <p><a class="btn-link" href="${escapeAttr(b.testo)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)} ↗</a></p>`;
  }
  return null;
}

// <title> e meta description: limiti di default (standard v3.1 della skill
// master-website-generator, codice da references/blog-geo.md sezione D).
// Bing Webmaster Tools segnala "Title too long" oltre 65 caratteri e "Meta
// Description too long or too short" fuori dall'intervallo utile. Se l'articolo
// non dichiara metaTitolo o metaDescrizione, si ricavano qui, con un limite.
// Restano interi l'<h1>, il sommario visibile, og:title, twitter:title e il JSON-LD.
// Le lunghezze valgono sul testo prima dell'escape HTML: un apostrofo conta 1,
// anche se nel sorgente diventa &#39;.
const LIMITE_TITLE = 65;
const LIMITE_DESC = 155;
const BRAND_META = "Romagna Short Stay";
const BRAND_META_SHORT = "";

// Parole di servizio di IT, EN e NL che non devono restare in coda a un testo
// troncato. Elenco unico per tutte le lingue, cosi' lo script resta identico nei repo.
const PAROLE_DI_CODA = new Set([
  "a", "ad", "al", "allo", "alla", "ai", "agli", "alle", "con", "da", "dal", "dallo", "dalla",
  "dai", "dagli", "dalle", "di", "del", "dello", "della", "dei", "degli", "delle", "e", "ed",
  "fra", "il", "in", "la", "le", "lo", "nei", "nel", "nella", "nelle", "nello", "negli", "o",
  "per", "su", "sul", "sulla", "sulle", "sui", "tra", "un", "una", "uno",
  "and", "at", "by", "for", "from", "of", "on", "or", "the", "to", "with", "your",
  "aan", "bij", "de", "een", "en", "het", "met", "naar", "om", "op", "over", "te", "van", "voor",
]);

function togliCodaDebole(testo) {
  const parole = testo.split(" ");
  while (parole.length > 3 && PAROLE_DI_CODA.has(parole[parole.length - 1].toLowerCase().replace(/[.,;:]$/, ""))) {
    parole.pop();
  }
  return parole.join(" ").replace(/[\s,;:.\u2013-]+$/, "");
}

function titoloBreve(titolo) {
  const lungo = ` | ${BRAND_META}`;
  const corto = ` | ${BRAND_META_SHORT || BRAND_META}`;
  let base = String(titolo).trim();
  const duePunti = base.indexOf(":");
  if (duePunti > 14) base = base.slice(0, duePunti).trim();

  if ((base + corto).length > LIMITE_TITLE) {
    const max = Math.max(20, LIMITE_TITLE - corto.length);
    let taglio = base.slice(0, max);
    const spazio = taglio.lastIndexOf(" ");
    if (spazio > 20) taglio = taglio.slice(0, spazio);
    base = togliCodaDebole(taglio);
  }
  return (base + lungo).length <= LIMITE_TITLE ? base + lungo : base + corto;
}

function descrizioneBreve(sommario) {
  const s = String(sommario).trim().replace(/\s+/g, " ");
  if (s.length <= LIMITE_DESC) return s;

  // Si divide solo su una punteggiatura seguita da spazio, con un lookbehind,
  // cosi' non si perde niente del testo. Con /[^.!?]+[.!?]+(\s|$)/g il primo
  // tentativo di match falliva su un punto non seguito da spazio, per esempio
  // dentro "Schema.org", e match() ripartiva piu' avanti scartando in silenzio
  // tutto quello che veniva prima. Misurato il 30/11/2026 su aim-vns: nove
  // description cominciavano a meta' parola e una perdeva la prima frase
  // intera, 157 caratteri. Su Casa Cavour e RAB il difetto era inerte solo
  // perche' nessun sommario conteneva un punto senza spazio dopo.
  const frasi = s.split(/(?<=[.!?])\s+/);
  if (frasi.length > 1) {
    let acc = "";
    for (const f of frasi) {
      const prova = acc ? `${acc} ${f}` : f;
      if (prova.length > LIMITE_DESC) break;
      acc = prova;
    }
    if (acc.length >= 70) return acc;
  }

  const taglio = s.slice(0, LIMITE_DESC - 3);
  const spazio = taglio.lastIndexOf(" ");
  return togliCodaDebole(taglio.slice(0, spazio)) + "...";
}

// hreflang reciproco fra le due versioni linguistiche dell'articolo.
// Emessi tre tag: lingua di questo sito, lingua dell'altro sito, e x-default
// che punta sempre alla versione italiana, come gia' fanno la home e la
// pagina statica. L'abbinamento vive in blog-alternates.mjs.
//
// Se l'articolo non ha controparte dichiarata non si emette nulla e lo si
// segnala a console: meglio nessun hreflang che un hreflang verso un URL
// inesistente, che Google scarterebbe invalidando anche l'altro lato.
function renderHreflang(post) {
  const altId = ALTERNATE_IDS[post.id];
  if (!altId) {
    console.warn(`generate-blog-pages: nessuna controparte in blog-alternates.mjs per "${post.id}", hreflang non emesso per questa pagina.`);
    return "";
  }
  const selfHref = `${SITE_URL}/post/${post.slug}.html`;
  const altHref = `${ALT_SITE_URL}/post/${slugify(altId)}.html`;
  const xDefaultHref = LANG === "it" ? selfHref : altHref;
  return [
    `    <link rel="alternate" hreflang="${LANG}" href="${escapeAttr(selfHref)}" />`,
    `    <link rel="alternate" hreflang="${ALT_LANG}" href="${escapeAttr(altHref)}" />`,
    `    <link rel="alternate" hreflang="x-default" href="${escapeAttr(xDefaultHref)}" />`,
  ].join("\n");
}

function renderPage(post, idToSlug) {
  const slug = post.slug;
  const url = `${SITE_URL}/post/${slug}.html`;
  // Campi SEO opzionali: metaTitolo (<title> completo, max 65 caratteri) e
  // metaDescrizione (max 155). Se mancano: titoloBreve() e descrizioneBreve().
  const title = post.metaTitolo || titoloBreve(post.titolo);
  const description = post.metaDescrizione || descrizioneBreve(post.sommario);
  const dateIso = new Date(post.data).toISOString();

  const bodyBlocks = buildContenuto(post).map((b) => renderContentBlock(b, idToSlug)).filter(Boolean).join("\n");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": post.titolo,
    "description": post.sommario,
    "datePublished": post.data,
    "dateModified": post.data,
    "url": url,
    "mainEntityOfPage": { "@type": "WebPage", "@id": url },
    "author": { "@type": "Organization", "name": "Romagna Short Stay" },
    "publisher": {
      "@type": "Organization",
      "name": "Romagna Short Stay",
      "url": SITE_URL,
    },
  };

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" href="/favicon.ico" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeAttr(description)}" />
    <link rel="canonical" href="${escapeAttr(url)}" />
${renderHreflang(post)}

    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escapeAttr(post.titolo)}" />
    <meta property="og:description" content="${escapeAttr(description)}" />
    <meta property="og:url" content="${escapeAttr(url)}" />
    <meta property="og:site_name" content="Romagna Short Stay" />
    <meta property="article:published_time" content="${dateIso}" />

    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${escapeAttr(post.titolo)}" />
    <meta name="twitter:description" content="${escapeAttr(description)}" />

    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>

    <style>
      :root { --gold:#a0782a; --text:#1a1612; --textMid:#5a5248; --textSoft:#9a9088; --bg:#faf8f4; --border:rgba(160,120,42,0.18); }
      *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
      body{background:var(--bg);color:var(--text);font-family:'DM Sans',Arial,sans-serif;line-height:1.75;-webkit-font-smoothing:antialiased;}
      .wrap{max-width:720px;margin:0 auto;padding:3rem 1.5rem 5rem;}
      .top-nav{font-size:0.78rem;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:2.5rem;display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;}
      .top-nav a{color:var(--gold);text-decoration:none;font-weight:700;}
      .share-btn{background:none;border:1px solid var(--border);color:var(--textMid);font-family:inherit;font-size:0.72rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;padding:0.45rem 1rem;cursor:pointer;}
      .share-btn:hover{border-color:var(--gold);color:var(--gold);}
      .cat{display:inline-block;font-size:0.68rem;letter-spacing:0.16em;color:var(--gold);text-transform:uppercase;border:1px solid var(--border);padding:0.2rem 0.6rem;margin-right:0.75rem;}
      time{font-size:0.75rem;color:var(--textSoft);}
      h1{font-family:Georgia,serif;font-size:clamp(1.7rem,4vw,2.6rem);line-height:1.15;margin:1rem 0;}
      .sommario{font-family:Georgia,serif;font-style:italic;color:var(--gold);font-size:1.05rem;margin-bottom:2rem;padding-bottom:2rem;border-bottom:1px solid var(--border);}
      h2{font-family:Georgia,serif;font-size:1.35rem;margin:2rem 0 0.6rem;}
      p{color:var(--textMid);font-size:0.98rem;margin-bottom:1.1rem;}
      .btn-link{display:inline-block;color:var(--gold);border:1.5px solid var(--gold);padding:0.55rem 1.1rem;font-size:0.78rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;margin:0.25rem 0.5rem 0.25rem 0;}
      .inline-link{color:var(--gold);text-decoration:underline;text-decoration-color:rgba(160,120,42,0.4);text-underline-offset:2px;}
      .inline-link:hover{text-decoration-color:var(--gold);}
      .ig-cta{margin-top:3rem;padding-top:2rem;border-top:1px solid var(--border);text-align:center;}
      .ig-cta p{color:var(--textMid);font-size:0.92rem;margin-bottom:1rem;}
      .ig-cta-icons{display:flex;justify-content:center;gap:1rem;}
      .ig-cta-icons a{display:flex;align-items:center;justify-content:center;width:44px;height:44px;border:1.5px solid var(--gold);border-radius:50%;color:var(--gold);text-decoration:none;transition:background 0.2s;}
      .ig-cta-icons a:hover{background:rgba(160,120,42,0.1);}
      .cc-cta{margin-top:3rem;padding-top:2rem;border-top:1px solid var(--border);}
      .cc-cta p{color:var(--textMid);font-size:0.92rem;line-height:1.8;margin:0;}
      .cc-cta a{color:var(--gold);font-weight:700;text-decoration:none;border-bottom:1px solid var(--gold);}
      .cc-cta a:hover{opacity:0.75;}
      footer{margin-top:3rem;padding-top:2rem;border-top:1px solid var(--border);text-align:center;}
      footer a{color:var(--gold);text-decoration:none;font-size:0.78rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;}
    </style>
    ${GA_TRACKING}
  </head>
  <body>
    <div class="wrap">
      <div class="top-nav">
        <a href="${SITE_URL}/#blog">← Back to Romagna Short Stay</a>
        <button type="button" class="share-btn" id="share-btn">Share ↗</button>
      </div>
      <span class="cat">${escapeHtml(post.categoria)}</span>
      <time datetime="${escapeAttr(post.data)}">${escapeHtml(formatDate(post.data))}</time>
      <h1>${escapeHtml(post.titolo)}</h1>
      <p class="sommario">${escapeHtml(post.sommario)}</p>
${bodyBlocks}
      <div class="cc-cta">
        <p>Want to discover more about the Romagna hills? Read also
          <a href="${CASA_CAVOUR_POST_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(CASA_CAVOUR_POST_ANCHOR)}</a>
          on <a href="${CASA_CAVOUR_URL}" target="_blank" rel="noopener noreferrer">Casa Cavour</a>, the group's holiday home in Bertinoro.</p>
      </div>
      <div class="ig-cta">
        <p>Follow us on Instagram to stay updated with new properties and content about Romagna.</p>
        <div class="ig-cta-icons">
          <a href="${INSTAGRAM_URL}" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg>
          </a>
        </div>
      </div>
      <footer><a href="${SITE_URL}/">Romagna Short Stay. Back to home</a></footer>
    </div>
    <script>
      (function () {
        var btn = document.getElementById("share-btn");
        if (!btn) return;
        var url = ${JSON.stringify(url)};
        var title = ${JSON.stringify(post.titolo)};
        var text = ${JSON.stringify(post.sommario)};
        var defaultLabel = btn.textContent;
        btn.addEventListener("click", async function () {
          // url incluso anche in "text": alcuni client (es. app email) leggono
          // solo il campo text e ignorano url. Nessun campo url separato: alcune
          // app (es. WhatsApp) concatenerebbero text e url mostrando il link due volte.
          var shareData = { title: title, text: text + "\\n\\n" + url };
          if (navigator.share) {
            try { await navigator.share(shareData); } catch (e) {}
            return;
          }
          try {
            await navigator.clipboard.writeText(url);
            btn.textContent = "Link copied ✓";
            setTimeout(function () { btn.textContent = defaultLabel; }, 2000);
          } catch (e) {
            window.prompt("Copy the article link:", url);
          }
        });
      })();
    </script>
  </body>
</html>
`;
}

async function main() {
  const posts = await loadPosts();

  const visibili = posts.filter((p) => p.attivo);

  if (visibili.length === 0) {
    console.warn("generate-blog-pages: nessun articolo attivo trovato, nessuna pagina generata.");
    return;
  }

  const seen = new Map();
  for (const p of visibili) {
    const slug = slugify(p.id);
    if (!slug) {
      throw new Error(`generate-blog-pages: id "${p.id}" produce uno slug vuoto, correggere l'id in posts.jsx.`);
    }
    if (seen.has(slug)) {
      throw new Error(`generate-blog-pages: collisione di slug "${slug}" tra id "${seen.get(slug)}" e "${p.id}". Correggere uno dei due id in posts.jsx.`);
    }
    seen.set(slug, p.id);
    p.slug = slug;
  }

  const idToSlug = new Map(visibili.map((p) => [p.id, p.slug]));

  mkdirSync(OUT_DIR, { recursive: true });

  const attesi = new Set(visibili.map((p) => `${p.slug}.html`));
  for (const f of readdirSync(OUT_DIR)) {
    if (f.endsWith(".html") && !attesi.has(f)) {
      unlinkSync(join(OUT_DIR, f));
    }
  }

  for (const post of visibili) {
    const html = renderPage(post, idToSlug);
    writeFileSync(join(OUT_DIR, `${post.slug}.html`), html, "utf8");
  }

  console.log(`generate-blog-pages: generate ${visibili.length} pagine in public/post/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
