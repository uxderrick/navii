import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import './PreviewSize.css';

const sizes = [
  { name: 'Fit', width: 0, path: 'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5' },
  { name: 'Mobile', width: 390, path: 'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2ZM11 19h2' },
  { name: 'Tablet', width: 768, path: 'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM19 11v2' },
  { name: 'Desktop', width: 1280, path: 'M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM12 17v4m-4 0h8' },
];

export function PreviewSize({ children, hidden }: { children: ReactNode; hidden: boolean }) {
  const [width, setWidth] = useState(0);
  const [available, setAvailable] = useState(0);
  const frame = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = frame.current;
    if (!node || hidden) return;
    let lastWidth = 0;
    function measure() {
      if (!node || node.clientWidth === lastWidth) return;
      lastWidth = node.clientWidth;
      setAvailable(node.clientWidth);
      // Keep small, centered demos in sight. Full pages start at their left edge.
      node.scrollLeft = node.closest('.page-template') ? 0 : Math.max(0, (width - node.clientWidth) / 2);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [hidden, width]);

  const wide = width > available;
  return <div className="preview-size" hidden={hidden}>
    <div className="preview-ruler" role="group" aria-label="Preview width">
      {sizes.map(size => <button key={size.name} type="button" aria-label={size.name}
        title={size.width ? size.name + ' · ' + size.width + 'px' : 'Fit to panel'}
        aria-pressed={width === size.width} onClick={() => setWidth(size.width)}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d={size.path}/>
        </svg>
        <span>{size.name}</span>
      </button>)}
      <output aria-label="Preview width in pixels">
        {wide && <span aria-hidden="true">↔ </span>}{width || available}px
      </output>
    </div>
    <div ref={frame} className="preview-scroll" tabIndex={wide ? 0 : undefined}
      role={wide ? 'region' : undefined} aria-label={wide ? 'Scroll preview horizontally' : undefined}>
      <div className="preview-frame" style={{ width: width || '100%' }}>{children}</div>
    </div>
  </div>;
}
