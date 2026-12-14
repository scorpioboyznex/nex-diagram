"use client";
import { useEffect, useMemo, useRef, useState } from "react";
// @ts-ignore plain mjs core
import { TEMPLATES, TONES, PAPER, INK, templateState, parseMermaid, contrast, toSVG, toHTML, toDrawio, nextId, edgeGeom, shapeSVG, nodeW, nodeH, bbox } from "../lib/diagram.mjs";

type NodeT = { id: string; label: string; sub: string; x: number; y: number; shape: string; tone: string; w: number };
type EdgeT = { id: string; from: string; to: string; label: string; dashed?: boolean };
type ZoneT = { label: string; x: number; y: number; w: number; h: number };
type State = { nodes: NodeT[]; edges: EdgeT[]; zones: ZoneT[] };
type Panel = "templates" | "brand" | "mermaid" | null;

function download(name: string, content: string | Blob, type = "text/plain") {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function Thumb({ t }: { t: any }) {
  const s = useMemo(() => templateState(t), [t]);
  const b = bbox(s, 30);
  const byId = Object.fromEntries(s.nodes.map((n: NodeT) => [n.id, n]));
  return (
    <svg viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} aria-hidden="true" className="thumb-svg">
      {s.edges.map((e: EdgeT) => { const a = byId[e.from], c = byId[e.to]; if (!a || !c) return null;
        return <path key={e.id} d={edgeGeom(a, c).d} fill="none" stroke="rgba(28,26,21,.45)" strokeWidth={b.w / 130} />; })}
      {s.nodes.map((n: NodeT) => (
        <g key={n.id} dangerouslySetInnerHTML={{ __html: shapeSVG(n, ((TONES as any)[n.tone] || TONES.paper).fill, INK, b.w / 220) }} />
      ))}
    </svg>
  );
}

export default function Page() {
  const [state, setState] = useState<State>(() => templateState(TEMPLATES[0]));
  const [accent, setAccent] = useState("#e4572e");
  const [sel, setSel] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [activeTpl, setActiveTpl] = useState<string>(TEMPLATES[0].id);
  const [panel, setPanel] = useState<Panel>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [connectFrom, setConnectFrom] = useState<string | null>(null);
  const [motion, setMotion] = useState(true);
  const [loadId, setLoadId] = useState(0);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const [mermaid, setMermaid] = useState("graph TD\n  A[User] --> B[App]\n  B --> C{Valid?}\n  C -->|yes| D[(Database)]\n  C -->|no| B");
  const [notice, setNotice] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragRef = useRef<any>(null);
  const pinchRef = useRef<any>(null);
  const fittedFor = useRef(-1);

  const byId = Object.fromEntries(state.nodes.map(n => [n.id, n]));
  const selNode = sel ? byId[sel] : null;
  const ratio = contrast(accent, PAPER);
  const ratioInk = contrast(accent, INK);

  const interacted = useRef(false);
  const stateRef = useRef(state); stateRef.current = state;
  function fit(s: State = state, whole = false) {
    const el = wrapRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const b = bbox(s, 26);
    const leftInset = r.width > 760 ? 152 : 0;
    const availW = r.width - leftInset;
    let k = Math.min(availW / b.w, r.height / b.h, 1.18);
    if (r.width <= 760 && !whole) {
      // Phone: start readable on the middle of the diagram, pan/pinch for the rest.
      k = Math.max(k, 0.75);
      const fx = b.x + (r.width / k) / 2 - 6, fy = b.y + b.h * 0.5; // left edge aligned: cropped right side reads as 'pan me', not broken
      setView({ k, x: r.width / 2 - fx * k, y: r.height / 2 - fy * k });
      return;
    }
    setView({ k, x: leftInset + (availW - b.w * k) / 2 - b.x * k, y: (r.height - b.h * k) / 2 - b.y * k });
  }
  useEffect(() => {
    const onResize = () => { if (!interacted.current) fit(stateRef.current); };
    window.addEventListener("resize", onResize);
    const t = setTimeout(onResize, 350);
    return () => { window.removeEventListener("resize", onResize); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // fit on first mount + every template/import load
  useEffect(() => {
    if (fittedFor.current === loadId) return;
    fittedFor.current = loadId;
    const id = requestAnimationFrame(() => fit(state));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadId]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nex-diagram-state-v2");
      if (saved) { const s = JSON.parse(saved); if (s.nodes?.length) { setState(s); setActiveTpl(""); setLoadId(v => v + 1); } }
      const a = localStorage.getItem("nex-diagram-accent"); if (a) setAccent(a);
      const m = localStorage.getItem("nex-diagram-motion");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setMotion(m === null ? !reduced : m === "on");
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { try { localStorage.setItem("nex-diagram-state-v2", JSON.stringify(state)); } catch {} }, [state]);
  useEffect(() => { try { localStorage.setItem("nex-diagram-accent", accent); } catch {} }, [accent]);
  useEffect(() => {
    document.body.classList.toggle("motion-on", motion);
    try { localStorage.setItem("nex-diagram-motion", motion ? "on" : "off"); } catch {}
  }, [motion]);
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(""), 2600); return () => clearTimeout(t); }, [notice]);

  function loadState(s: State, tplId = "") {
    setState(s); setSel(null); setEditing(null); setConnectFrom(null); setActiveTpl(tplId);
    setLoadId(v => v + 1);
  }
  function moveNode(id: string, x: number, y: number) {
    setState(s => ({ ...s, nodes: s.nodes.map(n => n.id === id ? { ...n, x, y } : n) }));
  }
  function patchNode(id: string, patch: Partial<NodeT>) {
    setState(s => ({ ...s, nodes: s.nodes.map(n => n.id === id ? { ...n, ...patch } : n) }));
  }
  function addNode() {
    const el = wrapRef.current; const r = el?.getBoundingClientRect();
    const cx = r ? (r.width / 2 - view.x) / view.k : 400;
    const cy = r ? (r.height / 2 - view.y) / view.k : 300;
    const id = nextId("n");
    const tones = ["sky", "sage", "butter", "lilac", "clay", "paper"];
    setState(s => ({ ...s, nodes: [...s.nodes, { id, label: "New node", sub: "double-click to rename", x: cx - 95, y: cy - 36, shape: "rect", tone: tones[s.nodes.length % tones.length], w: 190 }] }));
    setSel(id); setEditing(id);
  }
  function deleteSel() {
    if (!sel) return;
    setState(s => ({ ...s, nodes: s.nodes.filter(n => n.id !== sel), edges: s.edges.filter(e => e.from !== sel && e.to !== sel) }));
    setSel(null); setEditing(null);
  }
  function zoomAt(cx: number, cy: number, factor: number) {
    setView(v => {
      const k = Math.min(2.6, Math.max(0.16, v.k * factor));
      return { k, x: cx - (cx - v.x) * (k / v.k), y: cy - (cy - v.y) * (k / v.k) };
    });
  }
  function exportPNG() {
    const svg = toSVG(state, accent);
    const b = bbox(state);
    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const c = document.createElement("canvas");
      c.width = Math.round(b.w * scale); c.height = Math.round(b.h * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(bl => bl && download("nex-diagram.png", bl), "image/png");
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    setNotice("PNG exported — check your downloads.");
  }

  // ---- pointer handling: node drag, background pan, pinch zoom ----
  function onPointerDown(e: React.PointerEvent, nodeId?: string) {
    interacted.current = true;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [p1, p2] = [...pointers.current.values()];
      pinchRef.current = { d: Math.hypot(p1.x - p2.x, p1.y - p2.y), cx: (p1.x + p2.x) / 2, cy: (p1.y + p2.y) / 2 };
      dragRef.current = null;
      return;
    }
    if (nodeId) {
      if (connectFrom && connectFrom !== nodeId) {
        setState(s => ({ ...s, edges: [...s.edges, { id: nextId("e"), from: connectFrom, to: nodeId, label: "" }] }));
        setNotice(`Connected “${byId[connectFrom]?.label}” → “${byId[nodeId]?.label}”.`);
        setConnectFrom(null); setSel(nodeId);
        return;
      }
      const n = byId[nodeId];
      dragRef.current = { kind: "node", id: nodeId, startX: e.clientX, startY: e.clientY, nx: n.x, ny: n.y, moved: false };
      setSel(nodeId);
    } else {
      dragRef.current = { kind: "pan", startX: e.clientX, startY: e.clientY, vx: view.x, vy: view.y, moved: false };
    }
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinchRef.current) {
      const [p1, p2] = [...pointers.current.values()];
      const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      const r = wrapRef.current!.getBoundingClientRect();
      zoomAt((p1.x + p2.x) / 2 - r.left, (p1.y + p2.y) / 2 - r.top, d / pinchRef.current.d);
      pinchRef.current.d = d;
      return;
    }
    const d = dragRef.current; if (!d) return;
    const dx = e.clientX - d.startX, dy = e.clientY - d.startY;
    if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
    if (d.kind === "node") moveNode(d.id, d.nx + dx / view.k, d.ny + dy / view.k);
    else setView(v => ({ ...v, x: d.vx + dx, y: d.vy + dy }));
  }
  function onPointerUp(e: React.PointerEvent) {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchRef.current = null;
    const d = dragRef.current;
    if (d?.kind === "pan" && !d.moved) { setSel(null); setEditing(null); setConnectFrom(null); }
    dragRef.current = null;
  }
  function onWheel(e: React.WheelEvent) {
    const r = wrapRef.current!.getBoundingClientRect();
    zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.09 : 0.92);
  }

  const toolBtn = (label: string, icon: string, fn: () => void, opts: any = {}) => (
    <button className={"tool" + (opts.active ? " active" : "")} onClick={fn} disabled={opts.disabled}
      aria-pressed={opts.pressed} title={opts.title || label}>
      <span className="tool-icon" aria-hidden>{icon}</span><span className="tool-label">{label}</span>
    </button>
  );

  return (
    <main className="app" style={{ ["--accent" as any]: accent }}>
      <h1 className="sr-only">nex-diagram — free diagram editor. AI drafts the diagram, you drag it into shape.</h1>
      <p className="sr-only">Drag nodes, edit labels inline, import Mermaid, set a brand accent with a WCAG contrast check, and export PNG, SVG, HTML or drawio. Everything runs locally in your browser: no upload, no account. Ten templates: architecture, flowchart, sequence, ER diagram, swimlane, timeline, funnel, mind map, org chart and state machine.</p>

      <header className="masthead">
        <div className="wordmark">nex<em>—</em>diagram</div>
        <p className="caption">AI drafts the diagram — <b>you drag it into shape.</b> Free, no upload, no account.</p>
        <div className="mast-actions">
          <button className="ghost-btn" onClick={() => setMotion(m => !m)} aria-pressed={motion}>{motion ? "Pause motion" : "Resume motion"}</button>
          <a className="ghost-btn" href="https://github.com/scorpioboyznex/nex-diagram" target="_blank" rel="noreferrer">GitHub ↗</a>
          <div className="export-wrap">
            <button className="export-btn" aria-haspopup="menu" aria-expanded={exportOpen}
              onClick={() => setExportOpen(o => !o)}>Export ▾</button>
            {exportOpen && (
              <div className="export-menu" role="menu">
                <button role="menuitem" onClick={() => { exportPNG(); setExportOpen(false); }}>PNG <span>2× image</span></button>
                <button role="menuitem" onClick={() => { download("nex-diagram.svg", toSVG(state, accent), "image/svg+xml"); setExportOpen(false); }}>SVG <span>vector</span></button>
                <button role="menuitem" onClick={() => { download("nex-diagram.html", toHTML(state, accent), "text/html"); setExportOpen(false); }}>HTML <span>standalone page</span></button>
                <button role="menuitem" onClick={() => { download("nex-diagram.drawio", toDrawio(state), "application/xml"); setExportOpen(false); }}>drawio <span>diagrams.net</span></button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="stage" ref={wrapRef}>
        <svg className="canvas" role="application"
          aria-label="Diagram canvas. Tab to a node, Enter edits it, arrow keys move it, Escape deselects. Drag the background to pan."
          onPointerDown={e => onPointerDown(e)} onPointerMove={onPointerMove}
          onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onWheel={onWheel}>
          <defs>
            <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"
              patternTransform={`translate(${view.x % (26 * view.k)} ${view.y % (26 * view.k)}) scale(${view.k})`}>
              <circle cx="1.4" cy="1.4" r="1.4" fill="rgba(28,26,21,.16)" />
            </pattern>
            <marker id="arr" markerWidth="10" markerHeight="10" refX="7.5" refY="3.5" orient="auto">
              <path d="M0,0 L8,3.5 L0,7 Z" fill="rgba(28,26,21,.65)" />
            </marker>
            <marker id="arr-acc" markerWidth="10" markerHeight="10" refX="7.5" refY="3.5" orient="auto">
              <path d="M0,0 L8,3.5 L0,7 Z" fill={accent} />
            </marker>
          </defs>
          <rect className="bg" x="-4000" y="-4000" width="9000" height="9000" fill="url(#dots)" />
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            {(state.zones || []).map((z, i) => (
              <g key={i} className="zone">
                <rect x={z.x} y={z.y} width={z.w} height={z.h} rx={16} />
                <text x={z.x + 16} y={z.y + 27}>{z.label.toUpperCase()}</text>
              </g>
            ))}
            {state.edges.map((e, i) => {
              const a = byId[e.from], b = byId[e.to]; if (!a || !b) return null;
              const g = edgeGeom(a, b);
              const hot = sel === e.from || sel === e.to;
              return (
                <g key={e.id} className="edge" style={{ animationDelay: `${0.25 + i * 0.05}s` }}>
                  <path d={g.d} fill="none" stroke={hot ? accent : "rgba(28,26,21,.5)"}
                    strokeWidth={hot ? 2.6 : 1.7} strokeDasharray={e.dashed ? "6 6" : undefined}
                    markerEnd={hot ? "url(#arr-acc)" : "url(#arr)"} pathLength={1} />
                  {e.label ? (
                    <g className="edge-label">
                      <rect x={g.mid.x - e.label.length * 3.6 - 7} y={g.mid.y - 10} width={e.label.length * 7.2 + 14} height={20} rx={10} />
                      <text x={g.mid.x} y={g.mid.y + 4}>{e.label}</text>
                    </g>
                  ) : null}
                </g>
              );
            })}
            {state.nodes.map((n, i) => {
              const t = (TONES as any)[n.tone] || TONES.paper;
              const w = nodeW(n), h = nodeH(n);
              const fill = n.tone === "accent" ? accent : t.fill;
              const isSel = sel === n.id;
              return (
                <g key={`${loadId}-${n.id}`} className={"node" + (isSel ? " selected" : "") + (connectFrom === n.id ? " connect-src" : "")}
                  style={{ animationDelay: `${i * 0.045}s`, transformOrigin: `${n.x + w / 2}px ${n.y + h / 2}px` }}
                  tabIndex={0} role="button"
                  aria-label={`Node ${n.label}${n.sub ? ", " + n.sub : ""}. Enter to edit, arrow keys to move.`}
                  onPointerDown={e => { e.stopPropagation(); onPointerDown(e, n.id); }}
                  onDoubleClick={() => setEditing(n.id)}
                  onKeyDown={e => {
                    const step = e.shiftKey ? 20 : 5;
                    if (e.key === "Enter") { e.preventDefault(); setSel(n.id); setEditing(n.id); }
                    else if (e.key.startsWith("Arrow")) { e.preventDefault(); moveNode(n.id, n.x + (e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0), n.y + (e.key === "ArrowDown" ? step : e.key === "ArrowUp" ? -step : 0)); }
                    else if (e.key === "Escape") { setSel(null); setEditing(null); setConnectFrom(null); }
                    else if ((e.key === "Delete" || e.key === "Backspace") && editing !== n.id) { e.preventDefault(); setSel(n.id); setTimeout(deleteSel, 0); }
                  }}>
                  <g className="node-shadow" transform="translate(3 4)" opacity={isSel ? 0.9 : 0.38}
                    dangerouslySetInnerHTML={{ __html: shapeSVG(n, isSel ? accent : "rgba(28,26,21,.85)", "transparent", 0) }} />
                  <g dangerouslySetInnerHTML={{ __html: shapeSVG(n, fill, INK, isSel ? 2.6 : 1.6) }} />
                  {editing === n.id ? (
                    <foreignObject x={n.x + 8} y={n.y + h / 2 - 34} width={w - 16} height={40}>
                      <input className="inline-edit" aria-label="Node label" autoFocus value={n.label}
                        style={{ color: t.ink }}
                        onChange={e => patchNode(n.id, { label: e.target.value })}
                        onPointerDown={e => e.stopPropagation()}
                        onKeyDown={e => { e.stopPropagation(); if (e.key === "Enter" || e.key === "Escape") setEditing(null); }} />
                    </foreignObject>
                  ) : (
                    <>
                      <text className="node-label" x={n.x + w / 2} y={n.y + h / 2 + (n.sub ? -1 : 7)} fill={t.ink}>{n.label}</text>
                      {n.sub ? <text className="node-sub" x={n.x + w / 2} y={n.y + h / 2 + 20} fill={t.ink}>{n.sub.toUpperCase()}</text> : null}
                    </>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        <nav className="toolbar" aria-label="Editor tools">
          {toolBtn("Templates", "▦", () => setPanel(p => p === "templates" ? null : "templates"), { active: panel === "templates", pressed: panel === "templates" })}
          {toolBtn("Add node", "+", addNode)}
          {toolBtn(connectFrom ? "Pick target…" : "Connect", "↗", () => {
            if (!sel) { setNotice("Select a node first, then Connect."); return; }
            setConnectFrom(c => c ? null : sel);
            setNotice(connectFrom ? "" : `Now click the node “${selNode?.label}” should point to.`);
          }, { active: !!connectFrom, pressed: !!connectFrom })}
          {toolBtn("Brand", "●", () => setPanel(p => p === "brand" ? null : "brand"), { active: panel === "brand", pressed: panel === "brand" })}
          {toolBtn("Mermaid", "⌘", () => setPanel(p => p === "mermaid" ? null : "mermaid"), { active: panel === "mermaid", pressed: panel === "mermaid" })}
          {toolBtn("Delete", "✕", deleteSel, { disabled: !sel, title: selNode ? `Delete “${selNode.label}”` : "Delete selected node" })}
        </nav>

        <div className="zoombar" aria-label="Zoom controls">
          <button aria-label="Zoom out" onClick={() => { const r = wrapRef.current!.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 0.8); }}>−</button>
          <button className="zoom-pct" aria-label="Fit diagram to screen" title="Fit to screen" onClick={() => fit(state, true)}>{Math.round(view.k * 100)}%</button>
          <button aria-label="Zoom in" onClick={() => { const r = wrapRef.current!.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 1.25); }}>+</button>
        </div>

        <p className="mobile-hint">Drag the paper to pan · pinch to zoom · double-tap a node to rename</p>
        <p className="hint">Drag nodes · double-click renames · drag the paper to pan · scroll or pinch to zoom · autosaves on this device</p>
        {notice && <div className="notice" role="status">{notice}</div>}

        {panel === "templates" && (
          <aside className="panel panel-left" aria-label="Templates">
            <div className="panel-head"><h2>Start from a shape</h2>
              <button className="panel-close" aria-label="Close templates" onClick={() => setPanel(null)}>✕</button></div>
            <p className="panel-note">Ten diagrams with real content in them. Pick one, then make it yours — nothing here is locked.</p>
            <div className="tpl-grid">
              {TEMPLATES.map((t: any) => (
                <button key={t.id} className={"tpl-card" + (activeTpl === t.id ? " active" : "")} aria-pressed={activeTpl === t.id}
                  onClick={() => { loadState(templateState(t), t.id); setNotice(`“${t.name}” is on the canvas — drag anything.`); if (window.innerWidth < 760) setPanel(null); }}>
                  <Thumb t={t} />
                  <span className="tpl-name">{t.name}</span>
                  <span className="tpl-blurb">{t.blurb}</span>
                </button>
              ))}
            </div>
            <p className="legend">Shapes mean something: <b>pill</b> actor · <b>diamond</b> decision · <b>cylinder</b> data · <b>document</b> file · <b>note</b> aside. Change any node's shape from the bar that appears when you select it.</p>
          </aside>
        )}

        {panel === "brand" && (
          <aside className="panel panel-right" aria-label="Brand token">
            <div className="panel-head"><h2>Your accent</h2>
              <button className="panel-close" aria-label="Close brand panel" onClick={() => setPanel(null)}>✕</button></div>
            <p className="panel-note">One colour does the pointing: the selected node, its arrows, the Export button. Pick yours and we check it stays readable on the paper.</p>
            <div className="ratio-row">
              <div className="ratio">{ratio.toFixed(2)}<small>:1</small></div>
              <p>{ratio >= 4.5 ? "Passes WCAG AA for text on this paper." : ratio >= 3 ? "Fine for big shapes and arrows; small text in this colour would fail WCAG AA." : "Too pale on this paper — arrows would vanish. Go darker or richer."}<br />
              <span className="ratio-sub">vs ink {ratioInk.toFixed(2)}:1</span></p>
            </div>
            <div className="swatches">
              {["#e4572e", "#c2255c", "#1971c2", "#0b7285", "#2b8a3e", "#e67700", "#6741d9", "#1c1a15"].map(c => (
                <button key={c} className="swatch" style={{ background: c }} aria-label={`Accent ${c}`}
                  aria-pressed={accent === c} onClick={() => setAccent(c)} />
              ))}
              <label className="swatch custom" title="Custom colour">
                <input type="color" value={accent} onChange={e => setAccent(e.target.value)} aria-label="Custom accent colour" />
                <span aria-hidden>+</span>
              </label>
            </div>
            <p className="panel-foot">nex-diagram is free and open source (MIT), a companion editor inspired by <a href="https://github.com/cathrynlavery/diagram-design" target="_blank" rel="noreferrer">diagram-design</a>. Made by Scorpio Boyz Nex 🦂 — everything runs locally, your diagram never leaves this tab.</p>
          </aside>
        )}

        {panel === "mermaid" && (
          <aside className="panel panel-right" aria-label="Import Mermaid">
            <div className="panel-head"><h2>Bring your Mermaid</h2>
              <button className="panel-close" aria-label="Close Mermaid panel" onClick={() => setPanel(null)}>✕</button></div>
            <p className="panel-note">Paste the Mermaid your AI or your docs gave you. It lands here as cards you can actually move — diamonds, databases and labels included.</p>
            <textarea className="mermaid-input" value={mermaid} onChange={e => setMermaid(e.target.value)} rows={9} aria-label="Mermaid source" spellCheck={false} />
            <button className="primary-btn" onClick={() => {
              const s = parseMermaid(mermaid);
              if (s.nodes.length) { loadState(s); setNotice(`${s.nodes.length} nodes imported — now drag them into shape.`); if (window.innerWidth < 760) setPanel(null); }
              else setNotice("Could not read that Mermaid — check the arrows.");
            }}>Put it on the canvas</button>
          </aside>
        )}

        {selNode && (
          <div className="inspector" aria-label="Selected node">
            <span className="inspector-dot" style={{ background: ((TONES as any)[selNode.tone] || TONES.paper).fill }} aria-hidden />
            <input aria-label="Node label" value={selNode.label} onChange={e => patchNode(selNode.id, { label: e.target.value })} />
            <input aria-label="Node sublabel" value={selNode.sub} placeholder="sublabel" onChange={e => patchNode(selNode.id, { sub: e.target.value })} />
            <select aria-label="Node shape" value={selNode.shape} onChange={e => patchNode(selNode.id, { shape: e.target.value })}>
              {["rect", "pill", "diamond", "db", "doc", "queue", "hex", "note"].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <div className="tone-row" aria-label="Node colour">
              {Object.entries(TONES).map(([name, t]: any) => (
                <button key={name} className="tone" style={{ background: name === "accent" ? accent : t.fill }}
                  aria-label={`Colour ${name}`} aria-pressed={selNode.tone === name}
                  onClick={() => patchNode(selNode.id, { tone: name })} />
              ))}
            </div>
            <button className="inspector-close" aria-label="Deselect node" onClick={() => { setSel(null); setEditing(null); }}>✕</button>
          </div>
        )}
      </div>

      <ul className="sr-only" aria-label="Diagram outline">
        {state.nodes.map(n => <li key={n.id}>{n.label}{n.sub ? ` — ${n.sub}` : ""}</li>)}
      </ul>
    </main>
  );
}
