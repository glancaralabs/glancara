# GLANCARA Desktop App — Stage Report (`05-app/LAPORAN-APP.md`)

**Date:** 2026-12-23
**Workspace:** `05-app/` (untouched: `03-web/`, `04-x-kit/`, `github-staging/`)
**Stack:** Tauri 2 (`@tauri-apps/cli` 2.13.1, Rust 1.100.1, Cargo 1.100.1) + Vite 6.4.6 + GSAP 3.13.0 + `@fontsource-variable/archivo` 5.0.0

---

## 1. Shipped Features (Zero `PLANNED`, Offline-First)

1. **Distraction-free 5.0s Panel Session** (`src/main.js`, `src/lib/afterimage.js`, `src/lib/rubric.js`, `src-tauri/src/lib.rs`)
   - Fullscreen toggle via Tauri window API (`setWindowFullscreen` / `getCurrentWindow().setFullscreen`) during the look, with explicit exit button and automatic abort if window loses focus or is hidden.
   - Motion Blur afterimage renderer (`Afterimage`): horizontal smear arrival (`0.62s`), sharp `5.00s` countdown ring (`LOOK_MS = 5000`), smear exit + retinal negative afterimage fade to black.
   - 15 interactive panel seats (`SEATS = 15`), built-in demo cards (`PLUCK` cherry card, `HARBOR`, `nightdesk`), and local PNG/JPEG/WebP card import (`pickLocalImage` / file input).
   - Type-from-memory form (`what`, `who`, `stuck`) scored locally by the exact GLANCARA usability rubric (`rubric()`, pass threshold `70 / 100`), plus Demo Card Truth reveal for built-in demo cards.

2. **Offline Card Intake Validator** (`src/lib/validator.js`)
   - Local magic-byte header sniffer (`sniffImageBytes` for PNG IHDR, WebP VP8X/VP8/VP8L, JPEG SOF markers).
   - Checks `<= 3 MB`, pixel dimensions (`300x150` to `6000x6000`), local SHA-256 digest (`crypto.subtle.digest`), context lengths (`what >= 3` words, `who >= 1`, `decider >= 1`), rights/panel ticks, and all 6 refused topic rules.
   - Zero upload; includes one-click **"Test in 5.0s panel"** handoff for validated local images.

3. **Offline Monday Receipt & Ledger Hash-Chain Verifier** (`src/lib/verifier.js`)
   - Imports Monday Receipt register JSON (`{ genesis, receipts }`) or hash-chained ledger JSON/JSONL (`{ entries }` / array).
   - Recomputes every SHA-256 link from `GENESIS` (`0`.repeat(64)) locally, reporting `LINK OK` / `BROKEN` per link and exact break index.
   - Includes built-in **valid** and **tampered** sample register generators for immediate local verification.

4. **Local Session Log & Export** (`src-tauri/src/lib.rs`, `src/lib/bridge.js`)
   - Persists every completed 5.0s panel session to `app_data_dir()/sessions.json` via atomic temp-write + rename in Rust (with `localStorage` fallback in browser preview).
   - Exports clean JSON via native save dialog (`saveExportJson`) and supports inline-confirmed clear.

5. **Languages & Identity** (`src/lib/i18n.js`, `src/styles.css`, `src/assets/`)
   - Native `EN / 中文 / 한국어 / 日本語` switcher with GSAP smear transition (`switchLanguage`), zero Indonesian strings anywhere.
   - Reuses master 5-slice G logo files from `04-x-kit/logo/` (`glancara-symbol-white.svg`, `glancara-avatar-1024.png` -> Tauri icon set) without redrawing.
   - Dark canvas `#07080a`, `#eef0f2` ink, `#ffd24a` time ring, bundled `@fontsource-variable/archivo` (no CDN calls, no API keys, no chain RPC calls).

---

## 2. Build & Platform Proof

### Windows Build (Compiled & Bundled Locally)
Command executed: `npx tauri build` (finished after final edit, `0` errors)

| Artifact | Path | Exact Size |
|---|---|---|
| Desktop executable | `05-app/src-tauri/target/release/glancara-desktop.exe` | `23,141,893` bytes (`~22.07 MiB`) |
| MSI installer | `05-app/src-tauri/target/release/bundle/msi/GLANCARA_0.1.0_x64_en-US.msi` | `6,418,432` bytes (`6.12 MiB`) |
| NSIS setup installer | `05-app/src-tauri/target/release/bundle/nsis/GLANCARA_0.1.0_x64-setup.exe` | `4,241,388` bytes (`4.04 MiB`) |

### macOS & Ubuntu (Honest Cross-Platform Report)
- **Not built on this Windows host:** macOS (`.dmg` / `.app.tar.gz` universal-apple-darwin) and Ubuntu Linux (`.AppImage` / `.deb` x86_64-unknown-linux-gnu) binaries were **not** compiled locally because macOS requires Xcode/Apple SDK on macOS and Ubuntu requires WebKitGTK 4.1 (`libwebkit2gtk-4.1-dev`) on Linux.
- **CI Workflow Provided:** `05-app/.github/workflows/build.yml` defines a GitHub Actions matrix for `windows-latest`, `macos-latest` (`universal-apple-darwin`), and `ubuntu-24.04` (`x86_64-unknown-linux-gnu`) with Rust toolchain, Ubuntu WebKitGTK packages, `npm ci`, `npx tauri build --target ...`, and bundle artifact uploads. Note: `.github/workflows/build.yml` sits inside `05-app/` per the workspace boundary rule; if pushed as the repo root on GitHub (or copied to repo `.github/workflows/`), GitHub Actions will execute all three targets.

---

## 3. Single-Pass QA & Audit Results

Executed after final edits (`node qa/run-qa.mjs` against `dist/` in headless Microsoft Edge via `playwright-core`):
- **Console / Page Errors:** `0`
- **Desktop Viewport (`1280x840`):** `overflowDesktop: false`
- **Narrow Viewport (`440x800`):** `overflowNarrow: false`
- **5.0s Panel Session + Rubric:** Completed 5.0s look -> recall submit -> `"Usable answer recorded."`, `"Rubric 100 / 100 · Pass threshold 70"`
- **Offline Card Validator:** Valid 640x360 PNG -> `INTAKE PASS`; refused topic (`"Guaranteed returns 10x profit tool"`) -> `INTAKE BLOCKED`
- **Offline Receipt Verifier:** Valid sample -> `"Chain holds. 3 / 3 links verified · Head d798d5b4919057"`; Tampered sample -> `"Chain breaks at link #2. Do not trust this file."`
- **Session Log + Export + Languages:** `1 sessions saved locally`, downloaded `glancara-sessions-2026-12-23.json`, switched `EN -> 中文 -> 한국어 -> 日本語 -> EN`.

### Screenshots Captured (`05-app/qa/screenshots/`)
- `01-panel-desktop.png` — Idle desktop 5.0s panel with PLUCK cherry card smear & 15 seats
- `02-panel-look-5s.png` — Active 5.0s look (`4.1` countdown ring, sharp cherry card)
- `03-panel-verdict.png` — Rubric verdict (`100 / 100`) & Demo Card Truth reveal
- `04-validator-pass.png` — Offline Card Intake Validator (`INTAKE PASS`, SHA-256, rule table)
- `05-verifier-broken.png` — Offline Receipt Verifier detecting broken link `#2`
- `06-logs-ja.png` — Localized Japanese (`日本語`) Session Log & export confirmation
- `07-panel-narrow.png` — Narrow viewport (`440x800`) layout verification

### Grep Audits
- `GREP_PLANNED` (`PLANNED|TODO|FIXME|coming soon`): `0`
- `GREP_SPILL` (AI infra/provider/model names, contract addresses, domains, `CA:`, non-`gsap.ticker` ticker): `0`
- `GREP_INDO` (Indonesian surface strings): `0`

---

## 4. Skills Used, Blockers & Quota State

- **`context-hemat`**: Read first; kept context lean with targeted `Select-String` / line-range reads of `03-web` rules, avoided repeated screenshot cycles, and executed QA + one consolidated revision at the end.
- **`context-budget`**: Read first; kept only active build targets in context and isolated QA assertions into `05-app/qa/run-qa.mjs`.
- **`handoff`**: Read first (`C:\Users\soeadeboee\.gemini\config\skills\handoff\SKILL.md`); used as reference for structured stage handoff/report discipline (no premature session split needed since the build finished cleanly within this window).
- **Exact Blockers:** None on Windows (`npx tauri build` + WiX MSI + NSIS EXE all succeeded). Cross-compilation of macOS/Ubuntu bundles is deferred to `05-app/.github/workflows/build.yml` on native runners.
- **Quota / Limit State:** Not hit during this build.
