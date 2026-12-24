![GLANCARA](assets/banner.png)

[glancara.xyz](https://glancara.xyz) | X [@glancarahq](https://x.com/glancarahq) | [Contracts](https://glancara.xyz/contracts)

# GLANCARA â€” core site

GLANCARA shows a pre-publish card to fifteen strangers for five seconds, then asks them what they remember. The result is fifteen specific anonymous misreadings, not a score.

This repository holds the public site and its server: the demo panel, card intake, panel seats, results and Misread Card, the Monday Receipt view, the minutes ledger, the read-only chain rail display, Ask GLANCARA, and the docs page.

## Status

Site source snapshot synced 2026-12-23, including the four-language surface (English, Simplified Chinese, Korean, Japanese). The site runs in maintenance mode by default; the operator flips it live from the private admin page, which is never linked from the public surface. No token has been issued and no contract address is published here.

## Repository layout

- `public/` â€” browser assets: site shell, demo panel, intake, results, docs, language dictionaries.
- `server/` â€” HTTP server, storage, ledger, read-only chain reader, facts corpus for Ask GLANCARA.
- `test/` â€” core and HTTP tests (`npm test`).
- `SECURITY.md` â€” how to report a vulnerability.
- `CHANGELOG.md` â€” what changed and when.
- `LICENSE` â€” MIT.

## What the site does

- **Five-second panel.** A requester submits one card (launch card or banner, video thumbnail, product listing). Fifteen strangers outside the requester's circle see it for five seconds; the screen goes dark; each types from memory what it is, who it is for, and what stuck.
- **Answers, not a score.** Each answer is checked for usefulness on a 0â€“100 rubric with a pass mark of 70 before it counts; thin answers are replaced. The rubric scores the panelist's answer, never the card.
- **Minutes.** An accepted answer earns one minute in an append-only, hash-chained ledger. Fifteen minutes can be redeemed to move the requester's own card forward in the queue, within the weekly allocation setting and a 60-minute holding cap.
- **Monday Receipt.** Each Monday at 00:00 UTC the register seals the previous week as a chained hash record of cards and answers. The record format lives in the separate registry repository.
- **Rail display.** The site reads two existing mainnet contracts on chain 4663, read-only, and shows chain state honestly; when a read fails it shows no numbers. Details live in the separate contracts repository.
- **Ask GLANCARA.** Questions are answered only from a locked facts corpus and live read-only numbers; out-of-scope questions are declined. When the external answer service is unavailable, a local facts responder answers instead. No infrastructure or vendor names appear on the public surface.
- **Open by default.** The demo panel runs without a wallet. The site exposes no management interface publicly, and testnet rehearsal is always labelled REHEARSAL-TESTNET, never shown as mainnet.

## Development

Requires Node.js 20.12 or newer.

```sh
npm install
npm run setup   # creates .env from .env.example and generates the admin password
npm test
npm start
```

Runtime data and environment files are ignored by git (see `.gitignore`); never commit real credentials or runtime data. `.env.example` lists variable names only.
