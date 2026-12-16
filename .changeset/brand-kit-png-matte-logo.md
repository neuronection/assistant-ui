---
"@neuronection/assistant-ui": patch
---

Replace the embedded logo vector path artwork with the approved brand-kit matte 3D PNG renders embedded as base64 data URIs. Product marks use one approved 128×128 matte render for both themes, `NeuronectionMark` uses the approved light/dark 128×118 renders, and `NeuronectionWordmark` uses the approved 616×73 light/dark renders; `mono` keeps `currentColor` through an alpha mask of the approved PNG. Component APIs, data hooks, accessibility behavior and sizing contracts are unchanged.
