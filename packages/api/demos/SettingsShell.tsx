import { useState, useRef, useEffect } from 'react';
import { screenUrl } from '../src/workspace.js';
import { users } from './people-picker/sample.js';
import { Notifications } from './ui/Collaboration.js';
import { ProfileCard } from './ui/Identity.js';
import { Avatar } from './ui/People.js';
import { PagePreview } from './ui/pages/PagePreview.js';
import './SettingsShell.css';

export const symbols = {
  BoardPage: 'M3 4h18v16H3zM9 4v16m6-16v16',
  TaskPage: 'M4 3h16v18H4zM8 8h8M8 14l3 3 5-6',
  UpdatesPage: 'M5 10a7 7 0 0 1 14 0v4l2 4H3l2-4zM10 21h4',
  MemberPage: 'M3 4h18v16H3zM11 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0M6 16q3-5 6 0M15 9h3m-3 4h3',
  OrgPage: 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
  TeamPage: 'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 20a7 6 0 0 1 14 0M16 4a4 4 0 0 1 0 8M18 15q4 1 4 5',
  DirectoryPage: 'M5 3h15v18H5zM3 8h3m-3 8h3M15 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M9 17q3.5-6 7 0',
  InboxPage: 'M3 5h18v13H9l-6 4zM8 10h8m-8 4h5',
  OnboardingPage: 'M12 5v14M5 12h14',
  ProfilePage: 'M5 21a7 7 0 0 1 14 0M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
};

function FernIcon({ path }: { path: string }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7"
    fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>;
}

const magnifier = 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6';
const labels = { InboxPage: 'Inbox', TeamPage: 'Team', DirectoryPage: 'Directory',
  ProfilePage: 'My profile', BoardPage: 'Project board', TaskPage: 'Task details',
  UpdatesPage: 'Notification centre', MemberPage: 'Member profile', OrgPage: 'Organisation chart',
  OnboardingPage: 'New workspace' };
type FernScreen = keyof typeof labels;

const workspaceLinks = Object.keys(labels) as FernScreen[];
const productivity = ['BoardPage', 'TaskPage', 'UpdatesPage', 'MemberPage', 'OrgPage'] as const;

export function usesSidebar(module: string) {
  return module === 'TeamPage' || module === 'ProfilePage' || productivity.some(item => item === module);
}

export function SettingsShell({ current, animated }: { current: string; animated: boolean }) {
  const modal = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<'Search' | 'Workspace' | 'Notifications' | 'Contact'>('Workspace');
  const [query, setQuery] = useState('');
  const [contact, setContact] = useState(users[0]!);
  const [read, setRead] = useState([users[3]!.id]);
  function open(next: typeof panel) {
    setPanel(next);
    setQuery('');
    if (!modal.current?.open) modal.current?.showModal();
  }
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        event.preventDefault();
        open('Search');
      }
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);
  function link(module: FernScreen) {
    return <a key={module} href={screenUrl(module, animated)} aria-current={module === current ? 'page' : undefined}>
      <FernIcon path={symbols[module]}/>{labels[module]}{module === 'InboxPage' && <span>3</span>}
    </a>;
  }
  function person(user: typeof contact, showEmail = false) {
    return <button key={user.id} type="button" onClick={() => { setContact(user); open('Contact'); }}>
      <Avatar user={user} size={26}/><span>{user.name}{showEmail && <small>{user.email}</small>}</span>
    </button>;
  }
  const search = query.trim().toLowerCase();
  const people = users.filter(user => [user.name,user.email,user.department].join(' ').toLowerCase().includes(search));
  const results = workspaceLinks.filter(module => labels[module].toLowerCase().includes(search));
  const detail = productivity.find(item => item === current);
  const brand = <div className="fern-brand"><b>F</b>Fern Studio</div>;
  return <div className="fern-shell">
    <aside className="fern-sidebar">
      {brand}
      <button type="button" className="fern-search" onClick={() => open('Search')}>
        <FernIcon path={magnifier}/>Quick search<kbd>⌘ K</kbd>
      </button>
      <nav className="fern-links" aria-label="Workspace">
        {link('InboxPage')}{link('DirectoryPage')}{link('TeamPage')}{link('ProfilePage')}
        {detail && <><strong>Productivity</strong>{productivity.map(link)}</>}
        <strong>Frequent contacts</strong>
        {users.slice(2, 5).map(user => person(user))}
      </nav>
      <button type="button" className="fern-account" onClick={() => open('Workspace')}>
        <Avatar user={users[0]!} size={34}/><span>{users[0]!.name}<small>{users[0]!.email}</small></span>
        <FernIcon path="m8 10 4-4 4 4M8 14l4 4 4-4"/>
      </button>
    </aside>
    <main className="fern-main">
      <header className="fern-header">
        <button type="button" aria-label="Workspace menu" onClick={() => open('Workspace')}><FernIcon path="M3 6h18M3 12h18M3 18h18"/></button>
        <span>Fern Studio</span><FernIcon path="m9 6 6 6-6 6"/><span>{detail ? 'Workspace' : 'Settings'}</span><FernIcon path="m9 6 6 6-6 6"/>
        <strong>{detail ? labels[detail] : current === 'TeamPage' ? 'People' : 'Profile'}</strong>
        <button type="button" aria-label="Notifications" data-unread={read.length < 3} onClick={() => open('Notifications')}>
          <FernIcon path="M5 10a7 7 0 0 1 14 0v4l2 4H3l2-4zM10 21h4"/>
        </button>
        <a href={screenUrl('ProfilePage', animated)} aria-label="My profile"><Avatar user={users[0]!} size={36}/></a>
      </header>
      <PagePreview module={current}/>
    </main>
    <dialog ref={modal} className="fern-dialog" aria-label={panel} onClick={event => {
      if (event.target === event.currentTarget) modal.current?.close();
    }}>
      <div>
        <button type="button" aria-label="Close" onClick={() => modal.current?.close()}><FernIcon path="M6 6l12 12M6 18 18 6"/></button>
        {panel === 'Workspace' && <div className="fern-links">
          {brand}
          <button type="button" onClick={() => open('Search')}><FernIcon path={magnifier}/>Quick search</button>
          {workspaceLinks.map(link)}
        </div>}
        {panel === 'Search' && <div className="fern-links">
          <input autoFocus type="search" placeholder="Search pages and people" aria-label="Quick search"
            value={query} onChange={event => setQuery(event.target.value)}/>
          {results.map(link)}
          {people.map(user => person(user, true))}
          {!people.length && !results.length && <p>No matches</p>}
        </div>}
        {panel === 'Contact' && <ProfileCard users={[contact]}/>}
        {panel === 'Notifications' && <Notifications users={users.slice(1)} items={users.slice(1,4).map((author, i) => ({
          author, id: author.id, text: ['mentioned you', 'replied to you', 'joined the team'][i]!, read: read.includes(author.id),
        }))} onRead={(id, value) => setRead(value ? [...read, id] : read.filter(item => id !== item))}/>}
      </div>
    </dialog>
  </div>;
}
