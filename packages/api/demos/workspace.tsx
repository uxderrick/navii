import { SettingsShell, symbols, usesSidebar } from './SettingsShell.js';
import { createRoot } from 'react-dom/client';
import { useRef, useState } from 'react';
import { screenUrl, screens } from '../src/workspace.js';
import { AnimatedAvatars } from './people-picker/PeoplePicker.js';
import { users } from './people-picker/sample.js';
import { Avatar } from './ui/People.js';
import { PagePreview } from './ui/pages/PagePreview.js';
import './workspace.css';

const root = document.getElementById('workspace')!;
const current = root.dataset.module!;
const animated = new URLSearchParams(location.search).get('animated') === '1';
const directory = current === 'DirectoryPage';

function StudioHeader() {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  return <header className="studio-header" onKeyDown={event => {
    if (open && event.key === 'Escape') { setOpen(false); menu.current?.focus(); }
  }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <div className="studio-bar">
      <a className="studio-brand" href={screenUrl('TeamPage', animated)}>
        <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
          {[0, 60, 120, 180, 240, 300].map(angle => <ellipse key={angle} cx="18" cy="10" rx="6.2" ry="9.5"
            transform={'rotate(' + angle + ' 18 18)'} fill={directory ? '#0d6549' : '#6438eb'}/>)}
          <circle cx="18" cy="18" r="5.5" fill="#ffe275"/>
        </svg>{directory ? 'Fern Studio' : 'Studio'}
      </a>
      <button type="button" ref={menu} aria-controls="studio-nav" aria-expanded={open} aria-label="Workspace menu"
        onClick={() => setOpen(!open)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d={open ? 'M5 5l14 14M5 19L19 5' : 'M3 6h18M3 12h18M3 18h18'}/>
        </svg>
      </button>
      <nav id="studio-nav" aria-label="Workspace" data-open={open}>
        {screens.map(({ title, module }) => <a key={module} href={screenUrl(module, animated)}
          aria-current={current === module ? 'page' : undefined}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"
            strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={symbols[module]}/></svg>{title}
        </a>)}
      </nav>
      <a className="studio-user" aria-current={current === 'ProfilePage' ? 'page' : undefined} href={screenUrl('ProfilePage', animated)} aria-label="My profile">
        <Avatar user={users[0]!} size={38}/>
      </a>
    </div>
  </header>;
}

createRoot(root).render(<AnimatedAvatars enabled={animated}>
  {usesSidebar(current) ?
    <SettingsShell current={current} animated={animated}/> : <>
      {screens.some(screen => screen.module === current) && <StudioHeader/>}
      <main className="studio-main"><PagePreview module={current}/></main>
    </>}
</AnimatedAvatars>);
