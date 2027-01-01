# OpenZamin — Pan-India Plots & Land Marketplace

A free, neutral, open-source marketplace built **exclusively for buying and selling plots and open land** across India — designed to solve the everyday frustrations of legacy property portals (spam calls, bait-and-switch pricing, duplicate broker reposts, missing land specs, and forced upsells).

**Live site:** https://taukheerkhan.github.io/openzamin/

---

## Key Features (v2)

### Separate Buyer & Seller Workspaces + Logins
- **Login-free browsing** so buyers never hit forced sign-in walls or spam calls.
- **Account Workspace (`/login`)** with roles (`Buyer`, `Seller`, or `Both`), password strength meter, 5-attempt / 30s lockout, and **1-click Demo Buyer & Demo Seller buttons**.
- **Buyer Hub (`/buyer`)**
  - Saved plots with **expandable per-plot 8-point Pre-Token Checklist** and progress bar.
  - **Sent Requests & Offers** showing status (`Pending`, `Approved`, `Number Shared`, `Contacted`, `Declined`) and revealed masked seller contact when approved.
  - **Saved Search Alerts** (create from filters or directly inside the hub, 1-click re-apply).
  - **Recently Viewed**, profile management, password change, JSON backup export/import, and report log.
- **Seller Hub (`/seller`)**
  - KPI dashboard: Active Listings, Views & Saves, Interested Buyers / Pending Requests, Number Requests & Highest Offer.
  - **Below every seller plot post:** dedicated **Interested Buyers, Offers & Number Requests** list (card layout on mobile, crisp table on tablet/PC) showing buyer details, offer amount (₹) vs asking price, `Number Req: Yes/No`, visit slot, message, and actions (**Share Masked Number**, **Approve**, **Mark Contacted**, **Decline**, **Block Buyer**).
  - Per-post controls: **Edit Listing**, **Still Available** refresh, **Pause/Resume Requests**, **Mark Sold / Re-open**, **Delete**, and **formula-safe CSV lead export**.

### Pan-India Plot Tools (`/tools`)
- **Bidirectional Area Unit Converter** (`sq.ft`, `sq.yd / gaj`, `sq.m`, `gunta`, `cent`, standard `pucca bigha`, `acre`).
- **Indicative Stamp Duty & Plot EMI Estimator** (budgeting math only — no bank tie-ups).
- **Listed Asking-Rate Snapshot** derived live from active listings (not fabricated circle rates).
- **Official State Land-Record Portals Directory** covering all 12 states (`.gov.in` / `.nic.in`).

### Safeguards & Anti-Spam UX
- Price outlier detection against local peer median.
- Duplicate survey/plot number & locality/area detection during posting.
- Automatic phone & email leak blocking inside public listing titles, descriptions, and messages.
- Freshness date tracking (>30 days unconfirmed visibly flagged).
- Community report logging with 3-flag auto-hide threshold.
- Printable plot spec sheets (`window.print()`).

### Responsive Across All Devices
- Mobile (`360–430px`) with 5-tab bottom navigation and stacked buyer-lead cards.
- Tablet (`768–1024px`) with compact top nav and balanced grids.
- PC (`1280–1440px+`) with full navigation, sticky detail sidebar, and crisp seller tables.

---

## Security & Legal Transparency

### Client-Side Security Measures (Active in Static Build)
- Strict Content Security Policy (CSP) & `no-referrer` meta policy in `index.html`.
- Web Crypto salted `SHA-256` password hashing + 5-attempt login lockout.
- Masked phone previews (`+91 98••••2140`), public phone/email leak blocking, input control-char sanitization, external URL scheme sanitization, MIME + 3 MB image upload validation, rate limiting on inquiries/reports/grievances, and Excel/Sheets formula-safe CSV exports.

### Honest Static-Hosting Limitations
Because this repository deploys statically to **GitHub Pages**, there is no backend database, SMS OTP, JWT session verification, or multi-user access control. Data stays in your browser's `localStorage`. Before operating a real-money marketplace, pair this UI with an HTTPS backend API, server-side authentication, database row-level security, and formal review by an Indian advocate.

### Passive Intermediary Notice
OpenZamin is built to act strictly as a neutral listing interface aligned with the principles of **Section 79 of India's IT Act, 2000** and **IT Rules, 2021** templates. All document fields are **self-declared by sellers** — never "Verified by OpenZamin." Zero brokerage, zero escrow, zero token handling.

---

## Development

```bash
npm install
npm run dev      # local Vite dev server
npm run lint     # oxlint
npm run build    # tsc -b && vite build
npm run preview  # preview production dist/
```

Deployed automatically to GitHub Pages via `.github/workflows/deploy.yml`.
