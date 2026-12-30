// Remount on a new source so a failed image never hides a replacement.
const photo = `function Photo({ id, src }: { id: string; src?: string }) {
  const [failed, setFailed] = useState(false)
  if (src && !failed) {
    return <img src={src} alt="" width={48} height={48}
      onError={() => setFailed(true)} />
  }
  return <Navii seed={id} packs={["office-bright"]}
    size={48} as="img" alt="" />
}`

export const profileGuides = {
  laravel: {
    title: 'Laravel Teams starter kits',
    hero: 'Navii for <em>Laravel</em>',
    description: 'Two people, the same initials. Switch accounts to see who’s who.',
    repo: 'laravel/maestro/tree/49dfe558db9ff341deb1b06f6b99eafa72a7323b/kits/Inertia/Teams',
    intro: 'In resources/js/components/user-info.tsx, replace the Avatar block with this component. Keep the name and email beside it. Remove the unused useInitials import and call.',
    usage: `import { Navii } from "@usenavii/react"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import type { User } from "@/types"

export function UserAvatar({ user }: { user: User }) {
  return (
    <Avatar className="size-8">
      <AvatarImage src={user.avatar} alt={user.name} />
      <AvatarFallback>
        <Navii seed={String(user.id)} packs={["office-bright"]}
          size={32} as="img" alt="" />
      </AvatarFallback>
    </Avatar>
  )
}`,
    detail: 'Render <code>&lt;UserAvatar user={user} /&gt;</code> inside UserInfo. Converting the numeric ID to a string keeps the mascot consistent after a name change.',
  },
  clerk: {
    title: 'Clerk',
    hero: 'Navii for <em>Clerk</em>',
    description: 'Switch between a generated avatar, an uploaded photo and a social profile.',
    repo: 'clerk/javascript',
    intro: 'In a Next.js app with ClerkProvider, use this beside the signed-in user’s name. Clerk can supply an image URL even when the user has no photo. Check hasImage first.',
    usage: `"use client"

import { useUser } from "@clerk/nextjs"
import { Navii } from "@usenavii/react"
import { useState } from "react"

export function ProfileAvatar() {
  const { user } = useUser()
  if (!user) return null
  const src = user.hasImage ? user.imageUrl : ""
  return <Photo key={src} id={user.id} src={src} />
}

${photo}`,
    detail: 'This changes your own profile display. Clerk’s built-in UserButton and the stored photo stay unchanged.',
  },
  appwrite: {
    title: 'Appwrite',
    hero: 'Navii for <em>Appwrite</em>',
    description: 'Try a saved profile photo, then see what happens when the file is unavailable.',
    repo: 'appwrite/sdk-for-web',
    intro: 'In a React app using the Appwrite Web SDK, pass your configured Storage instance, bucket ID and the user from account.get(). Store the uploaded file ID in a custom photoId preference.',
    usage: `import type { Storage } from "appwrite"
import { Navii } from "@usenavii/react"
import { useState } from "react"

type Props = {
  storage: Storage
  bucketId: string
  user: { $id: string; prefs: { photoId?: string } }
}

export function MemberAvatar({ storage, bucketId, user }: Props) {
  const fileId = user.prefs.photoId
  const src = fileId
    ? storage.getFileView({ bucketId, fileId })
    : ""
  return <Photo key={src} id={user.$id} src={src} />
}

${photo}`,
    detail: 'Use a file the viewer can read. This example uses app-managed photos. Appwrite’s avatars.getPhoto() can return initials as a valid image, so an image error alone cannot detect a missing photo there.',
  },
}
