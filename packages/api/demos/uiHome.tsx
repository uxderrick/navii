import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { users } from './people-picker/sample.js';
import { BoardPage } from './ui/pages/BoardPage.js';
import { InboxPage } from './ui/pages/InboxPage.js';
import { TeamPage } from './ui/pages/TeamPage.js';
import './ui/home.css';

const previews = [
  { name: 'Inbox', Page: InboxPage, users: users.slice(1) },
  { name: 'Project Board', Page: BoardPage, users },
  { name: 'Team Management', Page: TeamPage, users },
];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Keep keyboard navigation inside the visible slice. Dialogs use the full viewport.
function usePreviewFocus() {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = frame.current!;
    const visible = new IntersectionObserver(entries => {
      for (const entry of entries) {
        (entry.target as HTMLElement).inert = entry.intersectionRatio < .5;
      }
    }, { root, threshold: .5 });
    const observe = () => {
      visible.disconnect();
      for (const el of root.querySelectorAll('button, input, a, [tabindex]')) {
        if (!el.closest('dialog')) visible.observe(el);
      }
    };
    observe();
    const changes = new MutationObserver(observe);
    changes.observe(root, { childList: true, subtree: true });
    return () => {
      changes.disconnect();
      visible.disconnect();
    };
  }, []);
  return frame;
}

function PagePreview() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(reducedMotion.matches);
  const frame = usePreviewFocus();
  const { name, Page, users: people } = previews[current]!;
  const pause = () => setPaused(true);

  useLayoutEffect(() => {
    const preview = frame.current!;
    function fit() {
      // Use the document position so resizing partway down the page keeps the same crop.
      const top = preview.getBoundingClientRect().top + window.scrollY;
      preview.parentElement!.style.setProperty('--preview-top', top + 'px');
    }
    fit();
    const layout = new ResizeObserver(fit);
    document.querySelectorAll('nav.top, #ui-home .pitch').forEach(el => layout.observe(el));
    window.addEventListener('resize', fit);
    return () => {
      layout.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, []);

  useEffect(() => {
    if (paused) return;
    const root = frame.current!;
    let fade: Animation | undefined;
    let timer: number | undefined;
    let visible = false;
    function sync() {
      window.clearTimeout(timer);
      fade?.cancel();
      if (!visible || document.hidden) return;
      if (!reducedMotion.matches) {
        fade = root.animate({ opacity: [1, .45] }, { delay: 4800, duration: 200, easing: 'ease-in', fill: 'forwards' });
      }
      timer = window.setTimeout(() => setCurrent(i => (i + 1) % previews.length), 5000);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      sync();
    });
    observer.observe(root);
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener('change', pause);
    return () => {
      window.clearTimeout(timer);
      fade?.cancel();
      observer.takeRecords();
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reducedMotion.removeEventListener('change', pause);
    };
  }, [paused, current]);

  return <>
    <button className="rotation" type="button" aria-label={paused ? 'Play page previews' : 'Pause page previews'}
      onClick={() => setPaused(!paused)}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d={paused ? 'M5 3L17 10L5 17Z' : 'M5 4h4v12H5zM12 4h4v12h-4z'}/>
      </svg>
    </button>
    <div ref={frame} className="demo-frame" role="group" aria-label={name + ' preview'}
      onFocus={pause} onClick={pause} onPointerDown={e => { if (e.pointerType === 'mouse') pause(); }}>
      <div key={name} className="demo-page" data-playing={!paused}>
        <Page users={people}/>
      </div>
    </div>
  </>;
}

createRoot(document.getElementById('ui-demo')!).render(<PagePreview/>);
