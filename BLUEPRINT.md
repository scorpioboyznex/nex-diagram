# nex-diagram — Blueprint Rombak Art Direction (14 Des 2026)

OK Dony 14 Des 2026 17:18 WIB. Audit v1: 4,5/10 AI slop (canvas kosong 70%,
pill identik, font system-ui, neon stempel MetaClean, mobile menyusut).
Fungsi editor TIDAK diubah perilakunya: drag-node, edit label inline,
10 template, import Mermaid, brand token + WCAG, export PNG/SVG/HTML/drawio,
autosave localStorage, motion gate, keyboard-first.

## Referensi visual premium (clean-room, yang diambil)
- **Excalidraw**: canvas memenuhi layar sejak detik pertama; toolbar ringkas
  melayang di atas canvas, bukan formulir di atasnya. Diambil: canvas-first.
- **tldraw**: UI editor = brand; panel samping disiplin, satu aksen warna,
  tipografi disengaja. Diambil: panel + hierarki kontrol.
- **diagram-design (sumber, MIT)**: editorial — tipografi majalah, ruang
  berani, diagram sebagai karya. Diambil: bahasa editorialnya, diterjemahkan
  ke dark. Bukan disalin; kode & aset sendiri.
- DESIGN.md library: figma (panel editor disiplin) + linear (dark UI,
  satu aksen, type ketat) — `~/workspace/design-references/awesome-design-md/`.

## Satu ide visual kuat
**"Meja redaksi gelap" (editorial-dark drafting desk).** Layar = meja gambar
editor majalah di malam hari: kertas grafik gelap full-bleed, node = kartu
indeks majalah (sudut nyaris siku, garis rambut, nomor urut kecil, label
serif), masthead tipografi editorial di atas, aksen neon-blue Scorpio Boyz
Nex HANYA untuk seleksi/edge/aksi primer. Semua glowing = tidak ada yang
glowing; glow disimpan untuk satu momen: node terpilih.

Hero sentence: "AI drafts the diagram. You drag it into shape."
Scroll unit: bukan scroll — satu layar kerja (app shell). Satu momen
interaktif: drag node di kertas grafik full-bleed.

## Sistem visual
- Font (runtime <link>, max 2): display **Fraunces** (serif editorial,
  optical sizing) untuk masthead + label node; body/UI **Archivo** untuk
  kontrol. Mono kecil untuk nomor/eyebrow pakai Archivo tracking lebar
  (tanpa font ketiga).
- Warna: kertas `#0b0e14`, tinta `#ece7dc` (putih kertas hangat), garis
  rambut `rgba(236,231,220,.14)`, grid grafik dua tingkat, aksen dinamis
  brand-token (default neon-blue `#00c8ff`) hanya seleksi/edge/primer.
  Destruktif merah bata `#e5484d` outline, tidak pernah pill sama.
- Node: kartu indeks 176×68, radius 4 (nyaris siku), fill kertas sedikit
  lebih terang dari canvas, border garis rambut, nomor urut `01` kecil di
  pojok, label Fraunces 17, sublabel Archivo 11 uppercase tracking.
  Terpilih: border aksen 2px + glow aksen satu-satunya di halaman.
- Edge: garis 1.5px warna tinta redup, arrowhead kecil; edge dari node
  terpilih berubah aksen. Bukan semua cyan.
- Radius sistem: 4px kartu/panel, 999 hanya untuk chip status kecil.
  Pill identik dilarang.

## Art direction per region (tiap region beda kerangka)
1. **Masthead** (atas, tipis): garis rambut bawah dobel ala koran; kiri
   wordmark Fraunces italic "nex—diagram" + eyebrow kecil; kanan hero
   sentence satu baris + tombol Pause/Resume motion teks-garis (bukan pill).
   Yang dilihat pertama: nama + janji, dalam 2 detik.
2. **Rel template** (kiri desktop, panel samping 208px): daftar editorial
   bernomor 01–10, tiap baris nama Fraunces + garis rambut, hover geser
   2px, aktif = tanda aksen di kiri. Bukan grid pill. Mobile: rel jadi
   strip horizontal scroll-snap di bawah masthead, tetap bernomor.
3. **Canvas** (tengah, full-bleed sisa layar): kertas grafik gelap, grid
   halus 28px + grid besar 140px, diagram AUTO-FIT ke tengah (viewBox
   dihitung dari bounding box node + padding; drag tetap koordinat sama).
   Caption kecil di pojok bawah canvas: petunjuk drag/edit, gaya footnote.
   Edit label: bar melayang di bawah canvas, bukan mendorong layout.
4. **Bar aksi** (bawah canvas): kiri grup edit (Add node, Connect — tombol
   garis rambut teks), Delete terpisah merah outline; kanan grup Export
   dengan **Export PNG primer terisi aksen**, SVG/HTML/drawio sekunder
   garis. Hierarki terbaca dalam squint test.
5. **Panel bawah** (dua kolom asimetris 5:7): kiri Brand token = swatch
   strip + angka kontras besar Fraunces; kanan Import Mermaid = area teks
   gaya naskah mono-ish + tombol garis. Kerangka beda dari rel & canvas.
6. **Footer**: satu baris footnote editorial, garis rambut atas.

Mobile 375: masthead ringkas → strip template → canvas (tinggi ~52vh,
auto-fit) → bar aksi wrap 2 baris (Export primer penuh) → panel tumpuk.
Canvas duluan, bukan formulir duluan. Tanpa overflow horizontal.

Motion: satu gerbang motionAllowed (reduced/paused/hidden), Pause/Resume
di masthead, preferensi localStorage; animasi hanya transform/opacity
(hover rel, masuk node fade-rise sekali); reduced-motion = statis penuh.
Keyboard: Enter edit, panah geser, Escape lepas, focus-visible aksen,
skip link ke canvas.

## Verifikasi (gerbang SOP v3.1)
Ensemble blueprint ≥7,0 sebelum build. Tes 5/5 + build exit 0. Screenshot
desktop 1440 + 375 diaudit mata kedua: ide visual tiap region disebut,
squint test, kerangka sama 2× = gagal → perbaiki → screenshot ulang.
Push GitHub, README screenshot baru, deploy Vercel, live-check 200 +
screenshot live.

## REVISI — BUAT ULANG TOTAL (Dony 14 Des 2026 17:19 WIB)
Bukan rombak di atas kode lama: website dibuat ulang dari nol. Struktur baru
dua babak dalam satu halaman:
- **Babak 1 — Masthead/hero editorial (100vh):** menjual dalam 5 detik.
  Tipografi Fraunces raksasa "AI drafts the diagram. / You drag it into
  shape." dengan kata "drag" italic aksen; di kanan/bawah hero, diagram
  contoh hidup di kertas grafik (node bisa diseret langsung di hero =
  satu momen interaktifnya, bukan screenshot mati); baris fakta kecil
  (free · MIT · no upload · export 4 format); CTA primer "Open the editor"
  scroll ke babak 2 + CTA sekunder GitHub. Scroll unit = turun dari
  sampul majalah ke meja redaksi.
- **Babak 2 — Meja redaksi (editor penuh):** region 1–6 di atas (rel
  template bernomor, canvas full-bleed auto-fit, bar aksi hierarkis,
  panel brand/Mermaid asimetris, footer footnote).
Masukan ensemble ronde 1 (Groq 8, TokenHarbor 8,5; BlockRun 429):
auto-fit dikunci hanya saat load/template/import (tidak lompat saat drag);
touch target ≥44px mobile; petunjuk ghost-node di canvas; glow hanya
node terpilih, shadow lain dihapus.
