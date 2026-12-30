'use client';

import { useEffect, useRef, useState } from 'react';
import { Avatar } from './People.js';
import type { Person } from '../people-picker/PeoplePicker.js';
import './Account.css';

type AccountProps = { users: Person[]; compact?: boolean };

export function ProfilePopover({ users, compact }: AccountProps) {
  const [mode, setMode] = useState<'closed' | 'peek' | 'open'>('closed');
  const root = useRef<HTMLDivElement>(null);
  const user = users[0];

  useEffect(() => {
    if (mode === 'closed') return;
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setMode('closed');
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') setMode('closed');
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [mode]);

  if (!user) return null;
  return <div className="na-account na-popover" ref={root} data-compact={!!compact}
    onPointerLeave={() => { if (mode === 'peek') setMode('closed'); }}
    onBlur={() => setMode('closed')}>
    <button type="button" aria-expanded={mode !== 'closed'}
      onPointerEnter={e => { if (e.pointerType === 'mouse' && mode === 'closed') setMode('peek'); }}
      onFocus={e => { if (e.target.matches(':focus-visible')) setMode('peek'); }}
      onClick={() => setMode(mode === 'open' ? 'closed' : 'open')}>
      <span aria-hidden="true"><Avatar user={user} size={compact ? 30 : 44}/></span>
      {user.name}
    </button>
    {mode !== 'closed' && <div role="status">
      <strong>{[user.job, user.department].filter(Boolean).join(' · ')}</strong>
      <small>{user.email}</small>
    </div>}
  </div>;
}

type PhotoProps = { onSave?: (png: string) => void };
type Crop = { zoom: number; x: number; y: number };

function CropEditor({ image, onCancel, onSave }: {
  image: HTMLImageElement; onCancel: () => void; onSave: (png: string) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [crop, setCrop] = useState<Crop>({ zoom: 1, x: 50, y: 50 });
  const { zoom, x, y } = crop;
  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    const side = Math.min(image.naturalWidth, image.naturalHeight) / zoom;
    context.clearRect(0, 0, 512, 512);
    context.drawImage(image, (image.naturalWidth - side) * x / 100, (image.naturalHeight - side) * y / 100,
      side, side, 0, 0, 512, 512);
  }, [image, zoom, x, y]);

  return <>
    <canvas ref={canvas} width={512} height={512} aria-label="Cropped avatar"/>
    {(['zoom', 'x', 'y'] as const).map(key => <label key={key}>
      {{ zoom: 'Zoom', x: 'Horizontal', y: 'Vertical' }[key]}
      <input type="range" min={key === 'zoom' ? 1 : 0} max={key === 'zoom' ? 4 : 100}
        step={key === 'zoom' ? 0.05 : 1} value={crop[key]}
        onChange={e => setCrop({ ...crop, [key]: e.target.valueAsNumber })}/>
    </label>)}
    <div className="na-actions">
      <button type="button" onClick={onCancel}>Cancel</button>
      <button type="button" onClick={() => onSave(canvas.current!.toDataURL('image/png'))}>Save photo</button>
    </div>
  </>;
}

export function AvatarUploader({ users, compact, onSave }: AccountProps & PhotoProps) {
  const user = users[0];
  return user ? <PhotoEditor key={user.id} user={user} compact={!!compact} onSave={onSave}/> : null;
}

function PhotoEditor({ user, compact, onSave }: { user: Person; compact: boolean; onSave: PhotoProps['onSave'] }) {
  const picker = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<HTMLImageElement>();
  const [photo, setPhoto] = useState<string>();
  const [status, setStatus] = useState('');

  async function load(file: File) {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setStatus('Choose a PNG, JPEG or WebP up to 10 MB.');
      return;
    }
    setStatus('Loading…');
    const url = URL.createObjectURL(file);
    try {
      const next = new Image();
      next.src = url;
      await next.decode();
      setImage(next);
      setStatus('');
    } catch {
      setStatus('Cannot open this image. Choose another photo.');
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  return <div className="na-account na-photo" data-compact={compact}>
    <input type="file" aria-label="Choose photo" ref={picker} hidden accept="image/png,image/jpeg,image/webp"
      onChange={event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file) void load(file);
      }}/>
    {image ? <CropEditor image={image} onCancel={() => setImage(undefined)} onSave={png => {
      setImage(undefined);
      setPhoto(png);
      onSave?.(png);
    }}/> : <>
      <Avatar user={photo ? { ...user, photo } : user} size={compact ? 64 : 100}/>
      <strong>{user.name}</strong>
      <button type="button" disabled={status === 'Loading…'} onClick={() => picker.current?.click()}>
        {photo || user.photo ? 'Replace photo' : 'Upload photo'}
      </button>
      {status && <small role="status">{status}</small>}
    </>}
  </div>;
}

type ProfileDetails = { location: string; bio: string };
type CompletionProps = { defaultValue?: ProfileDetails; onChange?: (value: ProfileDetails) => void };

export function ProfileCompletion({ users, compact, ...props }: AccountProps & CompletionProps) {
  const user = users[0];
  return user ? <ProfileFields key={user.id} user={user} compact={!!compact} {...props}/> : null;
}

function ProfileFields({ user, compact, defaultValue, onChange }: CompletionProps & { user: Person; compact: boolean }) {
  const [details, setDetails] = useState(defaultValue ?? { location: '', bio: '' });
  const fields = [user.name, user.email, details.location, details.bio];
  const percent = fields.filter(field => field.trim()).length * 25;

  return <div className="na-account na-details" data-compact={compact}>
    <div>
      <Avatar user={user} size={compact ? 32 : 46}/>
      <strong>{user.name}</strong>
      <span aria-live="polite">{percent}%</span>
    </div>
    <progress aria-label="Profile completion" value={percent} max={100}/>
    {(['location', 'bio'] as const).map(key => <label key={key}>
      {key === 'location' ? 'Location' : 'Bio'}
      <input value={details[key]} placeholder={key === 'location' ? 'City or region' : 'A little about you'}
        onChange={event => {
          const next = { ...details, [key]: event.target.value };
          setDetails(next);
          onChange?.(next);
        }}/>
    </label>)}
  </div>;
}
