import { navAction } from './uiNav.js';
import { uiDocs } from './uiDocs.js';

export function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"','&quot;');
}

export function referenceTitle(key: string) {
  return key.startsWith('templates/') ? 'API reference' : 'Props';
}

export function reference(key: string) {
  const { summary, props } = uiDocs[key]!;
  return `<div class="ui-reference">
  <p>${escapeHtml(summary)}</p>
  ${props.length ? '<dl>' + props.map(prop => `<div><dt><code>${escapeHtml(prop.name)}</code> <span>${escapeHtml(prop.type)}</span></dt>
  <dd>${escapeHtml(prop.description)} <small>${['Required', '—'].includes(prop.defaultValue) ? (prop.defaultValue === '—' ? 'Optional' : 'Required') : 'Default · ' + escapeHtml(prop.defaultValue)}</small></dd></div>`).join('') + '</dl>' : ''}
  ${props.some(prop => prop.type.includes('Person') || prop.type.includes('Selection')) ? '<p><code>Person</code> requires string fields id, name, email and department. job and photo are optional strings. <code>Selection</code> adds an optional Viewer or Editor role.</p>' : ''}
  <div class="ui-doclinks">${navAction('book','/ui/getting-started','Setup &amp; license')}${navAction('bot','/ui/agents','Agent tools')}${navAction('issue','https://github.com/uxderrick/navii/issues/new','Report an issue')}</div></div>`;
}
