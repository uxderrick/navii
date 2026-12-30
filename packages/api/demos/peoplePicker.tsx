import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PeoplePicker, type Variant, type Selection } from './people-picker/PeoplePicker.js';
import { delayedSearch, users } from './people-picker/sample.js';
import './people-picker/demo.css';

declare const PICKER_SOURCE: string;
declare const PICKER_CSS: string;

const examples = [
  ['single', 'Single', 'Assign one person', 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2'],
  ['multiple', 'Multiple', 'Select teammates', 'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 5q5 3 0 6m1 4q4 1 4 6'],
  ['mention', 'Mentions', 'Tag people by name', 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0m0-4v5a3 3 0 0 0 6 0 10 10 0 1 0-5 8'],
  ['stack', 'Stack', 'Group collaborator avatars', 'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5'],
  ['permissions', 'Roles', 'Choose viewers and editors', 'M12 2 4 5v6q0 7 8 11 8-4 8-11V5z M8 11l3 3 5-5'],
] as const;

function Icon({ path }: { path: string }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>;
}

function Source({ variant, dark }: { variant: Variant; dark: boolean }) {
  const usage = `'use client';
import { useState } from 'react';
import { PeoplePicker, type Selection } from './PeoplePicker';

const users = ${JSON.stringify(users.slice(0, 5), null, 2)};

export default function Example() {
  const [value, setValue] = useState<Selection[]>([]);
  return <PeoplePicker users={users} value={value}
    onChange={setValue} variant="${variant}"${dark ? ' dark' : ''} />;
}`;
  const files = { 'Example.tsx': usage, 'PeoplePicker.tsx': PICKER_SOURCE, 'PeoplePicker.css': PICKER_CSS };
  const [file, setFile] = useState<keyof typeof files>('Example.tsx');
  const [message, setMessage] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(files[file]);
      setMessage('Copied ' + file);
      document.dispatchEvent(new CustomEvent('navii:picker_copy', { detail: file }));
    } catch { setMessage('Select the code and copy it manually.'); }
  }
  return <section className="source">
    <p>In a shadcn project, add the Avatar component and install <code>@usenavii/react</code>. Save these files together.</p>
    <div className="files">{(Object.keys(files) as Array<keyof typeof files>).map(name =>
      <button key={name} aria-pressed={name === file} onClick={() => { setFile(name); setMessage(''); }}>{name}</button>)}
      <button className="copy" onClick={copy}><Icon path="M9 9h12v12H9zM15 6V3H3v12h3"/>Copy</button>
    </div>
    <span role="status">{message}</span>
    <pre key={file} tabIndex={0}><code>{files[file]}</code></pre>
  </section>;
}

const initial = { single: [], multiple: users.slice(0,2), mention: users.slice(2,3),
  stack: users.slice(0,4), permissions: users.slice(0,1) };

const brokenUsers = users.map(user => ({ ...user, photo: 'data:image/png;base64,AAAA' }));

function Playground({ variant, dark }: { variant: Variant; dark: boolean }) {
  const [value, setValue] = useState<Selection[]>(initial[variant]);
  const [delayed, setDelayed] = useState(false);
  const [broken, setBroken] = useState(false);
  const directory = broken ? brokenUsers : users;
  const selected = value.map(user => {
    const person = directory.find(item => item.id === user.id) ?? user;
    return user.role ? { ...person, role: user.role } : person;
  });
  return <div className="workbench" data-dark={dark}>
    <div className="stage">
      <PeoplePicker key={String(delayed)+String(broken)} users={directory} value={selected} variant={variant}
        dark={dark} inline currentUserId="ama" defaultOpen onChange={setValue}
        {...(delayed && { search: delayedSearch })}/>
    </div>
    <div className="settings">
      <button role="switch" aria-checked={delayed} onClick={() => setDelayed(!delayed)} disabled={broken}>Simulate slow search</button>
      <button role="switch" aria-checked={broken} onClick={() => setBroken(!broken)} disabled={delayed}>Broken photos</button>
    </div>
  </div>;
}

function Demo() {
  const [variant, setVariant] = useState<Variant>('single');
  const [dark, setDark] = useState(false);
  const [code, setCode] = useState(false);
  const [reset, setReset] = useState(0);
  return <>
    <header><div><h1>People Picker</h1><p>Search by name, email or team. Try “Alex Kim” to see two matches.</p></div>
      <div className="mascots" aria-hidden="true">{['designer','developer','artist'].map(job =>
        <img key={job} alt="" src={'/avatar/picker-'+job+'?job='+job+'&size=160&fit=mascot'}/>)}</div>
    </header>
    <div className="toolbar">
      <div className="seg"><button aria-pressed={!code} onClick={() => setCode(false)}>
        <Icon path="M2 12q10-16 20 0-10 16-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0"/>Preview</button>
        <button aria-pressed={code} onClick={() => setCode(true)}><Icon path="m7 7-5 5 5 5m10-10 5 5-5 5m-4-13-2 16"/>Code</button></div>
      <button className="tool" aria-label={dark?'Use light mode':'Use dark mode'} onClick={() => setDark(!dark)}>
        <Icon path={dark?'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1':'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z'}/></button>
      <button className="tool" aria-label="Reset example" onClick={() => {setCode(false);setReset(reset+1)}}>
        <Icon path="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></button>
    </div>
    <div className="layout">
      <div className="variants" role="group" aria-label="Examples">
        {examples.map(([key,name,hint,path])=><button key={key} aria-pressed={key===variant}
          onClick={()=>setVariant(key)}><Icon path={path}/><span>{name}<small>{hint}</small></span></button>)}
      </div>
      <div hidden={code}><Playground key={variant+reset} variant={variant} dark={dark}/></div>
      {code && <Source key={variant+String(dark)} variant={variant} dark={dark}/>}
    </div>
    <p className="credit">UI inspired by <a href="https://www.boardui.com/components/combobox">BoardUI</a> · Avatars by Navii</p>
  </>;
}

createRoot(document.getElementById('picker')!).render(<Demo/>);
