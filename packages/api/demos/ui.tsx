import { screenUrl } from '../src/workspace.js';
import { CodeView } from './ui/CodeView.js';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatedAvatars } from './people-picker/PeoplePicker.js';
import { Preview } from './ui/examples.js';
import { currentView, tabs, viewPath, track, type Tab, type View } from './ui/navigation.js';
import { PagePreview } from './ui/pages/PagePreview.js';
import { PreviewSize } from './ui/PreviewSize.js';
import { sources, useSources } from './ui/sources.js';
import { docKey, slug, pageFor, snippet } from './ui/recipes.js';
import { CopyAction } from './ui/CopyAction.js';
import { installInstructions } from './ui/instructions.js';
import { singleFile, sourceTabs } from './ui/singleFile.js';
import { ComponentBrowser } from './ui/ComponentBrowser.js';
import { Icon } from './ui/Icon.js';
import './ui/catalogue.css';
import './ui/pages/library.css';


const root = document.getElementById('catalogue')!;
const kits = JSON.parse(root.dataset.kits!);
function FigmaLink({ url }: { url: string }) {
  return <a href={url} onClick={() => track('figma')} target="_blank" rel="noreferrer" aria-label="Related Figma kit">
    <svg aria-hidden="true" width="14" height="21" viewBox="0 0 20 30">
      <path fill="#f24e1e" d="M10 0H5a5 5 0 0 0 0 10h5Z"/>
      <path fill="#ff7262" d="M10 0h5a5 5 0 0 1 0 10h-5Z"/>
      <path fill="#a259ff" d="M10 10H5a5 5 0 0 0 0 10h5Z"/>
      <circle fill="#1abcfe" cx="15" cy="15" r="5"/>
      <path fill="#0acf83" d="M10 20H5a5 5 0 1 0 5 5Z"/>
    </svg>Figma kit ↗
  </a>;
}

type TabProps = { tab: Tab; selectTab: (tab: Tab) => void };

function ViewTabs({ tab, selectTab }: TabProps) {
  return <div className="seg" role="tablist" aria-label="Component view">
    {tabs.map((label, index) => <button key={label} role="tab" id={'view-' + index}
      aria-controls={'panel-' + index} aria-selected={tab === label} tabIndex={tab === label ? 0 : -1}
      className="control" onClick={() => selectTab(label)} onKeyDown={event => {
        const next = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length,
          Home: 0, End: tabs.length - 1 }[event.key];
        if (typeof next !== 'number') return;
        event.preventDefault();
        selectTab(tabs[next]!);
        document.getElementById('view-' + next)?.focus();
      }}><Icon name={label}/>{label}</button>)}
  </div>;
}

const motionKey = 'navii-ui-animated';

function Showcase({ item, variant, tab, selectTab, setVariant, animated, toggle }: View & TabProps & {
  setVariant: (variant: string) => void; animated: boolean; toggle: () => void;
}) {
  const { name, variants, description } = item;
  const page = pageFor(name, variant);
  const [file, setFile] = useState('Example.tsx');
  const { command, prompt } = installInstructions(location.origin, name, variant, animated);
  const example = snippet(name, variant, animated);
  const {files: filesByName, failed, load} = useSources(tab === 'Code');
  const files = filesByName ? sourceTabs(example, filesByName) : {};
  const kit = name.startsWith('Avatar') || item.group === 'Presence' ? 'avatar-components'
    : item.group === 'Teams' ? 'team-user-management'
    : item.group === 'Collaboration' || name === 'Assign & Share' ? 'collaboration-components' : 'people-components';

  const stage = (
    <div tabIndex={0} id="panel-0" role="tabpanel" aria-labelledby="view-0" className="stage" hidden={tab !== 'Preview'}>
      <AnimatedAvatars enabled={animated}>
        {page ? <PagePreview module={page.module}/> : <Preview name={name} variant={variant}/>}
      </AnimatedAvatars>
    </div>
  );
  return <section aria-label={name} className={page ? 'page-template' : undefined}>
    <div className="heading">
      <h2>{name}</h2>
      <CopyAction key={tab + variant} link label={page ? 'Copy page link' : 'Copy component link'}
        getText={() => location.origin + viewPath({ item, variant, tab })}/>
      {page ? <a className="control expand-page" onClick={() => track('expand')} href={screenUrl(page.module, animated)}
        target="_blank" rel="noopener noreferrer" aria-label="Expand in new tab">Expand
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M6 14 15 5M6 5h9v9"/></svg>
      </a> : <FigmaLink url={kits[kit+'.png']}/>}
    </div>
    <p>{description}</p>
    <div className="panel" data-code-block data-ui-copy>
      <div className="toolbar">
        <ViewTabs tab={tab} selectTab={selectTab}/>
        {tab === 'Install' || tab === 'For agents'
          ? <CopyAction key={tab + variant + animated} label={tab === 'Install' ? 'Copy command' : 'Copy prompt'}
              getText={() => tab === 'Install' ? command : prompt}/>
          : <CopyAction key={variant + animated} label="Copy all" getText={() => sources().then(data => singleFile(example, data))}
              title="Copy this example, styles and sample data as one TSX file"/>}
      </div>
      {page ? <PreviewSize hidden={tab !== 'Preview'}>{stage}</PreviewSize> : stage}
      <div id="panel-1" role="tabpanel" aria-labelledby="view-1" hidden={tab !== 'Code'}>
        {tab === 'Code' && !filesByName && <div role="status" className="source-state">{failed ?
          <button className="control" onClick={load}>Couldn’t load code. Retry</button> : 'Loading code…'}</div>}
        {tab === 'Code' && filesByName &&
          <CodeView doc={docKey(item)} files={files} file={file} select={setFile}/>}
      </div>
      <div id="panel-2" role="tabpanel" aria-labelledby="view-2" className="install" hidden={tab !== 'Install'} tabIndex={0}>
        <div>
          <h3>Install {name}</h3>
          <code>{command}</code>
          <p>Run in a <a href="https://ui.shadcn.com/docs/installation">shadcn project</a>. Includes <a href="/docs/sdk-react">@usenavii/react</a>, <a href="/shadcn">Avatar</a> and styles.</p>
        </div>
      </div>
      <div key={variant + animated} id="panel-3" role="tabpanel" aria-labelledby="view-3" className="prompt" hidden={tab !== 'For agents'} tabIndex={0}>
        <small>Paste into Claude, Codex, Cursor or another coding agent.</small>
        <p>{prompt}</p>
      </div>
      <div className="example-footer">
        {page && <FigmaLink url={kits[page.kit + '.png']}/>}
        {!page && <div className="variants" role="group" aria-label="Variants">{variants.map(v =>
          <button className="control" key={v} aria-pressed={variant === v} onClick={() => setVariant(v)}>{v}</button>)}</div>}
        <button type="button" className="control motion-switch" role="switch" aria-checked={animated}
          onClick={toggle} title="Animate Navii avatars when motion is allowed">
          Animated<span aria-hidden="true"/>
        </button>
      </div>
    </div>
  </section>;
}

function Catalogue() {
  const [view, setView] = useState(() => currentView());
  useEffect(() => {
    const restore = () => setView(currentView());
    window.addEventListener('hashchange', restore);
    window.addEventListener('popstate', restore);
    return () => {
      window.removeEventListener('hashchange', restore);
      window.removeEventListener('popstate', restore);
    };
  }, []);
  useEffect(() => {
    const {item, tab} = view;
    const title = item.name + (item.group === 'Pages' ? ' page' : '') + ' · Navii UI | Navii';
    document.title = title;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel=canonical]')!;
    canonical.href = new URL('/ui/' + docKey(item), canonical.href).href;
    const image = canonical.href.replace('/ui/', '/ui/og/ui-').replace(/(components|templates)\//, '$1-') + '.png';
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name=description],meta[property^="og:"],meta[name^="twitter:"]')) {
      const key = (meta.name || meta.getAttribute('property')!).split(':').at(-1)!;
      const content = ({title, description:item.description, url:canonical.href, image, alt:title} as Record<string,string>)[key];
      if (content) meta.content = content;
    }
    track(slug(tab));
  }, [view]);
  function navigate(next: View) {
    const hash = viewPath(next);
    if (next.item !== view.item) history.pushState(null, '', hash);
    else history.replaceState(history.state, '', hash);
    setView(next);
  }
  const [animated, setAnimated] = useState(() => {
    try { return localStorage.getItem(motionKey) === 'true'; }
    catch { return false; }
  });
  function toggle() {
    setAnimated(!animated);
    try { localStorage.setItem(motionKey, String(!animated)); }
    catch { /* The switch still works without browser storage. */ }
  }
  return <>
    <ComponentBrowser current={view.item} choose={item => navigate(item === view.item
      ? view : { item, variant: item.variants[0]!, tab: item.group === 'Pages' || view.item.group === 'Pages' ? 'Preview' : view.tab })}/>
    <Showcase key={view.item.group + view.item.name} {...view} animated={animated} toggle={toggle}
      selectTab={tab => navigate({ ...view, tab })}
      setVariant={variant => navigate({ ...view, variant })}/>
  </>;
}

createRoot(root).render(<Catalogue/>);
