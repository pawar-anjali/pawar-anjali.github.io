# Ask about Anjali: chatbot

The AI assistant on [anjalipawar.com](https://anjalipawar.com). It answers recruiters' questions from the website content only (RAG), and is tested with a golden dataset.

- **Widget (frontend):** `src/components/AskBox.astro`, loaded on every page by `src/layouts/Base.astro`
- **Backend:** `chatbot/worker/worker.js`, a Cloudflare Worker using Workers AI (Llama 3.3 70B + bge embeddings)

## Folders

| Path | What it is |
|---|---|
| `worker/worker.js` | The live backend code. Deployed by pasting into Cloudflare (Workers & Pages → Edit code → Deploy) |
| `scripts/build-chunks.mjs` | Builds the bot's knowledge from `src/config.ts` |
| `chunks.json` | The 34 chunks it produced (copied into `worker.js` as `const CHUNKS`) |
| `evals/promptfooconfig.yaml` | Golden dataset + checks (Promptfoo) |
| `evals/ask_all.py` | Quick smoke test: reply type, button, must-not-include |

## Common tasks

**Site content changed → update the bot's knowledge**
```
node chatbot/scripts/build-chunks.mjs
```
Paste the new `chatbot/chunks.json` array over `const CHUNKS = [...]` in `worker/worker.js`, deploy, then run the tests.

**Run the tests** (from `chatbot/evals`)
```
npx promptfoo@latest eval --no-cache
python3 ask_all.py
```

## Rules
- The bot only says what is visible on the site.
- Approved answers (AI testing, Playwright, test automation, framework, leadership, current role, years, projects, contact, résumé) are fixed in code, never rewritten by the model.
