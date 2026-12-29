import { Navii } from "@usenavii/react"
import { Avatar, AvatarImage, AvatarFallback } from "./avatar"
import "./starter.css"

const landscape = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#ff956e"/><stop offset=".55" stop-color="#ffde93"/><stop offset="1" stop-color="#59a6be"/></linearGradient></defs>
<rect width="300" height="300" fill="url(#sky)"/><circle cx="182" cy="107" r="48" fill="#fff5cd"/>
<path fill="#a0697b" d="M0 152L79 82L167 162L243 116L300 158V200H0"/>
<path fill="#423e69" d="M0 129L120 179L300 138V210H0"/>
<path fill="#5d8da5" d="M0 180H300V300H0"/>
<path stroke="#ffd5a0" stroke-width="5" d="M140 187h85m-72 11h52m-70 12h91m-60 12h36m-64 12h75"/>
<path fill="#202f48" d="M0 205L198 265L300 212V300H0"/>
</svg>`

export const sample = 'data:image/svg+xml,' + encodeURIComponent(landscape)
export const broken = 'data:image/png;base64,AAAA'

type Profile = { id: string, name: string, initial?: string, src: string, size?: number }
export function Portrait({ id, name, initial, src, size = 144 }: Profile) {
  return <Avatar className="portrait" style={{width: size, height: size}}>
    {src && <AvatarImage src={src} alt={name}/>}
    <AvatarFallback>
      {id ? <Navii seed={id} packs={['office-bright']} size={size} as="img" alt={name}/> : initial}
    </AvatarFallback>
  </Avatar>
}

export function Choices({label, options, value, choose}: {
  label: string, options: string[], value: string, choose: (value: string) => void
}) {
  return <fieldset><legend>{label}</legend><div className="options">
    {options.map(option => <button key={option} aria-pressed={option === value}
      onClick={() => choose(option)}>{option}</button>)}
  </div></fieldset>
}
