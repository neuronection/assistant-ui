---
"@neuronection/assistant-ui": patch
---

No API change. Releases now publish with npm trusted publishing (OIDC): the
job uses a short-lived identity instead of the stored `NPM_TOKEN`, and the
publish is routed through `npm publish --provenance` because pnpm 11 does not
implement npm's OIDC exchange. The Release workflow triggers on a push to
`main` and gates on every required check for that commit, since npm rejects
`workflow_run` as a publishing trigger.
