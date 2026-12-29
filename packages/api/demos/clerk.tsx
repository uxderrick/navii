import { mount, uploaded, unavailable, replacement } from './profile'
import { sample } from './starter'

const photos = [
  { label: 'Generated', hasImage: false, imageUrl: sample },
  { label: 'Uploaded', hasImage: true, imageUrl: uploaded.src },
  { label: 'Social', hasImage: true, imageUrl: replacement.src },
  { label: 'Broken', hasImage: true, imageUrl: unavailable.src },
]

mount({
  slug: 'clerk', ids: ['user_ama', 'user_alex'], field: 'Clerk image',
  scenarios: photos.map(({ label, hasImage, imageUrl }) => ({
    label, src: hasImage ? imageUrl : '',
    status: !hasImage ? 'No personal photo · Navii'
      : label === 'Broken' ? unavailable.status : label + ' photo',
  })),
})
