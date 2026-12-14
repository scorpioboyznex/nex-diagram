// nex-diagram core — pure functions, clean-room, zero dependency.
// Node tuple: [label, sub, x, y, shape, tone, width]
// Edge tuple: [fromIndex, toIndex, label, dashed?]
// Scorpio Boyz Nex identity: blue glowing cyberpunk, editorial discipline kept.
// Deep navy + ONE electric-cyan glow accent. Tone names survive for saved
// diagrams; fills stay dark and quiet so glow narrates the main path only.
export const TONES = {
  paper:  { fill: '#0a1a38', ink: '#e8f3ff' },
  ink:    { fill: '#0b3d91', ink: '#eaf6ff' },
  butter: { fill: '#0c1e3d', ink: '#e8f3ff' },
  sage:   { fill: '#0a1c36', ink: '#e8f3ff' },
  sky:    { fill: '#0d2147', ink: '#e8f3ff' },
  clay:   { fill: '#0b1b3a', ink: '#e8f3ff' },
  lilac:  { fill: '#0e1e42', ink: '#e8f3ff' },
  accent: { fill: '#00d4ff', ink: '#02101f' },
};
export const ICONS = { pill:'◉', rect:'▭', diamond:'◇', db:'⛁', doc:'▤', queue:'≋', hex:'⬡', note:'✎' };
export const iconFor = shape => ICONS[shape] || '▭';
export const snap4 = v => Math.round(v / 4) * 4;
export const PAPER = '#050d21';
export const INK = '#d9ecff';
export const ACCENT = '#00d4ff';

export const TEMPLATES = [
  { id:'architecture', name:'Architecture', blurb:'A shop that has to stay up on payday',
    zones:[['Front door',40,84,264,512],['Gate',336,84,264,512],['Money & after',632,84,560,512]],
    nodes:[
      ['Customer','browses · buys',76,140,'pill','paper',192],
      ['Web storefront','Next.js · SSR',76,320,'rect','paper',192],
      ['Edge CDN','cache · TLS · WAF',372,140,'hex','paper',192],
      ['API Gateway','rate limit · routing',372,320,'rect','ink',192],
      ['Checkout','cart · totals · tax',668,140,'rect','accent',192],
      ['Pay safely?','fraud check',664,308,'diamond','paper',200],
      ['Orders DB','Postgres · orders',956,140,'db','paper',192],
      ['Job queue','emails · webhooks',956,320,'queue','paper',192],
      ['Fulfilment','pick · pack · ship',668,484,'rect','paper',192],
      ['Invoice','PDF · tax record',956,484,'doc','paper',192],
    ],
    // edge tuple: [from, to, label, dashed, main] — main = the one story the
    // diagram tells; Play/trace walks it in order.
    edges:[[0,1,'opens',0,1],[1,3,'API calls',0,1],[1,2,'HTTPS'],[2,3,'cached pages'],[3,4,'POST /cart',0,1],[4,5,'charge',0,1],[5,6,'paid',0,1],[6,7,'order.paid',0,1],[7,8,'ship it',0,1],[6,9,'bill it'],[5,4,'declined — retry',1]] },
  { id:'flowchart', name:'Flowchart', blurb:'A signup form that forgives typos',
    nodes:[
      ['Start','lands on form',90,90,'pill','butter',180],['Fill form','email · password',90,250,'rect','sky',190],
      ['Valid?','check every field',360,240,'diamond','clay',210],['Show errors','plain words, inline',360,430,'rect','butter',200],
      ['Create account','hash · store',650,240,'rect','ink',200],['Verify email','magic link',650,90,'doc','paper',190],
      ['Welcome tour','3 steps, skippable',920,90,'rect','sage',200],['First project','empty state that helps',920,250,'rect','accent',210],
      ['Stuck?','nudge after a day',920,430,'note','butter',190],
    ], edges:[[0,1,''],[1,2,'submit'],[2,3,'no'],[3,1,'fix & retry'],[2,4,'yes'],[4,5,'send'],[5,6,'clicked'],[6,7,''],[7,8,'no project yet',1]] },
  { id:'sequence', name:'Sequence', blurb:'One payment, four handshakes',
    nodes:[
      ['Buyer','taps Pay',70,110,'pill','butter',170],['App','checkout screen',70,300,'rect','sky',180],
      ['API','our server',350,200,'rect','ink',190],['Stripe','card charge',640,110,'hex','lilac',190],
      ['Bank','issuer check',640,320,'db','sage',180],['Webhook','payment.succeeded',930,200,'queue','clay',210],
      ['Receipt','email + PDF',930,400,'doc','paper',180],
    ], edges:[[0,1,'Pay'],[1,2,'POST /pay'],[2,3,'charge'],[3,4,'authorize'],[4,3,'approved'],[3,2,'200 OK'],[2,1,'done'],[3,5,'event'],[5,6,'send']] },
  { id:'er', name:'ER Diagram', blurb:'The tables behind the shop',
    nodes:[
      ['users','id · email · name',80,110,'db','sky',200],['orders','id · user_id · total',400,110,'db','ink',220],
      ['order_items','id · order_id · qty',720,110,'db','sage',220],['products','id · sku · price',720,330,'db','butter',210],
      ['payments','id · order_id · status',400,330,'db','clay',230],['addresses','id · user_id · city',80,330,'db','lilac',220],
      ['reviews','id · product_id · stars',720,520,'db','paper',230],
      ['soft deletes','deleted_at everywhere',80,520,'note','butter',210],
    ], edges:[[0,1,'places 1—n'],[1,2,'contains'],[3,2,'listed in'],[1,4,'paid by'],[0,5,'ships to'],[3,6,'rated in'],[0,7,'never hard-delete',1]] },
  { id:'swimlane', name:'Swimlane', blurb:'A refund, passed hand to hand',
    zones:[['Customer',40,80,250,520],['Support',310,80,250,520],['Manager',580,80,250,520],['Ops',850,80,250,520]],
    nodes:[
      ['Request refund','with order no.',76,150,'pill','butter',180],['Check order','within 30 days?',346,250,'diamond','sky',190],
      ['Approve','over Rp500rb',616,150,'rect','ink',180],['Process payout','bank transfer',886,250,'rect','sage',190],
      ['Email receipt','proof attached',886,420,'doc','paper',190],['Close ticket','CSAT survey',346,470,'rect','lilac',180],
    ], edges:[[0,1,'chat'],[1,2,'big amount'],[1,3,'small, auto'],[2,3,'approved'],[3,4,''],[4,5,'done']] },
  { id:'timeline', name:'Timeline', blurb:'A year, told in four seasons',
    nodes:[
      ['Q1 · Research','talk to 20 users',70,300,'pill','sky',210],['Q2 · Build','ugly but working',340,180,'rect','butter',210],
      ['Q3 · Launch','first 100 customers',610,300,'rect','accent',220],['Q4 · Scale','hire · automate',880,180,'rect','ink',210],
      ['Kill list','features we dropped',340,440,'note','clay',210],['North star','weekly active teams',880,440,'hex','sage',220],
    ], edges:[[0,1,''],[1,2,''],[2,3,''],[1,4,'said no',1],[3,5,'measured by']] },
  { id:'funnel', name:'Funnel', blurb:'Where the visitors actually go',
    nodes:[
      ['Visitors','100% · 48,200',430,70,'rect','sky',260],['Signups','32% · 15,400',460,200,'rect','sage',200],
      ['Trials','14% · 6,750',485,330,'rect','butter',150],['Customers','6% · 2,890',500,460,'rect','accent',120],
      ['Biggest leak','pricing page',120,330,'note','clay',190],['Best channel','search, not ads',830,200,'note','lilac',200],
    ], edges:[[0,1,''],[1,2,''],[2,3,''],[4,1,'fix this first',1],[5,0,'feeds',1]] },
  { id:'mindmap', name:'Mind Map', blurb:'One idea, five honest questions',
    nodes:[
      ['The idea','one sentence',470,280,'pill','ink',200],['Audience','who hurts most?',110,110,'rect','sky',200],
      ['Problem','in their words',110,450,'rect','clay',200],['Solution','smallest useful',830,110,'rect','sage',200],
      ['Channel','where they gather',830,450,'rect','butter',210],['Price','what it replaces',470,90,'hex','lilac',190],
      ['Proof','one real quote',470,480,'doc','paper',190],
    ], edges:[[0,1,'for whom'],[0,2,'why now'],[0,3,'how'],[0,4,'where'],[0,5,''],[0,6,'']] },
  { id:'org', name:'Org Chart', blurb:'Small team, clear owners',
    nodes:[
      ['Founder','final call',470,70,'pill','ink',200],['Product','roadmap · research',90,260,'rect','sky',210],
      ['Engineering','build · reliability',370,260,'rect','sage',220],['Design','brand · interface',650,260,'rect','lilac',210],
      ['Growth','content · partnerships',920,260,'rect','butter',220],['Support','answers in < 1 day',370,460,'rect','paper',220],
      ['Ops','money · legal',650,460,'doc','clay',190],
    ], edges:[[0,1,''],[0,2,''],[0,3,''],[0,4,''],[2,5,'escalates'],[0,6,'signs off']] },
  { id:'state', name:'State Machine', blurb:'An order that cannot get lost',
    nodes:[
      ['Idle','waiting',90,280,'pill','sky',170],['Loading','fetching',330,140,'rect','butter',180],
      ['Ready','showing data',590,140,'rect','sage',190],['Error','retry offered',590,420,'diamond','clay',200],
      ['Saving','optimistic UI',850,140,'rect','lilac',190],['Saved','synced ✓',850,420,'pill','ink',170],
    ], edges:[[0,1,'open'],[1,2,'200'],[1,3,'timeout'],[3,1,'retry'],[2,4,'edit'],[4,5,'ack'],[5,2,'back'],[2,0,'close',1]] },
];

export function nodeH(n) { return n.shape === 'diamond' ? 104 : n.shape === 'note' ? 92 : n.h || 72; }
export function nodeW(n) { return n.w || 190; }

export function templateState(t) {
  const nodes = t.nodes.map(([label, sub, x, y, shape, tone, w], i) => ({
    id: 'n' + (i + 1), label, sub: sub || '', x, y, shape: shape || 'rect', tone: tone || 'paper', w: w || 190,
  }));
  const edges = t.edges.map(([a, b, label, dashed, main], i) => ({
    id: 'e' + (i + 1), from: nodes[a].id, to: nodes[b].id, label: label || '', dashed: !!dashed, main: !!main,
  }));
  return { nodes, edges, zones: (t.zones || []).map(([label, x, y, w, h]) => ({ label, x, y, w, h })) };
}
let seq = 1000;
export function nextId(prefix) { return prefix + (++seq); }

export function parseMermaid(src) {
  const nodes = new Map(); const edges = [];
  const ensure = (raw) => {
    const s = raw.trim();
    const m = s.match(/^([A-Za-z0-9_]+)\s*(?:\[\(([^)]*)\)\]|\[\s*"?([^\]"]*)"?\s*\]|\(\(\s*"?([^)"]*)"?\s*\)\)|\(\s*"?([^)"]*)"?\s*\)|\{\s*"?([^}"]*)"?\s*\})?/);
    if (!m) return null;
    const id = m[1];
    const label = m[2] || m[3] || m[4] || m[5] || m[6] || id;
    const shape = m[2] ? 'db' : m[6] ? 'diamond' : (m[4] || m[5]) ? 'pill' : 'rect';
    if (!nodes.has(id)) nodes.set(id, { id, label, sub: '', shape, tone: 'paper', w: 190 });
    else if (label !== id) { nodes.get(id).label = label; nodes.get(id).shape = shape; }
    return id;
  };
  for (const line of String(src).split('\n')) {
    const s = line.trim();
    if (!s || /^(graph|flowchart|sequenceDiagram|%%)/i.test(s)) continue;
    const labelMatch = s.match(/--\s*([^->|]+?)\s*-->/);
    const parts = s.split(/--[^->]*-->|---?>|---|==>|-\.->/);
    if (parts.length > 1) {
      let prev = ensure(parts[0].replace(/\|[^|]*\|/g, ''));
      for (let i = 1; i < parts.length; i++) {
        const pipe = parts[i].match(/^\|([^|]*)\|/);
        const cur = ensure(parts[i].replace(/\|[^|]*\|/g, ''));
        if (prev && cur) edges.push({ id: 'e' + (edges.length + 1), from: prev, to: cur, label: (pipe ? pipe[1] : labelMatch ? labelMatch[1].trim() : ''), dashed: false });
        prev = cur;
      }
    } else ensure(s);
  }
  const list = [...nodes.values()];
  const cols = Math.max(1, Math.ceil(Math.sqrt(list.length * 1.6)));
  list.forEach((n, i) => { n.x = 92 + (i % cols) * 272; n.y = 92 + Math.floor(i / cols) * 180; n.tone = 'paper'; });
  if (list[0]) list[0].tone = 'ink';
  return { nodes: list, edges, zones: [] };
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

/** Anchor points on node borders + a cubic curve between them. */
export function edgeGeom(a, b) {
  const aw = nodeW(a), ah = nodeH(a), bw = nodeW(b), bh = nodeH(b);
  const ac = { x: a.x + aw / 2, y: a.y + ah / 2 }, bc = { x: b.x + bw / 2, y: b.y + bh / 2 };
  const dx = bc.x - ac.x, dy = bc.y - ac.y;
  let p1, p2, c1, c2;
  if (Math.abs(dx) >= Math.abs(dy) * 0.9) {
    const s = dx >= 0 ? 1 : -1;
    p1 = { x: ac.x + s * aw / 2, y: ac.y }; p2 = { x: bc.x - s * bw / 2, y: bc.y };
    const bend = Math.max(36, Math.abs(p2.x - p1.x) * 0.45);
    c1 = { x: p1.x + s * bend, y: p1.y }; c2 = { x: p2.x - s * bend, y: p2.y };
  } else {
    const s = dy >= 0 ? 1 : -1;
    p1 = { x: ac.x, y: ac.y + s * ah / 2 }; p2 = { x: bc.x, y: bc.y - s * bh / 2 };
    const bend = Math.max(36, Math.abs(p2.y - p1.y) * 0.45);
    c1 = { x: p1.x, y: p1.y + s * bend }; c2 = { x: p2.x, y: p2.y - s * bend };
  }
  const mid = {
    x: 0.125 * p1.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * p2.x,
    y: 0.125 * p1.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * p2.y,
  };
  return { d: `M${p1.x},${p1.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${p2.x},${p2.y}`, mid, p1, c1, c2, p2 };
}

/** SVG element string for one node shape (shared by canvas + export). */
export function shapeSVG(n, fill, stroke, sw = 1.6) {
  const w = nodeW(n), h = nodeH(n), x = n.x, y = n.y;
  const common = `fill="${fill}" stroke="${stroke}" stroke-width="${sw}"`;
  switch (n.shape) {
    case 'pill': return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" ${common}/>`;
    case 'diamond': return `<polygon points="${x + w / 2},${y} ${x + w},${y + h / 2} ${x + w / 2},${y + h} ${x},${y + h / 2}" ${common} stroke-linejoin="round"/>`;
    case 'db': return `<path d="M${x},${y + 12} A${w / 2},12 0 0 1 ${x + w},${y + 12} L${x + w},${y + h - 12} A${w / 2},12 0 0 1 ${x},${y + h - 12} Z" ${common}/><path d="M${x},${y + 12} A${w / 2},12 0 0 0 ${x + w},${y + 12}" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;
    case 'doc': return `<path d="M${x},${y} L${x + w - 22},${y} L${x + w},${y + 22} L${x + w},${y + h} L${x},${y + h} Z" ${common} stroke-linejoin="round"/><path d="M${x + w - 22},${y} L${x + w - 22},${y + 22} L${x + w},${y + 22}" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;
    case 'queue': return `<polygon points="${x + 18},${y} ${x + w},${y} ${x + w - 18},${y + h} ${x},${y + h}" ${common} stroke-linejoin="round"/>`;
    case 'hex': return `<polygon points="${x + 20},${y} ${x + w - 20},${y} ${x + w},${y + h / 2} ${x + w - 20},${y + h} ${x + 20},${y + h} ${x},${y + h / 2}" ${common} stroke-linejoin="round"/>`;
    case 'note': return `<g transform="rotate(-2 ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" ${common}/><path d="M${x + w - 20},${y + h} L${x + w},${y + h - 20} L${x + w},${y + h} Z" fill="rgba(0,212,255,.25)"/></g>`;
    default: return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" ${common}/>`;
  }
}

export function bbox(state, pad = 48) {
  if (!state.nodes.length) return { x: 0, y: 0, w: 1100, h: 700 };
  const minX = Math.min(...state.nodes.map(n => n.x), ...(state.zones || []).map(z => z.x)) - pad;
  const minY = Math.min(...state.nodes.map(n => n.y), ...(state.zones || []).map(z => z.y)) - pad;
  const maxX = Math.max(...state.nodes.map(n => n.x + nodeW(n)), ...(state.zones || []).map(z => z.x + z.w)) + pad;
  const maxY = Math.max(...state.nodes.map(n => n.y + nodeH(n)), ...(state.zones || []).map(z => z.y + z.h)) + pad;
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

export function toSVG(state, accent = ACCENT) {
  const b = bbox(state);
  const byId = Object.fromEntries(state.nodes.map(n => [n.id, n]));
  const zones = (state.zones || []).map(z =>
    `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="4" fill="rgba(0,140,255,.05)" stroke="rgba(80,180,255,.32)" stroke-width="1" stroke-dasharray="5 6"/>` +
    `<text x="${z.x + 16}" y="${z.y + 26}" font-family="Archivo,sans-serif" font-size="11" font-weight="700" letter-spacing="2.4" fill="rgba(140,205,255,.75)">${esc(z.label.toUpperCase())}</text>`).join('');
  const edges = state.edges.map(e => {
    const a = byId[e.from], c = byId[e.to]; if (!a || !c) return '';
    const g = edgeGeom(a, c);
    const dy = e.dashed ? 26 : 0;
    const label = e.label ? `<g><rect x="${g.mid.x - e.label.length * 3.6 - 7}" y="${g.mid.y - 10 + dy}" width="${e.label.length * 7.2 + 14}" height="20" rx="10" fill="${PAPER}" stroke="rgba(80,180,255,.35)"/><text x="${g.mid.x}" y="${g.mid.y + 4 + dy}" font-family="Archivo,sans-serif" font-size="11" font-weight="600" fill="${INK}" text-anchor="middle">${esc(e.label)}</text></g>` : '';
    return `<path d="${g.d}" fill="none" stroke="${e.main ? accent : 'rgba(120,190,255,.45)'}" stroke-width="${e.main ? 2.4 : 1.1}" ${e.dashed ? 'stroke-dasharray="6 6"' : ''} marker-end="url(#${e.main ? 'arr-acc' : 'arr'})"/>${label}`;
  }).join('');
  const nodes = state.nodes.map(n => {
    const t = TONES[n.tone] || TONES.paper; const w = nodeW(n), h = nodeH(n);
    const fill = n.tone === 'accent' ? accent : t.fill;
    return `<g>${shapeSVG(n, fill, n.tone === 'accent' ? accent : 'rgba(110,190,255,.6)', n.tone === 'accent' ? 2 : 1)}` +
      `<text x="${n.x + 14}" y="${n.y + 24}" fill="${t.ink}" opacity=".55" font-family="Archivo,sans-serif" font-size="13" text-anchor="middle">${iconFor(n.shape)}</text>` +
      `<text x="${n.x + w / 2}" y="${n.y + h / 2 + (n.sub ? -2 : 6)}" fill="${t.ink}" font-family="Archivo,sans-serif" font-size="18" font-weight="600" text-anchor="middle">${esc(n.label)}</text>` +
      (n.sub ? `<text x="${n.x + w / 2}" y="${n.y + h / 2 + 19}" fill="${t.ink}" opacity=".62" font-family="Archivo,sans-serif" font-size="10.5" font-weight="600" letter-spacing="1.4" text-anchor="middle">${esc(n.sub.toUpperCase())}</text>` : '') + '</g>';
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(b.w)}" height="${Math.round(b.h)}" viewBox="${b.x} ${b.y} ${b.w} ${b.h}"><defs><marker id="arr" markerWidth="10" markerHeight="10" refX="7.5" refY="3.5" orient="auto"><path d="M0,0 L8,3.5 L0,7 Z" fill="rgba(140,205,255,.8)"/></marker><marker id="arr-acc" markerWidth="10" markerHeight="10" refX="7.5" refY="3.5" orient="auto"><path d="M0,0 L8,3.5 L0,7 Z" fill="${accent}"/></marker><pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="1.4" cy="1.4" r="1.4" fill="rgba(80,180,255,.22)"/></pattern></defs><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${PAPER}"/><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="url(#dots)"/>${zones}${edges}${nodes}</svg>`;
}
export function toHTML(state, accent) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>nex-diagram export</title></head><body style="margin:0;background:${PAPER};display:grid;place-items:center;min-height:100vh">${toSVG(state, accent)}</body></html>`;
}
export function toDrawio(state) {
  const styleFor = n => ({ diamond: 'rhombus;', db: 'shape=cylinder3;', pill: 'rounded=1;arcSize=50;', doc: 'shape=document;', queue: 'shape=parallelogram;', hex: 'shape=hexagon;' }[n.shape] || 'rounded=1;');
  const cells = state.nodes.map(n => {
    const t = TONES[n.tone] || TONES.paper;
    return `<mxCell id="${esc(n.id)}" value="${esc(n.label)}${n.sub ? '&#10;' + esc(n.sub) : ''}" style="${styleFor(n)}fillColor=${t.fill};strokeColor=${INK};fontColor=${t.ink};" vertex="1" parent="1"><mxGeometry x="${n.x}" y="${n.y}" width="${nodeW(n)}" height="${nodeH(n)}" as="geometry"/></mxCell>`;
  }).join('');
  const edges = state.edges.map(e =>
    `<mxCell id="${esc(e.id)}" value="${esc(e.label || '')}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;strokeColor=${INK};" edge="1" parent="1" source="${esc(e.from)}" target="${esc(e.to)}"><mxGeometry relative="1" as="geometry"/></mxCell>`).join('');
  return `<mxfile><diagram name="nex-diagram"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells}${edges}</root></mxGraphModel></diagram></mxfile>`;
}

/** Ordered edges Play/trace walks: flagged main path if present, else the
 *  longest simple path through the graph (the story, not every branch). */
export function tracePath(state) {
  const ids = new Set(state.nodes.map(n => n.id));
  const edges = state.edges.filter(e => ids.has(e.from) && ids.has(e.to) && e.from !== e.to);
  const main = edges.filter(e => e.main);
  if (main.length) return main;
  const out = new Map();
  for (const e of edges) { if (!out.has(e.from)) out.set(e.from, []); out.get(e.from).push(e); }
  let best = [];
  const walk = (node, seen, path) => {
    if (path.length > best.length) best = [...path];
    for (const e of out.get(node) || []) {
      if (seen.has(e.to)) continue;
      seen.add(e.to); path.push(e); walk(e.to, seen, path); path.pop(); seen.delete(e.to);
    }
  };
  for (const n of state.nodes) walk(n.id, new Set([n.id]), []);
  return best;
}

/** Edge ids on the route through one node (ancestors + descendants). */
export function pathForNode(state, id) {
  const up = new Set(), down = new Set();
  const collect = (node, dir, acc) => {
    for (const e of state.edges) {
      const hit = dir === 'up' ? e.to === node : e.from === node;
      const next = dir === 'up' ? e.from : e.to;
      if (hit && !acc.has(e.id)) { acc.add(e.id); collect(next, dir, acc); }
    }
  };
  collect(id, 'up', up); collect(id, 'down', down);
  return new Set([...up, ...down]);
}

export function cubicPoint(g, t) {
  const u = 1 - t;
  return {
    x: u*u*u*g.p1.x + 3*u*u*t*g.c1.x + 3*u*t*t*g.c2.x + t*t*t*g.p2.x,
    y: u*u*u*g.p1.y + 3*u*u*t*g.c1.y + 3*u*t*t*g.c2.y + t*t*t*g.p2.y,
  };
}

/** 1200×630 share card: the diagram, framed like a magazine cover. */
export function shareCardSVG(state, accent = ACCENT, title = 'nex-diagram') {
  const b = bbox(state, 24);
  const W = 1200, H = 630, top = 118, bottom = 64, side = 56;
  const k = Math.min((W - side * 2) / b.w, (H - top - bottom) / b.h);
  const tx = (W - b.w * k) / 2 - b.x * k, ty = top + (H - top - bottom - b.h * k) / 2 - b.y * k;
  const inner = toSVG(state, accent)
    .replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
    .replace(/<rect x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*" fill="#050d21"\/>/, '')
    .replace(/<rect x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*" fill="url\(#dots\)"\/>/, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<rect width="${W}" height="${H}" fill="${PAPER}"/>` +
    `<rect x="14" y="14" width="${W - 28}" height="${H - 28}" fill="none" stroke="rgba(0,212,255,.55)" stroke-width="1.5"/>` +
    `<text x="${side}" y="72" font-family="Archivo,sans-serif" font-size="42" font-weight="800" letter-spacing="-.5" fill="${INK}">nex<tspan fill="${accent}">—</tspan>diagram</text>` +
    `<text x="${W - side}" y="66" font-family="Archivo,sans-serif" font-size="15" font-weight="600" letter-spacing="2.2" fill="rgba(140,205,255,.8)" text-anchor="end">SCORPIO BOYZ NEX · AI DRAFTS IT · YOU DRAG IT INTO SHAPE</text>` +
    `<line x1="${side}" y1="92" x2="${W - side}" y2="92" stroke="rgba(80,180,255,.4)" stroke-width="1"/>` +
    `<g transform="translate(${tx} ${ty}) scale(${k})">${inner}</g>` +
    `<line x1="${side}" y1="${H - 48}" x2="${W - side}" y2="${H - 48}" stroke="rgba(80,180,255,.4)" stroke-width="1"/>` +
    `<text x="${side}" y="${H - 24}" font-family="Archivo,sans-serif" font-size="15" font-weight="600" fill="rgba(157,185,221,.9)">Free diagram editor — Silent. Loyal. Next. — no upload, no account</text>` +
    `<text x="${W - side}" y="${H - 24}" font-family="Archivo,sans-serif" font-size="15" font-weight="700" fill="${accent}" text-anchor="end">nex-diagram.vercel.app</text>` +
    `</svg>`;
}
