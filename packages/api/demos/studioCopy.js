import { avatar } from './studioAvatar.js';

export function embed(base, path) {
  const url = base + path;
  return { url, html: '<img src="' + url.replaceAll('&', '&amp;') + '" alt="Avatar" />' };
}

export function snippet(tab, { path, seed, options, spec }, base) {
  const { url, html } = embed(base, path);
  if (tab === 'url') return url;
  if (tab === 'html') return html;
  const method = spec ? 'build' : 'createAvatar';
  const args = JSON.stringify(spec ?? seed, null, 2) + ', ' + JSON.stringify(options, null, 2);
  const ts = `import { ${method} } from '@usenavii/core'\n\nconst svg = ${method}(${args})`;
  if (tab === 'ts') return ts;
  const imports = spec ? ts : "import { Navii } from '@usenavii/react'";
  const element = spec
    ? '<img alt="Avatar" src={"data:image/svg+xml," + encodeURIComponent(svg)} />'
    : `<Navii seed={${JSON.stringify(seed)}} {...${JSON.stringify(options, null, 2).replaceAll('\n', '\n  ')}} />`;
  return `${imports}\n\nexport default function Avatar() {\n  return ${element}\n}`;
}

export function copyValue(format, state, base) {
  const { svg, path } = avatar(['figma', 'png'].includes(format) ? { ...state, animated: false } : state);
  return embed(base, path)[format] ?? svg;
}

async function rasterize(svg, size) {
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  canvas.getContext('2d').drawImage(image, 0, 0, size, size);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG unavailable'))), 'image/png'),
  );
}

const icons = {
  url: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7L12 5m2 6a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19"/>',
  figma: `<g stroke="none">
    <path fill="#f24e1e" d="M12 0H8a4 4 0 0 0 0 8h4Z"/>
    <path fill="#ff7262" d="M12 0h4a4 4 0 0 1 0 8h-4Z"/>
    <path fill="#a259ff" d="M12 8H8a4 4 0 0 0 0 8h4Z"/>
    <circle cx="16" cy="12" r="4" fill="#1abcfe"/>
    <path fill="#0acf83" d="M12 16H8a4 4 0 1 0 4 4Z"/>
  </g>`,
  svg: '<path d="M4 6h16M4 6v12M20 6v12M4 18h16"/><g fill="white"><path d="M2 4h4v4H2zm16 0h4v4h-4zM2 16h4v4H2zm16 0h4v4h-4z"/></g>',
  png: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m4 19 5-5 3 3 5-6 4 4"/>',
  html: `<g stroke="none">
    <path fill="#e44d26" d="M2 1h20l-1.8 20L12 23l-8.2-2Z"/>
    <path fill="#f16529" d="M12 2.8h8L18.5 19.6 12 21.4Z"/>
    <path fill="white" d="M5.8 5h12.4L18 7.4H8.5l.2 2.5h9.1l-.7 7.4-5.1 1.4-5.1-1.4-.3-3.8H9l.2 2 2.8.8 2.8-.8.3-3.2H6.5Z"/>
  </g>`,
};

const labels = { url: 'Copy link', figma: 'Copy to Figma', svg: 'Copy SVG', png: 'Copy PNG', html: 'Copy HTML' };
const messages = { url: 'Link copied', figma: 'Copied · Paste in Figma', svg: 'SVG copied', png: 'PNG copied', html: 'HTML copied' };

export function mountCopy(actions, getState, fallback) {
  const panel = document.createElement('div');
  panel.id = 'copy-options';
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', 'Copy avatar');
  panel.popover = 'auto';
  panel.innerHTML = Object.entries(labels)
    .map(([format, title]) => `<button data-format="${format}">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round">${icons[format]}</svg>${title}
    </button>`)
    .join('');
  actions.after(panel);
  const trigger = () => actions.querySelector('[data-act="copy"]');
  const position = () => {
    if (!panel.matches(':popover-open')) return;
    const rect = trigger().getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= innerHeight) return panel.hidePopover();
    panel.style.right = Math.max(10, innerWidth - rect.right) + 'px';
    const above = rect.top > innerHeight - rect.bottom;
    panel.style.top = above ? 'auto' : rect.bottom + 8 + 'px';
    panel.style.bottom = above ? innerHeight - rect.top + 8 + 'px' : 'auto';
    panel.style.maxHeight = (above ? rect.top : innerHeight - rect.bottom) - 20 + 'px';
  };
  panel.addEventListener('toggle', () => {
    if (!panel.matches(':popover-open')) return;
    notice.textContent = '';
    position();
    panel.firstElementChild.focus({ preventScroll: true });
  });
  window.addEventListener('resize', position);
  window.addEventListener('scroll', position);
  panel.onkeydown = (event) => {
    const buttons = [...panel.children];
    const index = buttons.indexOf(event.target);
    const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: -1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    buttons.at(next % buttons.length).focus();
  };
  panel.onfocusout = (event) => {
    if (event.relatedTarget && !panel.contains(event.relatedTarget) && event.relatedTarget !== trigger())
      panel.hidePopover();
  };
  const notice = document.querySelector('#notice');
  let timer;
  function notify(message) {
    clearTimeout(timer);
    notice.textContent = message;
    timer = setTimeout(() => (notice.textContent = ''), 2400);
  }
  panel.onclick = async (event) => {
    const format = event.target.closest('button[data-format]')?.dataset.format;
    if (!format) return;
    panel.hidePopover();
    trigger().focus({ preventScroll: true });
    const state = getState();
    const value = copyValue(format, state, actions.closest('.studio').dataset.api);
    try {
      if (format === 'png') {
        // Start writing during the click so Safari retains user activation.
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': rasterize(value, state.size) })]);
      } else await navigator.clipboard.writeText(value);
      notify(messages[format]);
    } catch {
      if (format === 'png') notify('PNG copy unavailable. Try Download SVG.');
      else fallback(labels[format], value);
    }
  };
}
