---
'@neuronection/assistant-ui': patch
---

Fix the declaration build shard loop so every entry point (including `./user-menu`) emits its `.d.ts` in the published package.
