import { resourceAnalytics } from './resourceAnalytics.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { siteNav, siteNavStyles } from './siteNav.js';
import { siteTheme } from './siteTheme.js';

export function peoplePickerHtml() {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Search and select teammates with a free React people picker. Try five examples and copy the component and CSS.">
<link rel="canonical" href="https://navii.dev/components/people-picker">
<title>People Picker — Navii</title>
<link rel="icon" href="/favicon.svg">
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap" rel="stylesheet">
<style>${siteTheme}${siteNavStyles}${siteFooterStyles}</style>
<link rel="stylesheet" href="/playgrounds/peoplePicker.css">
</head><body>${siteNav()}
<main id="picker"><noscript>Enable JavaScript to try the People Picker.</noscript></main>
${siteFooter}${resourceAnalytics}
<script src="/playgrounds/peoplePicker.js"></script>
</body></html>`;
}
