import { useEffect, useRef, useState } from 'react';
import { Icon } from '../ui/Icon.js';
import { singleFile } from '../ui/singleFile.js';
import { exampleFiles } from './example.js';

declare const PICKER_SOURCE: string;
declare const PICKER_CSS: string;
declare function highlightCode(target: HTMLElement, source: string): void;

export type FileName = keyof ReturnType<typeof exampleFiles> | 'PeoplePicker.tsx' | 'PeoplePicker.css';
type Props = { file: FileName; select: (name: FileName) => void; example: ReturnType<typeof exampleFiles>; close: () => void };

export function CodeDrawer({ example, file, select, close }: Props) {
  const files = { ...example, 'PeoplePicker.tsx': PICKER_SOURCE, 'PeoplePicker.css': PICKER_CSS };
  const [feedback, setFeedback] = useState('');
  const code = useRef<HTMLElement>(null);
  const text = files[file];
  useEffect(() => {
    highlightCode(code.current!, text);
    code.current!.parentElement!.scrollTo(0, 0);
  }, [text]);
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(''), 2400);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function copy(all: boolean) {
    try {
      await navigator.clipboard.writeText(all ? singleFile(example['Example.tsx'], files) : text);
      setFeedback(all ? 'All files copied as one component' : file + ' copied');
      document.dispatchEvent(new CustomEvent('navii:picker_copy', { detail: all ? 'all' : file }));
    } catch {
      setFeedback('Copy failed. Select the code and copy it manually.');
    }
  }

  return <div className="picker-source">
    <div className="panel-title"><h2 id="picker-title">React code</h2>
      <button className="primary" onClick={() => copy(true)}>Copy all</button>
      <button aria-label="Close code" onClick={close}><Icon name="Close"/></button>
    </div>
    <p>Install <code>@usenavii/react</code> and the shadcn Avatar. Copy all combines the files into one TSX component.</p>
    <div data-code-block="">
      <div className="code-toolbar">
        <details>
          <summary>{file}<span aria-hidden="true">⌄</span></summary>
          <div>{(Object.keys(files) as (keyof typeof files)[]).map(name =>
            <button key={name} aria-pressed={file === name} onClick={event => {
              select(name);
              setFeedback('');
              const menu = event.currentTarget.closest('details')!;
              menu.open = false;
              menu.querySelector('summary')?.focus();
            }}>{name}</button>)}</div>
        </details>
        <button className="copy-file" onClick={() => copy(false)}>Copy file</button>
      </div>
      <pre tabIndex={0} aria-label={file}><code ref={code}/></pre>
    </div>
    <div role="status">{feedback}</div>
  </div>;
}
