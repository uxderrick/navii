// The same Radix primitive and slots used by shadcn, styled by the site instead of Tailwind.
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import type { ComponentProps } from 'react';

export function Avatar(props: ComponentProps<typeof AvatarPrimitive.Root>) {
  return <AvatarPrimitive.Root data-slot="avatar" {...props} />;
}
export function AvatarImage(props: ComponentProps<typeof AvatarPrimitive.Image>) {
  return <AvatarPrimitive.Image data-slot="avatar-image" {...props} />;
}
export function AvatarFallback(props: ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return <AvatarPrimitive.Fallback data-slot="avatar-fallback" {...props} />;
}
