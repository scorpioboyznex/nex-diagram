<div align="center">

![nex-diagram](docs/banner.png)

# nex-diagram

**AI drafts the diagram. You drag it into shape.**

[![CI](https://img.shields.io/github/actions/workflow/status/scorpioboyznex/nex-diagram/ci.yml?style=for-the-badge&color=00c8ff)](https://github.com/scorpioboyznex/nex-diagram/actions)
[![License MIT](https://img.shields.io/badge/license-MIT-00c8ff?style=for-the-badge)](LICENSE)
[![Free](https://img.shields.io/badge/free-no%20upload%20%C2%B7%20no%20account-00ffb0?style=for-the-badge)](#)
[![Stars](https://img.shields.io/github/stars/scorpioboyznex/nex-diagram?style=for-the-badge&color=ffd60a)](https://github.com/scorpioboyznex/nex-diagram/stargazers)

![nex-diagram hero — AI drafts the diagram, you drag it into shape](docs/screenshot-hero.png)

![nex-diagram editor — the desk](docs/screenshot-editor.png)

</div>

## Run it in one command

```bash
npx degit scorpioboyznex/nex-diagram nex-diagram && cd nex-diagram && npm install && npm run dev
```

Live: https://nex-diagram.vercel.app — or run it yourself; — everything runs locally in your browser.

## Why

AI diagram skills generate beautiful **static** diagrams. The moment you want to move one box or fix one label, you regenerate everything. nex-diagram is the missing editor: a free web companion where you drag nodes, edit labels inline, restyle with brand tokens, and export anywhere.

## Features

- **Drag-node canvas** — SVG editor, pointer + keyboard (Enter edits, arrows move, Escape deselects)
- **Inline label editing** — double-click any node
- **10 templates** — architecture, flowchart, sequence, ER, swimlane, timeline, funnel, mind map, org chart, state machine
- **Mermaid import** — paste `graph TD` source, get an editable diagram
- **Brand token panel** — one accent color, live WCAG contrast check
- **Export** — PNG, SVG, standalone HTML, drawio
- **Private by design** — no upload, no account, autosave to localStorage only
- **Accessible** — motion Pause/Resume gate, `prefers-reduced-motion`, mobile 375px clean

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
