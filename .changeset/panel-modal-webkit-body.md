---
"@neuronection/assistant-ui": patch
---

PanelModal: use an auto flex basis for the body. Inside the content-sized dialog, WebKit (pywebview on Linux) collapsed the zero-basis body to 0px, so popups rendered only their header and footer.
