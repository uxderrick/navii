import { mount, missing, uploaded, unavailable, replacement } from './profile'

mount({
  slug: 'laravel', ids: [String(41), String(82)],
  field: 'Profile photo',
  scenarios: [missing, uploaded, unavailable, replacement],
})
