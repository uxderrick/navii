import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Menu } from '@base-ui/react/menu'
import { Choices, Portrait, broken, sample } from './starter'

const accounts = [
  { label: 'Alex', name: 'Alex Reed', id: '41' },
  { label: 'Avery', name: 'Avery Bell', id: '82' },
  { label: 'New signup', name: '', id: '123' },
]
const initial = { index: 0, names: accounts.map(a => a.name), mode: 'None', missing: false, out: false }
const key = 'navii.nextjs.v1'
function restore() {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) || 'null')
    if (accounts[data?.index] && Array.isArray(data.names) && data.names.length === accounts.length &&
        data.names.every((n: unknown) => typeof n === 'string')) return data as typeof initial
  } catch { /* Session storage may be disabled. */ }
  return initial
}

function NextDemo() {
  const [state, setState] = useState(restore)
  const [notice, setNotice] = useState('')
  function update(change: Partial<typeof initial>, message = '') {
    const next = {...state, ...change}
    setState(next)
    setNotice(message)
    try { sessionStorage.setItem(key, JSON.stringify(next)) } catch { /* Keep working in memory. */ }
  }
  const { index, names, mode, missing, out } = state
  const account = accounts[index]!
  const id = missing ? '' : account.id
  const name = names[index] || 'new@example.test'
  const src = mode === 'Photo' ? sample : mode === 'Broken' ? broken : ''
  const profile = {id, name, src, initial: index === 2 ? "N" : "A"}
  return <div className="starter next">
    <div className="controls">
      <Choices label="Test account" options={accounts.map(a => a.label)} value={out ? '' : account.label}
        choose={label => update({...initial, index: accounts.findIndex(a => a.label === label), names})}/>
      <fieldset disabled={out}>
        <form key={index + ':' + name} onSubmit={event => {
          event.preventDefault()
          const value = String(new FormData(event.currentTarget).get('display')).trim()
          if (value) update({names: names.map((n,i) => index === i ? value : n)}, 'Name saved')
        }}>
          <label htmlFor="display">Display name</label>
          <div className="rename"><input id="display" name="display" defaultValue={names[index]}
            placeholder="No name yet" required maxLength={40}/><button>Rename</button></div>
        </form>
        <Choices label="Profile photo" options={['None','Photo','Broken']} value={mode}
          choose={mode => update({mode})}/>
        <label className="toggle"><input type="checkbox" checked={missing}
          onChange={() => update({missing: !missing})}/>Simulate missing ID</label>
      </fieldset>
    </div>
    <div className="preview">
      <div className="appbar"><strong>◯　ACME</strong>
        {out ? <button onClick={() => update({...initial, index: 2})}>Sign up</button> :
          <Menu.Root>
            <Menu.Trigger className="trigger" aria-label="Account menu"><Portrait {...profile} size={40}/></Menu.Trigger>
            <Menu.Portal><Menu.Positioner align="end" sideOffset={6} style={{zIndex: 55}}>
              <Menu.Popup className="account-popup">
                <Menu.Item onClick={() => setNotice('Dashboard opened')}>Dashboard</Menu.Item>
                <Menu.Item onClick={() => update({out:true})}>Sign out</Menu.Item>
              </Menu.Popup>
            </Menu.Positioner></Menu.Portal>
          </Menu.Root>}
      </div>
      <div className="identity">
        {out ? <><h2>Signed out</h2><button onClick={() => update({out:false})}>Sign back in</button></> :
          <><Portrait {...profile}/><h2>{name}</h2>
            <p>{id ? 'ID ' + id : 'No ID'} · {mode === 'Photo' ? 'Profile photo' : id ? 'Office Bright' : 'Email initial'}</p></>}
      </div>
      <div className="tools"><button onClick={() => update(initial)}>Reset</button>
        <span role="status">{notice || (mode === 'Broken' ? 'Photo unavailable' : 'Local demo')}</span>
        <button onClick={() => location.reload()}>Refresh ↻</button></div>
    </div>
  </div>
}
createRoot(document.getElementById('playground')!).render(<NextDemo/>)
