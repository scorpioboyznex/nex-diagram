"use client";
import { useEffect, useMemo, useRef, useState } from "react";
// @ts-ignore plain mjs core
import { TEMPLATES, templateState, parseMermaid, contrast, toSVG, toHTML, toDrawio, nextId } from "../lib/diagram.mjs";

type NodeT = { id: string; label: string; sub: string; x: number; y: number };
type EdgeT = { id: string; from: string; to: string; label: string };
type State = { nodes: NodeT[]; edges: EdgeT[] };
const NW = 176, NH = 68;

function download(name: string, content: string | Blob, type = "text/plain") {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
/** Auto-fit viewBox from node bbox — recomputed only when fitKey changes
    (load / template / import), never while dragging (ensemble ronde 1). */
function fitViewBox(nodes: NodeT[], pad = 36) {
  if (!nodes.length) return { x: 0, y: 0, w: 1100, h: 700 };
  const minX = Math.min(...nodes.map(n => n.x)) - pad;
  const minY = Math.min(...nodes.map(n => n.y)) - pad;
  const maxX = Math.max(...nodes.map(n => n.x + NW)) + pad;
  const maxY = Math.max(...nodes.map(n => n.y + NH)) + pad;
  const w = maxX - minX, h = maxY - minY;
  return { x: minX - (w - (maxX - minX)) / 2, y: minY - (h - (maxY - minY)) / 2, w, h };
}

function Diagram({ state, accent, sel, setSel, onMove, onEdit, fitKey, labelledBy }: {
  state: State; accent: string; sel: string | null; setSel: (s: string | null) => void;
  onMove: (id: string, x: number, y: number) => void; onEdit: (id: string) => void;
  fitKey: number; labelledBy: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const vb = useMemo(() => fitViewBox(state.nodes), [fitKey]);
  const byId = Object.fromEntries(state.nodes.map(n => [n.id, n]));
  function pos(e: React.PointerEvent) {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: vb.x + (e.clientX - r.left) * (vb.w / r.width), y: vb.y + (e.clientY - r.top) * (vb.h / r.height) };
  }
  return (
    <svg ref={svgRef} viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} role="application" aria-labelledby={labelledBy}
      onPointerMove={e => { if (!drag.current) return; const p = pos(e); onMove(drag.current.id, p.x - drag.current.dx, p.y - drag.current.dy); }}
      onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; }}>
      <defs>
        <marker id="arr" markerWidth="11" markerHeight="11" refX="8" refY="4" orient="auto"><path d="M0,0 L9,4 L0,8 Z" fill="rgba(236,231,220,.75)" /></marker>
        <marker id="arr-acc" markerWidth="11" markerHeight="11" refX="8" refY="4" orient="auto"><path d="M0,0 L9,4 L0,8 Z" fill={accent} /></marker>
      </defs>
      {state.edges.map(e => { const a = byId[e.from], b = byId[e.to]; if (!a || !b) return null;
        const hot = sel === e.from || sel === e.to;
        return <line key={e.id} x1={a.x + NW / 2} y1={a.y + NH / 2} x2={b.x + NW / 2} y2={b.y + NH / 2}
          stroke={hot ? accent : "rgba(236,231,220,.38)"} strokeWidth={hot ? 2 : 1.5} markerEnd={hot ? "url(#arr-acc)" : "url(#arr)"} />; })}
      {state.nodes.map((n, i) => (
        <g key={n.id} className="node" tabIndex={0} role="button"
          aria-label={`Node ${n.label}${n.sub ? ", " + n.sub : ""}. Enter to edit, arrow keys to move.`}
          onPointerDown={e => { const p = pos(e); drag.current = { id: n.id, dx: p.x - n.x, dy: p.y - n.y }; setSel(n.id); }}
          onDoubleClick={() => onEdit(n.id)}
          onKeyDown={e => {
            const step = e.shiftKey ? 20 : 5;
            if (e.key === "Enter") { e.preventDefault(); onEdit(n.id); }
            if (e.key.startsWith("Arrow")) { e.preventDefault();
              onMove(n.id, n.x + (e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0),
                          n.y + (e.key === "ArrowDown" ? step : e.key === "ArrowUp" ? -step : 0)); }
            if (e.key === "Escape") setSel(null);
          }}>
          <rect className="card" x={n.x} y={n.y} width={NW} height={NH} rx={4}
            fill="var(--card)" stroke={sel === n.id ? accent : "rgba(236,231,220,.34)"} strokeWidth={sel === n.id ? 2.5 : 1.25}
            style={sel === n.id ? { filter: `drop-shadow(0 0 14px ${accent}66)` } : undefined} />
          <text x={n.x + 14} y={n.y + 22} fill="var(--ink-faint)" fontSize={10} fontWeight={700} letterSpacing={2}>{String(i + 1).padStart(2, "0")}</text>
          <text x={n.x + NW / 2} y={n.y + (n.sub ? 38 : 43)} fill="var(--ink)" fontSize={19} fontFamily="var(--serif)" fontWeight={600} textAnchor="middle">{n.label}</text>
          {n.sub ? <text x={n.x + NW / 2} y={n.y + 57} fill="var(--ink-dim)" fontSize={10.5} letterSpacing={1.6} textAnchor="middle">{n.sub.toUpperCase()}</text> : null}
        </g>
      ))}
    </svg>
  );
}

const HERO_STATE: State = {
  nodes: [
    { id: "h1", label: "AI draft", sub: "diagram-design", x: 30, y: 40 },
    { id: "h2", label: "Your hand", sub: "drag · edit", x: 360, y: 210 },
    { id: "h3", label: "Ship it", sub: "PNG · SVG · drawio", x: 70, y: 390 },
  ],
  edges: [ { id: "he1", from: "h1", to: "h2", label: "" }, { id: "he2", from: "h2", to: "h3", label: "" } ],
};

export default function Page() {
  const [state, setState] = useState<State>(() => templateState(TEMPLATES[0]));
  const [hero, setHero] = useState<State>(HERO_STATE);
  const [heroSel, setHeroSel] = useState<string | null>(null);
  const [accent, setAccent] = useState("#00c8ff");
  const [sel, setSel] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [activeTpl, setActiveTpl] = useState<string>(TEMPLATES[0].id);
  const [fitKey, setFitKey] = useState(0);
  const [mermaid, setMermaid] = useState("graph TD\n  A[User] --> B[App]\n  B --> C[API]\n  C --> D[(Database)]");
  const [motion, setMotion] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nex-diagram-state");
      if (saved) { setState(JSON.parse(saved)); setFitKey(k => k + 1); }
      const m = localStorage.getItem("nex-diagram-motion");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setMotion(m === null ? !reduced : m === "on");
    } catch {}
  }, []);
  useEffect(() => { try { localStorage.setItem("nex-diagram-state", JSON.stringify(state)); } catch {} }, [state]);
  useEffect(() => {
    document.body.classList.toggle("motion-on", motion);
    try { localStorage.setItem("nex-diagram-motion", motion ? "on" : "off"); } catch {}
  }, [motion]);

  const byId = Object.fromEntries(state.nodes.map(n => [n.id, n]));
  const ratio = contrast(accent, "#0b0e14");
  const selNode = sel ? byId[sel] : null;
  const move = (set: typeof setState) => (id: string, x: number, y: number) =>
    set(s => ({ ...s, nodes: s.nodes.map(n => n.id === id ? { ...n, x, y } : n) }));

  function addNode() {
    const id = nextId("n");
    setState(s => ({ ...s, nodes: [...s.nodes, { id, label: "New node", sub: "", x: 140 + (s.nodes.length % 4) * 70, y: 140 + (s.nodes.length % 3) * 70 }] }));
    setSel(id);
  }
  function connect() {
    if (!sel) return;
    const others = state.nodes.filter(n => n.id !== sel);
    if (!others.length) return;
    setState(s => ({ ...s, edges: [...s.edges, { id: nextId("e"), from: sel, to: others[others.length - 1].id, label: "" }] }));
  }
  function exportPNG() {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = 2200; c.height = 1400;
      c.getContext("2d")!.drawImage(img, 0, 0, 2200, 1400);
      c.toBlob(b => b && download("nex-diagram.png", b), "image/png");
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(toSVG(state, accent));
  }

  return (
    <main>
      <a className="skip" href="#editor">Skip to editor</a>
      <header className="masthead">
        <div className="wordmark">nex<b>—</b>diagram</div>
        <div className="eyebrow" aria-hidden>Scorpio Boyz Nex · Silent. Loyal. Next.</div>
        <button className="motion-btn" onClick={() => setMotion(m => !m)} aria-pressed={motion}>{motion ? "Pause motion" : "Resume motion"}</button>
      </header>

      {/* Babak 1 — sampul */}
      <section className="hero" aria-label="Introduction">
        <div className="hero-copy">
          <p className="eyebrow rise">The missing editor for AI diagrams</p>
          <h1 className="rise-2">AI drafts the diagram.<br />You <em>drag</em> it into shape.</h1>
          <p className="hero-sub rise-3">Your AI makes a beautiful diagram — then freezes it. One wrong label and you regenerate everything. <b>nex-diagram unfreezes it:</b> drag the nodes, edit the words, set your brand, export anywhere. Free, open source, entirely in your browser.</p>
          <div className="cta-row rise-3">
            <a className="cta-primary" href="#editor">Open the editor ↓</a>
            <a className="cta-ghost" href="https://github.com/scorpioboyznex/nex-diagram">GitHub ↗</a>
          </div>
          <div className="fact-row rise-3" aria-label="Facts">
            <span><b>Free</b> · MIT</span><span><b>No</b> upload</span><span><b>No</b> account</span><span>Export <b>PNG SVG HTML drawio</b></span>
          </div>
        </div>
        <div className="hero-stage graphpaper">
          <span id="hero-diagram-label" className="sr-only">Live example diagram — drag the nodes</span>
          <Diagram state={hero} accent={accent} sel={heroSel} setSel={setHeroSel}
            onMove={move(setHero)} onEdit={() => document.getElementById("editor")?.scrollIntoView({ behavior: motion ? "smooth" : "auto" })}
            fitKey={0} labelledBy="hero-diagram-label" />
          <p className="stage-caption"><b>Live —</b> drag a node. That is the whole product.</p>
        </div>
      </section>

      {/* Babak 2 — meja redaksi */}
      <section className="desk" id="editor" aria-label="Diagram editor">
        <div className="desk-head">
          <h2>The <em>desk.</em></h2>
          <p className="eyebrow">10 templates · Mermaid in · 4 formats out</p>
        </div>
        <div className="desk-grid">
          <nav className="rail" aria-label="Templates">
            <h3>Templates</h3>
            {TEMPLATES.map((t: any, i: number) => (
              <button key={t.id} className={"tpl" + (activeTpl === t.id ? " active" : "")} aria-pressed={activeTpl === t.id}
                onClick={() => { setState(templateState(t)); setSel(null); setActiveTpl(t.id); setFitKey(k => k + 1); }}>
                <span className="no">{String(i + 1).padStart(2, "0")}</span><span className="nm">{t.name}</span>
              </button>
            ))}
          </nav>
          <div>
            <div className="canvas-wrap graphpaper">
              <span id="canvas-label" className="sr-only">Diagram canvas. Tab to a node, Enter edits, arrow keys move.</span>
              <Diagram state={state} accent={accent} sel={sel} setSel={setSel}
                onMove={move(setState)} onEdit={setEditing} fitKey={fitKey} labelledBy="canvas-label" />
              <p className="canvas-foot"><b>Drag</b> nodes · <b>double-click / Enter</b> edits · <b>arrows</b> move · autosaves locally</p>
            </div>
            <ul className="sr-only" aria-label="Diagram outline">
              {state.nodes.map(n => <li key={n.id}>{n.label}{n.sub ? ` — ${n.sub}` : ""}</li>)}
            </ul>
            {editing && byId[editing] ? (
              <div className="edit-bar">
                <input className="input" aria-label="Node label" autoFocus value={byId[editing].label}
                  onChange={e => setState(s => ({ ...s, nodes: s.nodes.map(n => n.id === editing ? { ...n, label: e.target.value } : n) }))}
                  onKeyDown={e => { if (e.key === "Enter" || e.key === "Escape") setEditing(null); }} />
                <input className="input" aria-label="Node sublabel" value={byId[editing].sub} placeholder="Sublabel"
                  onChange={e => setState(s => ({ ...s, nodes: s.nodes.map(n => n.id === editing ? { ...n, sub: e.target.value } : n) }))} />
                <button className="btn" onClick={() => setEditing(null)}>Done</button>
              </div>
            ) : null}
            <div className="action-bar" aria-label="Edit and export">
              <button className="btn" onClick={addNode}>+ Add node</button>
              <button className="btn" onClick={connect} disabled={!sel}>Connect → last node</button>
              <button className="btn btn-danger" disabled={!sel}
                onClick={() => { setState(s => ({ nodes: s.nodes.filter(n => n.id !== sel), edges: s.edges.filter(e => e.from !== sel && e.to !== sel) })); setSel(null); }}>
                Delete{selNode ? ` “${selNode.label}”` : ""}
              </button>
              <div className="export-group">
                <button className="btn btn-export-primary" onClick={exportPNG}>Export PNG</button>
                <button className="btn" onClick={() => download("nex-diagram.svg", toSVG(state, accent), "image/svg+xml")}>SVG</button>
                <button className="btn" onClick={() => download("nex-diagram.html", toHTML(state, accent), "text/html")}>HTML</button>
                <button className="btn" onClick={() => download("nex-diagram.drawio", toDrawio(state), "application/xml")}>drawio</button>
              </div>
            </div>
          </div>
        </div>

        <div className="panels">
          <div className="panel">
            <h3>Brand token</h3>
            <div className="ratio">{ratio.toFixed(2)}<small>:1</small></div>
            <p>Accent contrast on the desk — {ratio >= 4.5 ? "passes WCAG AA." : ratio >= 3 ? "passes AA for large text only." : "below WCAG AA; pick a brighter accent."} One accent, used only for selection, edges and the primary action.</p>
            <div className="swatches">
              {["#00c8ff", "#2dd4a7", "#e879c6", "#e8c547", "#8b7cff"].map(c => (
                <span key={c} className="swatch-wrap">
                  <button className="swatch" style={{ background: c }} aria-label={`Accent ${c}`} aria-pressed={accent === c} onClick={() => setAccent(c)} />
                  <small>{c}</small>
                </span>
              ))}
              <input type="color" value={accent} onChange={e => setAccent(e.target.value)} aria-label="Custom accent color" title="Custom accent"
                style={{ width: 44, height: 44, background: "none", border: "1px solid var(--hair)", borderRadius: 4, cursor: "pointer" }} />
            </div>
          </div>
          <div className="panel">
            <h3>Import Mermaid</h3>
            <p>Paste Mermaid from your AI or docs. It lands on the desk as draggable cards — then it is yours to move.</p>
            <textarea className="input" value={mermaid} onChange={e => setMermaid(e.target.value)} rows={5} aria-label="Mermaid source" />
            <button className="btn" style={{ marginTop: 12 }}
              onClick={() => { const s = parseMermaid(mermaid); if (s.nodes.length) { setState(s); setSel(null); setActiveTpl(""); setFitKey(k => k + 1); } }}>
              Import onto the desk
            </button>
          </div>
        </div>
      </section>

      <footer>
        <span>nex—diagram · free &amp; open source (MIT) · companion editor inspired by <a href="https://github.com/cathrynlavery/diagram-design">diagram-design</a> (MIT)</span>
        <span>Everything runs locally in your browser · Scorpio Boyz Nex 🦂</span>
      </footer>
    </main>
  );
}
