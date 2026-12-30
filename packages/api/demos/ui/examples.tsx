import { useState } from 'react';
import { PeoplePicker, type Selection, type Variant } from '../people-picker/PeoplePicker.js';
import { users } from '../people-picker/sample.js';
import { Avatar, AvatarGroup, TeamDirectory } from './People.js';
import { broken, componentName, modes, sizes } from './recipes.js';
import { ProfileCard, PresenceSelector, AccountSwitcher, InviteMembers } from './Identity.js';
import { Comment, ActivityFeed, CommentThread, Reactions, Notifications } from './Collaboration.js';

import * as ProfilesCards from './Profiles.js';
import * as SelectionCards from './Selection.js';
import * as PresenceCards from './Presence.js';

import * as AccountCards from './Account.js';
import * as ChoosingCards from './Choosing.js';
import * as ManagementCards from './Management.js';
import * as MessagingCards from './Messaging.js';
import * as AvailabilityCards from './Availability.js';

const cards = {
  ...AccountCards, ...ChoosingCards, ...ManagementCards, ...MessagingCards, ...AvailabilityCards,
  ...ProfilesCards, ...SelectionCards, ...PresenceCards,
  ProfileCard, PresenceSelector, AccountSwitcher, InviteMembers,
  Comment, ActivityFeed, CommentThread, Reactions, Notifications,
};
const row = { display: 'flex', alignItems: 'center', gap: 12, maxWidth: '100%', justifyContent: 'center' } as const;

function Picker({ mode }: { mode: Variant }) {
  const [value, setValue] = useState<Selection[]>(users.slice(0, 1));
  return <PeoplePicker users={users} value={value} onChange={setValue} variant={mode} inline defaultOpen />;
}

export function Preview({ name, variant }: { name: string; variant: string }) {
  if (name === 'Avatar') {
    if (variant === 'Photo fallback') return <div style={row}>
      <Avatar user={{ ...users[0]!, photo: broken }} size={140} />
    </div>;
    return <div style={row}>
      {sizes.map((size, i) => <Avatar key={size} user={users[i]!} size={size} square={variant === 'Square'} />)}
    </div>;
  }
  if (name === 'Avatar Group') return <AvatarGroup users={users} limit={variant === 'Compact' ? 2 : 4} />;
  if (name === 'Team Directory') return <TeamDirectory users={users} compact={variant === 'Compact'} />;
  const Card = cards[componentName(name) as keyof typeof cards];
  if (Card) return <Card users={users} compact={variant === 'Compact'} />;
  return <Picker key={variant} mode={modes[variant]!} />;
}
