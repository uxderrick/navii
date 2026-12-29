import { createApp, h, ref } from 'vue'
import { Navii } from '@usenavii/vue'
import './starter.css'
import './nuxt-ui.css'

function landscape(sky: string, hills: string, shore: string, sun: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <path fill="${sky}" d="M0 0h120v120H0z"/>
    <circle fill="#fff9cb" cx="${sun}" cy="38" r="18"/>
    <path fill="${hills}" d="M0 66 36 32 68 62 96 41 120 53V120H0Z"/>
    <path fill="${shore}" d="M0 49Q55 91 120 58V120H0Z"/>
    <path fill="${sky}" d="M29 74Q132 85 24 110L87 120Q152 83 29 74"/>
  </svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

const photos = {
  Missing: '',
  Uploaded: landscape('#ffc580', '#bf6174', '#562f64', 78),
  Social: landscape('#aae6ff', '#489eb2', '#1a4165', 55),
  Broken: 'data:image/png;base64,AAAA',
  Replacement: landscape('#ffe9ba', '#8bc497', '#186451', 66),
}
type Mode = keyof typeof photos
type Member = { id: string; name: string; mode: Mode; failed?: boolean }

function portrait(member: Member, size: number) {
  const { id, name, mode } = member
  const src = photos[mode]
  return h('span', { class: 'portrait', style: { width: size + 'px', height: size + 'px' } }, [
    src && !member.failed
      ? h('img', {
          key: id + mode, src, alt: name,
          onError: () => { if (member.mode === mode) member.failed = true },
        })
      : h(Navii, { seed: id, size, packs: ['office-bright'], as: 'img', alt: name }),
  ])
}

createApp({
  setup() {
    const team = ref<Member[]>([
      { id: 'm_842', name: 'Ama Mensah', mode: 'Missing' },
      { id: 'm_316', name: 'Luis Vega', mode: 'Uploaded' },
      { id: 'm_057', name: 'Eli Chen', mode: 'Social' },
      { id: 'm_901', name: 'Zuri Otieno', mode: 'Broken' },
    ])
    const selected = ref(0)
    return () => {
      const active = team.value[selected.value]!
      return h('div', { class: 'starter nuxt' }, [
        h('div', { class: 'preview identity' }, [
          portrait(active, 128),
          h('h2', active.name),
          h('p', { role: 'status' }, active.failed ? 'Photo unavailable · Navii'
            : active.mode === 'Missing' ? 'No photo · Navii' : active.mode + ' photo'),
          h('fieldset', [
            h('legend', 'Photo source'),
            h('div', { class: 'options' }, (Object.keys(photos) as Mode[]).map(mode =>
              h('button', {
                key: mode, 'aria-pressed': mode === active.mode,
                onClick: () => { active.failed = false; active.mode = mode },
              }, mode))),
          ]),
        ]),
        h('div', { class: 'controls' }, [
          h('h2', 'Team members'),
          h('div', { class: 'members' }, team.value.map((person, index) =>
            h('button', {
              key: person.id, 'aria-pressed': index === selected.value,
              onClick: () => { selected.value = index },
            }, [
              h('span', { 'aria-hidden': 'true' }, [portrait(person, 48)]),
              h('span', [person.name, h('small', person.mode + ' photo')]),
            ]))),
        ]),
      ])
    }
  },
}).mount('#playground')
