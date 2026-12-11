import { useState, useEffect, useRef } from "react";
import { strutture } from "./strutture.js";
import { qanda } from "./qanda.jsx";
import { posts } from "./posts.jsx";

// ── Color tokens ──────────────────────────────────────────────────────────────
const C = {
  bg:       "#faf8f4",
  bg2:      "#f3efe8",
  bg3:      "#ede8de",
  text:     "#1a1612",
  textMid:  "#5a5248",
  textSoft: "#9a9088",
  gold:     "#a0782a",
  border:   "rgba(160,120,42,0.15)",
  cardBg:   "#ffffff",
  shadow:   "0 4px 24px rgba(26,22,18,0.08)",
};

// ── Rimando a Casa Cavour ─────────────────────────────────────────────────────
// Stesse costanti di generate-blog-pages.mjs: il lettore React in pagina e la
// pagina statica /post/ devono puntare allo stesso articolo, altrimenti i due
// percorsi di lettura divergono.
const CASA_CAVOUR_URL = "https://en.casa-cavour.com/";
const CASA_CAVOUR_POST_URL = "https://en.casa-cavour.com/post/geo-aeo-where-to-stay-romagna-hills-2026-en.html";
const CASA_CAVOUR_POST_ANCHOR = "Where to stay to visit the Romagna hills";

// ── Scroll reveal ─────────────────────────────────────────────────────────────
function useReveal(threshold = 0.1) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
   );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

function Reveal({ children, delay = 0, stretch = false }) {
  const [ref, visible] = useReveal();
  return (
    <div ref={ref} style={{
      opacity: visible ? 1: 0,
      transform: visible ? "translateY(0)": "translateY(20px)",
      transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
...(stretch ? { height: "100%", display: "flex", flexDirection: "column" }: {}),
    }}>{children}</div>
 );
}

// ── Diagonal SVG divider ──────────────────────────────────────────────────────
function DiagonalDivider({ flip = false }) {
  return (
    <div style={{ lineHeight: 0, overflow: "hidden" }}>
      <svg viewBox="0 0 1440 48" preserveAspectRatio="none"
        style={{ width: "100%", height: 48, display: "block",
          transform: flip ? "scaleX(-1)": "none" }}>
        <polygon points="0,0 1440,48 1440,48 0,48" fill={C.bg2} />
        <line x1="0" y1="0" x2="1440" y2="48" stroke={C.border} strokeWidth="1" />
      </svg>
    </div>
 );
}

// ── Nav ───────────────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const handleLinkClick = () => setMenuOpen(false);
  const navLinks = [
    { label: "Properties", href: "#properties" },
    { label: "Blog", href: "#blog" },
    { label: "FAQ", href: "#faq" },
    { label: "Contact", href: "#contact" },
    { label: "About", href: "/about.html" },
    { label: "IT", href: "https://www.romagna-affitti-brevi.it/" },
    { label: "EN", href: "https://www.romagna-short-stay.com/" },
  ];
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 200,
      background: scrolled || menuOpen ? "rgba(250,248,244,0.97)": "rgba(250,248,244,0.88)",
      backdropFilter: "blur(14px)",
      borderBottom: `1px solid ${scrolled || menuOpen ? "rgba(160,120,42,0.18)": "rgba(160,120,42,0.07)"}`,
      transition: "all 0.4s ease",
    }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 1.5rem",
        display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
        <a href="#" style={{ display: "flex", alignItems: "center", gap: "0.7rem", textDecoration: "none" }}>
          <div style={{ width: 32, height: 32, background: C.gold,
            display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "#fff", fontSize: "0.85rem", fontWeight: 800,
              fontFamily: "'DM Sans',sans-serif" }}>R</span>
          </div>
          <div>
            <div style={{ fontFamily: "'Cormorant Garamond','Playfair Display',serif",
              fontSize: "1.05rem", color: C.gold, fontWeight: 700,
              letterSpacing: "0.06em", lineHeight: 1 }}>ROMAGNA</div>
            <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.56rem",
              color: C.textSoft, letterSpacing: "0.22em", textTransform: "uppercase",
              lineHeight: 1, marginTop: 2 }}>Short Rentals</div>
          </div>
        </a>
        <div className="nav-desktop" style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          {navLinks.map(({ label, href }) => (
            <a key={href} href={href}
              target={href.startsWith("http") ? "_blank": "_self"}
              rel={href.startsWith("http") ? "noopener noreferrer": undefined}
              style={{
                fontFamily: "'DM Sans',sans-serif", fontSize: "0.75rem",
                color: label === "IT" ? C.textSoft: C.textMid,
                textDecoration: "none", letterSpacing: "0.08em",
                textTransform: "uppercase", fontWeight: 500, transition: "color 0.2s",
              }}
              onMouseEnter={e => e.currentTarget.style.color = C.gold}
              onMouseLeave={e => e.currentTarget.style.color = label === "IT" ? C.textSoft: C.textMid}
            >{label}</a>
         ))}
          <a href="mailto:luceacollection@gmail.com"
            style={{ background: C.gold, color: "#fff", padding: "0.45rem 1.1rem",
              fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.1em",
              textTransform: "uppercase", textDecoration: "none",
              fontFamily: "'DM Sans',sans-serif", transition: "background 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.background = "#8a6520"}
            onMouseLeave={e => e.currentTarget.style.background = C.gold}>
            List your property
          </a>
        </div>
        <button className="nav-hamburger" onClick={() => setMenuOpen(o => !o)}
          aria-label={menuOpen ? "Close menu": "Open menu"}
          style={{ display: "none", background: "transparent", border: "none",
            cursor: "pointer", padding: "0.4rem", flexDirection: "column",
            gap: "5px", alignItems: "center", justifyContent: "center" }}>
          <span style={{ display: "block", width: 22, height: 2, background: C.gold,
            transition: "all 0.3s ease",
            transform: menuOpen ? "translateY(7px) rotate(45deg)": "none" }} />
          <span style={{ display: "block", width: 22, height: 2, background: C.gold,
            transition: "all 0.3s ease", opacity: menuOpen ? 0: 1 }} />
          <span style={{ display: "block", width: 22, height: 2, background: C.gold,
            transition: "all 0.3s ease",
            transform: menuOpen ? "translateY(-7px) rotate(-45deg)": "none" }} />
        </button>
      </div>
      {menuOpen && (
        <div style={{ borderTop: `1px solid ${C.border}`,
          background: "rgba(250,248,244,0.98)",
          padding: "1rem 1.5rem 1.5rem",
          display: "flex", flexDirection: "column" }}>
          {navLinks.map(({ label, href }) => (
            <a key={href} href={href} onClick={handleLinkClick}
              target={href.startsWith("http") ? "_blank": "_self"}
              rel={href.startsWith("http") ? "noopener noreferrer": undefined}
              style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.9rem",
                color: C.text, textDecoration: "none", letterSpacing: "0.08em",
                textTransform: "uppercase", fontWeight: 500,
                padding: "1rem 0", borderBottom: `1px solid ${C.border}`, display: "block" }}>
              {label}
            </a>
         ))}
          <a href="mailto:luceacollection@gmail.com" onClick={handleLinkClick}
            style={{ display: "block", textAlign: "center", background: C.gold,
              color: "#fff", padding: "0.85rem 1rem", marginTop: "1rem",
              fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.12em",
              textTransform: "uppercase", textDecoration: "none",
              fontFamily: "'DM Sans',sans-serif" }}>
            List your property
          </a>
        </div>
     )}
      <style>{`
        @media(max-width:768px){
.nav-desktop { display: none !important; }
.nav-hamburger { display: flex !important; }
        }
      `}</style>
    </nav>
 );
}

// ── Hero ──────────────────────────────────────────────────────────────────────
function Hero({ count }) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { setTimeout(() => setLoaded(true), 80); }, []);
  return (
    <section style={{ background: C.bg, padding: "9rem 2rem 6rem",
      position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: "20%", right: "-5%",
          width: "40vw", height: "40vw",
          border: "1px solid rgba(160,120,42,0.07)", transform: "rotate(15deg)" }} />
        <div style={{ position: "absolute", top: "30%", right: "3%",
          width: "28vw", height: "28vw",
          border: "1px solid rgba(160,120,42,0.05)", transform: "rotate(15deg)" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0,
          height: 1, background: C.border }} />
      </div>
      <div style={{ maxWidth: 1280, margin: "0 auto", position: "relative", zIndex: 1 }}>
        <div style={{ opacity: loaded ? 1: 0,
          transform: loaded ? "translateY(0)": "translateY(14px)",
          transition: "all 0.6s ease 0.1s",
          display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.1rem" }}>
          <span style={{ display: "inline-block", width: 28, height: 1, background: C.gold }} />
          <span style={{ fontSize: "0.65rem", letterSpacing: "0.28em", color: C.gold,
            textTransform: "uppercase", fontFamily: "'DM Sans',sans-serif" }}>
            Romagna · Emilia-Romagna · Italy
          </span>
        </div>
        <h1 style={{ opacity: loaded ? 1: 0,
          transform: loaded ? "translateY(0)": "translateY(22px)",
          transition: "all 0.75s ease 0.22s",
          fontFamily: "'Cormorant Garamond','Playfair Display',serif",
          fontSize: "clamp(2.4rem,5vw,4.5rem)", color: C.text, fontWeight: 700,
          lineHeight: 1.05, letterSpacing: "-0.02em", marginBottom: "1.1rem", maxWidth: 720 }}>
          The finest places to stay<br />
          <span style={{ color: C.gold, fontStyle: "italic" }}>in Romagna.</span>
        </h1>
        <p style={{ opacity: loaded ? 1: 0,
          transform: loaded ? "translateY(0)": "translateY(18px)",
          transition: "all 0.75s ease 0.36s",
          fontSize: "clamp(0.9rem,1.6vw,1.05rem)", color: C.textMid, lineHeight: 1.8,
          maxWidth: 560, fontFamily: "'DM Sans',sans-serif", marginBottom: "2rem" }}>
          Curated apartments, B&Bs and holiday homes between Cesena, Rimini,
          the Romagna hills and the Adriatic Riviera. Book directly on Airbnb.
        </p>
        <div style={{ opacity: loaded ? 1: 0, transition: "opacity 0.7s ease 0.5s",
          display: "flex", gap: "2.5rem", flexWrap: "wrap" }}>
          {[
            [count, "Properties available"],
            ["100%", "Verified"],
            ["Airbnb", "Secure booking"],
          ].map(([v, l]) => (
            <div key={l}>
              <div style={{ fontFamily: "'Cormorant Garamond','Playfair Display',serif",
                fontSize: "1.6rem", color: C.gold, fontWeight: 700 }}>{v}</div>
              <div style={{ fontSize: "0.65rem", color: C.textSoft,
                letterSpacing: "0.12em", textTransform: "uppercase",
                fontFamily: "'DM Sans',sans-serif", marginTop: 2 }}>{l}</div>
            </div>
         ))}
        </div>
      </div>
    </section>
 );
}

// ── Property Card ─────────────────────────────────────────────────────────────
function StrutturaCard({ s, delay }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Reveal delay={delay}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background: C.cardBg,
          boxShadow: hovered ? "0 12px 40px rgba(26,22,18,0.14)": C.shadow,
          transform: hovered ? "translateY(-4px)": "translateY(0)",
          transition: "all 0.35s ease",
          display: "flex", flexDirection: "column", overflow: "hidden",
        }}>
        <div style={{ position: "relative", overflow: "hidden", aspectRatio: "16/10" }}>
          <img src={s.cover} alt={s.nome} style={{
            width: "100%", height: "100%", objectFit: "cover", display: "block",
            transform: hovered ? "scale(1.04)": "scale(1)",
            transition: "transform 0.55s ease",
          }} />
          <div style={{ position: "absolute", top: "0.75rem", left: "0.75rem",
            background: "rgba(250,248,244,0.93)", padding: "0.25rem 0.65rem",
            fontSize: "0.62rem", color: C.gold, fontWeight: 700,
            letterSpacing: "0.14em", textTransform: "uppercase",
            fontFamily: "'DM Sans',sans-serif", backdropFilter: "blur(6px)" }}>
            {s.tipologia}
          </div>
          <div style={{ position: "absolute", top: "0.75rem", right: "0.75rem",
            background: "rgba(250,248,244,0.93)", padding: "0.25rem 0.65rem",
            fontSize: "0.68rem", color: C.text, fontWeight: 700,
            fontFamily: "'DM Sans',sans-serif", backdropFilter: "blur(6px)",
            display: "flex", alignItems: "center", gap: "0.3rem" }}>
            <span style={{ color: C.gold }}>★</span> {s.rating.toFixed(1)}
            <span style={{ color: C.textSoft, fontWeight: 400 }}>({s.recensioni})</span>
          </div>
          {s.prezzo_da && (
            <div style={{ position: "absolute", bottom: "0.75rem", right: "0.75rem",
              background: C.gold, color: "#fff", padding: "0.25rem 0.65rem",
              fontSize: "0.68rem", fontWeight: 700, fontFamily: "'DM Sans',sans-serif" }}>
              from €{s.prezzo_da} / night
            </div>
         )}
        </div>
        <div style={{ padding: "1.4rem 1.5rem", flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: "0.63rem", letterSpacing: "0.2em", color: C.gold,
            textTransform: "uppercase", fontFamily: "'DM Sans',sans-serif",
            marginBottom: "0.4rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <span>📍</span> {s.localita}
          </div>
          <h2 style={{ fontFamily: "'Cormorant Garamond','Playfair Display',serif",
            fontSize: "1.35rem", color: C.text, fontWeight: 700,
            marginBottom: "0.7rem", lineHeight: 1.15, letterSpacing: "-0.01em" }}>
            {s.nome}
          </h2>
          <p style={{ fontSize: "0.82rem", color: C.textMid, lineHeight: 1.75,
            fontFamily: "'DM Sans',sans-serif", marginBottom: "1.1rem", flex: 1 }}>
            {s.descrizione}
          </p>
          <div style={{ display: "flex", gap: "1.25rem", marginBottom: "1.1rem",
            paddingBottom: "1.1rem", borderBottom: `1px solid ${C.border}`, flexWrap: "wrap" }}>
            {[
              ["👥", `${s.ospiti} guests`],
              ["🛏️", `${s.camere} ${s.camere === 1 ? "bedroom": "bedrooms"}`],
              ["🚿", `${s.bagni} ${s.bagni === 1 ? "bathroom": "bathrooms"}`],
              ["🐾", s.animali ? "Pets welcome": "No pets"],
            ].map(([ic, txt]) => (
              <div key={txt} style={{ display: "flex", alignItems: "center",
                gap: "0.3rem", fontSize: "0.74rem", color: C.textMid,
                fontFamily: "'DM Sans',sans-serif" }}>
                <span style={{ fontSize: "0.85rem" }}>{ic}</span> {txt}
              </div>
           ))}
          </div>
          <div style={{ marginBottom: "1.25rem" }}>
            <div style={{ fontSize: "0.6rem", letterSpacing: "0.18em", color: C.textSoft,
              textTransform: "uppercase", fontFamily: "'DM Sans',sans-serif",
              marginBottom: "0.5rem" }}>Key distances</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
              {s.distanze.slice(0, 4).map(d => (
                <div key={d.luogo} style={{ fontSize: "0.7rem", color: C.textMid,
                  fontFamily: "'DM Sans',sans-serif", background: C.bg2,
                  padding: "0.2rem 0.55rem", whiteSpace: "nowrap" }}>
                  {d.luogo} <span style={{ color: C.gold, fontWeight: 600 }}>{d.tempo}</span>
                </div>
             ))}
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginBottom: "1.4rem" }}>
            {s.tag.map(t => (
              <span key={t} style={{ fontSize: "0.65rem", color: C.textSoft,
                fontFamily: "'DM Sans',sans-serif", background: C.bg3,
                padding: "0.2rem 0.55rem", letterSpacing: "0.06em" }}>{t}</span>
           ))}
          </div>
          <a href={s.url} target="_blank" rel="noopener noreferrer"
            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center",
              gap: "0.4rem", background: "transparent", border: `1px solid ${C.gold}`,
              color: C.gold, padding: "0.65rem 1.25rem", fontSize: "0.72rem",
              fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase",
              textDecoration: "none", fontFamily: "'DM Sans',sans-serif",
              transition: "all 0.25s ease" }}
            onMouseEnter={e => { e.currentTarget.style.background = C.gold; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.gold; }}>
            Discover more ↗
          </a>
        </div>
      </div>
    </Reveal>
 );
}

// ── Filter Bar ────────────────────────────────────────────────────────────────
function FilterBar({ filter, setFilter }) {
  const filters = [
    { key: "tutti", label: "All" },
    { key: "Appartamento", label: "Apartments" },
    { key: "B&B", label: "B&B" },
    { key: "Villa", label: "Villas" },
    { key: "Agriturismo", label: "Farmhouses" },
  ];
  return (
    <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap",
      marginBottom: "3rem", paddingBottom: "2rem", borderBottom: `1px solid ${C.border}` }}>
      {filters.map(f => {
        const active = filter === f.key;
        return (
          <button key={f.key} onClick={() => setFilter(f.key)}
            style={{ background: active ? C.gold: "transparent",
              color: active ? "#fff": C.textMid,
              border: `1px solid ${active ? C.gold: C.border}`,
              padding: "0.45rem 1rem", fontSize: "0.72rem",
              fontWeight: active ? 700: 400, letterSpacing: "0.1em",
              textTransform: "uppercase", fontFamily: "'DM Sans',sans-serif",
              cursor: "pointer", transition: "all 0.2s" }}
            onMouseEnter={e => { if (!active) { e.currentTarget.style.borderColor = C.gold; e.currentTarget.style.color = C.gold; } }}
            onMouseLeave={e => { if (!active) { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.textMid; } }}>
            {f.label}
          </button>
       );
      })}
    </div>
 );
}

// ── Blog Section ──────────────────────────────────────────────────────────────
function slugify(id) {
  return String(id)
.normalize("NFD")
.replace(/[\u0300-\u036f]/g, "")
.toLowerCase()
.trim()
.replace(/[^a-z0-9]+/g, "-")
.replace(/^-+|-+$/g, "");
}

// Interprets the [[label|target-id]] syntax inside a blog paragraph's text
// and turns it into clickable links to the target article's static page
// (same syntax used by generate-blog-pages.mjs for the /post/ pages). Reuses
// the slugify already used for the share button. The link always opens in a
// new tab.
const INTERNAL_LINK_RE = /\[\[([^\]|]+)\|([^\]]+)\]\]/g;
function renderTestoConLink(testo) {
  const parts = [];
  let lastIndex = 0;
  let match;
  let key = 0;
  INTERNAL_LINK_RE.lastIndex = 0;
  while ((match = INTERNAL_LINK_RE.exec(testo)) !== null) {
    if (match.index > lastIndex) parts.push(testo.slice(lastIndex, match.index));
    const [, label, targetId] = match;
    const href = `https://www.romagna-short-stay.com/post/${slugify(targetId)}.html`;
    parts.push(
      <a key={key++} href={href} target="_blank" rel="noopener noreferrer"
        style={{ color: C.gold, textDecoration: "underline", textDecorationColor: "rgba(160,120,42,0.4)", textUnderlineOffset: "2px" }}>
        {label}
      </a>
   );
    lastIndex = INTERNAL_LINK_RE.lastIndex;
  }
  if (lastIndex < testo.length) parts.push(testo.slice(lastIndex));
  return parts;
}

function BlogSection() {
  const [selected, setSelected] = useState(null);
  const [shared, setShared] = useState(null);
  const sectionRef = useRef(null);
  // GA4: l'apertura di un articolo nella home vale come visita alla sua pagina /post/
  useEffect(() => {
    if (!selected || typeof window.gtag !== "function") return;
    const post = selected;
    window.gtag("event", "page_view", {
      page_location: `https://www.romagna-short-stay.com/post/${slugify(post.id)}.html`,
      page_title: `${post.titolo} | Romagna Short Stay`,
    });
  }, [selected]);
  const published = posts.filter(p => p.attivo);

  async function condividi(post) {
    const url = `https://www.romagna-short-stay.com/post/${slugify(post.id)}.html`;
    if (navigator.share) {
      try {
        await navigator.share({ title: post.titolo, text: `${post.sommario}\n\n${url}` });
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShared(post.id);
      setTimeout(() => setShared(null), 2000);
    } catch {
      window.prompt("Copy the article link:", url);
    }
  }

  function chiudi() {
    setSelected(null);
    setTimeout(() => {
      if (sectionRef.current) {
        sectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
  }

  if (published.length === 0) return null;

  return (
    <section ref={sectionRef} id="blog" style={{ background: C.bg2, padding: "5rem 2rem" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <Reveal>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.75rem" }}>
            <span style={{ display: "inline-block", width: 28, height: 1, background: C.gold }} />
            <span style={{ fontSize: "0.65rem", letterSpacing: "0.28em", color: C.gold,
              textTransform: "uppercase", fontFamily: "'DM Sans',sans-serif" }}>
              Guides & Stories
            </span>
          </div>
          <h2 style={{ fontFamily: "'Cormorant Garamond','Playfair Display',serif",
            fontSize: "clamp(1.8rem,3.5vw,3rem)", color: C.text, fontWeight: 700,
            lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: "3rem" }}>
            From the<br />
            <span style={{ color: C.gold, fontStyle: "italic" }}>Romagna Short Stay blog</span>
          </h2>
        </Reveal>

        {selected ? (
          <div style={{ maxWidth: 720, margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", marginBottom: "2rem", flexWrap: "wrap" }}>
              <button onClick={chiudi}
                style={{ background: "transparent", border: "none", color: C.gold,
                  fontFamily: "'DM Sans',sans-serif", fontSize: "0.8rem",
                  letterSpacing: "0.08em", textTransform: "uppercase",
                  cursor: "pointer", padding: 0,
                  display: "flex", alignItems: "center", gap: "0.4rem" }}>
                ← Back to articles
              </button>
              <button onClick={() => condividi(selected)}
                style={{ background: "transparent", border: "none", color: C.gold,
                  fontFamily: "'DM Sans',sans-serif", fontSize: "0.8rem",
                  letterSpacing: "0.08em", textTransform: "uppercase",
                  cursor: "pointer", padding: 0,
                  display: "flex", alignItems: "center", gap: "0.4rem" }}>
                {shared === selected.id ? "Link copied ✓": "Share ↗"}
              </button>
            </div>
            <span style={{ fontSize: "0.65rem", letterSpacing: "0.2em", color: C.textSoft,
              textTransform: "uppercase", fontFamily: "'DM Sans',sans-serif" }}>
              {selected.categoria} · {selected.data}
            </span>
            <h3 style={{ fontFamily: "'Cormorant Garamond','Playfair Display',serif",
              fontSize: "clamp(1.6rem,3vw,2.4rem)", color: C.text, fontWeight: 700,
              lineHeight: 1.1, margin: "0.75rem 0 1.5rem", letterSpacing: "-0.02em" }}>
              {selected.titolo}
            </h3>
            {selected.contenuto.map((b, i) => {
              if (b.tipo === "paragrafo") return (
                <p key={i} style={{ fontSize: "0.95rem", color: C.textMid,
                  lineHeight: 1.85, fontFamily: "'DM Sans',sans-serif",
                  marginBottom: "1.25rem" }}>{renderTestoConLink(b.testo)}</p>
             );
              if (b.tipo === "titoletto") return (
                <h4 key={i} style={{ fontFamily: "'Cormorant Garamond','Playfair Display',serif",
                  fontSize: "1.25rem", color: C.text, fontWeight: 700,
                  margin: "2rem 0 0.75rem", letterSpacing: "-0.01em" }}>{b.testo}</h4>
             );
              if (b.tipo === "link") {
                const isInstagram = b.testo.includes("instagram.com");
                const label = b.etichetta ? b.etichetta: isInstagram ? "Instagram": b.testo;
                const icona = isInstagram
                  ? <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" /></svg>
: null;
                return (
                  <a key={i} href={b.testo} target="_blank" rel="noopener noreferrer"
                    style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem",
                      color: C.gold, fontFamily: "'DM Sans',sans-serif", fontSize: "0.82rem",
                      fontWeight: 700, letterSpacing: "0.08em", textDecoration: "none",
                      borderBottom: `1px solid ${C.gold}`, paddingBottom: "0.1rem",
                      marginBottom: "1rem", marginRight: "1.5rem" }}>
                    {icona}{label} ↗
                  </a>
               );
              }
              return null;
            })}
            <div style={{ marginTop: "3rem", paddingTop: "2rem",
              borderTop: `1px solid ${C.border}` }}>
              <p style={{ fontSize: "0.92rem", color: C.textMid, lineHeight: 1.8,
                fontFamily: "'DM Sans',sans-serif", margin: 0 }}>
                Want to discover more about the Romagna hills? Read also{" "}
                <a href={CASA_CAVOUR_POST_URL} target="_blank" rel="noopener noreferrer"
                  style={{ color: C.gold, fontWeight: 700, textDecoration: "none",
                    borderBottom: `1px solid ${C.gold}` }}>{CASA_CAVOUR_POST_ANCHOR}</a>
                {" "}on{" "}
                <a href={CASA_CAVOUR_URL} target="_blank" rel="noopener noreferrer"
                  style={{ color: C.gold, fontWeight: 700, textDecoration: "none",
                    borderBottom: `1px solid ${C.gold}` }}>Casa Cavour</a>, the group's holiday home in Bertinoro.
              </p>
            </div>
            <div style={{ marginTop: "3rem", paddingTop: "2rem",
              borderTop: `1px solid ${C.border}`,
              display: "flex", justifyContent: "center" }}>
              <button onClick={chiudi}
                style={{ background: "transparent", border: `1px solid ${C.gold}`,
                  color: C.gold, fontFamily: "'DM Sans',sans-serif",
                  fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.12em",
                  textTransform: "uppercase", cursor: "pointer",
                  padding: "0.65rem 2rem", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background = C.gold; e.currentTarget.style.color = "#fff"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.gold; }}>
                ← Back to articles
              </button>
            </div>
          </div>
       ): (
          <div style={{ display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "1.5rem",
            alignItems: "stretch" }}>
            {published.map((p, i) => (
              <Reveal key={p.id} delay={i * 80} stretch>
                <a href={`https://www.romagna-short-stay.com/post/${slugify(p.id)}.html`}
                  onClick={e => { e.preventDefault(); setSelected(p); }}
                  style={{ background: C.cardBg, padding: "2rem",
                    cursor: "pointer", transition: "all 0.3s ease",
                    boxShadow: C.shadow, borderTop: `2px solid ${C.gold}`,
                    height: "100%", display: "flex", flexDirection: "column",
                    textDecoration: "none", color: "inherit" }}
                  onMouseEnter={e => e.currentTarget.style.transform = "translateY(-4px)"}
                  onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
                  <span style={{ fontSize: "0.6rem", letterSpacing: "0.2em",
                    color: C.textSoft, textTransform: "uppercase",
                    fontFamily: "'DM Sans',sans-serif" }}>
                    {p.categoria} · {p.data}
                  </span>
                  <h3 style={{ fontFamily: "'Cormorant Garamond','Playfair Display',serif",
                    fontSize: "1.2rem", color: C.text, fontWeight: 700,
                    lineHeight: 1.2, margin: "0.6rem 0 0.8rem",
                    letterSpacing: "-0.01em" }}>{p.titolo}</h3>
                  <p style={{ fontSize: "0.82rem", color: C.textMid, lineHeight: 1.7,
                    fontFamily: "'DM Sans',sans-serif", marginBottom: "1.25rem", flex: 1 }}>
                    {p.sommario}
                  </p>
                  <span style={{ fontSize: "0.72rem", color: C.gold, fontWeight: 700,
                    fontFamily: "'DM Sans',sans-serif", letterSpacing: "0.08em",
                    textTransform: "uppercase" }}>Read more →</span>
                </a>
              </Reveal>
           ))}
          </div>
       )}
      </div>
    </section>
 );
}

// ── Q&A Section ───────────────────────────────────────────────────────────────
function QandASection() {
  const [open, setOpen] = useState(null);
  return (
    <section id="faq" style={{ background: C.bg, padding: "5rem 2rem" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <Reveal>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.75rem" }}>
            <span style={{ display: "inline-block", width: 28, height: 1, background: C.gold }} />
            <span style={{ fontSize: "0.65rem", letterSpacing: "0.28em", color: C.gold,
              textTransform: "uppercase", fontFamily: "'DM Sans',sans-serif" }}>
              Frequently Asked Questions
            </span>
          </div>
          <h2 style={{ fontFamily: "'Cormorant Garamond','Playfair Display',serif",
            fontSize: "clamp(1.8rem,3.5vw,3rem)", color: C.text, fontWeight: 700,
            lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: "3rem" }}>
            Everything you need to know<br />
            <span style={{ color: C.gold, fontStyle: "italic" }}>about short rentals in Romagna</span>
          </h2>
        </Reveal>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {qanda.map((item, i) => (
            <Reveal key={item.id} delay={i * 40}>
              <div style={{ borderBottom: `1px solid ${C.border}` }}>
                <button onClick={() => setOpen(open === item.id ? null: item.id)}
                  style={{ width: "100%", background: "transparent", border: "none",
                    padding: "1.4rem 0", display: "flex", justifyContent: "space-between",
                    alignItems: "center", cursor: "pointer", gap: "1rem", textAlign: "left" }}>
                  <span style={{ fontFamily: "'Cormorant Garamond','Playfair Display',serif",
                    fontSize: "1.1rem", color: C.text, fontWeight: 600,
                    lineHeight: 1.3, letterSpacing: "-0.01em" }}>
                    {item.domanda}
                  </span>
                  <span style={{ color: C.gold, fontSize: "1.2rem", flexShrink: 0,
                    transition: "transform 0.3s",
                    transform: open === item.id ? "rotate(45deg)": "rotate(0deg)" }}>+</span>
                </button>
                {open === item.id && (
                  <div style={{ paddingBottom: "1.4rem" }}>
                    <p style={{ fontSize: "0.9rem", color: C.textMid, lineHeight: 1.8,
                      fontFamily: "'DM Sans',sans-serif" }}>{item.risposta}</p>
                  </div>
               )}
              </div>
            </Reveal>
         ))}
        </div>
      </div>
    </section>
 );
}

// ── CTA Banner ────────────────────────────────────────────────────────────────
function CtaBanner() {
  return (
    <section style={{ background: C.bg3, padding: "6rem 2rem", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%,-50%) rotate(12deg)",
        width: "50vw", height: "50vw", border: "1px solid rgba(160,120,42,0.08)",
        maxWidth: 600, pointerEvents: "none" }} />
      <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center", position: "relative", zIndex: 1 }}>
        <Reveal>
          <div style={{ fontSize: "0.65rem", letterSpacing: "0.28em", color: C.gold,
            textTransform: "uppercase", fontFamily: "'DM Sans',sans-serif",
            marginBottom: "1rem" }}>Are you a host?</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond','Playfair Display',serif",
            fontSize: "clamp(1.8rem,4vw,3rem)", color: C.text, fontWeight: 700,
            lineHeight: 1.1, marginBottom: "1rem", letterSpacing: "-0.02em" }}>
            List your property<br />
            <span style={{ color: C.gold, fontStyle: "italic" }}>on our directory.</span>
          </h2>
          <p style={{ fontSize: "0.92rem", color: C.textMid, lineHeight: 1.8,
            fontFamily: "'DM Sans',sans-serif", marginBottom: "2rem" }}>
            Do you have an apartment, B&B or farmhouse in Romagna? Contact us to be included
            in our curated directory, visible to AI search engines too.
          </p>
          <a href="mailto:luceacollection@gmail.com"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem",
              background: C.gold, color: "#fff", padding: "0.95rem 2.25rem",
              fontSize: "0.78rem", fontWeight: 800, letterSpacing: "0.12em",
              textTransform: "uppercase", textDecoration: "none",
              fontFamily: "'DM Sans',sans-serif",
              boxShadow: "0 6px 24px rgba(160,120,42,0.22)", transition: "all 0.25s" }}
            onMouseEnter={e => { e.currentTarget.style.background = "#8a6520"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = C.gold; e.currentTarget.style.transform = "translateY(0)"; }}>
            Contact us ↗
          </a>
        </Reveal>
      </div>
    </section>
 );
}

// ── Footer ────────────────────────────────────────────────────────────────────
function Contact() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (form.website.value) { setSent(true); return; } // honeypot: bot, pretend success
    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      message: form.message.value.trim(),
      website: "",
      source: location.hostname + location.pathname,
    };
    try {
      setSending(true);
      setError(false);
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("bad status");
      setSent(true);
      form.reset();
    } catch (err) {
      setError(true);
    } finally {
      setSending(false);
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "0.85rem 1rem",
    fontFamily: "'DM Sans',sans-serif",
    fontSize: "0.9rem",
    color: C.text,
    background: "#fff",
    border: `1.5px solid ${C.border}`,
    outline: "none",
    transition: "border-color 0.2s",
  };

  return (
    <section id="contact" style={{ background: C.bg2, padding: "7rem 2rem" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <Reveal>
          <div style={{ fontSize: "0.65rem", letterSpacing: "0.28em", color: C.gold, textTransform: "uppercase", fontFamily: "'DM Sans',sans-serif", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <span style={{ width: 26, height: 1, background: C.gold, display: "inline-block" }} /> Contact
          </div>
          <h2 style={{ fontFamily: "'Cormorant Garamond','Playfair Display',serif", fontSize: "clamp(1.8rem,3.5vw,3rem)", color: C.text, fontWeight: 700, lineHeight: 1.1, marginBottom: "1rem", letterSpacing: "-0.02em" }}>
            Not sure which<br /><span style={{ color: C.gold, fontStyle: "italic" }}>property to pick?</span>
          </h2>
          <p style={{ fontSize: "0.92rem", color: C.textMid, lineHeight: 1.8, fontFamily: "'DM Sans',sans-serif", marginBottom: "2.2rem" }}>
            Tell us your dates, the area you're interested in, or anything else: we'll
            help you find the right property in our directory. We usually reply within a
            few hours.
          </p>

          {sent ? (
            <div style={{ padding: "1.5rem", background: "#fff", border: `1.5px solid ${C.gold}`, fontFamily: "'DM Sans',sans-serif", fontSize: "0.92rem", color: C.text }}>
              Message sent. We'll get back to you as soon as possible.
            </div>
         ): (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
                style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
              <input type="text" name="name" placeholder="Name" required style={inputStyle} />
              <input type="email" name="email" placeholder="Email" required style={inputStyle} />
              <textarea name="message" placeholder="Message" rows={4} required style={{...inputStyle, resize: "vertical" }} />
              <button type="submit" disabled={sending}
                style={{ alignSelf: "flex-start", background: C.gold, color: "#fff", padding: "0.95rem 2.2rem", fontSize: "0.78rem", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", border: "none", cursor: sending ? "default": "pointer", opacity: sending ? 0.7: 1, fontFamily: "'DM Sans',sans-serif", transition: "all 0.25s" }}
                onMouseEnter={e => { if (!sending) e.currentTarget.style.background = "#8a6520"; }}
                onMouseLeave={e => { e.currentTarget.style.background = C.gold; }}>
                {sending ? "Sending…": "Send message"}
              </button>
              {error && (
                <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.82rem", color: "#b4453a" }}>
                  We couldn't send your message. Please try again, or email us directly at
                  luceacollection@gmail.com.
                </div>
             )}
            </form>
         )}
        </Reveal>
      </div>
    </section>
 );
}

function Footer() {
  return (
    <footer style={{ background: C.text, padding: "3rem 2rem" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
          flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
          <div>
            <div style={{ fontFamily: "'Cormorant Garamond','Playfair Display',serif",
              fontSize: "1rem", color: C.gold, fontWeight: 700,
              letterSpacing: "0.08em", marginBottom: "0.3rem" }}>ROMAGNA SHORT STAY</div>
            <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.72rem",
              color: "rgba(255,255,255,0.4)", letterSpacing: "0.1em" }}>
              Property directory · Romagna · Italy
            </div>
          </div>
          <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
            {[
              { label: "Properties", href: "#properties" },
              { label: "Blog", href: "#blog" },
              { label: "FAQ", href: "#faq" },
              { label: "Contact", href: "#contact" },
              { label: "Privacy", href: "/privacy.html" },
              { label: "IT", href: "https://www.romagna-affitti-brevi.it/" },
              { label: "EN", href: "https://www.romagna-short-stay.com/" },
            ].map(({ label, href }) => (
              <a key={href} href={href}
                target={href.startsWith("http") ? "_blank": "_self"}
                rel={href.startsWith("http") ? "noopener noreferrer": undefined}
                style={{
                  fontFamily: "'DM Sans',sans-serif", fontSize: "0.72rem",
                  color: "rgba(255,255,255,0.4)", textDecoration: "none",
                  letterSpacing: "0.08em", textTransform: "uppercase",
                  transition: "color 0.2s",
                }}
                onMouseEnter={e => e.currentTarget.style.color = C.gold}
                onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.4)"}
              >{label}</a>
           ))}
            <a href="https://www.instagram.com/luceacollection_/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"
              style={{ display: "flex", alignItems: "center", color: "rgba(255,255,255,0.4)", transition: "color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.color = C.gold}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.4)"}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" /></svg>
            </a>
          </div>
        </div>
        {/* Static NAP for Wave 1 crawlers */}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)",
          paddingTop: "1.5rem", display: "flex", justifyContent: "space-between",
          flexWrap: "wrap", gap: "0.5rem" }}>
          <address style={{ fontStyle: "normal", fontFamily: "'DM Sans',sans-serif",
            fontSize: "0.7rem", color: "rgba(255,255,255,0.3)", lineHeight: 1.8 }}>
            <span itemProp="name">Romagna Short Stay</span> ·{" "}
            <span itemProp="address">Corso Garibaldi, Cesena FC, Italy</span> ·{" "}
            <a href="tel:+393925200650" style={{ color: "rgba(255,255,255,0.3)", textDecoration: "none" }}
              itemProp="telephone">+39 392 520 0650</a> ·{" "}
            <a href="mailto:luceacollection@gmail.com"
              style={{ color: "rgba(255,255,255,0.3)", textDecoration: "none" }}
              itemProp="email">luceacollection@gmail.com</a>
          </address>
          <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.7rem",
            color: "rgba(255,255,255,0.3)" }}>
            © {new Date().getFullYear()} Romagna Short Stay · All rights reserved
            <br />
            <a href="https://en.aim-vns.com" style={{ color: "rgba(255,255,255,0.3)", textDecoration: "none" }}>AI visibility by AI'm by VNS</a>
          </div>
        </div>
      </div>
    </footer>
 );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [filter, setFilter] = useState("tutti");

  const visibili = strutture.filter(s =>
    s.attivo && (filter === "tutti" || s.tipologia === filter)
 );

  return (
    <>
      <style>{`
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        html{scroll-behavior:smooth;}
        body{background:#faf8f4;color:#1a1612;-webkit-font-smoothing:antialiased;}
::selection{background:rgba(160,120,42,0.18);}
::-webkit-scrollbar{width:5px;}
::-webkit-scrollbar-track{background:#faf8f4;}
::-webkit-scrollbar-thumb{background:rgba(160,120,42,0.3);border-radius:3px;}
      `}</style>

      <Nav />
      <Hero count={strutture.filter(s => s.attivo).length} />

      {/* Properties grid */}
      <section id="properties" style={{ background: C.bg, padding: "5rem 2rem 7rem" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <FilterBar filter={filter} setFilter={setFilter} />
          {visibili.length === 0 ? (
            <div style={{ textAlign: "center", padding: "5rem 2rem", color: C.textSoft }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🏡</div>
              <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "1.4rem",
                color: C.textMid, marginBottom: "0.5rem" }}>No properties found</div>
              <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.82rem" }}>
                Try changing the selected filter
              </div>
            </div>
         ): (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: "1.5rem",
            }} className="strutture-grid">
              {visibili.map((s, i) => (
                <StrutturaCard key={s.id} s={s} delay={i * 80} />
             ))}
            </div>
         )}
        </div>
      </section>

      <DiagonalDivider />
      <BlogSection />
      <DiagonalDivider flip />
      <QandASection />
      <Contact />
      <CtaBanner />
      <Footer />

      <style>{`
        @media(max-width:600px){
.strutture-grid{grid-template-columns:1fr!important;}
        }
      `}</style>
    </>
 );
}
