import { flushSync } from 'react-dom';
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PeoplePicker, type Variant } from './people-picker/PeoplePicker.js';
import { delayedSearch, users } from './people-picker/sample.js';
import { exampleFiles, initial, type Simulation } from './people-picker/example.js';
import { CodeDrawer } from './people-picker/CodeDrawer.js';
import { Icon } from './ui/Icon.js';
import './people-picker/demo.css';

const choices = [
  ['single','Assign one person','Single selection','Avatar'],
  ['multiple','Select teammates','Multiple selection','Team Picker'],
  ['mention','Mention people','Tag teammates with @','Mentions'],
  ['stack','Stack avatars','Group collaborators','Avatar Group'],
  ['permissions','Set roles','Choose viewers and editors','Permissions'],
] as const;

const brokenUsers = users.map(user => ({ ...user, photo: 'data:image/png;base64,AAAA' }));
type Panel = 'examples' | 'settings' | 'code';

function Demo() {
  const [variant, setVariant] = useState<Variant>('single');
  const [values, setValues] = useState(initial);
  const [dark, setDark] = useState(false);
  const [simulation, setSimulation] = useState<Simulation>('none');
  const [reset, setReset] = useState(0);
  const [file, setFile] = useState<import('./people-picker/CodeDrawer.js').FileName>('Example.tsx');
  const [panel, setPanel] = useState<Panel>('examples');
  const dialog = useRef<HTMLDialogElement>(null);
  const current = choices.find(([id]) => id === variant)!;
  const broken = simulation === 'broken';
  const value = values[variant].map(person => broken ? { ...person, photo: 'data:image/png;base64,AAAA' } : person);
  const close = () => dialog.current?.close();
  function show(next: Panel, trigger: HTMLButtonElement) {
    const rect = trigger.getBoundingClientRect();
    const sheet = dialog.current!;
    sheet.style.setProperty('--left', (next === 'settings' ? rect.right - 290 : rect.left) + 'px');
    sheet.style.setProperty('--top', rect.bottom + 8 + 'px');
    flushSync(() => setPanel(next));
    sheet.showModal();
  }

  return <>
    <div className="workbench" data-dark={dark}>
      <div className="toolbar">
        <button className="example-choice" aria-haspopup="dialog" onClick={e => show('examples', e.currentTarget)}>
          <Icon name={current[3]}/>{current[1]}
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg>
        </button>
        <button className="settings-trigger" aria-label="Preview settings" aria-haspopup="dialog" onClick={e => show('settings', e.currentTarget)}>
          <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.7" aria-hidden="true">
            <path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>
          </svg>
        </button>
        <button className="primary" aria-label="View code" aria-haspopup="dialog" onClick={e => show('code', e.currentTarget)}>
          <Icon name="Code"/><span>View code</span>
        </button>
      </div>
      <div className="stage">
        <PeoplePicker key={variant+reset+simulation} users={broken ? brokenUsers : users} value={value} variant={variant}
          dark={dark} inline currentUserId="ama" defaultOpen={variant !== 'single' || !value.length} onChange={next => setValues(previous => ({
            ...previous, [variant]: next.map(({ photo, ...person }) => person),
          }))} {...(simulation === 'slow' && { search: delayedSearch })}/>
      </div>
    </div>
    <dialog ref={dialog} aria-labelledby="picker-title" className={'picker-panel ' + panel}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      {panel === 'code' ? <CodeDrawer file={file} select={setFile} example={exampleFiles(variant, value, dark, simulation)} close={close}/> :
        <div className="panel-options">
          <div className="panel-title"><h2 id="picker-title">{panel === 'examples' ? 'Examples' : 'Preview settings'}</h2>
            <button aria-label="Close" onClick={close}><Icon name="Close"/></button>
          </div>
          {panel === 'examples' ? choices.map(([id, name, hint, icon]) =>
            <button key={id} aria-pressed={variant === id} onClick={() => { setVariant(id); close(); }}>
              <Icon name={icon}/><span>{name}<small>{hint}</small></span>{variant === id && <span aria-hidden="true">✓</span>}
            </button>) : <>
            <button role="switch" aria-checked={dark} onClick={() => setDark(!dark)}>Dark preview</button>
            <button role="switch" aria-checked={simulation === 'slow'} onClick={() => setSimulation(simulation === 'slow' ? 'none' : 'slow')}>Slow search</button>
            <button role="switch" aria-checked={broken} onClick={() => setSimulation(broken ? 'none' : 'broken')}>Broken photos</button>
            <button onClick={() => {
              setValues({...values, [variant]: initial[variant]});
              setSimulation('none'); setReset(reset+1); close();
            }}>Reset example</button>
          </>}
        </div>}
    </dialog>
  </>;
}

createRoot(document.getElementById('picker-demo')!).render(<Demo/>);
