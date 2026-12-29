import { useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Choices, Portrait, broken, sample } from './starter'

const accounts = [
  { id: 'f1480244-9ad4-46ef-a808-24527536c412', name: 'Alex Morgan' },
  { id: 'bea41533-908f-466b-9082-de3912ad00fe', name: 'Jo Rivera' },
]
const modes = ['New account','Valid photo','Missing file','Access denied','Corrupt file']
function SupabaseDemo() {
  const [index, select] = useState(0)
  const [profiles, setProfiles] = useState(accounts.map(a => ({...a, mode: 'New account', src: ''})))
  const [fail, setFail] = useState(false)
  const [error, setError] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const revision = useRef(0)
  const person = profiles[index]!
  function cancel() {
    revision.current++
    setError('')
  }
  function change(values: Partial<typeof person>) {
    setProfiles(all => all.map((p,i) => index === i ? {...p, ...values} : p))
  }
  async function upload(photo: File) {
    cancel()
    if (fail) return setError('Upload failed. Turn off the simulation and retry.')
    const ticket = revision.current
    try {
      if (!/^image\/(jpeg|png|webp|gif)$/.test(photo.type) || photo.size > 5 * 1024 * 1024) throw Error()
      const src = await new Promise<string>((resolve,reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = reject
        reader.readAsDataURL(photo)
      })
      const image = new Image()
      image.src = src
      await image.decode()
      if (ticket === revision.current) change({mode:'Local upload', src})
    } catch {
      if (ticket === revision.current) setError('Choose a readable PNG, JPEG, GIF or WebP up to 5 MB.')
    }
  }
  function choose(mode: string) {
    cancel()
    change({mode, src: mode === 'Valid photo' ? sample : mode === 'Corrupt file' ? broken : ''})
  }
  return <div className="starter supa">
    <div className="preview identity">
      <Portrait {...person}/>
      <h2>{person.name.trim() || 'Unnamed account'}</h2>
      <p role="status">{error || person.mode}</p>
      <input type="file" hidden aria-label="Profile photo" ref={file} accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={e => {
          const image = e.target.files?.[0]
          if (image) void upload(image)
          e.target.value = ''
        }}/>
      <div className="options"><button onClick={() => file.current?.click()}>Upload photo</button>
        {person.src && <button className="remove" onClick={() => choose('New account')}>Remove</button>}</div>
      <small>Photos stay in this tab.</small>
    </div>
    <div className="controls">
      <label>Account<select value={index} onChange={e => {cancel(); select(Number(e.target.value))}}>
        {accounts.map((a,i) => <option key={a.id} value={i}>{a.name} · {a.id.slice(0,6)}</option>)}
      </select></label>
      <label>Display name<input type="text" value={person.name} maxLength={40}
        onChange={e => change({name:e.target.value})}/></label>
      <Choices label="Photo state" options={modes} value={person.mode} choose={choose}/>
      <label className="toggle"><input type="checkbox" checked={fail}
        onChange={() => {cancel(); setFail(!fail)}}/>Simulate failed uploads</label>
    </div>
  </div>
}
createRoot(document.getElementById('playground')!).render(<SupabaseDemo/>)
