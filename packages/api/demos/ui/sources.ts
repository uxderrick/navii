import { useEffect, useState } from 'react';

type Files = Record<string, string>;
let pending: Promise<Files> | undefined;
export function sources() {
  return pending ??= fetch('/playgrounds/ui-sources.json').then(async response => {
    if (!response.ok) throw new Error('Sources unavailable');
    return await response.json() as Files;
  }).catch(error => {
    pending = undefined;
    throw error;
  });
}

export function useSources(active:boolean) {
  const [files, setFiles] = useState<Files>();
  const [failed, setFailed] = useState(false);
  function load() {
    setFailed(false);
    sources().then(setFiles, () => setFailed(true));
  }
  useEffect(() => { if (active) load(); }, [active]);
  return {files, failed, load};
}
