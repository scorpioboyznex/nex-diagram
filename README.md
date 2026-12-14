<div align="center">

![nex-diagram](docs/banner.png)

# nex-diagram

**AI drafts the diagram. You drag it into shape.**

[![CI](https://img.shields.io/github/actions/workflow/status/scorpioboyznex/nex-diagram/ci.yml?style=for-the-badge&color=00c8ff)](https://github.com/scorpioboyznex/nex-diagram/actions)
[![License MIT](https://img.shields.io/badge/license-MIT-00c8ff?style=for-the-badge)](LICENSE)
[![Free](https://img.shields.io/badge/free-no%20upload%20%C2%B7%20no%20account-00ffb0?style=for-the-badge)](#)
[![Stars](https://img.shields.io/github/stars/scorpioboyznex/nex-diagram?style=for-the-badge&color=ffd60a)](https://github.com/scorpioboyznex/nex-diagram/stargazers)

![nex-diagram — opens straight onto the canvas: a 10-node architecture in blue glowing cyberpunk, one cyan main path](docs/screenshot-editor.png)

![nex-diagram — ten templates as visual thumbnails, not a text list](docs/screenshot-templates.png)

</div>

## Run it in one command

```bash
npx degit scorpioboyznex/nex-diagram nex-diagram && cd nex-diagram && npm install && npm run dev
```

Live: https://nex-diagram.vercel.app — or run it yourself; — everything runs locally in your browser.

## Why

AI diagram skills generate beautiful **static** diagrams. The moment you want to move one box or fix one label, you regenerate everything. nex-diagram is the missing editor: a free web companion where you drag nodes, edit labels inline, restyle with brand tokens, and export anywhere.

## Features

- **Canvas-first** — no landing page; the first screen is a full-viewport editor with a real architecture already on it, ready to drag
- **Blue glowing cyberpunk** — Scorpio Boyz Nex identity: deep navy, one electric-cyan glow accent, quiet dark nodes with blue hairlines. Glow narrates the main path, never decorates everything
- **Play trace** — press Play and a packet walks the main path node to node (pause/resume, reduced-motion steps instead); hover any node to light its route
- **Drag, pan, zoom** — pointer + touch (pinch included) + keyboard (Enter edits, arrows move, Escape deselects)
- **Inline label editing** — double-click any node; shape and colour from the selection bar
- **10 templates with content** — architecture, flowchart, sequence, ER, swimlane, timeline, funnel, mind map, org chart, state machine; visual thumbnails, two-level labels, labelled curved edges
- **Mermaid import** — paste `graph TD` source (diamonds, databases and edge labels included), get an editable diagram
- **Brand token panel** — one accent color, live WCAG contrast check against the deep navy
- **Export** — PNG (2×), SVG, standalone HTML, drawio, a 1200×630 share card, and a trace video (MP4/WebM) of the packet walking your diagram
- **Private by design** — no upload, no account, autosave to localStorage only
- **Accessible** — motion Pause/Resume gate, `prefers-reduced-motion`, self-hosted fonts, mobile 375px canvas-first

## Sister tools

- [MetaClean](https://github.com/scorpioboyznex/metaclean) — free metadata remover for photos & videos
- [freellmwatch](https://github.com/scorpioboyznex/freellmwatch) — watch every free LLM quota in one dashboard
- [model-reclaim](https://github.com/scorpioboyznex/model-reclaim) — reclaim disk from duplicate local AI models
- [clone-guard](https://github.com/scorpioboyznex/clone-guard) — scan a repo before your AI agent opens it
- [nex-mirror](https://github.com/scorpioboyznex/nex-mirror) — mirror any website, prove it's identical

## Attribution

nex-diagram is an independent clean-room editor inspired by [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) (MIT) and its community's request for a companion editor (issue #461). No upstream code was copied. Not affiliated with the upstream project.

## License

MIT © Scorpio Boyz Nex — Silent. Loyal. Next. 🦂

⭐ Star it if it saved you a regeneration.
