import { useCallback, useEffect, useRef, useState } from 'react';
import { copyButton } from '../../src/codeBlock.js';
import { reference, referenceTitle } from '../../src/uiReference.js';
import { Icon } from './Icon.js';

declare function bindCodeCopy(block: HTMLElement): void;
declare function highlightCode(target: HTMLElement, source: string): void;

function Copy({ source }: { source: string }) {
  const attach = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    node.innerHTML = copyButton;
    const block = node.closest<HTMLElement>('[data-code-block]')!;
    highlightCode(block.querySelector('code')!, source);
    bindCodeCopy(block);
  }, [source]);
  return <div className="code-toolbar" ref={attach}/>;
}

type Props = {
  doc: string;
  files: Record<string, string>;
  file: string;
  select: (file: string) => void;
};

export function CodeView({ doc, files, file, select }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const title = referenceTitle(doc);
  const source = files[file]!;

  useEffect(() => {
    const mobile = matchMedia('(max-width:800px)');
    const dismiss = () => dialog.current?.close();
    mobile.addEventListener('change', dismiss);
    return () => mobile.removeEventListener('change', dismiss);
  }, []);

  function toggle() {
    const panel = dialog.current!;
    if (panel.open) return panel.close();
    if (matchMedia('(max-width:800px)').matches) panel.showModal();
    else panel.show();
    setOpen(true);
  }

  return <div className="source" onKeyDown={event => {
    if (open && event.key === 'Escape') dialog.current?.close();
  }}>
    <div className="file-bar">
      <div className="files" role="group" aria-label="Source files">
        {Object.keys(files).map(f => <button className="control" key={f}
          aria-pressed={file === f} onClick={() => select(f)}>{f}</button>)}
      </div>
      <Copy source={source}/>
      <button type="button" className="control reference-toggle" ref={trigger}
        aria-controls="code-reference" aria-expanded={open} aria-haspopup="dialog" onClick={toggle}>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
          strokeWidth="1.6" aria-hidden="true">
          <rect x="2" y="3" width="16" height="14" rx="3"/><path d="M11 3v14"/>
        </svg>{title}
      </button>
    </div>
    <div className="code-content">
      <pre key={source} tabIndex={0} aria-label={file}><code/></pre>
      <dialog id="code-reference" aria-labelledby="reference-title" ref={dialog}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        onClose={() => { setOpen(false); trigger.current?.focus({ preventScroll:true }); }}>
        <header>
          <h3 id="reference-title">{title}</h3>
          <button className="control" aria-label={'Close ' + title} onClick={() => dialog.current?.close()}>
            <Icon name="Close"/>
          </button>
        </header>
        <div className="reference-body" tabIndex={0} dangerouslySetInnerHTML={{ __html:reference(doc) }}/>
      </dialog>
    </div>
  </div>;
}
