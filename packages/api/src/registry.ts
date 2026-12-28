export const site = (process.env['NAVII_SITE_BASE'] ?? 'https://navii.dev').replace(/\/$/, '');
const schema = 'https://ui.shadcn.com/schema';
const avatar = `"use client"

import { Navii, selectAvatar, type NaviiProps } from "@usenavii/react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export type NaviiAvatarOptions = Omit<NaviiProps, "seed">

export type NaviiMember = {
  id: string
  name: string
  photo?: string
  job?: string
  avatar?: NaviiAvatarOptions
}

export function NaviiAvatar({ member, ...defaults }: { member: NaviiMember } & NaviiAvatarOptions) {
  const { size = 48, tileBg, style, styleHint, ...options } = {
    alt: member.name,
    ...defaults,
    ...(member.job ? { job: member.job } : {}),
    ...member.avatar,
  }
  // The React SDK only forwards tileBg for groups. Paint the fallback tile here.
  const backgroundColor = tileBg === "auto"
    ? selectAvatar(member.id, { ...options, ...(styleHint && { style: styleHint }) }).palette.accent
    : tileBg

  return (
    <Avatar style={{ width: size, height: size }}>
      {member.photo && <AvatarImage src={member.photo} alt={member.name} />}
      <AvatarFallback style={{ backgroundColor }}>
        <Navii {...options} seed={member.id} size={size} {...(style && { style })} {...(styleHint && { styleHint })} />
      </AvatarFallback>
    </Avatar>
  )
}
`;
const group = `import { NaviiAvatar, type NaviiAvatarOptions, type NaviiMember } from "./navii-avatar"

export function NaviiAvatarGroup({ members, ...defaults }: { members: NaviiMember[] } & NaviiAvatarOptions) {
  return (
    <div className="flex flex-wrap -space-x-2" role="group" aria-label="Team members">
      {members.map(member => (
        <span key={member.id} className="rounded-full ring-2 ring-background">
          <NaviiAvatar {...defaults} member={member} />
        </span>
      ))}
    </div>
  )
}
`;
const directory = `import { NaviiAvatar, type NaviiAvatarOptions, type NaviiMember } from "./navii-avatar"

export function NaviiTeamDirectory({ members, ...defaults }: { members: NaviiMember[] } & NaviiAvatarOptions) {
  return (
    <ul className="divide-y rounded-xl border bg-card px-4 text-card-foreground">
      {members.map(member => (
        <li key={member.id} className="flex items-center gap-3 py-3">
          <NaviiAvatar {...defaults} member={member} />
          <div className="min-w-0">
            <p className="truncate font-medium">{member.name}</p>
            {member.job && <p className="truncate text-sm text-muted-foreground">{member.job}</p>}
          </div>
        </li>
      ))}
    </ul>
  )
}
`;

export const components = [
  { name: 'avatar', title: 'Avatar', content: avatar, description: 'Show a Navii avatar until a profile photo loads.' },
  { name: 'avatar-group', title: 'Avatar group', content: group, description: 'Stack member avatars in a shared workspace.' },
  { name: 'team-directory', title: 'Team directory', content: directory, description: 'Pair names and job titles with profession avatars.' },
].map(({ name, title, content, description }) => ({
  name: 'navii-' + name, title, description, content,
  url: site + '/r/navii-' + name + '.json',
}));

const legacyItems = components.map(({ name, title, description }) => ({
  name, title, description, type: 'registry:component',
  registryDependencies: name === 'navii-avatar' ? ['avatar'] : [site + '/r/navii-avatar.json'],
  ...(name === 'navii-avatar' ? { dependencies: ['@usenavii/react@^0.32.0'] } : {}),
  files: [{ path: 'components/' + name + '.tsx', type: 'registry:component' }],
}));

// Canonical item names match the namespace suffixes. Retain the original
// prefixed items for existing direct URLs and manually configured namespaces.
const items = legacyItems.map(item => ({ ...item, name: item.name.slice('navii-'.length) }));
export const registry = { $schema: schema + '/registry.json', name: 'navii', homepage: site, items };
export const registryFiles = new Map([...items, ...legacyItems].map((item, i) => [item.name + '.json', {
  $schema: schema + '/registry-item.json', ...item,
  files: item.files.map(file => ({ ...file, content: components[i % components.length]!.content })),
}]));
