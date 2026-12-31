// Scope the demo controls to integration pages. Standalone examples keep their own styles.
const fields = ':is(.site-field, :where(#picker .stage) .pp-field, :where(#playground) :is(select,input:not([type]),input[type=text]))';

export const siteFields = `
${fields} {
  box-sizing:border-box; min-height:48px; border:1px solid var(--line-2); border-radius:12px;
  background-color:var(--field,var(--paper,var(--surface,white))); font:500 15px/1.4 Inter,system-ui,sans-serif; letter-spacing:-.015em;
}
:where(input,select)${fields} { color:var(--ink); padding-inline:14px }
:where(input).site-field { width:100% }
${fields}::placeholder { color:var(--muted-2); opacity:1 }
${fields}:focus-within, #playground ${fields}:focus-within {
  outline:none; border-color:var(--accent);
  box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 14%,transparent);
}
@media(pointer:coarse),(max-width:680px) {
  ${fields}:not(.step),#picker .stage .pp-field input { font-size:16px }
}
@media(forced-colors:active) {
  ${fields}:focus-within, #playground ${fields}:focus-within { outline:2px solid Highlight }
}`;
