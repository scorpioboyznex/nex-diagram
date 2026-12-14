"use client";
import { useEffect, useMemo, useRef, useState } from "react";
// @ts-ignore plain mjs core
import { TEMPLATES, TONES, PAPER, INK, templateState, parseMermaid, contrast, toSVG, toHTML, toDrawio, nextId, edgeGeom, shapeSVG, nodeW, nodeH, bbox, tracePath, pathForNode, cubicPoint, shareCardSVG, snap4, iconFor } from "../lib/diagram.mjs";

type NodeT = { id: string; label: string; sub: string; x: number; y: number; shape: string; tone: string; w: number };
type EdgeT = { id: string; from: string; to: string; label: string; dashed?: boolean; main?: boolean };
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
        return <path key={e.id} d={edgeGeom(a, c).d} fill="none" stroke="rgba(120,190,255,.45)" strokeWidth={b.w / 130} />; })}
      {s.nodes.map((n: NodeT) => (
        <g key={n.id} dangerouslySetInnerHTML={{ __html: shapeSVG(n, n.tone === "accent" ? "#00d4ff" : ((TONES as any)[n.tone] || TONES.paper).fill, "rgba(110,190,255,.6)", b.w / 220) }} />
      ))}
    </svg>
  );
}

export default function Page() {
  const [state, setState] = useState<State>(() => templateState(TEMPLATES[0]));
  const [accent, setAccent] = useState("#00d4ff");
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
  const [hover, setHover] = useState<string | null>(null);
  const [play, setPlay] = useState<{ on: boolean; t: number }>({ on: false, t: 0 }); // t = edges walked, fractional
  const playRef = useRef(play); playRef.current = play;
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
    if (r.width <= 760) {
      // Phone first paint: whole diagram fits, nothing cropped, centred in
      // the space between the hint pill and the thumb toolbar.
      // Phone: start readable on the glowing heart (Gateway -> Checkout),
      // pan/pinch for the rest — a 30% thumbnail sells nothing.
      k = 0.68;
      const fx = b.x + b.w * 0.56, fy = b.y + b.h * 0.4;
      setView({ k, x: r.width / 2 - fx * k, y: (r.height - 150) / 2 - fy * k });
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
      const a = localStorage.getItem("nex-diagram-accent"); if (a && a !== "#e4572e") setAccent(a); // old vermilion default migrates to brand cyan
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
    setState(s => ({ ...s, nodes: [...s.nodes, { id, label: "New node", sub: "double-click to rename", x: snap4(cx - 96), y: snap4(cy - 36), shape: "rect", tone: "paper", w: 192 }] }));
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

  // ---- Play/trace: a packet walks the main path, node to node ----
  const trace = useMemo<EdgeT[]>(() => tracePath(state), [state]);
  const hoverPath = useMemo(() => hover ? pathForNode(state, hover) : null, [state, hover]);
  useEffect(() => {
    if (!play.on || !motion) return;
    let raf = 0; let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000; last = now;
      const next = playRef.current.t + dt / 0.85; // ~0.85s per hop
      if (next >= trace.length) { setPlay({ on: false, t: trace.length }); return; }
      setPlay({ on: true, t: next });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [play.on, motion, trace.length]);
  function togglePlay() {
    if (!trace.length) { setNotice("Connect a few nodes first — Play walks the main path."); return; }
    if (!motion) { // reduced motion: step through, no animation
      setPlay(p => ({ on: false, t: p.t >= trace.length ? 1 : Math.floor(p.t) + 1 }));
      return;
    }
    setPlay(p => p.on ? { ...p, on: false } : { on: true, t: p.t >= trace.length ? 0 : p.t });
  }
  const playEdgeIdx = Math.min(Math.floor(play.t), trace.length - 1);
  const playEdge = trace.length && play.t > 0 ? trace[playEdgeIdx] : null;
  const playFrac = play.t - Math.floor(play.t);
  const packet = playEdge && byId[playEdge.from] && byId[playEdge.to]
    ? cubicPoint(edgeGeom(byId[playEdge.from], byId[playEdge.to]), play.t >= trace.length ? 1 : playFrac) : null;
  const pulseNode = playEdge && (playFrac > 0.82 || play.t >= trace.length) ? playEdge.to : null;

  function exportShareCard() {
    const svg = shareCardSVG(state, accent);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = 1200; c.height = 630;
      c.getContext("2d")!.drawImage(img, 0, 0, 1200, 630);
      c.toBlob(bl => bl && download("nex-diagram-share.png", bl), "image/png");
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    setNotice("Share card 1200×630 exported.");
  }
  function exportTraceVideo() {
    const W = 1280, H = 720, b = bbox(state, 40);
    const k = Math.min((W - 120) / b.w, (H - 150) / b.h);
    const ox = (W - b.w * k) / 2 - b.x * k, oy = 84 + (H - 150 - b.h * k) / 2 - b.y * k;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const ctx = c.getContext("2d")!;
    const mime = ["video/mp4;codecs=avc1", "video/webm;codecs=vp9", "video/webm"].find(m => (window as any).MediaRecorder?.isTypeSupported?.(m));
    if (!mime || !(c as any).captureStream) { setNotice("Trace video is not supported in this browser — share card still works."); return; }
    const rec = new MediaRecorder((c as any).captureStream(30), { mimeType: mime, videoBitsPerSecond: 6_000_000 });
    const chunks: Blob[] = [];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec.onstop = () => download("nex-diagram-trace." + (mime.startsWith("video/mp4") ? "mp4" : "webm"), new Blob(chunks, { type: mime }));
    const path = trace.length ? trace : state.edges.slice(0, 1);
    const dur = Math.max(2.2, path.length * 0.85 + 0.8);
    const draw = (t: number) => { // t in edges walked
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(0,212,255,.55)"; ctx.lineWidth = 1.5; ctx.strokeRect(14, 14, W - 28, H - 28);
      ctx.fillStyle = INK; ctx.font = "800 34px Archivo, sans-serif";
      ctx.fillText("nex—diagram", 48, 62);
      ctx.font = "600 13px Archivo, sans-serif"; ctx.fillStyle = "rgba(140,205,255,.85)";
      ctx.textAlign = "right"; ctx.fillText("SCORPIO BOYZ NEX · AI DRAFTS IT · YOU DRAG IT", W - 48, 58); ctx.textAlign = "left";
      ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k);
      for (const z of state.zones || []) {
        ctx.strokeStyle = "rgba(80,180,255,.32)"; ctx.setLineDash([5, 6]); ctx.lineWidth = 1 / k;
        ctx.strokeRect(z.x, z.y, z.w, z.h); ctx.setLineDash([]);
        ctx.fillStyle = "rgba(140,205,255,.7)"; ctx.font = "700 11px Archivo, sans-serif";
        ctx.fillText(z.label.toUpperCase(), z.x + 14, z.y + 24);
      }
      state.edges.forEach(e => {
        const a = byId[e.from], bb = byId[e.to]; if (!a || !bb) return;
        const g = edgeGeom(a, bb); const idx = path.indexOf(e);
        const done = idx >= 0 && t >= idx + 1, live = idx >= 0 && t > idx && t < idx + 1;
        ctx.strokeStyle = done || live || e.main ? accent : "rgba(120,190,255,.45)";
        ctx.lineWidth = (done || live ? 3 : e.main ? 2.2 : 1.1) / Math.sqrt(k);
        ctx.setLineDash(e.dashed ? [6, 6] : []);
        ctx.beginPath(); ctx.moveTo(g.p1.x, g.p1.y);
        ctx.bezierCurveTo(g.c1.x, g.c1.y, g.c2.x, g.c2.y, g.p2.x, g.p2.y); ctx.stroke(); ctx.setLineDash([]);
        if (e.label) { ctx.fillStyle = "rgba(207,232,255,.9)"; ctx.font = "600 12px Archivo, sans-serif"; ctx.textAlign = "center";
          ctx.fillText(e.label, g.mid.x, g.mid.y - 6); ctx.textAlign = "left"; }
      });
      for (const n of state.nodes) {
        const tone = (TONES as any)[n.tone] || TONES.paper; const w = nodeW(n), h = nodeH(n);
        const arrived = path.some((e, i) => e.to === n.id && t >= i + 0.85);
        ctx.fillStyle = n.tone === "accent" ? accent : tone.fill;
        ctx.strokeStyle = arrived ? accent : "rgba(110,190,255,.6)"; ctx.lineWidth = (arrived ? 2.6 : 1) / Math.sqrt(k);
        ctx.beginPath();
        if (n.shape === "pill") ctx.roundRect(n.x, n.y, w, h, h / 2);
        else if (n.shape === "diamond") { ctx.moveTo(n.x + w / 2, n.y); ctx.lineTo(n.x + w, n.y + h / 2); ctx.lineTo(n.x + w / 2, n.y + h); ctx.lineTo(n.x, n.y + h / 2); ctx.closePath(); }
        else if (n.shape === "db") ctx.ellipse(n.x + w / 2, n.y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
        else ctx.roundRect(n.x, n.y, w, h, 4);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = tone.ink; ctx.textAlign = "center";
        ctx.font = "700 18px Archivo, sans-serif";
        ctx.fillText(n.label, n.x + w / 2, n.y + h / 2 + (n.sub ? -2 : 6));
        if (n.sub) { ctx.globalAlpha = .62; ctx.font = "600 10px Archivo, sans-serif";
          ctx.fillText(n.sub.toUpperCase(), n.x + w / 2, n.y + h / 2 + 18); ctx.globalAlpha = 1; }
        ctx.textAlign = "left";
      }
      if (t > 0 && t < path.length) {
        const e = path[Math.floor(t)]; const g = edgeGeom(byId[e.from], byId[e.to]);
        const frac = t - Math.floor(t);
        for (let i = 6; i >= 1; i--) { // light trail behind the packet
          const tp = cubicPoint(g, Math.max(0, frac - i * 0.045));
          ctx.globalAlpha = 0.32 - i * 0.045; ctx.fillStyle = accent;
          ctx.beginPath(); ctx.arc(tp.x, tp.y, (10 - i) / Math.sqrt(k), 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        const pt = cubicPoint(g, frac);
        ctx.shadowColor = accent; ctx.shadowBlur = 22;
        ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(pt.x, pt.y, 10 / Math.sqrt(k), 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#eaf6ff"; ctx.lineWidth = 2.5 / Math.sqrt(k); ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "rgba(157,185,221,.9)"; ctx.font = "600 14px Archivo, sans-serif";
      ctx.fillText("Free diagram editor — Silent. Loyal. Next.", 48, H - 34);
      ctx.fillStyle = accent; ctx.font = "700 14px Archivo, sans-serif"; ctx.textAlign = "right";
      ctx.fillText("nex-diagram.vercel.app", W - 48, H - 34); ctx.textAlign = "left";
    };
    draw(0); rec.start();
    setNotice("Recording the trace…");
    const t0 = performance.now();
    const frame = (now: number) => {
      const el = (now - t0) / 1000;
      draw(Math.min(path.length, Math.max(0, (el - 0.4) / 0.85)));
      if (el < dur) requestAnimationFrame(frame);
      else { draw(path.length); setTimeout(() => { rec.stop(); setNotice("Trace video exported — check your downloads."); }, 250); }
    };
    requestAnimationFrame(frame);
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
    if (d.kind === "node") moveNode(d.id, snap4(d.nx + dx / view.k), snap4(d.ny + dy / view.k));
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
        <p className="caption">Scorpio Boyz Nex · Silent. Loyal. Next. — AI drafts, <b>you drag it into shape.</b></p>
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
                <button role="menuitem" onClick={() => { exportShareCard(); setExportOpen(false); }}>Share card <span>1200×630 PNG</span></button>
                <button role="menuitem" onClick={() => { exportTraceVideo(); setExportOpen(false); }}>Trace video <span>packet walks the path</span></button>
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
              <circle cx="1.4" cy="1.4" r="1.4" fill="rgba(80,180,255,.22)" />
            </pattern>
            <marker id="arr" markerWidth="10" markerHeight="10" refX="7.5" refY="3.5" orient="auto">
              <path d="M0,0 L8,3.5 L0,7 Z" fill="rgba(140,205,255,.8)" />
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
              const tIdx = trace.indexOf(e);
              const traced = tIdx >= 0 && play.t >= tIdx + 1;
              const tracing = tIdx >= 0 && play.t > tIdx && play.t < tIdx + 1;
              const hot = sel === e.from || sel === e.to || (hoverPath ? hoverPath.has(e.id) : false);
              const dim = hoverPath && !hoverPath.has(e.id);
              const acc = traced || tracing || hot || (e.main && play.t === 0); // during Play, untraced main path stays dim until the packet lights it
              return (
                <g key={e.id} className="edge" opacity={dim ? 0.22 : 1} style={{ animationDelay: `${0.25 + i * 0.05}s` }}>
                  {acc && <path d={g.d} fill="none" stroke={accent} strokeWidth={7} opacity={0.16} strokeLinecap="round" />}
                  <path d={g.d} fill="none" stroke={acc ? accent : "rgba(120,190,255,.42)"}
                    strokeWidth={traced || tracing ? 3 : e.main ? 2.4 : hot ? 2 : 1.1} strokeDasharray={e.dashed ? "6 6" : undefined}
                    markerEnd={acc ? "url(#arr-acc)" : "url(#arr)"} pathLength={1} />
                  {e.label ? (
                    <g className="edge-label">
                      <rect x={g.mid.x - e.label.length * 3.6 - 7} y={g.mid.y - 10 + (e.dashed ? 26 : 0)} width={e.label.length * 7.2 + 14} height={20} rx={10} />
                      <text x={g.mid.x} y={g.mid.y + 4 + (e.dashed ? 26 : 0)}>{e.label}</text>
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
                <g key={`${loadId}-${n.id}`} className={"node tone-" + n.tone + (isSel ? " selected" : "") + (connectFrom === n.id ? " connect-src" : "")}
                  style={{ animationDelay: `${i * 0.045}s`, transformOrigin: `${n.x + w / 2}px ${n.y + h / 2}px` }}
                  tabIndex={0} role="button"
                  aria-label={`Node ${n.label}${n.sub ? ", " + n.sub : ""}. Enter to edit, arrow keys to move.`}
                  onPointerDown={e => { e.stopPropagation(); onPointerDown(e, n.id); }}
                  onPointerEnter={() => setHover(n.id)} onPointerLeave={() => setHover(h => h === n.id ? null : h)}
                  onDoubleClick={() => setEditing(n.id)}
                  onKeyDown={e => {
                    const step = e.shiftKey ? 20 : 4;
                    if (e.key === "Enter") { e.preventDefault(); setSel(n.id); setEditing(n.id); }
                    else if (e.key.startsWith("Arrow")) { e.preventDefault(); moveNode(n.id, n.x + (e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0), n.y + (e.key === "ArrowDown" ? step : e.key === "ArrowUp" ? -step : 0)); }
                    else if (e.key === "Escape") { setSel(null); setEditing(null); setConnectFrom(null); }
                    else if ((e.key === "Delete" || e.key === "Backspace") && editing !== n.id) { e.preventDefault(); setSel(n.id); setTimeout(deleteSel, 0); }
                  }}>
                  {pulseNode === n.id && <rect className="pulse-ring" x={n.x - 7} y={n.y - 7} width={w + 14} height={h + 14} rx={10} fill="none" stroke={accent} strokeWidth={2} />}
                  <g dangerouslySetInnerHTML={{ __html: shapeSVG(n, fill, isSel || n.tone === "accent" ? accent : "rgba(110,190,255,.55)", isSel ? 2.2 : n.tone === "accent" ? 1.8 : 1) }} />
                  <text className="node-icon" x={n.x + 15} y={n.y + 25} fill={t.ink}>{iconFor(n.shape)}</text>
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
            {packet && playEdge && byId[playEdge.from] && byId[playEdge.to] && (
              <g className="packet" pointerEvents="none">
                {[6, 5, 4, 3, 2, 1].map(i => {
                  const tp = cubicPoint(edgeGeom(byId[playEdge.from], byId[playEdge.to]), Math.max(0, (play.t >= trace.length ? 1 : playFrac) - i * 0.045));
                  return <circle key={i} cx={tp.x} cy={tp.y} r={13 - i} fill={accent} opacity={0.5 - i * 0.06} />;
                })}
                <circle cx={packet.x} cy={packet.y} r={20} fill={accent} opacity={0.18} />
                <circle cx={packet.x} cy={packet.y} r={9.5} fill={accent} stroke="#eaf6ff" strokeWidth={2.5} />
              </g>
            )}
          </g>
        </svg>

        <nav className="toolbar" aria-label="Editor tools">
          {toolBtn(play.on ? "Pause" : play.t > 0 && play.t < trace.length ? "Resume" : "Play trace", play.on ? "❚❚" : "▶", togglePlay, { active: play.on, pressed: play.on, title: "Walk a packet along the main path" })}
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

        <p className="mobile-hint">Pan · pinch to zoom · double-tap renames</p>
        <div className="mobile-brand" aria-hidden="true">
          <p className="mobile-brand-tag">Silent. Loyal. <span>Next.</span></p>
          <p className="mobile-brand-sub">Tap Play trace — watch the packet walk the glowing path.</p>
        </div>
        <p className="hint">▶ Play trace walks the main path · hover a node to see its route · drag nodes, double-click renames · autosaves on this device</p>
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
            <p className="panel-note">One colour does the pointing: the selected node, its arrows, the Export button. Pick yours and we check it stays readable on the deep navy.</p>
            <div className="ratio-row">
              <div className="ratio">{ratio.toFixed(2)}<small>:1</small></div>
              <p>{ratio >= 4.5 ? "Passes WCAG AA for text on this navy." : ratio >= 3 ? "Fine for big shapes and arrows; small text in this colour would fail WCAG AA." : "Too dark on this navy — arrows would vanish. Go brighter."}<br />
              <span className="ratio-sub">vs ink {ratioInk.toFixed(2)}:1</span></p>
            </div>
            <div className="swatches">
              {["#00d4ff", "#38bdf8", "#0090ff", "#2563eb", "#00ffb0", "#7c3aed", "#e8f3ff", "#0b3d91"].map(c => (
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
