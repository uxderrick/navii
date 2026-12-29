import { betterAuthGuide } from './betterAuthGuide.js';
import { nuxtUiGuide } from './nuxtUiGuide.js';
import { profileGuides } from './profileGuides.js';

export const starters = {
  ...profileGuides,
  'better-auth': betterAuthGuide,
  'nuxt-ui': nuxtUiGuide,
  nextjs: {
    title: 'Next.js SaaS Starter',
    hero: 'Navii for <em>Next.js</em>',
    description: 'Same initial, different faces. Switch accounts, then open the avatar menu.',
    repo: 'nextjs/saas-starter',
    intro: 'In the dashboard layout, keep the existing Avatar and replace its fallback. The starter uses a numeric user ID, so convert it to a string.',
    usage: `import { Navii } from "@usenavii/react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

type Account = { id?: number; email: string; image?: string }

export function AccountAvatar({ user }: { user: Account }) {
  return (
    <Avatar className="size-9">
      <AvatarImage src={user.image} alt="" />
      <AvatarFallback>
        {user.id != null
          ? <Navii seed={String(user.id)} packs={["office-bright"]}
              size={36} as="img" alt="" />
          : user.email.charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  )
}`,
    detail: 'Give the menu trigger an accessible name such as “Account menu”. The starter has no photo field by default. If your app stores a photo URL, pass it as image. The demo uses sample accounts and photos.',
  },
  supabase: {
    title: 'Supabase',
    hero: 'Navii for <em>Supabase</em>',
    description: 'Try a profile photo, then see what happens when Storage can’t load it.',
    repo: 'supabase/supabase/tree/master/examples/user-management/nextjs-user-management',
    intro: 'Keep the existing upload handler. Use the signed-in user ID and the downloaded photo URL in the account avatar. Pass null for a missing or denied photo.',
    usage: `"use client"

import { useState } from "react"
import { Navii } from "@usenavii/react"

type Props = { uid: string; photo: string | null }

export function ProfileImage({ uid, photo }: Props) {
  const [failed, setFailed] = useState<string | null>(null)
  if (photo && photo !== failed) {
    return (
      <img src={photo} alt="Profile" width={150} height={150}
        onError={() => setFailed(photo)} />
    )
  }
  return (
    <Navii seed={uid} packs={["office-bright"]}
      size={150} as="img" alt="Profile" />
  )
}`,
    detail: 'Wait for the download to finish before rendering. Clear the previous photo when accounts change and revoke object URLs after use. Only save uploaded photos to Storage. The demo simulates Storage in your browser.',
  },
}
