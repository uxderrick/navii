// Only these demo routes get a standalone document. Never interpolate a request path into HTML.
export const screens = [
  { slug: 'team-management', module: 'TeamPage', title: 'Team' },
  { slug: 'people-directory', module: 'DirectoryPage', title: 'Directory' },
  { slug: 'messaging-inbox', module: 'InboxPage', title: 'Inbox' },
  { slug: 'workspace-onboarding', module: 'OnboardingPage', title: 'New workspace' },
  { slug: 'profile-settings', module: 'ProfilePage', title: 'My profile' },
] as const;

const templates = [
  { module: 'BoardPage', title: 'Project Board' },
  { module: 'TaskPage', title: 'Task Details' },
  { module: 'UpdatesPage', title: 'Notification Centre' },
  { module: 'MemberPage', title: 'Member Profile' },
  { module: 'OrgPage', title: 'Organisation Chart' },
  { module: 'CalendarPage', title: 'Appointment Calendar' },
  { module: 'WaitingPage', title: 'Waiting Room' },
  { module: 'GradesPage', title: 'Student Gradebook' },
  { module: 'OrdersPage', title: 'Order Management' },
  { module: 'TransactionsPage', title: 'Transactions' },
  { module: 'TalentPage', title: 'Talent Marketplace' },
  { module: 'BookingPage', title: 'Book a Professional' },
  { module: 'SendPage', title: 'Send Money' },
  { module: 'PropertyPage', title: 'Property Viewing' },
  { module: 'FlightPage', title: 'Flight Check-in' },
].map(screen => ({ ...screen, slug: screen.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') }));

const allScreens = [...screens, ...templates];

export function screenUrl(module: string, animated: boolean) {
  const screen = allScreens.find(item => item.module === module);
  if (!screen) throw new Error('Unknown workspace screen');
  return '/ui/pages/' + screen.slug + (animated ? '?animated=1' : '');
}

export function workspaceHtml(slug: string) {
  const screen = allScreens.find(item => item.slug === slug);
  if (!screen) return null;
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-content">
<meta name="robots" content="noindex">
<title>${screen.title} · Studio</title>
<link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&amp;display=swap">
<link rel="stylesheet" href="/playgrounds/workspace.css">
</head><body>
<div id="workspace" data-module="${screen.module}"><noscript>Enable JavaScript to open Studio.</noscript></div>
<script src="/playgrounds/workspace.js"></script></body></html>`;
}
