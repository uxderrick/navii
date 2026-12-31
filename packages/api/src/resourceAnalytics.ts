// Manual views keep filter history, avatar settings and arbitrary URL data out of Umami.
// The tracker is optional. Never await analytics in the product's action handlers.
export function metrics(uiPaths?: string[]) {
  return `<script id="resource-metrics">
(() => {
  const page = location.pathname;
  const pages = ${JSON.stringify(uiPaths ?? ['/resources', '/resources/templates/team-directory', '/components/people-picker', '/tools/mock-users', '/builder'])};
  const figmaLink = page.startsWith('/resources/figma/') && document.querySelectorAll('main a.open[data-resource]')[0];
  if (figmaLink) pages.push('/resources/figma/' + figmaLink.dataset.resource);
  if (location.origin !== 'https://navii.dev' || !pages.includes(page) ||
      navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;

  const url = new URL(page, location.origin);
  const params = new URLSearchParams(location.search);
  const campaign = {
    utm_source: ['x', 'linkedin', 'figma', 'github', 'devto', 'reddit', 'hackernews'],
    utm_medium: ['organic_social', 'referral'],
    utm_campaign: ['navii_resources'],
    utm_content: ['people_picker', 'mock_users', 'components', 'templates']
  };
  for (const [key, allowed] of Object.entries(campaign)) {
    const value = params.get(key);
    if (allowed.includes(value)) url.searchParams.set(key, value);
  }
  let referrer = '';
  if (document.referrer) {
    try {
      const source = new URL(document.referrer);
      if (source.origin === location.origin) {
        referrer = pages.includes(source.pathname) ? source.origin + source.pathname : source.origin;
      } else if (source.protocol === 'https:') {
        const domains = [
          'x.com', 't.co', 'twitter.com', 'linkedin.com', 'lnkd.in', 'figma.com', 'github.com',
          'google.com', 'bing.com', 'duckduckgo.com', 'dev.to', 'reddit.com', 'news.ycombinator.com'
        ];
        const domain = domains.find(d => source.hostname === d || source.hostname.endsWith('.' + d));
        if (domain) referrer = 'https://' + domain;
      }
    } catch {}
  }
  const website = '9adc73e7-ce4c-454c-bd2c-663eca5c9abe';
  const base = { website, hostname: location.hostname, url: url.href, referrer, title: document.title };
  const pending = [base];
  let ready = false;
  function send(payload) {
    try { Promise.resolve(window.umami.track(payload)).catch(() => {}); } catch {}
  }
  function record(name, value) {
    const payload = { ...base, name, data: { item: value } };
    if (name.startsWith('ui_')) {
      payload.url = location.origin + value;
      payload.title = document.title;
    }
    if (ready) send(payload);
    else if (pending.length < 20) pending.push(payload);
  }

  if (page === '/resources' || page === '/resources/templates/team-directory' || figmaLink) {
    const targets = figmaLink ? [figmaLink] : document.querySelectorAll('main a[data-resource]');
    for (const link of targets) {
      const resource = link.dataset.resource;
      link.addEventListener('click', () => record('resource_click', resource));
      link.addEventListener('auxclick', e => {
        if (e.button === 1) record('resource_click', resource);
      });
    }
  }
  const actions = {
    '/components/people-picker': { picker_copy: ['all', 'sample.ts', 'Example.tsx', 'PeoplePicker.tsx', 'PeoplePicker.css'] },
    '/tools/mock-users': { mock_copy: ['json', 'csv', 'react'], mock_download: ['json', 'csv', 'react'] },
    '/builder': { builder_copy: ['url', 'html', 'react', 'ts'] }
  };
  for (const [name, values] of Object.entries(actions[page] || {})) {
    document.addEventListener('navii:' + name, e => {
      if (values.includes(e.detail)) record(name, e.detail);
    });
  }

  ${uiPaths ? `document.addEventListener('navii:ui', event => {
    const item = location.pathname;
    const action = event.detail;
    if (!pages.includes(item) || !['preview','code','install','for-agents','copy-code','copy-command','copy-prompt','copy-link','copy-file','expand','figma'].includes(action)) return;
    record('ui_' + action, item);
  });` : ''}
  const tracker = document.createElement('script');
  tracker.src = 'https://analytics.uxderrick.com/script.js';
  tracker.dataset.websiteId = website;
  tracker.dataset.autoTrack = 'false';
  tracker.dataset.doNotTrack = 'true';
  tracker.referrerPolicy = 'no-referrer';
  tracker.onload = () => {
    ready = true;
    pending.splice(0).forEach(send);
  };
  document.head.append(tracker);
})();
</script>`;

}

export const resourceAnalytics = metrics();
