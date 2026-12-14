// nex-diagram core logic — pure functions, clean-room, zero dependency.
export const TEMPLATES = [
  { id:'architecture', name:'Architecture', nodes:[['Client','Web / Mobile'],['API','Gateway'],['Service','Core logic'],['DB','Postgres'],['Cache','Redis']], edges:[[0,1],[1,2],[2,3],[2,4]] },
  { id:'flowchart', name:'Flowchart', nodes:[['Start',''],['Valid?','Decision'],['Process',''],['Fix input',''],['Done','']], edges:[[0,1],[1,2],[1,3],[3,1],[2,4]] },
  { id:'sequence', name:'Sequence', nodes:[['User',''],['App',''],['API',''],['Database','']], edges:[[0,1],[1,2],[2,3],[3,2],[2,1]] },
  { id:'er', name:'ER Diagram', nodes:[['users','id · email'],['orders','id · user_id'],['items','id · order_id'],['products','id · price']], edges:[[0,1],[1,2],[3,2]] },
  { id:'swimlane', name:'Swimlane', nodes:[['Request','Customer'],['Review','Support'],['Approve','Manager'],['Ship','Ops']], edges:[[0,1],[1,2],[2,3]] },
  { id:'timeline', name:'Timeline', nodes:[['Q1','Research'],['Q2','Build'],['Q3','Launch'],['Q4','Scale']], edges:[[0,1],[1,2],[2,3]] },
  { id:'funnel', name:'Funnel', nodes:[['Visitors','100%'],['Signups','32%'],['Trials','14%'],['Customers','6%']], edges:[[0,1],[1,2],[2,3]] },
  { id:'mindmap', name:'Mind Map', nodes:[['Idea','Center'],['Audience',''],['Problem',''],['Solution',''],['Channel','']], edges:[[0,1],[0,2],[0,3],[0,4]] },
  { id:'org', name:'Org Chart', nodes:[['CEO',''],['Product',''],['Engineering',''],['Design',''],['Growth','']], edges:[[0,1],[0,2],[0,3],[0,4]] },
  { id:'state', name:'State Machine', nodes:[['Idle',''],['Loading',''],['Ready',''],['Error','']], edges:[[0,1],[1,2],[1,3],[3,1],[2,0]] },
];
let seq = 100;
export function templateState(t) {
  const cols = Math.ceil(Math.sqrt(t.nodes.length));
  const nodes = t.nodes.map(([label, sub], i) => ({
    id: 'n' + (i + 1), label, sub,
    x: 90 + (i % cols) * 240, y: 80 + Math.floor(i / cols) * 170,
  }));
  const edges = t.edges.map(([a, b], i) => ({ id: 'e' + (i + 1), from: nodes[a].id, to: nodes[b].id, label: '' }));
  return { nodes, edges };
}
export function nextId(prefix) { return prefix + (++seq); }
export function parseMermaid(src) {
  const nodes = new Map(); const edges = [];
  const ensure = (raw) => {
    const m = raw.trim().match(/^([A-Za-z0-9_]+)\s*(?:\[\s*"?([^\]"]*)"?\s*\]|\(\s*"?([^)"]*)"?\s*\)|\{\s*"?([^}"]*)"?\s*\})?/);
    if (!m) return null;
    const id = m[1]; const label = m[2] || m[3] || m[4] || id;
    if (!nodes.has(id)) nodes.set(id, { id, label, sub: '' });
    else if (label !== id) nodes.get(id).label = label;
    return id;
  };
  for (const line of String(src).split('\n')) {
    const s = line.trim();
    if (!s || /^(graph|flowchart|sequenceDiagram|%%)/i.test(s)) continue;
    const parts = s.split(/--?>|---|==>|-\.->/);
    if (parts.length > 1) {
      let prev = ensure(parts[0].replace(/\|[^|]*\|/g, ''));
      for (let i = 1; i < parts.length; i++) {
        const cur = ensure(parts[i].replace(/\|[^|]*\|/g, ''));
        if (prev && cur) edges.push({ id: 'e' + (edges.length + 1), from: prev, to: cur, label: '' });
        prev = cur;
      }
    } else ensure(s);
  }
  const list = [...nodes.values()];
  const cols = Math.max(1, Math.ceil(Math.sqrt(list.length)));
  list.forEach((n, i) => { n.x = 90 + (i % cols) * 240; n.y = 80 + Math.floor(i / cols) * 170; });
  return { nodes: list, edges };
}
function lum(hex) {
  const c = hex.replace('#', '');
  const v = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
    .map(x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}
export function contrast(a, b) {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function toSVG(state, accent = '#00c8ff') {
  const W = 1100, H = 700;
  const byId = Object.fromEntries(state.nodes.map(n => [n.id, n]));
  const edges = state.edges.map(e => {
    const a = byId[e.from], b = byId[e.to]; if (!a || !b) return '';
    return `<line x1="${a.x + 88}" y1="${a.y + 34}" x2="${b.x + 88}" y2="${b.y + 34}" stroke="rgba(236,231,220,.45)" stroke-width="1.5" marker-end="url(#arr)"/>`;
  }).join('');
  const nodes = state.nodes.map(n =>
    `<g><rect x="${n.x}" y="${n.y}" width="176" height="68" rx="4" fill="#141926" stroke="rgba(236,231,220,.4)" stroke-width="1.25"/>` +
    `<text x="${n.x + 88}" y="${n.y + 38}" fill="#ece7dc" font-family="Fraunces,Georgia,serif" font-size="19" font-weight="700" text-anchor="middle">${esc(n.label)}</text>` +
    (n.sub ? `<text x="${n.x + 88}" y="${n.y + 57}" fill="#a9a294" font-family="Archivo,sans-serif" font-size="10.5" letter-spacing="1.6" text-anchor="middle">${esc(n.sub)}</text>` : '') + '</g>').join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><marker id="arr" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#a9a294"/></marker></defs><rect width="${W}" height="${H}" fill="#0b0e14"/>${edges}${nodes}</svg>`;
}
export function toHTML(state, accent) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>nex-diagram export</title></head><body style="margin:0;background:#0b0e14;display:grid;place-items:center;min-height:100vh">${toSVG(state, accent)}</body></html>`;
}
export function toDrawio(state) {
  const cells = state.nodes.map(n =>
    `<mxCell id="${esc(n.id)}" value="${esc(n.label)}" style="rounded=1;fillColor=#141926;strokeColor=#ece7dc;fontColor=#ece7dc;" vertex="1" parent="1"><mxGeometry x="${n.x}" y="${n.y}" width="170" height="64" as="geometry"/></mxCell>`).join('');
  const edges = state.edges.map(e =>
    `<mxCell id="${esc(e.id)}" style="edgeStyle=orthogonalEdgeStyle;strokeColor=#00c8ff;" edge="1" parent="1" source="${esc(e.from)}" target="${esc(e.to)}"><mxGeometry relative="1" as="geometry"/></mxCell>`).join('');
  return `<mxfile><diagram name="nex-diagram"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}${edges}</root></mxGraphModel></diagram></mxfile>`;
}
