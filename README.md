# MahaScholar

**Privacy-first Indian scholarship discovery & client-side eligibility engine.**

MahaScholar helps students across India discover central, state/UT, and private scholarships without creating an account, uploading documents, or sending personal details to any server. Eligibility matching runs 100% in browser memory against a verified, publicly inspectable JSON catalog of **269 schemes** covering all **28 states and 8 union territories**.

> **Live Demo:** _Add your deployed Cloudflare Pages / Vercel / Netlify URL here after deployment_

---

## Tech Stack

| Category | Technologies |
| --- | --- |
| **Languages** | TypeScript (strict mode), HTML5, CSS3, JavaScript (ES Modules / `.mjs`), JSON |
| **Frontend** | Zero-framework vanilla TypeScript, native `<dialog>` modals, responsive CSS Grid/Flexbox, `:has()`, SVG |
| **Build & Bundling** | Vite 7 (with custom plugin to minify `dist/catalog.json` on production build) |
| **Runtime & Testing** | Node.js 22.12+, `node:test`, `tsx` (51 automated unit & catalog-integrity tests) |
| **Data & CLI Tooling** | Custom TypeScript schema validator, HTTPS official-domain allowlist, SHA-256 hash-gated `validate → review → publish` CLI |
| **Security & Privacy** | Strict Content Security Policy (CSP), `Referrer-Policy: no-referrer`, zero cookies/storage/analytics |
| **CI & Deployment** | GitHub Actions (`.github/workflows/ci.yml`), Cloudflare Pages / Netlify (`public/_headers`), Vercel (`vercel.json`) |

---

## Features

* **Instant Scholarship Discovery**: Clicking **Find scholarships** jumps directly to the 269-scheme catalog—no forced sign-up or blocking form popup.
* **In-Page Scholarship Detail View**: Click **View scholarship** on any card to read full award details, recorded eligibility criteria, fresh vs. renewal windows, and verified official sources directly on the page.
* **Direct Official Links & Portal Helper**: Links straight to scheme-specific official pages/guidelines (`sourceUrl`), and for shared government portals (such as NSP or MahaDBT), provides an **Apply on official portal** link plus a one-click **Copy scheme name** button.
* **3-State Client-Side Eligibility Engine** ([`src/eligibility.ts`](src/eligibility.ts)):
  * Evaluates `in`, `eq`, `lt`, `lte`, `gte`, `unknown` rules, `fresh` vs. `renewal` scopes, and conditional `when` guards.
  * Returns `Matches your answers`, `Check eligibility`, or `Does not match`—explicitly flagging missing answers, unverified conditions, or income ranges that cross a cutoff instead of making false promises.
  * Computes application status (`Open now`, `Opens soon`, `Applications closed`, `Dates to confirm`) in `Asia/Kolkata` timezone, separating student deadlines from institutional verification dates.
* **One-Click Sample Profile**: Includes a **Try sample profile** button (`Maharashtra UG Engineering`) so visitors can test personalized matching immediately without manually filling out the form.
* **Multi-Faceted Search & Filtering**: Filter by provider type (Central / State / Private), State or UT (with optional national-scheme toggle), education level, application status, fresh/renewal mode, and debounced keyword search (with pagination for both matching and excluded schemes).
* **State Portal Directory & Transparent Coverage**: Dedicated regional portal cards across all 36 states/UTs plus per-entry verification labels and dates.
* **Zero-PII Privacy by Design**: Form inputs inside `#student-form` omit `name` attributes; strict CSP (`form-action 'none'`, `connect-src 'self'`, `frame-ancestors 'none'`); zero cookies, `localStorage`/`sessionStorage`, or third-party trackers.
* **Hash-Gated Catalog Governance CLI** ([`scripts/catalog.ts`](scripts/catalog.ts)): Prevents duplicate IDs, invalid dates, and lookalike/phishing URLs via an explicit HTTPS domain allowlist, with atomic publish and rollback snapshots (`data/catalog.previous.json`).

---

## Architecture

```mermaid
flowchart LR
  subgraph Offline["Offline Editorial & Verification Pipeline"]
    A["Official Portals / Guidelines"] --> B["Candidate JSON"]
    B --> C["catalog:validate & catalog:review\n(Schema + HTTPS Host Allowlist + SHA-256 Diff)"]
    C --> D["catalog:publish\n(Atomic Replace + Rollback Backup)"]
  end

  subgraph Build["Static Build (Vite)"]
    D --> E["public/catalog.json"]
    E --> F["dist/catalog.json (Minified)"]
    G["src/*.ts + index.html + style.css"] --> H["Static dist/ Bundle"]
  end

  subgraph Browser["Student Browser (Zero Backend)"]
    F -->|"GET /catalog.json\n(same-origin only)"| I["In-Memory Rule Engine"]
    J["Student Answers\n(RAM only, no storage/cookies)"] --> I
    I --> K["Matches / Check Eligibility / Excluded"]
    K -->|"External HTTPS link\n(no-referrer)"| L["Official Provider Portal"]
  end
```

---

## How to Run on Your PC

### 1. Prerequisites
Install **Node.js 22.12+** (includes `npm`). Verify in PowerShell, Command Prompt, or Terminal:

```bash
node -v
```

### 2. Clone & Install Dependencies

```bash
git clone <your-repo-url>
cd MahaScholar
npm install
```

### 3. Run Locally (Development Server)

```bash
npm run dev
```

Open the local URL printed in your terminal (usually `http://127.0.0.1:5173/`). Press `Ctrl + C` to stop the server.

### 4. Build & Preview Production Version Locally

```bash
npm run build
npm run preview
```

This compiles TypeScript, bundles the static site into `dist/`, minifies `dist/catalog.json`, and serves the production build locally (usually `http://127.0.0.1:4173/`).

### 5. Run Full Verification Suite

```bash
npm run verify
```

`npm run verify` runs:
1. `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
2. `npm test` — All 51 eligibility, search, regional, and catalog validation tests
3. `npm run catalog:validate` — Validates all 269 catalog entries and official HTTPS domains
4. `npm run build` — Builds `dist/` and minifies `dist/catalog.json`

---

## Project Structure

```text
├── index.html                  # Semantic HTML entry point + strict meta CSP
├── vite.config.ts              # Build config with dist/catalog.json minification
├── public/
│   ├── catalog.json            # Verified 269-scheme public scholarship dataset
│   ├── favicon.svg             # Brand SVG icon
│   └── _headers                # Cloudflare Pages / Netlify security headers
├── vercel.json                 # Vercel security headers
├── src/
│   ├── main.ts                 # App state, filtering, pagination, modals & sample profile
│   ├── fields.ts               # Student profile field metadata & sample profile
│   ├── render.ts               # Escaped HTML renderers, detail modal & safe HTTPS link guard
│   ├── eligibility.ts          # 3-state eligibility rule engine & IST deadline status
│   ├── catalog-utils.ts        # Normalized search, state filtering & coverage helpers
│   └── style.css               # Responsive mobile-first design system
├── scripts/
│   └── catalog.ts              # Schema validator, domain allowlist & hash-gated publish CLI
├── tests/                      # 51 automated tests covering eligibility, dates & validation
└── docs/                       # Source coverage ledgers & verification notes
```

---

## Updating the Scholarship Catalog

1. Copy `public/catalog.json` to a candidate file and update entries using stable IDs and official HTTPS sources. Use `null` for unknown dates/academic years and `complete: false` when eligibility coverage is partial.
2. Run review to inspect field-level diffs and generate a SHA-256 hash:
   ```bash
   npm run catalog:review -- candidate.json
   ```
3. After verifying cited sources and links, publish atomically using the exact `candidateHash` from `catalog-review.json`:
   ```bash
   npm run catalog:publish -- candidate.json <CANDIDATE_HASH>
   ```
   The previous catalog is preserved in `data/catalog.previous.json` for rollback. For catalog-only updates in production, replace `/catalog.json` atomically without rebuilding the frontend.

---

## Coverage & Documentation

The catalog currently contains **269 named entries** (30 central, 229 state/UT, 10 private): **100 with recorded details** (often partial) and **169 listing-only** entries awaiting full verification. Coverage is expanding and does not claim nationwide completeness; every card displays its verification level, verification date, and official source links.

Detailed source ledgers and verification notes live in `docs/`:
* [Regional recheck & per-scheme gaps](docs/regional-recheck.md)
* [State portal coverage](docs/state-portals.md)
* [Regional details](docs/regional-details.md) & [remaining regions](docs/remaining-regions.md)
* [Initial coverage notes](docs/coverage.md) & [verification checklist](docs/verification.md)

---

## License

[MIT](LICENSE)
