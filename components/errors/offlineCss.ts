/**
 * The offline page's whole style, sent inside the page. The colours copy
 * styles/tokens.css (a unit test compares them). No fonts or pictures.
 */
export const offlineCss = `
:root{--color-desk:#141216;--color-paper:#1f1c22;--color-paper-2:#2a262d;--color-crisis-bg:#26232a;--color-ink:#ece5d8;--color-ink-soft:#b5ada2;--color-pencil:#7d766e;--color-sage:#93b08d;--color-on-sage:#141216;color-scheme:dark}
body{margin:0;-webkit-tap-highlight-color:rgb(236 229 216 / .2);background:var(--color-desk);color:var(--color-ink);font:1.125rem/1.6 system-ui,sans-serif;overflow-wrap:break-word}
h1,h2{font-family:Georgia,serif;font-weight:500;line-height:1.2;text-wrap:balance}
h1{margin:0 0 8px;font-size:clamp(2rem,4vw,2.75rem)}
a{color:var(--color-ink);text-underline-offset:5px;touch-action:manipulation}
a:hover{text-decoration-thickness:2px}
:focus-visible{outline:2px solid var(--color-ink);outline-offset:4px}
.skip-link{position:absolute;left:8px;top:-200px;display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;border-radius:6px;background:var(--color-ink);color:var(--color-desk);font-weight:600}
.skip-link:focus{top:8px}
.preview-banner{margin:0;padding:8px 24px;border-bottom:1px solid var(--color-pencil);background:var(--color-paper-2);font-size:1rem;text-align:center}
.header-row{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px;max-width:1180px;margin:0 auto;padding:12px 16px}
.brand,.help-now{display:inline-flex;align-items:center;min-height:44px;font-weight:600;text-decoration:none}
.help-now{order:1}
.brand{margin-right:auto;font-family:Georgia,serif;font-size:1.375rem;letter-spacing:.04em;text-transform:uppercase}
.help-now{padding:0 16px;border:1.5px solid var(--color-ink);border-radius:6px;white-space:nowrap}
.page{max-width:640px;margin:0 auto;padding:48px 24px}
.paper{padding:32px 24px 48px;background:var(--color-paper);clip-path:polygon(0 0,100% 0,100% calc(100% - 5px),93% calc(100% - 1px),86% calc(100% - 8px),77% calc(100% - 2px),69% calc(100% - 7px),60% 100%,51% calc(100% - 8px),42% calc(100% - 3px),33% calc(100% - 9px),24% calc(100% - 1px),15% calc(100% - 7px),7% calc(100% - 2px),0 calc(100% - 6px))}
.paper p{margin:0 0 24px}
.paper .error-links{display:flex;flex-wrap:wrap;align-items:center;gap:16px 32px;margin:0}
.error-links a{display:inline-flex;align-items:center;min-height:44px;font-weight:600}
.error-links a.btn{justify-content:center;min-height:52px;padding:0 26px;border-radius:6px;background:var(--color-sage);color:var(--color-on-sage);text-decoration:none}
.numbers{margin-top:48px;padding:24px;border:2px solid var(--color-ink);background:var(--color-crisis-bg)}
.numbers h2{margin:0 0 16px;font:600 1.125rem/1.4 system-ui,sans-serif}
.numbers p{margin:0}
.numbers ul{margin:16px 0;padding:0;list-style:none}
.numbers li{padding:16px 0;border-top:1px solid var(--color-pencil)}
.numbers-links{display:flex;flex-wrap:wrap;column-gap:32px}
.numbers a{display:inline-block;min-width:24px;box-sizing:border-box;padding:8px 0;font-weight:600}
.numbers .crisis-number{margin:0 -4px;padding:8px 4px}
@media (max-width:520px){.paper .error-links{flex-direction:column;align-items:flex-start;gap:8px}}
@media (max-width:359px){.header-row{padding-inline:12px}.brand{letter-spacing:0;font-size:1.25rem}.help-now{padding:0 10px}}
.help-now:hover{background:var(--color-paper-2)}
.error-links a.btn:hover{text-decoration:underline}
.numbers-small{color:var(--color-ink-soft);font-size:1rem;line-height:1.5}
`
