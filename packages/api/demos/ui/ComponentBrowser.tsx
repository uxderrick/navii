import { useEffect, useRef, useState } from 'react';
import { examples, pages, searchComponents, searchPages } from './recipes.js';
import { Icon } from './Icon.js';

type Item = typeof examples[number];
type BrowserItem = Item & { category?: string; icon?: string };
type Props = { current: Item; choose: (item: Item) => void };

function ComponentList({ current, choose, query, setQuery }: Props & {
  query: string; setQuery: (query: string) => void;
}) {
  const isPage = current.group === 'Pages';
  const label = isPage ? 'pages' : 'components';
  const matches: BrowserItem[] = isPage ? searchPages(query) : searchComponents(query);
  const groups = new Map<string, BrowserItem[]>();
  for (const item of matches) {
    const group = item.category ?? item.group;
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)!.push(item);
  }
  function select(item: Item) {
    setQuery('');
    choose(item);
  }
  return <>
    <label className="search site-field"><Icon name="Search"/><input type="search" aria-label={'Search ' + label}
      placeholder={'Search ' + label} value={query} onChange={e => setQuery(e.target.value)}
      onKeyDown={event => {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing || !matches[0]) return;
        event.preventDefault();
        select(matches[0]);
      }}/></label>
    <div className="browse" key={query}>
      {!matches.length && <p role="status">No {label} found</p>}
      {Array.from(groups, ([group, items]) => (
        <div key={group}>
          <h3>{group}</h3>
          {items.map(item => <button className="control" key={item.name} aria-pressed={current === item}
            onClick={() => select(item)}><Icon name={item.icon ?? item.name}/>{item.name}</button>)}
        </div>
      ))}
    </div>
  </>;
}

export function ComponentBrowser({ current, choose }: Props) {
  const [query, setQuery] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 801px)');
    const close = () => { if (desktop.matches) dialog.current?.close(); };
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);
  function show() {
    const sheet = dialog.current!;
    sheet.showModal();
    sheet.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
  }
  const list = { current, query, setQuery };
  const isPage = current.group === 'Pages';
  const label = isPage ? 'Pages' : 'Components';
  const switcher = <div className="library-switch" role="group" aria-label="Library">
    {[examples[0]!, pages[0]!].map((item, index) => <button type="button" className="control" key={item.name}
      aria-pressed={isPage === !!index} onClick={() => {
        if (isPage !== !!index) { setQuery(''); choose(item); }
      }}>{index ? 'Pages' : 'Components'}</button>)}
  </div>;
  return <>
    <aside>{switcher}<ComponentList {...list} choose={choose}/></aside>
    <div className="mobile-library">{switcher}</div>
    <button className="control browse-toggle" aria-haspopup="dialog" onClick={show}>
      <Icon name="Browse"/>Browse {label.toLowerCase()} <span>{isPage ? pages.length : examples.length}</span>
    </button>
    <dialog className="component-sheet" ref={dialog} aria-label={label}
      onClose={() => setQuery('')}
      onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); dialog.current?.close(); }
      }}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div>
        <header><strong>{label}</strong>
          <button className="control" aria-label={'Close ' + label.toLowerCase()} onClick={() => dialog.current?.close()}><Icon name="Close"/></button>
        </header>
        <ComponentList {...list} choose={next => { dialog.current?.close(); choose(next); }}/>
      </div>
    </dialog>
  </>;
}
