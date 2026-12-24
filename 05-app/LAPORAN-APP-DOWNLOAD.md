# GLANCARA Desktop Build & Website Download Menu Report (`05-app/LAPORAN-APP-DOWNLOAD.md`)

**Date:** 2026-12-23  
**Scope:** `05-app/` and `03-web/` only (`github-staging/`, git push, and launch/flip/post actions untouched)

---

## 1. Fresh Windows Desktop Build (`npx tauri build`)

Command run in `05-app/`: `npx tauri build` (Vite 6.4.6 + Rust / Cargo release + WiX MSI + NSIS EXE, exited `0`).

| Artifact | Path | Exact Size | SHA256 |
|---|---|---|---|
| Desktop executable | `05-app/src-tauri/target/release/glancara-desktop.exe` | `23,142,405` bytes | `8f0577ec250f5c4c34b020f4765b649e59ec7a6e95fda6bd1bac317dc5971d72` |
| MSI installer | `05-app/src-tauri/target/release/bundle/msi/GLANCARA_0.1.0_x64_en-US.msi` | `6,418,432` bytes | `515c5091cee3bf9a31fbc65b2d1a26a1aec33f933ac7d0abf88f2e5094bac9f2` |
| NSIS setup installer | `05-app/src-tauri/target/release/bundle/nsis/GLANCARA_0.1.0_x64-setup.exe` | `4,241,514` bytes | `be353f90481e5dffec7bd363f28e1ab5f35ffca7d8726323b566b55b519d5ca5` |
| Website served copy | `03-web/public/downloads/GLANCARA-0.1.0-win-x64-setup.exe` | `4,241,514` bytes | `be353f90481e5dffec7bd363f28e1ab5f35ffca7d8726323b566b55b519d5ca5` |

---

## 2. Website Download Menu (`03-web`)

Implemented in the existing Motion Blur design language (`#07080a` canvas, `#101216` raised surface, `#eef0f2` ink, `#ffd24a` time accent, `Archivo Wide`, GSAP `smearIn` + `Trip` card travel):

- **Section & Navigation:** Added `<section class="download" id="download" data-download>` on `/` (`03-web/server/pages.js`), `Desktop` nav/footer anchor (`/#download`), `Trip` stop `[data-download-slot]` (`03-web/public/home.js`), scroll smear selectors (`03-web/public/site.js`), and responsive grid styles (`03-web/public/site.css`).
- **Inline SVG Platform Glyphs:** Three bespoke inline `<svg class="dl-glyph">` glyphs (`GLYPH_WIN`, `GLYPH_MAC`, `GLYPH_LINUX`) embedded directly in `03-web/server/pages.js` — zero external assets, zero hotlinks.
- **Static Download Serving (`03-web/server/index.js`):** Added safe `/downloads/<filename>` route (regex-validated filename, `GET` + `HEAD`, `content-length`, `content-disposition: attachment`, `nosniff`, respects maintenance gate).
- **Platform Cards & Honesty:**
  - **Windows:** Active card linking directly to `/downloads/GLANCARA-0.1.0-win-x64-setup.exe` with live byte count (`4.05 MiB` / `4,241,514 bytes`).
  - **macOS & Linux:** Honest disabled state (`<button type="button" class="mini dl-disabled" disabled aria-disabled="true">`) with zero `<a>` links, zero `PLANNED` / `coming soon` wording, and zero fake download claims.
- **4-Language i18n (`03-web/public/i18n.js`):** Added native translations for `nav.download`, `dl.h`, `dl.p`, `dl.win.*`, `dl.mac.*`, `dl.linux.*`, and `dl.unavail` across `EN`, `zh-CN`, `ko`, and `ja`, with zero Indonesian leakage and zero private infra/model/provider spill.

---

## 3. macOS & Linux Build Status (Honest Host & CI Audit)

- **Host capabilities checked:** `rustup target list --installed` shows `x86_64-pc-windows-gnu` only; `wsl -l -v` has no installed Linux distribution; `docker` is not installed. Cross-compiling macOS (`universal-apple-darwin` requiring macOS + Xcode SDK) or Ubuntu WebKitGTK 4.1 (`x86_64-unknown-linux-gnu`) locally on this Windows host is not possible without a native runner. No fake artifacts were created.
- **CI workflow audited & tightened (`05-app/.github/workflows/build.yml`):**
  - Matrix covers `windows-latest` (`x86_64-pc-windows-msvc`), `macos-latest` (`universal-apple-darwin` with `aarch64-apple-darwin,x86_64-apple-darwin` Rust targets), and `ubuntu-24.04` (`x86_64-unknown-linux-gnu`).
  - Added `patchelf` to Ubuntu WebKitGTK dependencies, set `APPIMAGE_EXTRACT_AND_RUN: "1"` for Ubuntu 24.04 AppImage bundling, and adjusted macOS artifact upload path to include `src-tauri/target/${{ matrix.target }}/release/bundle/macos/*.app` alongside `dmg/*.dmg`, `appimage/*.AppImage`, `deb/*.deb`, `nsis/*.exe`, and `msi/*.msi`.
  - **What remains for macOS & Linux:** Either push `05-app` to a GitHub repository with `.github/workflows/build.yml` at the repo root (or dispatch the workflow on GitHub-hosted `macos-latest` and `ubuntu-24.04` runners) and copy the resulting `.dmg`/`.AppImage`/`.deb` into `03-web/public/downloads/`, or run `npx tauri build` natively on macOS and Ubuntu 24.04 hosts.

---

## 4. Single-Pass QA & Verification Proof

- **`npm test` in `03-web`:** `11 / 11` passed (`test/core.test.js` + `test/http.test.js`), including HTTP `200` + exact byte-size (`4,241,514`) checks for `HEAD` and `GET /downloads/GLANCARA-0.1.0-win-x64-setup.exe`, path traversal `404` check, and zero fake `.dmg`/`.AppImage`/`.deb` links.
- **Playwright QA (`node qa/download-qa.mjs` in `03-web`):**
  - Console errors/warnings: `0`; page errors: `0`
  - Desktop `1440x900` (`03-web/qa/out/download-1440.png`): `scrollWidth = 1440`, overflow `0`, header clipped `0`, `Trip` empty frames `0`, drift `0`
  - Mobile `390x844` (`deviceScaleFactor: 2`, `hasTouch: true`, `03-web/qa/out/download-390.png`): `scrollWidth = 390`, overflow `0`, header clipped `0`, `Trip` empty frames `0` (after moving `[data-download-slot]` into sticky `.download-track` in the single consolidated fix round), drift `0`
  - Language switching (`EN / 中文 / 한국어 / 日本語`): verified on `#download` at both `1440` and `390` with `0` overflow and `0` forbidden strings.
- **Grep audit (`03-web/server`, `03-web/public`, `05-app/src`):** `0` matches for `PLANNED|TODO|FIXME|coming soon` or Indonesian text.

---

## 5. Skills Used

- **`context-hemat`**: Read first; kept context minimal using targeted line-range reads, built everything before running a single-pass QA + one consolidated fix round (fixing the 390px `Trip` empty scroll sample in `.download-track`) + one final re-check.
- **`context-budget`**: Read first; avoided whole-file dumps and kept tool/QA output distilled to verification artifacts (`download-qa.json`, `download-1440.png`, `download-390.png`).
- **`handoff`**: Read first (`C:\Users\soeadeboee\.gemini\config\skills\handoff\SKILL.md`); applied structured state/verification reporting discipline in this final report without unnecessary session splits.
