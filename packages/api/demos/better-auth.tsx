import { Menu } from '@base-ui/react/menu'
import { useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Choices, Portrait, broken, sample } from './starter'

const social = 'data:image/svg+xml,' + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
    <rect width="160" height="160" fill="#22214d"/>
    <circle cx="94" cy="54" r="31" fill="#fff4c9"/>
    <path fill="#7776da" d="M0 97L47 47L93 101L130 65L160 95V160H0Z"/>
    <path fill="#484096" d="M0 117L104 87L160 113V160H0Z"/>
    <path fill="#191936" d="M0 100L95 133L160 104V160H0Z"/>
  </svg>`)

const photos: Record<string, string> = { Missing: '', Uploaded: sample, Social: social, Broken: broken }
const account = { id: 'usr_82', name: 'Avery Bell' }

function BetterAuthDemo() {
  const [photo, setPhoto] = useState({ mode: 'Missing', src: '' })
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const revision = useRef(0)
  const profile = { ...account, src: photo.src }

  function choose(mode: string) {
    revision.current++
    setError('')
    setPhoto({ mode, src: photos[mode] ?? '' })
  }

  async function replace(file: File) {
    const ticket = ++revision.current
    setError('')
    try {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 5 * 1024 * 1024) throw Error()
      const src = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = reject
        reader.readAsDataURL(file)
      })
      const image = new Image()
      image.src = src
      await image.decode()
      if (ticket === revision.current) setPhoto({ mode: 'Replacement', src })
    } catch {
      if (ticket === revision.current) setError('Choose a readable PNG, JPEG or WebP up to 5 MB.')
    }
  }

  return <div className="starter">
    <div className="controls">
      <Choices label="Profile photo" options={Object.keys(photos)} value={photo.mode} choose={choose}/>
      <input hidden type="file" ref={input} accept="image/png,image/jpeg,image/webp"
        aria-label="Choose a replacement photo" onChange={event => {
          const file = event.target.files?.[0]
          if (file) void replace(file)
          event.target.value = ''
        }}/>
      <div className="options">
        <button onClick={() => input.current?.click()}>Replace photo</button>
        <button className="remove" disabled={!photo.src} onClick={() => choose('Missing')}>Remove</button>
      </div>
      <small role="status">{error || 'Your photo stays in this tab.'}</small>
    </div>
    <div className="preview">
      <div className="appbar">
        <strong>My account</strong>
        <Menu.Root>
          <Menu.Trigger className="trigger" aria-label="Account menu">
            <Portrait {...profile} size={40}/>
          </Menu.Trigger>
          <Menu.Portal><Menu.Positioner align="end" sideOffset={6} style={{ zIndex: 55 }}>
            <Menu.Popup className="account-popup">
              <Menu.Item onClick={() => input.current?.click()}>Replace photo</Menu.Item>
              {photo.src && <Menu.Item onClick={() => choose('Missing')}>Remove photo</Menu.Item>}
              <Menu.Item onClick={() => choose('Social')}>Use social photo</Menu.Item>
            </Menu.Popup>
          </Menu.Positioner></Menu.Portal>
        </Menu.Root>
      </div>
      <div className="identity">
        <Portrait {...profile}/>
        <h2>{account.name}</h2>
        <p role="status">{photo.mode === 'Broken' ? 'Photo unavailable · Navii' :
          photo.src ? photo.mode + ' photo' : 'No photo · Navii'}</p>
      </div>
    </div>
  </div>
}
createRoot(document.getElementById('playground')!).render(<BetterAuthDemo/>)
