import { backLinkStyles } from './siteNav.js';
import { backNav } from './uiNav.js';

export function resourceHeader(title: string, description: string, accessory = '') {
  return `${backNav('/resources', 'Resources')}
<header class="resource-heading">
  <div><h1>${title}</h1><p>${description}</p></div>
  ${accessory}
</header>`;
}

export const resourceLayout = `
${backLinkStyles}
main.resource-detail { max-width:1192px; margin:auto; padding:0 var(--gutter) }
.resource-heading { display:flex; justify-content:space-between; align-items:center; gap:24px; margin-bottom:24px; text-align:left }
.resource-heading > div:first-child { align-self:flex-start }
.resource-heading h1 { margin:0; font:var(--page-heading); letter-spacing:var(--page-tracking); overflow-wrap:anywhere }
.resource-heading p { margin:var(--page-gap) 0 0; color:var(--muted); font:400 var(--page-intro)/1.5 Inter,system-ui,sans-serif; letter-spacing:-.015em }
.resource-heading > :nth-child(2) { flex:none }
@media(max-width:680px) {
  .resource-heading { flex-direction:column; align-items:flex-start; gap:16px; margin-bottom:20px }
}`;
