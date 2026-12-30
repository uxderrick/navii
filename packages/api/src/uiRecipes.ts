type Variant = 'single' | 'multiple' | 'mention' | 'stack' | 'permissions';

export function itemId(name: string, variant: string, animated = false) {
  return 'navii-' + (name + '-' + variant).toLowerCase().replace(/[^a-z0-9]+/g, '-') + (animated ? '-animated' : '');
}

const layouts = ['Default', 'Compact'];
export const examples = [
  { name: 'Avatar', group: 'Identity', description: 'Show a Navii avatar when a photo is missing or fails to load.',
    variants: ['Round', 'Square', 'Photo fallback'] },
  { name: 'Avatar Group', group: 'Identity', description: 'Stack teammates and open the count to see everyone.',
    variants: ['Default', 'Compact'] },
  { name: 'Profile Card', group: 'Identity', module: 'Identity', variants: layouts,
    description: 'View a teammate’s details and copy their email address.' },
  { name: 'User Badge', group: 'Identity', module: 'Profiles', variants: layouts,
    description: 'See who a badge belongs to.' },
  { name: 'Profile Header', group: 'Identity', module: 'Profiles', variants: layouts,
    description: 'Show a teammate’s profile and follow them.' },
  { name: 'Profile Popover', group: 'Identity', module: 'Account', variants: layouts,
    description: 'Peek at a profile by hovering, focusing or tapping.' },
  { name: 'Avatar Uploader', group: 'Identity', module: 'Account', variants: layouts,
    description: 'Choose and crop a photo on this device.' },
  { name: 'Profile Completion', group: 'Identity', module: 'Account', variants: layouts,
    description: 'Fill in missing details and track progress.' },
  { name: 'People Picker', group: 'Selection', description: 'Find teammates by name, email or department.',
    variants: ['Multiple', 'Mentions', 'Stack'] },
  { name: 'Assign & Share', group: 'Selection', description: 'Assign a task or set viewing and editing permissions.',
    variants: ['Assignee', 'Permissions'] },
  { name: 'Recipient Picker', group: 'Selection', module: 'Selection', variants: layouts,
    description: 'Choose who receives a message and who gets a copy.' },
  { name: 'Mentions', group: 'Selection', module: 'Selection', variants: layouts,
    description: 'Type @ to mention a teammate.' },
  { name: 'Role Selector', group: 'Selection', module: 'Selection', variants: layouts,
    description: 'Choose a role for a team member.' },
  { name: 'Team Picker', group: 'Selection', module: 'Choosing', variants: layouts,
    description: 'Select entire teams by department.' },
  { name: 'People Command Menu', group: 'Selection', module: 'Choosing', variants: layouts,
    description: 'Find someone, copy an email or view a profile.' },
  { name: 'Reviewer Picker', group: 'Selection', module: 'Choosing', variants: layouts,
    description: 'Choose reviewers and preview a review request.' },
  { name: 'Team Directory', group: 'Teams', description: 'Find teammates by name, email or department.',
    variants: layouts },
  { name: 'Invite Members', group: 'Teams', module: 'Identity', variants: layouts,
    description: 'Build a list of email addresses. This preview sends no invitations.' },
  { name: 'Permissions', group: 'Teams', module: 'Selection', variants: layouts,
    description: 'Manage individual access rights.' },
  { name: 'Organisation Chart', group: 'Teams', module: 'Profiles', variants: layouts,
    description: 'Explore reporting lines across a team.' },
  { name: 'Account Switcher', group: 'Teams', module: 'Identity', variants: layouts,
    description: 'Choose an account by name and email.' },
  { name: 'Team Card', group: 'Teams', module: 'Management', variants: layouts,
    description: 'Explore a team, its members and recent activity.' },
  { name: 'Pending Invitations', group: 'Teams', module: 'Management', variants: layouts,
    description: 'Preview resending or revoking an invitation.' },
  { name: 'Member Management', group: 'Teams', module: 'Management', variants: layouts,
    description: 'Change roles, suspend access or remove a member.' },
  { name: 'Comment', group: 'Collaboration', module: 'Collaboration', variants: layouts,
    description: 'Edit a comment or cancel your changes.' },
  { name: 'Comment Thread', group: 'Collaboration', module: 'Collaboration', variants: layouts,
    description: 'Read a conversation and add a reply.' },
  { name: 'Reactions', group: 'Collaboration', module: 'Collaboration', variants: layouts,
    description: 'Add or remove emoji reactions on a message.' },
  { name: 'Notifications', group: 'Collaboration', module: 'Collaboration', variants: layouts,
    description: 'Mark updates as read or unread and track the count.' },
  { name: 'Activity Feed', group: 'Collaboration', module: 'Collaboration', variants: layouts,
    description: 'Filter recent activity to find your mentions.' },
  { name: 'Chat Bubble', group: 'Collaboration', module: 'Messaging', variants: layouts,
    description: 'React to a message and check its read status.' },
  { name: 'Message Composer', group: 'Collaboration', module: 'Messaging', variants: layouts,
    description: 'Mention teammates, add emoji and attach files locally.' },
  { name: 'Share Dialog', group: 'Collaboration', module: 'Messaging', variants: layouts,
    description: 'Manage access and copy a share link.' },
  { name: 'Online Status', group: 'Presence', module: 'Presence', variants: layouts,
    description: 'See who’s online right now.' },
  { name: 'Presence Selector', group: 'Presence', module: 'Identity', variants: layouts,
    description: 'Set your availability for teammates.' },
  { name: 'Typing Indicator', group: 'Presence', module: 'Presence', variants: layouts,
    description: 'Show when a teammate is typing.' },
  { name: 'Live Collaborators', group: 'Presence', module: 'Presence', variants: layouts,
    description: 'Follow a teammate in a shared workspace.' },
  { name: 'Last Seen', group: 'Presence', module: 'Presence', variants: layouts,
    description: 'Switch between relative and exact activity times.' },
  { name: 'Read Receipts', group: 'Presence', module: 'Availability', variants: layouts,
    description: 'See who has read a message.' },
  { name: 'Timezone Card', group: 'Presence', module: 'Availability', variants: layouts,
    description: 'Compare local time and working hours.' },
  { name: 'Out of Office', group: 'Presence', module: 'Availability', variants: layouts,
    description: 'Choose absence dates and a backup teammate.' },
];

export const uiSources = [
  'ui/People.tsx', 'ui/People.css',
  ...[...new Set(examples.map(item => item.module).filter(Boolean))].flatMap(name => [
    'ui/' + name + '.tsx', 'ui/' + name + '.css',
  ]),
  'people-picker/PeoplePicker.tsx', 'people-picker/PeoplePicker.css', 'people-picker/sample.ts',
];

export function searchComponents(query: string) {
  const exact = examples.find(item => item.name.toLowerCase() === query.trim().toLowerCase());

  const words = query.trim().toLowerCase().split(/\s+/);
  const matches = examples.filter(item => {
    const text = [item.name, item.group, ...item.variants].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
  return exact ? [exact, ...matches.filter(item => item !== exact)] : matches;
}

export const modes: Record<string, Variant> = {
  Multiple: 'multiple', Mentions: 'mention', Stack: 'stack', Assignee: 'single', Permissions: 'permissions',
};
export const sizes = [44, 72, 100, 140];
// Invalid image data exercises the error handler without requesting a missing URL.
export const broken = 'data:image/png;base64,AA==';

export function componentName(name: string) {
  return name.replace(/ (\w)/g, (_, initial: string) => initial.toUpperCase());
}

export function snippet(name: string, variant: string, animated = false) {
  const mode = modes[variant];
  const page = pageFor(name, variant);
  const module = page?.module ?? examples.find(item => item.name === name)?.module ?? 'People';
  const component = page?.module ?? componentName(name);
  const imports = mode
    ? "import { useState } from 'react';\nimport { PeoplePicker, type Selection } from './PeoplePicker';"
    : `import { ${component} } from './${module}';`;
  const motionImport = animated ? "\nimport { AnimatedAvatars } from './PeoplePicker.js';" : '';
  const wrapper = animated ? `
  return <AnimatedAvatars><Content /></AnimatedAvatars>;
}

function Content() {` : '';
  const start = `'use client';

${imports}${motionImport}
import { users } from './sample';

export default function Example() {${wrapper}`;
  if (mode) return `${start}
  const [value, setValue] = useState<Selection[]>(users.slice(0, 1));
  return (
    <PeoplePicker
      users={users}
      value={value}
      onChange={setValue}
      variant="${mode}"
      inline
      defaultOpen
    />
  );
}`;
  if (name === 'Avatar' && variant !== 'Photo fallback') return `${start}
  const sizes = [${sizes.join(', ')}];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12,
      maxWidth: '100%', justifyContent: 'center' }}>
      {sizes.map((size, i) => (
        <Avatar key={size} user={users[i]!} size={size}${variant === 'Square' ? ' square' : ''} />
      ))}
    </div>
  );
}`;
  const compact = variant === 'Compact';
  const props = name === 'Avatar' ? `user={{ ...users[0]!, photo: '${broken}' }} size={140}`
    : name === 'Avatar Group' ? `users={users} limit={${compact ? 2 : 4}}`
    : module === 'InboxPage' ? 'users={users.slice(1)}'
    : compact ? 'users={users} compact' : 'users={users}';
  return `${start}
  return <${component} ${props} />;
}`;
}

export const pages = [
  { name: 'Team Management', category: 'Workspace', kit: 'team-user-management', module: 'TeamPage', icon: 'Team Card',
    description: 'Invite teammates, change roles and manage access.',
    behavior: 'Replace sample activity and permissions. Authorize invitations and individual or bulk role changes on the server. Confirm destructive changes.' },
  { name: 'Profile & Settings', category: 'Workspace', kit: 'people-components', module: 'ProfilePage', icon: 'Profile Card',
    description: 'Update your photo, personal details and availability.',
    behavior: 'Load the signed-in profile, validate photo uploads and persist account changes and enforce visibility preferences.' },
  { name: 'Messaging Inbox', category: 'Workspace', kit: 'collaboration-components', module: 'InboxPage', icon: 'Chat Bubble',
    description: 'Search conversations, switch threads and reply.',
    behavior: 'Replace sample conversations with authorized threads and persist replies and attachments.' },
  { name: 'Workspace Onboarding', category: 'Workspace', kit: 'people-components', module: 'OnboardingPage', icon: 'Invite Members',
    description: 'Set up a workspace and review invitations.',
    behavior: 'Validate workspace details and submit invitations only after confirmation.' },
  { name: 'People Directory', category: 'Workspace', kit: 'people', module: 'DirectoryPage', icon: 'Team Directory',
    description: 'Find teammates, save favorites and open contact cards.',
    behavior: 'Load visible contacts and persist additions and favorites by user ID. Test duplicate names and empty results.' },
  { name: 'Project Board', module: 'BoardPage', icon: 'Board', category: 'Productivity', kit: 'project-management',
    description: 'Plan a launch, assign tasks and move work between columns.',
    behavior: 'Persist task order and status. Support drag, keyboard and touch controls and restore failed moves.' },
  { name: 'Task Details', module: 'TaskPage', icon: 'Reviewer Picker', category: 'Productivity', kit: 'project-management',
    description: 'Track a task, finish checklist items and reply to teammates.',
    behavior: 'Load the selected task by ID and sync assignments, comments and progress with its board.' },
  { name: 'Notification Centre', module: 'UpdatesPage', icon: 'Notifications', category: 'Productivity', kit: 'collaboration-components',
    description: 'Review mentions, replies and updates in one place.',
    behavior: 'Load notifications for this account. Sync read status, filters and unread counts.' },
  { name: 'Member Profile', module: 'MemberPage', icon: 'Profile Header', category: 'Productivity', kit: 'people',
    description: 'Explore a teammate’s work, projects and activity.',
    behavior: 'Respect profile visibility and project access. Persist follows for the signed-in viewer.' },
  { name: 'Organisation Chart', module: 'OrgPage', icon: 'Organisation Chart', category: 'Productivity', kit: 'people',
    description: 'Explore reporting lines and open a teammate’s profile.',
    behavior: 'Load reporting lines by ID. Handle missing managers and cycles, and keep profiles keyboard accessible.' },
  { name: 'Appointment Calendar', module: 'CalendarPage', icon: 'Calendar', category: 'Business', kit: 'healthcare',
    description: 'Browse schedules and book a visit with a clinician.',
    behavior: 'Use authorized appointment data. Recheck availability and time zones before saving a booking.' },
  { name: 'Waiting Room', module: 'WaitingPage', icon: 'Last Seen', category: 'Business', kit: 'healthcare',
    description: 'Check patients in and manage the consultation queue.',
    behavior: 'Restrict access to clinic staff. Reconcile concurrent check-ins and queue changes.' },
  { name: 'Student Gradebook', module: 'GradesPage', icon: 'Grades', category: 'Business', kit: 'education',
    description: 'Review class performance and update student scores.',
    behavior: 'Check classroom permissions and validate score ranges. Keep individual reports private.' },
  { name: 'Order Management', module: 'OrdersPage', icon: 'Parcel', category: 'Business', kit: 'ecommerce',
    description: 'Find customer orders and assign delivery riders.',
    behavior: 'Validate fulfilment transitions and rider availability before assigning an order.' },
  { name: 'Transactions', module: 'TransactionsPage', icon: 'Ledger', category: 'Business', kit: 'fintech',
    description: 'Filter payments and inspect transaction details.',
    behavior: 'Load authorized ledger entries and preserve currency, status and reference IDs.' },
  { name: 'Talent Marketplace', module: 'TalentPage', icon: 'Briefcase', category: 'Consumer', kit: 'creatives',
    description: 'Explore creative portfolios and shortlist talent.',
    behavior: 'Load public portfolios. Persist saved profiles by ID and handle unavailable talent.' },
  { name: 'Book a Professional', module: 'BookingPage', icon: 'Tools', category: 'Consumer', kit: 'home-services',
    description: 'Choose a local professional and schedule a home visit.',
    behavior: 'Confirm availability and pricing for the selected service, professional and time before booking.' },
  { name: 'Send Money', module: 'SendPage', icon: 'Message Composer', category: 'Consumer', kit: 'fintech',
    description: 'Choose a recipient and review a sample transfer.',
    behavior: 'Keep the transfer simulated unless a payment integration is explicitly authorized. Validate amounts and recipient identity.' },
  { name: 'Property Viewing', module: 'PropertyPage', icon: 'Home', category: 'Consumer', kit: 'real-estate',
    description: 'Explore a property and schedule a viewing with its agent.',
    behavior: 'Match floor plans, agent and availability to the listing ID. Check the time slot before confirming.' },
  { name: 'Flight Check-in', module: 'FlightPage', icon: 'Flight', category: 'Consumer', kit: 'travel',
    description: 'Choose seats and preview a boarding pass.',
    behavior: 'Verify the passenger and flight, recheck seat availability and issue passes only after confirmation.' },
].map(page => ({ ...page, group: 'Pages', variants: ['Page'] }));

export function searchPages(query: string) {
  const words = query.trim().toLowerCase().split(/\s+/);
  return pages.filter(item => {
    const text = [item.name, item.category, item.kit, item.description].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
}

export function pageFor(name: string, variant: string) {
  // A page and a component may have the same name, e.g. Organisation Chart.
  if (variant !== 'Page') return undefined;
  return pages.find(page => page.name === name);
}

export const pageSources = ['ui/pages/PageBase.css',
  'ui/pages/TeamRoster.tsx', 'ui/pages/TeamRoster.css', 'ui/pages/TeamInsights.tsx', 'ui/pages/TeamInsights.css',
  'ui/pages/BusinessKit.tsx', 'ui/pages/BusinessKit.css', 'ui/pages/ConsumerBase.tsx', 'ui/pages/ConsumerBase.css',
  ...pages.flatMap(({ module }) =>
  ['ui/pages/' + module + '.tsx', 'ui/pages/' + module + '.css'])];

// The code viewer presents every source in a single folder.
export function displaySource(source: string) {
  return source.replaceAll('../../people-picker/', './').replaceAll('../people-picker/', './').replaceAll("from '../", "from './");
}

export function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function docKey(item: {group:string; name:string}) {
  return (item.group === 'Pages' ? 'templates/' : 'components/') + slug(item.name);
}

export const library = [...examples, ...pages];
