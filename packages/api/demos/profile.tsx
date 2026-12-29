import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Choices, Portrait, broken, sample } from './starter'
import './profile.css'

const second = sample.replaceAll('ff956e', '99dfff').replaceAll('a0697b', '428575')
const names = ['Ama Mensah', 'Alex Miller']
type Scenario = { label: string; src: string; status: string }
type Demo = {
  slug: string
  ids: [string, string]
  field: string
  scenarios: Scenario[]
}

function Profile({ slug, ids, field, scenarios }: Demo) {
  const [index, setIndex] = useState<0 | 1>(0)
  const [profiles, setProfiles] = useState(names.map(name => ({ name, mode: scenarios[0]! })))
  const { name, mode } = profiles[index]!
  function update(change: Partial<typeof profiles[number]>) {
    setProfiles(current => current.map((item, i) => i === index ? { ...item, ...change } : item))
  }
  const display = name.trim() || 'New member'
  return <div className={'starter profile ' + slug}>
    <div className="controls">
      <Choices label="Sample account" options={names} value={names[index]!}
        choose={value => setIndex(value === names[0] ? 0 : 1)} />
      <label>Display name
        <input type="text" maxLength={50} value={name}
          onChange={event => update({ name: event.target.value })} />
      </label>
      <Choices label={field} options={scenarios.map(s => s.label)} value={mode.label}
        choose={label => update({ mode: scenarios.find(s => s.label === label)! })} />
    </div>
    <div className="preview">
      <div className="appbar">
        <img width="30" height="30" alt="" src={'/logos/' + slug + '.svg'} />
        <Portrait id={ids[index]} name={display} src={mode.src} size={36} />
      </div>
      <div className="identity">
        <Portrait id={ids[index]} name={display} src={mode.src} />
        <h2>{display}</h2>
        <p role="status">{mode.status}</p>
      </div>
    </div>
  </div>
}

export function mount(demo: Demo) {
  createRoot(document.getElementById('playground')!).render(<Profile {...demo} />)
}

export const uploaded = { label: 'Uploaded', src: sample, status: 'Uploaded photo' }
export const replacement = { label: 'Replacement', src: second, status: 'New profile photo' }
export const missing = { label: 'Missing', src: '', status: 'No photo · Navii' }
export const unavailable = { label: 'Broken', src: broken, status: 'Photo unavailable · Navii' }
