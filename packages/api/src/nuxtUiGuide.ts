export const nuxtUiGuide = {
  title: 'Nuxt UI',
  hero: 'Navii for <em>Nuxt UI</em>',
  description: 'Pick a team member and change their photo. Remove it to bring back their mascot.',
  repo: 'nuxt/ui',
  intro: 'In a Nuxt app with Nuxt UI installed, save this as MemberAvatar.vue. Pass the uploaded photo first, then the social profile photo if there’s no upload.',
  usage: `<script setup lang="ts">
import { Navii } from '@usenavii/vue'

defineProps<{
  member: {
    id: string
    name: string
    upload?: string | null
    social?: string | null
  }
}>()
</script>

<template>
  <UAvatar
    :src="member.upload || member.social || undefined"
    :alt="member.name"
    size="xl"
  >
    <Navii
      :seed="member.id"
      :packs="['office-bright']"
      as="img"
      class="size-full rounded-full"
      :alt="member.name"
    />
  </UAvatar>
</template>`,
  detail: 'Nuxt UI shows the default slot when the selected photo is missing or fails to load. A new URL makes it try again. Use a stable, public member ID so the mascot stays the same after a rename. The Vue demo uses sample images.',
}
