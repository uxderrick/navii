import { pageFor, componentName, itemId, modes } from './recipes.js';

function behavior(name: string, variant: string) {
  const page = pageFor(name, variant);
  if (page) return page.behavior;
  if (name === 'Avatar') return variant === 'Photo fallback'
    ? 'Use the real photo URL and verify the Navii fallback with both missing and broken photos.'
    : `Use ${variant.toLowerCase()} avatars and keep the Navii fallback for missing or broken photos.`;
  if (name === 'Avatar Group') return `Show up to ${variant === 'Compact' ? 2 : 4} avatars. Keep the searchable overflow dialog and return focus on Escape.`;
  if (name === 'Team Directory') return `Use the ${variant.toLowerCase()} layout. Keep search and show email addresses to distinguish duplicate names.`;
  const details: Record<string, string> = {
    'User Badge': 'Keep contact details accessible by keyboard and touch.',
    'Profile Header': 'Connect follow changes to the signed-in account.',
    'Recipient Picker': 'Keep To and Cc recipients distinct. Select a recipient in To and verify that Cc cannot add the same person until removed.',
    'Mentions': 'Keep inline search keyboard accessible and distinguish people by email.',
    'Role Selector': 'Load allowed roles and validate changes on the server.',
    'Permissions': 'Check authorization on the server before persisting access changes.',
    'Organisation Chart': 'Use real reporting relationships and make each level keyboard accessible.',
    'Comment': 'Allow edits only for authorized authors and connect onSave to persistence.',
    'Activity Feed': 'Supply events with stable IDs, times and mentionsMe flags.',
    'Online Status': 'Use presence data and keep text labels alongside status colors.',
    'Typing Indicator': 'Use typing events and clear stale indicators when typing stops.',
    'Live Collaborators': 'Connect follow changes to the shared view and handle disconnects.',
    'Last Seen': 'Use real activity timestamps and respect privacy settings.',
    'Profile Popover': 'Keep contact details accessible on focus and touch, and support Escape.',
    'Avatar Uploader': 'Accept PNG, JPEG and WebP up to 10 MB. Connect onSave to the upload service. Verify the crop, replacement and invalid-file states.',
    'Profile Completion': 'Use the real profile fields and persist edits through your profile API.',
    'Team Picker': 'Connect onChange to the selected teams and their members.',
    'People Command Menu': 'Connect onOpen to your profile view. Preserve arrow keys, Enter and Escape.',
    'Reviewer Picker': 'Use onRequest to submit the selected reviewers after checking eligibility.',
    'Team Card': 'Use real membership and activity data and distinguish people with matching names.',
    'Pending Invitations': 'Connect resend and revoke to authorized invitation actions and handle failed requests.',
    'Member Management': 'Validate membership changes on the server and confirm removal before submitting.',
    'Chat Bubble': 'Use the real message, timestamp and read state and persist reactions.',
    'Message Composer': 'Connect onSend to the messaging service. Validate attachments before upload. Check mentions and emoji at the caret, and preserve the draft if sending fails.',
    'Share Dialog': 'Pass the resource URL and current roles. Authorize changes on the server and restore the previous role if a change fails. Check that Copy link uses the resource URL.',
    'Read Receipts': 'Respect read-receipt preferences and use actual read timestamps.',
    'Timezone Card': 'Pass an IANA time zone and working hours. Check both clock formats across a daylight saving change. Keep the initial server and browser render consistent.',
    'Out of Office': 'Connect onChange to availability settings. Reject reversed dates and self-assignment. Check that cancelling an absence clears the saved schedule.',
    'Profile Card': 'Show the selected person’s details and handle both successful and denied clipboard access.',
    'Account Switcher': 'Distinguish duplicate names by email and connect onSwitch to the app’s authorized account switch flow.',
    'Presence Selector': 'Connect onChange to the availability settings and show which status is selected.',
    'Invite Members': 'Validate addresses, prevent duplicates and keep the list pending until the user confirms sending.',
    'Comment Thread': 'Pass the signed-in author and existing comments. Wire onReply to the app’s reply handler.',
    Reactions: 'Use the message’s reaction counts. Update the selected reactions and counts together.',
    Notifications: 'Use stable notification IDs and synchronize onRead with the unread count.',
  };
  if (details[name]) return `Use the ${variant.toLowerCase()} layout. ${details[name]}`;
  const mode = modes[variant];
  return `Use PeoplePicker with variant="${mode}" and controlled selection. ` + (mode === 'permissions'
    ? 'Preserve server-side authorization when changing Viewer and Editor roles.'
    : 'Check keyboard selection and removal, including two people with the same name.');
}

export function installInstructions(origin: string, name: string, variant: string, animated = false) {
  const id = itemId(name, variant, animated);
  const motion = animated
    ? 'Keep the AnimatedAvatars wrapper. Animate Navii fallbacks only, leave photos still and respect reduced motion.'
    : 'Keep avatar animation off.';
  const command = `npx shadcn@latest add ${origin}/r/ui/${id}.json`;
  const component = modes[variant] ? 'PeoplePicker' : pageFor(name, variant)?.module ?? componentName(name);
  const prompt = `Add Navii UI’s ${name} (${variant}) to this React project.

1. Find the right place
Inspect the existing screens, shared components and shadcn setup. Reuse the project’s conventions. If the destination is unclear, ask me which screen to use.

2. Install
Review the registry item and its dependencies. If the component is already installed, preserve local changes. Otherwise run:

${command}

3. Integrate ${component}
Use ${id}.tsx as a reference. Replace the demo and sample people with the app’s data, stable user IDs and existing handlers. If an integration is missing, flag it instead of simulating success.

${behavior(name, variant)} ${motion}

4. Check the result
Match the surrounding typography, spacing and colors. Test at 320px and desktop widths with long names and missing photos. Check touch targets, keyboard operation and visible focus. Verify the main interaction and one relevant failure or empty state.

Run the project’s type checks and relevant tests. Summarize the files changed, checks run and any remaining integration work.`;
  return { command, prompt };
}
