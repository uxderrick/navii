import {useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Avatar} from '@base-ui/react/avatar'
import {Navii} from '@usenavii/react'
import './makerkit.css'

const users = [
  {id:'a5b7459e-7061-48df-88da-d9a0e3dddaec', name:'Amara Cole', status:'New account'},
  {id:'550e8400-e29b-41d4-a716-446655440001', name:'Sofia Laurent', status:'Photo unavailable', photo:'data:image/png;base64,AAAA'},
  {id:'550e8400-e29b-41d4-a716-446655440002', name:'James Bennett', status:'No photo yet'},
]

function Face({user, size, enabled}) {
  return <Avatar.Root className="face" style={{width:size,height:size,fontSize:size*.4}}>
    {user.photo && <Avatar.Image src={user.photo} alt={user.name} className="image"/>}
    <Avatar.Fallback>{enabled && user.id
      ? <Navii seed={user.id} packs={["office-bright"]} size={size} alt={user.name} as="img" className="navii"/>
      : user.name[0]}</Avatar.Fallback>
  </Avatar.Root>
}

function PhotoPicker({user, onChange}) {
  const [error,setError] = useState('')
  const input = useRef(null)
  const latest = useRef(0)
  async function load(file) {
    if (!file) return
    const ticket = ++latest.current
    setError('')
    try {
      if (!file.type.startsWith('image/')) throw Error()
      const src = await new Promise((resolve,reject)=>{
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })
      const image = new Image()
      image.src = src
      await image.decode()
      if (ticket === latest.current) onChange(src)
    } catch {
      if (ticket === latest.current) setError('Choose a readable image file.')
    }
  }
  return <section className="profile" aria-label="Try a profile photo">
    <div className="portrait"><Face user={user} enabled size={136}/></div>
    <h2>{user.name}</h2>
    <input ref={input} hidden type="file" accept="image/*" aria-label="Profile photo" onChange={e=>{load(e.target.files[0]); e.target.value=''}}/>
    <div className="actions">
      <button className="choose" onClick={()=>input.current.click()}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 19v-3m0 3q0 2 2 2h14q2 0 2-2v-3M12 15V3m-5 5 5-5 5 5"/>
        </svg>
        {user.photo ? 'Change photo' : 'Choose photo'}
      </button>
      {user.photo && <button className="remove" onClick={()=>{latest.current++;setError('');onChange(null)}}>Remove</button>}
    </div>
    <p role="status">{error || 'Your photo stays in this browser.'}</p>
  </section>
}

function Demo() {
  const [dark,setDark] = useState(false)
  const [size,setSize] = useState(40)
  const [photo,setPhoto] = useState(null)
  const james = photo ? {...users[2], photo, status:'Photo added'} : users[2]
  return <div className={'workspace'+(dark?' dark':'')}>
      <section className="compare" aria-label="Compare avatars">
        <div className="bar">
          <h2>Team members</h2>
          <label>Size <select aria-label="Avatar size" value={size} onChange={e=>setSize(+e.target.value)}>
            {[24,32,40,64].map(n=><option value={n} key={n}>{n}px</option>)}
          </select></label>
          <button className="mode" aria-label={dark?'Light mode':'Dark mode'} title={dark?'Light mode':'Dark mode'} onClick={()=>setDark(!dark)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
              {dark ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>
                : <path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/>}
            </svg>
          </button>
        </div>
        <table>
          <thead><tr className="row head"><th>Account</th><th>Initials</th><th>With Navii</th></tr></thead>
          <tbody>{[users[0],users[1],james].map(user=>
            <tr className="row" key={user.id}>
              <th scope="row">{user.name}<small>{user.status}</small></th>
              <td><Face user={user} size={size}/></td>
              <td><Face user={user} size={size} enabled/></td>
            </tr>)}</tbody>
        </table>
      </section>
      <PhotoPicker user={james} onChange={setPhoto}/>
    </div>
}

createRoot(document.getElementById('playground')).render(<Demo/>)
