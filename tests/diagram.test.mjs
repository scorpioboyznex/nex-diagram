import { test } from 'node:test';
import assert from 'node:assert';
import { TEMPLATES, templateState, parseMermaid, contrast, toSVG, toHTML, toDrawio } from '../lib/diagram.mjs';
test('10 templates with nodes+edges', () => { assert.equal(TEMPLATES.length, 10);
  for (const t of TEMPLATES) { const s = templateState(t); assert.ok(s.nodes.length >= 4); assert.ok(s.edges.length >= 3); } });
test('mermaid import parses nodes and edges', () => { const s = parseMermaid('graph TD\n A[User] --> B[App]\n B --> C[API]');
  assert.equal(s.nodes.length, 3); assert.equal(s.edges.length, 2); assert.equal(s.nodes[0].label, 'User'); });
test('contrast black/white = 21', () => assert.ok(Math.abs(contrast('#000000', '#ffffff') - 21) < 0.1));
test('exports contain labels', () => { const s = templateState(TEMPLATES[0]);
  assert.ok(toSVG(s).includes('Customer')); assert.ok(toHTML(s).includes('<svg')); assert.ok(toDrawio(s).includes('mxGraphModel')); });
test('svg escapes labels', () => { const s = { nodes: [{ id: 'n1', label: '<x>', sub: '', x: 0, y: 0 }], edges: [] };
  assert.ok(!toSVG(s).includes('<x>')); });
import { edgeGeom, shapeSVG, bbox } from '../lib/diagram.mjs';
test('templates are rich: >=6 nodes, shapes and edge labels present', () => {
  for (const t of TEMPLATES) { const s = templateState(t);
    assert.ok(s.nodes.length >= 6, t.id);
    assert.ok(new Set(s.nodes.map(n => n.shape)).size >= 2, t.id + ' shape variety');
    assert.ok(s.edges.some(e => e.label), t.id + ' edge labels');
    assert.ok(s.nodes.every(n => n.sub), t.id + ' two-level labels'); }
});
test('default architecture is dense', () => { const s = templateState(TEMPLATES[0]);
  assert.ok(s.nodes.length >= 14); assert.ok(s.zones.length >= 3); });
test('mermaid shapes + labels parse', () => {
  const s = parseMermaid('graph TD\n A[User] --> B{Valid?}\n B -->|yes| C[(DB)]');
  assert.equal(s.nodes.find(n => n.id === 'B').shape, 'diamond');
  assert.equal(s.nodes.find(n => n.id === 'C').shape, 'db');
  assert.ok(s.edges.some(e => e.label === 'yes')); });
test('edge geometry curves and export carries shapes', () => {
  const s = templateState(TEMPLATES[0]);
  assert.ok(edgeGeom(s.nodes[0], s.nodes[1]).d.includes('C'));
  assert.ok(shapeSVG(s.nodes[9], '#fff', '#000').includes('polygon'));
  const svg = toSVG(s); assert.ok(svg.includes('API Gateway')); assert.ok(svg.includes('POST /cart'));
  assert.ok(bbox(s).w > 1000); });
