// Map Shiki's GitHub Light tokens to the live editor palette.
export const syntaxColors = {
  '#d73a49': '#683be1',
  '#6f42c1': '#2459a2',
  '#032f62': '#994619',
  '#005cc5': '#147356',
  '#22863a': '#a31f61',
  '#6a737d': '#676270',
  '#24292e': '#211e29',
};

export const codeStyles = `
[data-code-block] {
  min-width: 0;
  overflow: hidden;
  background: white;
  border: 1px solid var(--line);
  border-radius: var(--radius);
}
.code-toolbar {
  display: flex;
  align-items: center;
  background: var(--bg-2);
  border-bottom: 1px solid var(--line);
}
.code-toolbar button, .code-toolbar select {
  min-height: 44px;
  font: 600 14px system-ui, sans-serif;
  background: transparent;
  border: 0;
  color: var(--muted);
  cursor: pointer;
}
.code-toolbar button:hover, .code-toolbar select:hover { background: var(--bg-3); }
[data-code-block] :focus-visible { outline: 2px solid var(--accent); outline-offset: -3px; }
.code-toolbar .copy-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-left: auto;
  width: 96px;
  color: var(--accent);
}
.copy-icon svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.5; }
.copy-icon:disabled { opacity: .5; cursor: default; }
.copy-icon.ok { color: var(--good); }
.copy-icon.failed { color: var(--bad); }
.copy-icon.ok .sheets, .copy-icon:not(.ok) .check { display: none; }
[data-code-block] pre, [data-code-block] textarea {
  margin: 0;
  padding: 14px 16px;
  color: var(--ink);
  font: 13px/1.6 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  overflow: auto;
  tab-size: 2;
}
.tk-verb, .tk-keyword { color: var(--accent); }
.tk-host, .tk-key, .tk-attr { color: ${syntaxColors['#6f42c1']}; }
.tk-path, .tk-str, .tk-val { color: ${syntaxColors['#032f62']}; }
.tk-punct, .tk-comment { color: var(--muted-2); }
.tk-num { color: var(--good); }
.tk-tag { color: ${syntaxColors['#22863a']}; }
[data-code-block] pre code { font: inherit; color: inherit; }
`;

export const copyButton = `<button type="button" class="copy-icon" aria-label="Copy code">
  <svg aria-hidden="true" viewBox="0 0 16 16">
    <g class="sheets"><rect x="5" y="5" width="9" height="9" rx="1.5"/><path d="M2 11V3.5A1.5 1.5 0 0 1 3.5 2H11"/></g>
    <path class="check" d="M3 8.5l3.5 3.5L13 5"/>
  </svg>
  <span role="status">Copy</span>
</button>`;

export const bindCopyScript = `
function bindCodeCopy(block) {
  const button = block.querySelector('.copy-icon');
  const label = button.querySelector('[role=status]');
  const editor = block.querySelector('textarea');
  const source = block.querySelector('pre');
  let timer;
  button.addEventListener('click', async () => {
    const tab = block.querySelector('.out-tabs [data-tab][aria-pressed="true"]')?.dataset.tab;
    const text = editor ? editor.value : source.textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.className = 'copy-icon ok';
      label.textContent = 'Copied';
      if (block.dataset?.uiCopy !== undefined) document.dispatchEvent(new CustomEvent('navii:ui', { detail: 'copy-file' }));
      if (tab) document.dispatchEvent(new CustomEvent('navii:builder_copy', { detail: tab }));
    } catch {
      button.className = 'copy-icon failed';
      label.textContent = 'Failed';
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.className = 'copy-icon';
      label.textContent = 'Copy';
    }, 1800);
  });
}
`;

export const copyScript = `
${bindCopyScript}
document.querySelectorAll('[data-code-block]').forEach(bindCodeCopy);
`;

export const highlightScript = `
  /**
   * Position-based tokenizer. Each pattern stamps a class on character
   * positions; later passes only fill in unmarked positions. URLs override
   * string marks so query params get colored inside string literals.
   */
  function highlightCode(target, src) {
    const N = src.length;
    const marks = new Array(N).fill(null);
    const stamp = function (start, end, cls) {
      for (let i = start; i < end; i++) if (marks[i] === null) marks[i] = cls;
    };
    const overwrite = function (start, end, cls) {
      for (let i = start; i < end; i++) marks[i] = cls;
    };

    // Strings (incl. quotes)
    for (const m of src.matchAll(/'[^'\\n]*'|"[^"\\n]*"|\`[^\`]*\`/g)) {
      stamp(m.index, m.index + m[0].length, 'tk-str');
    }
    // Comments (// or #)
    for (const m of src.matchAll(/(\\/\\/[^\\n]*|#[^\\n]*)/g)) {
      stamp(m.index, m.index + m[0].length, 'tk-comment');
    }
    // HTML/JSX tags
    for (const m of src.matchAll(/<\\/?[a-zA-Z][\\w-]*|\\/>/g)) {
      stamp(m.index, m.index + m[0].length, 'tk-tag');
    }
    // Attribute names (word followed by =, when not preceded by .)
    for (const m of src.matchAll(/\\b([a-zA-Z:][a-zA-Z\\d:_-]*)(?==)/g)) {
      const prev = src[m.index - 1];
      if (prev === '.' || prev === '$') continue;
      stamp(m.index, m.index + m[1].length, 'tk-attr');
    }
    // JS keywords
    for (const m of src.matchAll(/\\b(import|from|const|let|var|return|await|async|new|function|of|in|true|false|null)\\b/g)) {
      stamp(m.index, m.index + m[0].length, 'tk-keyword');
    }
    // Object keys, function calls and numeric literals
    for (const m of src.matchAll(/"[\\w-]+"(?=\\s*:)/g)) {
      overwrite(m.index, m.index + m[0].length, 'tk-key');
    }
    for (const m of src.matchAll(/\\b[\\w$]+(?=\\s*[:(])/g)) {
      stamp(m.index, m.index + m[0].length, 'tk-key');
    }
    for (const m of src.matchAll(/\\b\\d+(?:\\.\\d+)?\\b/g)) {
      stamp(m.index, m.index + m[0].length, 'tk-num');
    }
    // HTTP verbs at start of line
    for (const m of src.matchAll(/(?:^|\\n)(GET|POST|PUT|PATCH|DELETE)\\b/g)) {
      const off = m[0].length - m[1].length;
      overwrite(m.index + off, m.index + off + m[1].length, 'tk-verb');
    }
    // URLs. Overwrite to give structure to URL inside strings
    for (const m of src.matchAll(/https?:\\/\\/[^\\s'"<>)]+/g)) {
      const start = m.index;
      const end = start + m[0].length;
      // host portion: protocol + // + domain (until next /)
      const protoEnd = m[0].indexOf('//') + 2;
      const slashAfter = m[0].indexOf('/', protoEnd);
      const hostEnd = slashAfter < 0 ? end : start + slashAfter;
      overwrite(start, hostEnd, 'tk-host');
      // path until ? or end
      const qIdx = m[0].indexOf('?');
      const pathEndAbs = qIdx < 0 ? end : start + qIdx;
      overwrite(hostEnd, pathEndAbs, 'tk-path');
      // query params
      if (qIdx >= 0) {
        for (const q of m[0].slice(qIdx).matchAll(/([?&](?:amp;)?)([a-zA-Z][\\w-]*)(=)([^&\\s'"<>)]*)/g)) {
          let cur = start + qIdx + q.index;
          overwrite(cur, cur + q[1].length, 'tk-punct'); cur += q[1].length;
          overwrite(cur, cur + q[2].length, 'tk-key');   cur += q[2].length;
          overwrite(cur, cur + q[3].length, 'tk-punct'); cur += q[3].length;
          const isNum = /^-?\\d+(\\.\\d+)?$/.test(q[4]);
          overwrite(cur, cur + q[4].length, isNum ? 'tk-num' : 'tk-val');
        }
      }
    }

    const content = document.createDocumentFragment();
    for (let i = 0; i < N;) {
      const cls = marks[i];
      let j = i + 1;
      while (j < N && marks[j] === cls) j++;
      const text = src.slice(i, j);
      if (cls) {
        const span = document.createElement('span');
        span.className = cls;
        span.textContent = text;
        content.append(span);
      } else content.append(text);
      i = j;
    }
    target.replaceChildren(content);
  }
`;
