import { track } from './navigation.js';
import { useRef, useState } from 'react';

type Props = { label: string; getText: () => string | Promise<string>; title?: string; link?: boolean };

export function CopyAction({ label, getText, title, link }: Props) {
  const [status, setStatus] = useState(label);
  const timer = useRef<number | undefined>(undefined);
  async function copy() {
    try {
      const text = getText();
      if (typeof text !== 'string' && typeof ClipboardItem !== 'undefined' && navigator.clipboard.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text.then(value => new Blob([value], { type:'text/plain' })) })]);
      } else await navigator.clipboard.writeText(await text);
      track(link ? 'copy-link' : label === 'Copy all' ? 'copy-code' : label === 'Copy prompt' ? 'copy-prompt' : 'copy-command');
      setStatus('Copied');
    } catch {
      setStatus('Failed');
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(label), 1800);
  }
  const icon = link
    ? 'M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7'
    : 'M10 9h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2Z M4 15H3V3h12v2';
  return <button type="button" className={link ? 'control copy-link' : 'control copy-all'} aria-label={label} title={title ?? label} data-feedback={status !== label} onClick={copy}>
    <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
      <path d={status === 'Copied' ? 'm4 12 5 5L20 6' : icon}/>
    </svg>
    <span role="status">{status}</span>
  </button>;
}
