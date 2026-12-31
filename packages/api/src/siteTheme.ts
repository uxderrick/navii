import { siteFields } from './siteFields.js';

export const siteTheme = `:root {
  color-scheme: light;
  --bg: #fffefb;
  --bg-2: #f7f6f3;
  --bg-3: #eeedf1;
  --ink: #211e29;
  --muted: #585461;
  --muted-2: #676270;
  --line: #e5e2e7;
  --line-2: #d6d2dc;
  --accent: #683be1;
  --accent-2: #5127bf;
  --good: #147356;
  --warn: #935319;
  --bad: #b12d49;
  --gutter: clamp(16px, 4vw, 24px);
  --radius: 14px;
  --segment-height: 32px;
  --group-height: 34px;
  --page-title: 26px;
  --page-tracking: -.04em;
  --page-heading: 500 var(--page-title)/1.12 Inter, system-ui, sans-serif;
  --card-label: 500 15px/1.3 Inter, system-ui, sans-serif;
  --card-detail: 400 13px/1.5 Inter, system-ui, sans-serif;
  --page-intro: 15px;
  --page-gap: 8px;
  --page-space: clamp(32px, 3vw, 44px);
  --selected: #f0ecff;
  --preview: #f5f5f6 radial-gradient(#28213b14 .8px, transparent .9px) center / 14px 14px;
}
@media (max-width: 820px) {
  :root { --page-tracking: -.045em; --page-gap: 10px; --page-space: 28px; }
}
@media (max-width: 680px) {
  :root { --page-title: 24px; --page-space: 22px; }
}
@media (pointer: coarse) {
  :root { --segment-height: 44px; --group-height: 44px; }
}
${siteFields}`;
