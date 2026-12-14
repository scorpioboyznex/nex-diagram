"use client";
import { useEffect, useRef, useState } from "react";
// @ts-ignore plain mjs core
import { TEMPLATES, templateState, parseMermaid, contrast, toSVG, toHTML, toDrawio, nextId } from "../lib/diagram.mjs";

type NodeT = { id: string; label: string; sub: string; x: number; y: number };
type EdgeT = { id: string; from: string; to: string; label: string };

function download(name: string, content: string | Blob, type = "text/plain") {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export default function Page() {
  const [state, setState] = useState<{ nodes: NodeT[]; edges: EdgeT[] }>(() => templateState(TEMPLATES[0]));
  const [accent, setAccent] = useState("#00c8ff");
  const [sel, setSel] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [mermaid, setMermaid] = useState("graph TD\n  A[User] --> B[App]\n  B --> C[API]\n  C --> D[(Database)]");
  const [motion, setMotion] = useState(true);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nex-diagram-state");
      if (saved) setState(JSON.parse(saved));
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
  const ratio = contrast(accent, "#030714");
  const selNode = sel ? byId[sel] : null;

  function pos(e: React.PointerEvent) {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (1100 / r.width), y: (e.clientY - r.top) * (700 / r.height) };
  }
  function addNode() {
    const id = nextId("n");
    setState(s => ({ ...s, nodes: [...s.nodes, { id, label: "New node", sub: "", x: 120 + (s.nodes.length % 4) * 60, y: 120 + (s.nodes.length % 3) * 60 }] }));
    setSel(id);
  }
  function connect() {
    if (!sel) return;
    const others = state.nodes.filter(n => n.id !== sel);
    if (!others.length) return;
    const target = others[others.length - 1];
    setState(s => ({ ...s, edges: [...s.edges, { id: nextId("e"), from: sel, to: target.id, label: "" }] }));
  }
  function exportPNG() {
    const svg = toSVG(state, accent);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = 2200; c.height = 1400;
      c.getContext("2d")!.drawImage(img, 0, 0, 2200, 1400);
      c.toBlob(b => b && download("nex-diagram.png", b), "image/png");
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  return (
    <main style={{ maxWidth: 1240, margin: "0 auto", padding: "20px 16px 48px" }}>
      <div className="nebula" aria-hidden />
      <header style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ color: accent, letterSpacing: 3, fontSize: 12, fontWeight: 800 }}>SCORPIO BOYZ NEX — SILENT. LOYAL. NEXT.</div>
          <h1 style={{ margin: "4px 0", fontSize: "clamp(30px,6vw,52px)", lineHeight: 1.05 }}>nex-diagram</h1>
          <p style={{ margin: 0, color: "#bfe6ff", maxWidth: 640 }}>AI drafts the diagram. <b style={{ color: "#fff" }}>You drag it into shape.</b> Free editor in your browser — no upload, no account.</p>
        </div>
        <button className="btn" onClick={() => setMotion(m => !m)} aria-pressed={motion}>{motion ? "Pause motion" : "Resume motion"}</button>
      </header>

      <section aria-label="Templates" style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "18px 0 12px" }}>
        {TEMPLATES.map((t: any) => (
          <button key={t.id} className="btn" onClick={() => { setState(templateState(t)); setSel(null); }}>{t.name}</button>
        ))}
      </section>

      <div className="glow" style={{ border: `2px solid ${accent}`, borderRadius: 20, overflow: "hidden", background: "rgba(3,10,28,.85)" }}>
        <svg ref={svgRef} viewBox="0 0 1100 700" style={{ width: "100%", height: "auto", display: "block", touchAction: "none" }}
          onPointerMove={e => { if (!drag.current) return; const p = pos(e); const d = drag.current;
            setState(s => ({ ...s, nodes: s.nodes.map(n => n.id === d.id ? { ...n, x: Math.max(0, Math.min(930, p.x - d.dx)), y: Math.max(0, Math.min(636, p.y - d.dy)) } : n) })); }}
          onPointerUp={() => { drag.current = null; }}>
          <defs><marker id="arr" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill={accent} /></marker></defs>
          {state.edges.map(e => { const a = byId[e.from], b = byId[e.to]; if (!a || !b) return null;
            return <line key={e.id} x1={a.x + 85} y1={a.y + 32} x2={b.x + 85} y2={b.y + 32} stroke={accent} strokeWidth={2} markerEnd="url(#arr)" />; })}
          {state.nodes.map(n => (
            <g key={n.id} className="node" tabIndex={0} role="button" aria-label={`Node ${n.label}. Enter to edit, arrows to move.`}
              onPointerDown={e => { const p = pos(e); drag.current = { id: n.id, dx: p.x - n.x, dy: p.y - n.y }; setSel(n.id); }}
              onDoubleClick={() => setEditing(n.id)}
              onKeyDown={e => {
                const step = e.shiftKey ? 20 : 5;
                if (e.key === "Enter") { e.preventDefault(); setEditing(n.id); }
                if (e.key.startsWith("Arrow")) { e.preventDefault();
                  setState(s => ({ ...s, nodes: s.nodes.map(m => m.id === n.id ? { ...m,
                    x: m.x + (e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0),
                    y: m.y + (e.key === "ArrowDown" ? step : e.key === "ArrowUp" ? -step : 0) } : m) })); }
                if (e.key === "Escape") setSel(null);
              }}>
              <rect x={n.x} y={n.y} width={170} height={64} rx={14} fill="#071428" stroke={sel === n.id ? "#ffffff" : accent} strokeWidth={sel === n.id ? 3 : 2} />
              <text x={n.x + 85} y={n.y + 30} fill="#fff" fontSize={16} fontWeight={700} textAnchor="middle">{n.label}</text>
              {n.sub ? <text x={n.x + 85} y={n.y + 50} fill="#9fdcff" fontSize={12} textAnchor="middle">{n.sub}</text> : null}
            </g>
          ))}
        </svg>
      </div>
      <p style={{ color: "#8fd4ff", fontSize: 13 }}>Drag nodes · double-click or Enter to edit · arrow keys move · autosaves locally.</p>

      {editing && byId[editing] ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "10px 0" }}>
          <input aria-label="Node label" autoFocus value={byId[editing].label}
            onChange={e => setState(s => ({ ...s, nodes: s.nodes.map(n => n.id === editing ? { ...n, label: e.target.value } : n) }))}
            onKeyDown={e => { if (e.key === "Enter" || e.key === "Escape") setEditing(null); }}
            style={{ background: "#071428", color: "#fff", border: `1px solid ${accent}`, borderRadius: 10, padding: "8px 12px" }} />
          <input aria-label="Node sublabel" value={byId[editing].sub} placeholder="Sublabel"
            onChange={e => setState(s => ({ ...s, nodes: s.nodes.map(n => n.id === editing ? { ...n, sub: e.target.value } : n) }))}
            style={{ background: "#071428", color: "#fff", border: `1px solid ${accent}`, borderRadius: 10, padding: "8px 12px" }} />
          <button className="btn" onClick={() => setEditing(null)}>Done</button>
        </div>
      ) : null}

      <section style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "14px 0" }} aria-label="Edit and export">
        <button className="btn" onClick={addNode}>+ Add node</button>
        <button className="btn" onClick={connect} disabled={!sel}>Connect selected → last node</button>
        <button className="btn" disabled={!sel} onClick={() => { setState(s => ({ nodes: s.nodes.filter(n => n.id !== sel), edges: s.edges.filter(e => e.from !== sel && e.to !== sel) })); setSel(null); }}>Delete selected</button>
        <span style={{ width: 12 }} />
        <button className="btn" onClick={exportPNG}>Export PNG</button>
        <button className="btn" onClick={() => download("nex-diagram.svg", toSVG(state, accent), "image/svg+xml")}>Export SVG</button>
        <button className="btn" onClick={() => download("nex-diagram.html", toHTML(state, accent), "text/html")}>Export HTML</button>
        <button className="btn" onClick={() => download("nex-diagram.drawio", toDrawio(state), "application/xml")}>Export drawio</button>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16, marginTop: 18 }}>
        <div className="glow" style={{ border: "1px solid rgba(0,200,255,.5)", borderRadius: 16, padding: 16, background: "rgba(3,10,28,.8)" }}>
          <h2 style={{ marginTop: 0, fontSize: 18 }}>Brand token</h2>
          <label>Accent <input type="color" value={accent} onChange={e => setAccent(e.target.value)} aria-label="Accent color" /></label>
          <p style={{ color: "#bfe6ff" }}>Contrast on canvas: <b style={{ color: "#fff" }}>{ratio.toFixed(2)}:1</b> — {ratio >= 4.5 ? "passes WCAG AA" : ratio >= 3 ? "passes AA for large text only" : "below WCAG AA, pick a brighter accent"}</p>
          {["#00c8ff", "#00ffb0", "#ff4fd8", "#ffd60a", "#7c5cff"].map(c => (
            <button key={c} className="btn" style={{ marginRight: 6, borderColor: c }} onClick={() => setAccent(c)}>{c}</button>
          ))}
        </div>
        <div className="glow" style={{ border: "1px solid rgba(0,200,255,.5)", borderRadius: 16, padding: 16, background: "rgba(3,10,28,.8)" }}>
          <h2 style={{ marginTop: 0, fontSize: 18 }}>Import Mermaid</h2>
          <textarea value={mermaid} onChange={e => setMermaid(e.target.value)} rows={5} aria-label="Mermaid source"
            style={{ width: "100%", background: "#071428", color: "#dff4ff", border: `1px solid ${accent}`, borderRadius: 10, padding: 10 }} />
          <button className="btn" style={{ marginTop: 8 }} onClick={() => { const s = parseMermaid(mermaid); if (s.nodes.length) { setState(s); setSel(null); } }}>Import diagram</button>
        </div>
      </section>

      <footer style={{ marginTop: 28, color: "#8fd4ff", fontSize: 13 }}>
        Free &amp; open source (MIT) · companion editor inspired by diagram-design (MIT) · everything runs locally in your browser.
        {selNode ? <> · Selected: <b style={{ color: "#fff" }}>{selNode.label}</b></> : null}
      </footer>
    </main>
  );
}
