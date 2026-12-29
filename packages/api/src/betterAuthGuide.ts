export const betterAuthGuide = {
  title: 'Better Auth UI',
  hero: 'Navii for <em>Better Auth UI</em>',
  description: 'Try an uploaded or social photo. Remove it from the account menu to see the same mascot return.',
  repo: 'better-auth-ui/better-auth-ui',
  intro: 'In the React shadcn version of Better Auth UI, pass Navii to the fallback prop of UserAvatar. Keep user.image unchanged so uploaded and social photos take priority.',
  usage: `"use client"

import type { User } from "better-auth"
import { Navii } from "@usenavii/react"
import { UserAvatar } from "@/components/auth/user/user-avatar"

export function AccountAvatar({ user }: { user: User }) {
  return (
    <UserAvatar
      user={user}
      fallback={
        <Navii seed={user.id} packs={["office-bright"]}
          size={32} as="img" alt={user.name} />
      }
    />
  )
}`,
  detail: 'Use AccountAvatar in your menu trigger once the session loads. Adjust the import to match your local UserAvatar file. The demo uses sample images and a local preview. It never signs in or saves a photo.',
}
