import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import './shadcn.css'
import { BUILT_IN_PACKS, PROFESSION_IDS } from '@usenavii/core'
import { ACCESSORY_IDS, BODY_IDS, EYE_IDS, MOUTH_IDS, PALETTES } from '@usenavii/core/parts'
import { NaviiAvatar, type NaviiAvatarOptions } from '../dist/examples/navii-avatar'
import { NaviiAvatarGroup } from '../dist/examples/navii-avatar-group'
import { NaviiTeamDirectory } from '../dist/examples/navii-team-directory'

const label = (slug: string) => slug.replaceAll('-', ' ').replace(/^./, c => c.toUpperCase())
const initial = {
  pack: 'professions', job: 'designer', mood: '', palette: '', size: 64, animated: false,
  body: '', eyes: '', mouth: '', accessory: '', classic: false, styleHint: '',
  custom: { ...PALETTES[0]!, id: 'custom' },
  tileBg: '', tileColor: '#f9e6ae', background: '', color: '#d8f8ee', as: 'svg', seed: 'ama'
}

const photo = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#dbe6ff"/><circle cx="32" cy="22" r="13" fill="#3764db"/><ellipse cx="32" cy="63" rx="27" ry="24" fill="#3764db"/></svg>'
)
function PhotoExamples() {
  return <section id="photo-tests">
    <h2>When a photo is available</h2>
    <p>Profile photos take priority. A missing or broken image brings the avatar back.</p>
    <div className="cases">
      {[
        { name: 'No photo' },
        { name: 'Photo loaded', photo },
        { name: 'Broken image', photo: 'data:image/png;base64,AAAA' },
        { name: 'Custom size', avatar: { size: 80, job: 'Pilot' } }
      ].map(item => <figure key={item.name}>
        <NaviiAvatar size={48} member={{ id: 'ama', job: 'Designer', ...item }}/>
        <figcaption>{item.name}</figcaption>
      </figure>)}
    </div>
  </section>
}

function Demo() {
  const [v, set] = useState(initial)
  const isJob = v.pack === 'professions'
  const isThemed = Boolean(v.pack) && !isJob
  const people = [
    { id: v.seed.trim() || 'ama', name: 'Ama Mensah', job: label(v.job) },
    { id: v.seed.trim() === 'kofi' ? 'kofi-2' : 'kofi', name: 'Kofi Owusu', job: 'Developer' },
    { id: v.seed.trim() === 'ada' ? 'ada-2' : 'ada', name: 'Ada Okafor', job: 'Photographer' }
  ].map(({ id, name, job }) => isJob ? { id, name, job } : { id, name })
  const options: NaviiAvatarOptions = {
    size: v.size, animated: v.animated, as: v.as as 'svg' | 'img',
    ...(!isThemed && v.tileBg && { tileBg: v.tileBg === 'custom' ? v.tileColor : 'auto' }),
    ...(v.pack && { packs: [v.pack] }),
    ...(v.palette === 'custom' ? { palette: v.custom } : v.palette && { paletteId: v.palette }),
    ...(v.mood && { mood: v.mood as NonNullable<NaviiAvatarOptions['mood']> }),
    ...(isThemed && v.styleHint && { styleHint: v.styleHint as 'neutral' | 'masc' | 'femme' }),
    ...(!isThemed && v.background && { background: v.background === 'custom'
      ? { color: v.color } : v.background as 'none' | 'solid' | 'ring' }),
    ...(isJob && { professionParts: {
      classic: v.classic,
      ...(v.body && { body: v.body }), ...(v.eyes && { eyes: v.eyes }),
      ...(v.mouth && { mouth: v.mouth }), ...(v.accessory && { accessory: v.accessory })
    } as NonNullable<NaviiAvatarOptions['professionParts']> })
  }

  function field(id: keyof typeof initial, name: string, items: readonly string[], placeholder = 'Default') {
    return <label>{name}
      <select id={id} value={String(v[id])} onChange={e => set({ ...v, [id]: e.target.value })}>
        {placeholder && <option value="">{placeholder}</option>}
        {items.map(item => <option value={item} key={item}>
          {id === 'pack' ? BUILT_IN_PACKS.find(p => p.id === item)?.name : label(item)}
        </option>)}
      </select>
    </label>
  }
  return <>
    <section className="studio" aria-label="Avatar playground">
      <div className="preview">
        <div id="avatar">
          <h2>Avatar</h2>
          <NaviiAvatar {...options} member={people[0]!}/>
        </div>
        <div id="group">
          <h2>Avatar group</h2>
          <NaviiAvatarGroup {...options} members={people}/>
        </div>
        <div id="directory">
          <h2>Team directory</h2>
          <NaviiTeamDirectory {...options} members={people}/>
        </div>
      </div>
      <div className="controls">
        <div className="toolbar"><h2>Customize</h2>
          <button id="reset" onClick={() => set(initial)}>Reset</button>
        </div>
        <div className="fields">
          {field('pack', 'Pack', BUILT_IN_PACKS.map(p => p.id), 'Classic')}
          {isJob ? field('job', 'Ama’s profession', PROFESSION_IDS, '') :
            isThemed ? field('styleHint', 'Style', ['neutral', 'masc', 'femme']) :
            <label>Ama’s seed<input value={v.seed} onChange={e => set({ ...v, seed: e.target.value })}/></label>}
          {field('palette', 'Palette', [...PALETTES.map(p => p.id), 'custom'])}
          {field('mood', 'Mood', ['happy', 'serious', 'sleepy', 'wink'])}
          {v.palette === 'custom' && (['bodyFrom', 'bodyTo', 'ink', 'accent', 'blush'] as const).map(key =>
            <label key={key}>{label(key.replace(/([A-Z])/g, ' $1'))}
              <input type="color" value={v.custom[key]}
                onChange={e => set({ ...v, custom: { ...v.custom, [key]: e.target.value } })}/>
            </label>)}
          <label className="slider">Size · {v.size} px
            <input type="range" id="size" min="32" max="96" step="4" value={v.size}
              onChange={e => set({ ...v, size: Number(e.target.value) })}/>
          </label>
          <label className="check"><input id="animated" type="checkbox" checked={v.animated}
            onChange={e => set({ ...v, animated: e.target.checked })}/>Animate</label>
          {(isJob || isThemed) && <label>Ama’s seed<input value={v.seed} onChange={e => set({ ...v, seed: e.target.value })}/></label>}
          {field('as', 'Render as', ['svg', 'img'], '')}
          {!isThemed && field('background', 'Background', ['none', 'solid', 'ring', 'custom'])}
          {!isThemed && v.background === 'custom' && <label>Color<input type="color" value={v.color}
            onChange={e => set({ ...v, color: e.target.value })}/></label>}
          {!isThemed && field('tileBg', 'Tile color', ['auto', 'custom'])}
          {!isThemed && v.tileBg === 'custom' && <label>Tile fill<input id="tile-color" type="color" value={v.tileColor}
            onChange={e => set({ ...v, tileColor: e.target.value })}/></label>}
          {isJob && <>
            {field('body', 'Body', BODY_IDS)}
            {field('accessory', 'Accessory', ACCESSORY_IDS)}
            {field('eyes', 'Eyes', EYE_IDS, 'From mood')}
            {field('mouth', 'Mouth', MOUTH_IDS, 'From mood')}
            <label className="check"><input id="classic" type="checkbox" checked={v.classic}
              onChange={e => set({ ...v, classic: e.target.checked })}/>Classic face</label>
          </>}
        </div>
      </div>
    </section>
    <PhotoExamples/>
  </>
}

createRoot(document.getElementById('playground')!).render(<Demo/>)
