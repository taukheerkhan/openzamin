# OpenZamin

A fast, neutral, **plots-only** pan-India peer-to-peer marketplace built with **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Vite 8**.

Designed as a clean alternative to [`terranox`](https://github.com/taukheerkhan/terranox) — removing 3D masterplans, builder onboarding, loans/EMI, and active “verified” claims so the site operates strictly as a lightweight, low-liability listing board between buyers and sellers.

## Peer Problems Solved

- **Spam calls & broker harassment:** No public phone numbers, no brochure-download lead traps, single-slot contact requests, seller **Pause Calls** toggle, and automatic **phone-leak blocker** inside public listing text.
- **Fake, bait-and-switch & duplicate listings:** Live **price outlier alerts** (comparing ₹/sq.ft against city/state/category median), **duplicate survey/plot number detection**, **30-day freshness confirmation**, and **1-click community reporting** (auto-hides after 3 flags).
- **Plot-only pan-India specs upfront:** Dimensions, road width, facing, corner flag, boundary wall, utilities, honest seller role (`Direct Owner` / `Layout Seller` / `Authorized Rep` / `Agent`), and live **pan-India unit conversion** (`sq.ft`, `sq.yd / gaj`, `sq.m`, `gunta`, `cent`, `bigha`, `acre`).
- **Hidden transaction costs:** Indicative **state-wise stamp duty & registration estimator** across 12 Indian states and **side-by-side comparison** for up to 3 plots.
- **Legal safe-harbor framing:** Built around passive intermediary principles under **India’s IT Act, 2000 §79** and **IT (Intermediary Guidelines) Rules, 2021** — all land records are explicitly marked **“Self-declared by seller”**, mandatory acceptance checkboxes appear before posting or contacting, inline **Pre-Token Safety Banners** warn buyers before paying advances, and a dedicated **Safety, Terms & Grievance Officer** page logs notice-and-takedown tickets with a 24-hour acknowledgment SLA.

> **Disclaimer:** OpenZamin’s policy templates are product-level risk-reduction measures, not formal legal advice. Consult an Indian lawyer and configure a real Resident Grievance Officer contact before commercial launch.

## Static Hosting & Demo Data

Deployed as a static app on **GitHub Pages** (`dist/`). All 19 pan-India seed listings are illustrative demonstration data. New listings, saved plots, inquiries, reports, and grievance tickets persist in your browser via `localStorage` (with JSON Export / Import backup inside **Saved & Activity**).

## Local Development

```bash
npm ci
npm run dev
```

## Lint & Production Build

```bash
npm run lint
npm run build
npm run preview
```
