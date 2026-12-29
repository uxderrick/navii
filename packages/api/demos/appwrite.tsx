import { mount, missing, uploaded, unavailable, replacement } from './profile'

mount({
  slug: 'appwrite', ids: ['member_41', 'member_82'], field: 'Storage file',
  scenarios: [
    { ...missing, label: 'No file' },
    { ...uploaded, label: 'Saved' },
    { ...unavailable, label: 'Access denied' },
    replacement,
  ],
})
