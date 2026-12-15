---
"@neuronection/assistant-ui": patch
---

Persona media URL validation: accept desktop's safe local
`persona-media://asset/<sha256>(/thumb)?` protocol alongside validated data and
same-origin media URLs in `isSafePersonaMediaUrl`/`safePersonaMediaUrl`,
`safePersonaImageUrl`, `personaMediaSrc` and avatar/tag rendering, preserving
the normalized scheme URL for `<img src>`. Remote http(s), credentials, ports,
query/fragment, path traversal, invalid hashes, other hosts and other schemes
remain rejected. Existing 0.99.3 upload/picker/asset functionality is unchanged.
