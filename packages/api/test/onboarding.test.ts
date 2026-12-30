import { describe, expect, it } from 'vitest';
import { docsHtml } from '../src/docs.js';
import { snippets } from './snippets.js';

it('reads highlighted code as text and decodes HTML entities exactly once', () => {
  const html = '<pre><span title="a > b">&lt;Tag&gt;</span> &amp; &#35; &amp;lt;</pre><pre>two</pre>';
  expect(snippets(html)).toEqual(['<Tag> & # &lt;', 'two']);
});

describe('Quickstart', () => {
  it('starts with a copyable hosted avatar and keeps email addresses out of image URLs', async () => {
    const html = await docsHtml('quickstart');
    const base = process.env['NAVII_API_BASE'] ?? 'https://api.navii.dev';
    const examples = snippets(html);
    expect(examples[0]).toBe(`<img src="${base}/avatar/u_7f3a2c?size=96" alt="" />`);
    expect(examples).toContain(`<img src="${base}/avatar/u_7f3a2c.png?size=256" alt="" />`);
    expect(examples.join('\n')).not.toMatch(/\/avatar\/[^"\s]*(?:@|%40)/);
    expect(html.split('id="sdk-picker"')[0]).toContain('aria-label="Copy code"');
  });

  it('keeps the install command and standalone example together in the React panel', async () => {
    const html = await docsHtml('quickstart');
    expect(html).toContain('href="#react"');
    expect(html).toContain('id="react"');
    const panel = html.split('<div data-sdk="sdk-react">')[1]!.split('</a>')[0]!;
    const [install, usage] = snippets(panel);
    expect(install).toBe('npm i @usenavii/react');
    expect(usage).toContain("import { Navii } from '@usenavii/react'");
    expect(usage).toContain('export default function ProfileAvatar()');
    expect(usage).toContain('<Navii seed="u_7f3a2c" size={96} />');
    expect(panel.match(/aria-label="Copy code"/g)).toHaveLength(2);
    expect(panel).toContain('href="/docs/sdk-react"');
  });
});
