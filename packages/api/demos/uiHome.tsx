import { useEffect, useRef, useState } from 'react';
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

function PagePreview() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(reducedMotion.matches);
  const frame = useRef<HTMLDivElement>(null);
  const { name, Page, users: people } = previews[current]!;
  const pause = () => setPaused(true);

  useEffect(() => {
    if (paused) return;
    let timer: number | undefined;
    let visible = false;
    function sync() {
      window.clearInterval(timer);
      if (visible && !document.hidden) {
        timer = window.setInterval(() => setCurrent(i => (i + 1) % previews.length), 5000);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      sync();
    });
    observer.observe(frame.current!);
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener('change', pause);
    return () => {
      window.clearInterval(timer);
      observer.takeRecords();
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reducedMotion.removeEventListener('change', pause);
    };
  }, [paused]);

  return <>
    <button className="rotation" type="button" aria-label={paused ? 'Play page previews' : 'Pause page previews'}
      onClick={() => setPaused(!paused)}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d={paused ? 'M5 3L17 10L5 17Z' : 'M5 4h4v12H5zM12 4h4v12h-4z'}/>
      </svg>
    </button>
    <div ref={frame} className="demo-frame" onFocus={pause} onPointerDown={pause} onWheel={pause}>
      <div key={name} className="demo-page" role="group" aria-label={name}>
        <Page users={people}/>
      </div>
    </div>
  </>;
}

createRoot(document.getElementById('ui-demo')!).render(<PagePreview/>);
