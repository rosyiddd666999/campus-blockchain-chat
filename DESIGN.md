# DESIGN.md: Informatika Community Platform (ICP)

Dial: ENERGY 2 / RHYTHM 3 / MOTION 1

## Brand Identity & Direction
- **Kind:** Editorial Engineering Q&A Forum & On-Chain Contribution Ledger
- **Audience:** Mahasiswa Teknik Informatika (pengguna teknis yang membaca kode, diskusi arsitektur, dan transaksi Sepolia Testnet)
- **Visual Language:** Warm academic paper in Light Mode paired with a high-contrast dark studio surface in Dark Mode. Crisp hairline dividers, asymmetric masthead with live reward specification ledger, and structured thread rows instead of generic glowing SaaS cards.
- **Identity Motif:** Typographic `ICP` monogram mark and tabular monospace ledger figures (`csit-amount`) used strictly for verifiable on-chain identifiers (`txHash`, NIM, token amounts).

## Palette (2 Core Neutrals + 1 Deliberate Accent)
- **Light Mode:**
  - Canvas (`--background`): `#f8f7f4` (warm academic paper)
  - Surface (`--card`): `#ffffff`
  - Ink (`--foreground`): `#11181c`
  - Muted Ink (`--muted-foreground`): `#52525b` (WCAG AA > 7:1 on `#ffffff` and `#f8f7f4`)
  - Border (`--border`): `#e2e0d8`
  - Accent (`--primary`): `#047857` (Deep Forest Emerald, 5.48:1 with `#ffffff` text)
- **Dark Mode:**
  - Canvas (`--background`): `#0b0d0e`
  - Surface (`--card`): `#131618`
  - Ink (`--foreground`): `#f3f4f6`
  - Muted Ink (`--muted-foreground`): `#a1a1aa` (WCAG AA > 7:1 on `#131618`)
  - Border (`--border`): `#262a2e`
  - Accent (`--primary`): `#34d399` (Emerald 400 on dark surface, > 9:1) / `#047857` for solid white-text CTAs (`5.48:1`)

## Typography
- **Display & Body:** `Outfit` (already loaded via `next/font/google` as `--font-outfit`), chosen for clean geometric legibility across Indonesian technical prose and UI controls.
- **Ledger / Identifiers:** `ui-monospace` with `font-variant-numeric: tabular-nums` restricted to token amounts, transaction hashes, and NIMs so numerical columns align cleanly.

## One-Line Design Reasons (R-31)
- **Color:** Warm paper (`#f8f7f4`) and deep forest emerald (`#047857`) evoke an academic engineering journal while guaranteeing WCAG AA contrast in both themes.
- **Layout:** Asymmetric 2-column masthead (editorial pitch + RewardManager spec ledger) followed by a full-width structured discussion stream creates RHYTHM 3 contrast between sections.
- **Typography:** Single sans-serif (`Outfit`) with strong weight/size contrast (`h1` vs metadata) avoids decorative monospace headings while keeping `tabular-nums` for token figures.
- **Spacing & Dividers:** Structural hairline borders (`1px solid var(--border)`) and generous vertical padding separate content without floating shadows on every item.
- **Cards vs Rows:** Discussion items use separated thread rows with a dedicated left metric column rather than identical `rounded-2xl` floating cards, improving scanability of answers and votes.
- **Motion:** MOTION 1 (hover/focus/active transitions only, zero infinite loops or bounce animations) keeps the reading experience calm and respects `prefers-reduced-motion`.
