import { examples, pages } from './recipes.js';

export const tabs = ['Preview', 'Code', 'Install', 'For agents'] as const;
export type Tab = typeof tabs[number];
export type View = { item: typeof examples[number]; variant: string; tab: Tab };

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function viewHash({ item, variant, tab }: View) {
  const params = new URLSearchParams();
  if (variant !== item.variants[0]) params.set('variant', slug(variant));
  if (tab !== 'Preview') params.set('tab', slug(tab));
  return (item.group === 'Pages' ? '#pages/' : '#') + slug(item.name) + (params.size ? '?' + params : '');
}

export function readView(hash: string): View {
  const [name, query] = hash.slice(1).split('?');
  const item = name === 'pages' ? pages[0] : name?.startsWith('pages/')
    ? pages.find(entry => slug(entry.name) === name.slice(6))
    : examples.find(entry => slug(entry.name) === name);
  if (!item) return { item: examples[0]!, variant: examples[0]!.variants[0]!, tab: 'Preview' };
  const params = new URLSearchParams(query);
  return {
    item,
    variant: item.variants.find(value => slug(value) === params.get('variant')) ?? item.variants[0]!,
    tab: tabs.find(value => slug(value) === params.get('tab')) ?? 'Preview',
  };
}

export function viewPath(view: View) {
  const hash = viewHash(view).slice(1);
  return '/ui/' + (hash.startsWith('pages/') ? hash.replace('pages/', 'templates/') : 'components/' + hash);
}

export function currentView(url: Pick<Location, 'pathname' | 'search' | 'hash'> = location) {
  if (url.pathname === '/ui') return readView(url.hash);
  const path = url.pathname.replace('/ui/components/', '').replace('/ui/templates/', 'pages/');
  return readView('#' + path + url.search);
}

export function track(detail:string) {
  document.dispatchEvent(new CustomEvent('navii:ui', { detail }));
}
