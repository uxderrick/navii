import { resourceHeader, resourceLayout } from './resourceLayout.js';
import { codeStyles, highlightScript } from './codeBlock.js';
import { pageMeta } from './pageMeta.js';
import { resourceAnalytics } from './resourceAnalytics.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { siteNav, siteNavStyles } from './siteNav.js';
import { siteTheme } from './siteTheme.js';

export function peoplePickerHtml() {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${pageMeta('/components/people-picker', 'React People Picker with Search & Multiple Selection',
  'Try five free React examples for assigning teammates, mentions, avatar stacks and roles. Search by name, email or team and copy the component and CSS.',
  'people-picker.jpg', 'People Picker search results showing teammates and their Navii avatars')}
<link rel="icon" href="/favicon.svg">
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap" rel="stylesheet">
<style>${siteTheme}${siteNavStyles}${siteFooterStyles}${codeStyles}${resourceLayout}</style>
<link rel="stylesheet" href="/playgrounds/peoplePicker.css">
</head><body>${siteNav()}
<main id="picker" class="resource-detail">
  ${resourceHeader('People Picker', 'Search by name, email or team. Try “Alex Kim” to compare two matches.', `
    <div class="mascots" aria-hidden="true">${['designer','developer','artist'].map(job =>
      `<img alt="" src="/avatar/picker-${job}?job=${job}&amp;size=160&amp;fit=mascot">`).join('')}</div>`)}
  <div id="picker-demo"><noscript>Enable JavaScript to try the People Picker.</noscript></div>
  <div class="picker-links"><a href="/tools/mock-users">Generate mock users</a>
    <a href="/docs/sdk-react">React docs</a>
    <span>Inspired by <a href="https://www.boardui.com/components/combobox">BoardUI</a></span></div>
</main>
${siteFooter}${resourceAnalytics}
<script>${highlightScript}</script>
<script src="/playgrounds/peoplePicker.js"></script>
</body></html>`;
}
