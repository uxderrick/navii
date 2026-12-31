import { favicon, siteLogo, touchIcon } from './uiLogo.js';
import { galleryCards, pageMeta } from './pageMeta.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { siteTheme } from './siteTheme.js';
import { siteNav, siteNavStyles } from './siteNav.js';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { createAvatar, renderGroup, selectAvatar, type AvatarOptions, type GroupOptions } from '@usenavii/core';
import { fittedAvatar } from './fit.js';
import { svgToPng } from './raster.js';
import { rateLimit, type RateLimitOptions } from './middleware/rateLimit.js';
import { LruCache } from './middleware/lruCache.js';
import { log } from './log.js';
import { framerHtml, filamentHtml, reviewerPickerHtml, partnersHtml, integrationsHtml, makerkitHtml, starterHtml, shadcnHtml } from './ecosystem.js';
import { galleryHtml } from './galleries.js';
import { registry, registryFiles } from './registry.js';
import { publicNumbers } from './numbers.js';
import { workspaceHtml } from './workspace.js';
import * as ui from './uiIndex.js';
import { uiHtml } from './ui.js';
import { peoplePickerHtml } from './peoplePicker.js';
import { mockUsersHtml } from './mockUsers.js';
import { directoryPath, teamDirectoryHtml } from './teamDirectory.js';
import { resourcesHtml, resourceCovers, figmaPaths, figmaPage } from './resources.js';
import { landingHtml } from './landing.js';
import { builderHtml, parseBuildQuery, parseProfessionParts, parseMood, buildSpecToSvg } from './builder.js';
import { renderCast, DEFAULT_CAST_SEEDS } from './cast.js';
import { assistantIndex, guides, guideMarkdown } from './avatarGuides.js';
import { ogPng, ogSvg } from './og.js';
import { docCard, docSlugs, docsHtml, isDocSlug, defaultDocSlug } from './docs.js';
import { blogIndexHtml, blogReleaseHtml, blogReleaseVersions, blogReleaseOgPng } from './blog.js';
import { privacyHtml, supportHtml } from './legal.js';
import { createLicenseRoutes, createLicenseValidator, type LicenseValidator } from './license.js';
import { CustomerPortal, Webhooks } from '@polar-sh/hono';

const FIGMA_PLUGIN_URL = 'https://www.figma.com/community/plugin/1640037999835658823';

export interface AppOptions {
  onUiDownload?: (filename:string) => void;
  numbers?: () => unknown;
  rateLimit?: RateLimitOptions;
  cache?: { max: number };
  trustProxy?: boolean;
  /**
   * Polar.sh organization UUID. Required for /license/verify to validate keys
   * against Polar's license-key benefit. If omitted, the license route is
   * not mounted.
   */
  polarOrganizationId?: string;
  /**
   * Optional: Polar benefit UUID for the license-key benefit. When set,
   * keys for any other benefit are rejected (defense-in-depth so a key
   * issued for a different product can't unlock Navii).
   */
  polarBenefitId?: string;
  /**
   * Optional: override Polar API base URL. Defaults to https://api.polar.sh.
   * Useful for tests or self-hosted Polar instances.
   */
  polarApiBase?: string;
  /**
   * Polar API access token (Organization Access Token from Polar dashboard).
   * Required for /portal routes which proxy to Polar's API.
   * License-key validation does NOT need this token (public endpoint).
   */
  polarAccessToken?: string;
  /**
   * Polar webhook signing secret — verifies inbound webhook payloads.
   * Required to mount /polar/webhooks route.
   */
  polarWebhookSecret?: string;
  /**
   * Polar server environment — 'production' (default) or 'sandbox' for tests.
   */
  polarServer?: 'production' | 'sandbox';
}

/**
 * Hono app — portable to Node, Bun, Cloudflare Workers, Deno, Vercel.
 *
 * GET /avatar/:seed[.svg|.png]
 *   ?size=96
 *   &palette=mint
 *   &background=ring|solid|none
 *   &title=Alice
 *   &animated=1
 *
 * Seeds are URL-decoded. Output cached at the edge via Cache-Control.
 * PNG raster results are also cached in-process (expensive op).
 */
export function createApp(options: AppOptions = {}) {
  const app = new Hono();
  const pngCache = new LruCache<string, Uint8Array>(options.cache?.max ?? 500);
  const validateLicense: LicenseValidator | undefined = options.polarOrganizationId
    ? createLicenseValidator({
      organizationId: options.polarOrganizationId,
      ...(options.polarBenefitId ? { benefitId: options.polarBenefitId } : {}),
      ...(options.polarApiBase ? { apiBase: options.polarApiBase } : {}),
      cacheTtlMs: 86_400_000,
    })
    : undefined;

  if (options.rateLimit) {
    app.use('/professions/match', rateLimit({ ...options.rateLimit, trustProxy: options.trustProxy === true }));
    app.use(
      '/avatar/*',
      rateLimit({ ...options.rateLimit, trustProxy: options.trustProxy === true }),
    );
  }

  // License verification (proxy to Polar.sh). Only mounted when configured.
  if (options.polarOrganizationId && validateLicense) {
    app.route('/', createLicenseRoutes({
      organizationId: options.polarOrganizationId,
      ...(options.polarBenefitId ? { benefitId: options.polarBenefitId } : {}),
      ...(options.polarApiBase ? { apiBase: options.polarApiBase } : {}),
      validator: validateLicense,
    }));
  }

  // Old purchase links must never initiate checkout, even with Polar configured.
  for (const path of ['/pro', '/checkout', '/docs/pro']) {
    app.get(path, (c) => c.redirect('/builder', 302));
  }
  if (options.polarAccessToken) {
    // Customer Portal — buyers manage orders, re-fetch their license key,
    // request refunds. Customer ID must be supplied via signed token /
    // header / cookie. For Navii we keep it simple: redirect with
    // ?customer_id=... that callers pass in.
    app.get('/portal', (c) => {
      const customerId = c.req.query('customer_id') ?? '';
      return CustomerPortal({
        accessToken: options.polarAccessToken!,
        getCustomerId: async () => customerId,
        ...(options.polarServer ? { server: options.polarServer } : {}),
      })(c);
    });
  }

  // Webhooks — license-key grant/revoke events from Polar. Useful for logging
  // sales, future analytics. Signature-verified by @polar-sh/hono.
  if (options.polarWebhookSecret) {
    app.post('/polar/webhooks', Webhooks({
      webhookSecret: options.polarWebhookSecret,
      onPayload: async (payload: unknown) => {
        log.info({ event: (payload as { type?: string }).type }, 'polar webhook');
      },
    }));
  }

  app.get('/numbers.json', c => {
    c.header('Cache-Control', 'public, max-age=60');
    return c.json(publicNumbers(options.numbers?.()));
  });

  app.get('/', (c) => {
    return new Response(landingHtml(options.numbers?.()), {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=300',
      },
    });
  });

  // Match a title without including the original text in image URLs.
  app.post('/professions/match', bodyLimit({ maxSize: 1024 }), async (c) => {
    const job = (await c.req.text()).trim();
    if (!job || job.length > 120) return c.text('Enter a job title of up to 120 characters.', 400);
    return c.json({ profession: selectAvatar('demo', { job }).profession ?? null });
  });

  app.get('/api', (c) =>
    c.json({
      name: 'navii',
      version: '0.34.1',
      site: 'https://navii.dev',
      packages: {
        core: '@usenavii/core',
        react: '@usenavii/react',
      },
      endpoints: {
        avatar: '/avatar/:seed',
        professions: '/docs/professions',
        random: '/random',
        group: '/group?seeds=a,b,c',
        gallery: '/gallery',
        health: '/healthz',
        docs: '/docs',
        guides: '/docs/guides',
        assistantDocs: '/llms.txt',
      },
      seed: {
        rule: 'Same seed in → same avatar out. Pass a stable unique identifier per user.',
        recommended: ['opaque public user ID', 'public UUID'],
        avoid: ['email addresses or secrets in URLs', 'display name (collides — two "Alice"s get the same avatar)', 'Date.now() at render time (breaks reproducibility)'],
        helper: 'Use @usenavii/core locally when the ID must stay private.',
      },
      determinism: 'The same seed and options give the same avatar within a release.',
      compatibility: {
        freeApi: 'All documented endpoints and query params as of v0.24.x stay available, unauthenticated, with the same response formats.',
        proFeatures: 'All packs and avatar options are free. Legacy pro flags are ignored.',
        rateLimits: 'Free-tier rate limits will not tighten beyond the currently published hosted limits.',
        immutableUrls: 'Existing avatar URLs keep working; immutable cache headers mean old URLs remain valid for cached clients.',
      },
    }),
  );

  app.get('/figma', (c) => c.redirect(FIGMA_PLUGIN_URL, 302));

  app.get('/thanks', (c) => {
    const checkoutId = c.req.query('checkout_id') ?? c.req.query('checkoutId') ?? '';
    const customerToken = c.req.query('customer_session_token') ?? '';
    return new Response(thanksHtml(checkoutId, customerToken), {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store',
      },
    });
  });

  app.get('/million', async c => {
    const html = await readFile(new URL('../public/million.html', import.meta.url), 'utf8');
    return c.html(html.replace('<!-- brand -->', siteLogo).replace('<!-- social -->', pageMeta('/million', 'Road to a million', 'Play the Navii mascot piano and follow the avatar request count.')));
  });
  app.get('/partners', c => c.html(partnersHtml()));
  app.get('/ui/pages/:slug', c => {
    const html = workspaceHtml(c.req.param('slug'));
    return html ? c.html(html) : c.text('Page not found', 404);
  });
  for (const path of ui.paths) app.get(path, c => c.html(uiHtml(path)));
  app.get('/ui/llms.txt', c => c.text(ui.llms));
  app.get('/ui/SKILL.md', c => c.text(ui.skill));
  app.get('/ui/registry.json', c => c.json(ui.index));
  app.get('/ui/og/:file', async c => {
    const file = c.req.param('file');
    const path = ui.cards.get(file);
    if (!path) return c.notFound();
    const image = await ogPng(file, { title: ui.entries.get(path)?.name ?? ui.uiTitle(path).split(' – ')[0]! },
      path.startsWith('/ui/templates/') ? 'Navii UI · Pages' : 'Navii UI');
    return new Response(image as BodyInit, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' } });
  });
  app.get('/components/people-picker', c => c.html(peoplePickerHtml()));
  app.get('/tools/mock-users', c => c.html(mockUsersHtml()));
  for (const path of ['packs', 'professions'] as const) {
    app.get('/' + path, c => c.html(galleryHtml(path)));
  }
  app.get('/resources', c => c.html(resourcesHtml()));
  app.get(directoryPath, c => c.html(teamDirectoryHtml()));
  app.get('/resources/figma/:slug', c => {
    const html = figmaPage(c.req.path);
    return html ? c.html(html) : c.text('Not found', 404);
  });
  app.get('/resources/:cover', async c => {
    const cover = c.req.param('cover');
    if (!resourceCovers.has(cover)) return c.text('Not found', 404);
    const image = await readFile(new URL(`../public/resources/${cover}`, import.meta.url));
    return new Response(new Uint8Array(image), {
      headers: { 'Content-Type': cover.endsWith('.jpg') ? 'image/jpeg' : 'image/png', 'Cache-Control': 'public, max-age=86400' },
    });
  });

  app.get('/integrations', c => c.html(integrationsHtml()));
  app.get('/lovable-v0', c => c.html(reviewerPickerHtml()));
  app.get('/shadcn', async c => c.html(await shadcnHtml()));
  app.get('/framer', c => c.html(framerHtml()));
  app.get('/makerkit', async c => c.html(await makerkitHtml()));
  app.get('/nextjs', async c => c.html(await starterHtml('nextjs')));
  app.get('/better-auth', async c => c.html(await starterHtml('better-auth')));
  app.get('/nuxt-ui', async c => c.html(await starterHtml('nuxt-ui')));
  app.get('/filament', c => c.html(filamentHtml()));
  app.get('/laravel', async c => c.html(await starterHtml('laravel', c.req.query('kit'))));
  app.get('/clerk', async c => c.html(await starterHtml('clerk')));
  app.get('/appwrite', async c => c.html(await starterHtml('appwrite')));
  app.get('/supabase', async c => c.html(await starterHtml('supabase')));
  app.get('/playgrounds/:file', async c => {
    const file = c.req.param('file');
    if (file !== 'ui-sources.json' && file !== 'mockUsers.js' && !/^(galleries|studio|inApp|ui|uiHome|workspace|peoplePicker|shadcn|framer|makerkit|nextjs|supabase|better-auth|nuxt-ui|laravel|clerk|appwrite|filament|lovable-v0|million)\.(js|css)$/.test(file)) return c.text('not found', 404);
    const asset = new URL('../dist/playgrounds/' + file, import.meta.url);
    const type = file === 'ui-sources.json' ? 'application/json' : file.endsWith('.css') ? 'text/css' : 'text/javascript';
    return c.body(await readFile(asset), 200, { 'content-type': type + '; charset=utf-8' });
  });

  app.get('/r/registry.json', c => c.json(registry));
  app.get('/r/navii-registry.json', c => c.json(registry));
  app.get('/r/ui/:file', async c => {
    const file = c.req.param('file');
    if (!/^navii-[a-z0-9-]+\.json$/.test(file)) return c.json({ error: 'Unknown UI item' }, 404);
    try {
      const item = await readFile(new URL('../dist/ui-registry/' + file, import.meta.url), 'utf8');
      if (c.req.method === 'GET' && c.req.header('DNT') !== '1' && c.req.header('Sec-GPC') !== '1') {
        options.onUiDownload?.(file);
      }
      return c.body(item, 200, { 'Content-Type': 'application/json; charset=utf-8' });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return c.json({ error: 'Unknown UI item' }, 404);
      throw error;
    }
  });
  app.get('/r/:file', c => {
    const item = registryFiles.get(c.req.param('file'));
    return item ? c.json(item) : c.json({ error: 'Unknown registry item' }, 404);
  });

  app.get('/privacy', (c) => {
    return new Response(privacyHtml(), {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=300',
      },
    });
  });

  app.get('/support', (c) => {
    return new Response(supportHtml(), {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=300',
      },
    });
  });

  const assistantDocs = (body: string, format = 'text/plain') => new Response(body, {
    headers: { 'content-type': format + '; charset=utf-8', 'cache-control': 'public, max-age=300' },
  });
  app.get('/llms.txt', () => assistantDocs(assistantIndex() + '\n- [Navii UI](https://navii.dev/ui/llms.txt)\n'));
  app.get('/llms-full.txt', () => assistantDocs(guides.map(guideMarkdown).join('\n')));

  app.get('/docs', (c) => c.redirect(`/docs/${defaultDocSlug()}`, 302));

  app.get('/docs/:slug', async (c) => {
    const slug = c.req.param('slug');
    const guide = guides.find(g => slug === g.slug + '.md');
    if (guide) return assistantDocs(guideMarkdown(guide), 'text/markdown');
    if (!isDocSlug(slug)) {
      return new Response(await docsHtml(slug), {
        status: 404,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      });
    }
    return new Response(await docsHtml(slug), {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=300',
      },
    });
  });

  // /blog — release timeline parsed from CHANGELOG.md.
  // Index lists minor+ releases only; per-release pages accept any version.
  app.get('/blog', (c) => {
    return new Response(blogIndexHtml(), {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=300',
      },
    });
  });

  app.get('/blog/:version', (c) => {
    const raw = c.req.param('version');
    // Accept both `v0.23.0` and `0.23.0` forms.
    const version = raw.startsWith('v') ? raw.slice(1) : raw;
    if (!/^\d+\.\d+\.\d+$/.test(version)) {
      return new Response('Not found', {
        status: 404,
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    }
    const result = blogReleaseHtml(version);
    if (!result.ok) {
      return new Response(blogIndexHtml(), {
        status: 404,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      });
    }
    return new Response(result.html, {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=300',
      },
    });
  });

  app.get('/cast.svg', (c) => {
    const rawSeeds = c.req.query('seeds');
    const seeds = rawSeeds
      ? rawSeeds.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 144)
      : DEFAULT_CAST_SEEDS;
    if (seeds.length === 0) return c.text('seeds required', 400);

    const cols = clampInt(c.req.query('cols'), 1, 12, 6);
    const size = clampInt(c.req.query('size'), 16, 256, 100);
    const gap = clampInt(c.req.query('gap'), 0, 48, 12);
    const animated = c.req.query('animated') === '1' || c.req.query('animated') === 'true';
    const bg = c.req.query('bg');

    const svg = renderCast(seeds, {
      cols,
      size,
      gap,
      animated,
      ...(bg ? { bg } : {}),
    });

    return new Response(svg, {
      status: 200,
      headers: {
        'content-type': 'image/svg+xml; charset=utf-8',
        'cache-control': 'public, max-age=31536000, immutable',
        'access-control-allow-origin': '*',
      },
    });
  });

  app.get('/group', (c) => {
    const rawSeeds = c.req.query('seeds') ?? '';
    const seeds = rawSeeds
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 50);
    if (seeds.length === 0) return c.text('seeds required (comma-separated)', 400);

    const size = clampInt(c.req.query('size'), 16, 256, 64);
    const overlap = clampFloat(c.req.query('overlap'), 0, 0.7, 0.3);
    const maxRaw = c.req.query('max');
    const ring = c.req.query('ring');
    const animated = c.req.query('animated') === '1' || c.req.query('animated') === 'true';

    const tileBg = c.req.query('tileBg');
    const opts: GroupOptions = { size, overlap };
    if (maxRaw) opts.max = clampInt(maxRaw, 1, 50, seeds.length);
    if (ring) opts.ring = ring;
    if (tileBg) opts.tileBg = tileBg;
    if (animated) opts.animated = true;

    const svg = renderGroup(seeds, opts);
    return new Response(svg, {
      status: 200,
      headers: {
        'content-type': 'image/svg+xml; charset=utf-8',
        'cache-control': 'public, max-age=31536000, immutable',
        'access-control-allow-origin': '*',
      },
    });
  });

  app.get('/healthz', (c) => c.json({ ok: true, pngCacheSize: pngCache.size }));

  // ── SEO / icons ──────────────────────────────────────────────────────────

  for (const file of ['navii-coast-760.webp', 'navii-coast-1440.webp', 'navii-bay-760.webp', 'navii-bay-1440.webp', 'navii-harbour.webp', 'navii-harbour-mobile.webp', 'navii-harbour-tablet.webp']) {
    app.get('/' + file, async c => {
      const image = await readFile(new URL('../public/' + file, import.meta.url));
      return c.body(image, 200, { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=86400' });
    });
  }

  app.get('/favicon.svg', (c) => {
    return new Response(favicon, {
      status: 200,
      headers: {
        'content-type': 'image/svg+xml; charset=utf-8',
        'cache-control': 'public, max-age=86400, immutable',
      },
    });
  });

  app.get('/favicon.ico', (c) => c.redirect('/favicon.svg', 301));

  app.get('/apple-touch-icon.png', async (c) => {
    const cacheKey = 'apple-touch-icon-180';
    let png = pngCache.get(cacheKey);
    if (!png) {
      try {
        png = await svgToPng(touchIcon, 180);
        pngCache.set(cacheKey, png);
      } catch (err) {
        log.error({ err: (err as Error).message }, 'apple-touch-icon raster failed');
        return c.text('icon unavailable', 501);
      }
    }
    return new Response(png as BodyInit, {
      status: 200,
      headers: {
        'content-type': 'image/png',
        'cache-control': 'public, max-age=86400, immutable',
      },
    });
  });

  app.get('/logos/:file', async (c) => {
    const file = c.req.param('file');
    if (!/^[a-z0-9][a-z0-9_-]*\.(png|svg|jpg|jpeg|webp)$/i.test(file)) {
      return c.text('not found', 404);
    }
    const here = dirname(fileURLToPath(import.meta.url));
    const root = resolve(here, '..', 'public', 'logos');
    const full = join(root, file);
    if (!full.startsWith(root + '/')) return c.text('not found', 404);
    try {
      const buf = await readFile(full);
      const ext = file.split('.').pop()!.toLowerCase();
      const ct =
        ext === 'svg' ? 'image/svg+xml; charset=utf-8' :
        ext === 'png' ? 'image/png' :
        ext === 'webp' ? 'image/webp' :
        'image/jpeg';
      return new Response(new Uint8Array(buf) as BodyInit, {
        status: 200,
        headers: {
          'content-type': ct,
          'cache-control': 'public, max-age=86400, immutable',
          'access-control-allow-origin': '*',
        },
      });
    } catch {
      return c.text('not found', 404);
    }
  });

  app.get('/og.svg', (c) =>
    new Response(ogSvg(), {
      status: 200,
      headers: {
        'content-type': 'image/svg+xml; charset=utf-8',
        'cache-control': 'no-store',
      },
    }),
  );

  app.get('/og/:filename', async c => {
    const file = c.req.param('filename');
    if (!file.endsWith('.png')) return c.text('Not found', 404);
    const card = [...galleryCards.values()].find(item => item.file === file);
    const key = file.slice(0, -4);
    const image = card
      ? await readFile(new URL(`../public/og/${card.file}`, import.meta.url))
      : await ogPng(key, key.startsWith('docs-') ? docCard(key.slice(5)) : undefined);
    if (!image) return c.text('Not found', 404);
    return new Response(new Uint8Array(image), {
      headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' },
    });
  });

  app.get('/og.png', async (c) => {
    try {
      const png = await ogPng();
      return new Response(png as BodyInit, {
        status: 200,
        headers: {
          'content-type': 'image/png',
          'cache-control': 'public, max-age=86400, immutable',
          'access-control-allow-origin': '*',
        },
      });
    } catch (err) {
      log.error({ err: (err as Error).message }, 'og.png raster failed');
      return c.text(`OG image unavailable: ${(err as Error).message}`, 501);
    }
  });

  // Per-release OG cards — composed from the version's CHANGELOG entry.
  app.get('/og/blog/:filename', async (c) => {
    const raw = c.req.param('filename');
    // Strip .png suffix; accept v-prefixed or bare version.
    const stem = raw.replace(/\.png$/i, '');
    const version = stem.startsWith('v') ? stem.slice(1) : stem;
    if (!/^\d+\.\d+\.\d+$/.test(version)) {
      return c.text('Not found', 404);
    }
    try {
      const png = await blogReleaseOgPng(version);
      if (!png) return c.text('Not found', 404);
      return new Response(png as BodyInit, {
        status: 200,
        headers: {
          'content-type': 'image/png',
          'cache-control': 'public, max-age=86400, immutable',
          'access-control-allow-origin': '*',
        },
      });
    } catch (err) {
      log.error({ err: (err as Error).message, version }, 'blog og raster failed');
      return c.text(`OG image unavailable: ${(err as Error).message}`, 501);
    }
  });

  app.get('/robots.txt', (c) => {
    const body = `User-agent: *\nAllow: /\nDisallow: /gallery\n\nSitemap: https://navii.dev/sitemap.xml\n`;
    return new Response(body, {
      status: 200,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'public, max-age=86400',
      },
    });
  });

  const listedPages = [
    '/',
    '/builder',
    '/packs', '/professions',
    '/partners',
    '/integrations',
    '/resources',
    ...figmaPaths,
    directoryPath,
    '/tools/mock-users',
    ...ui.paths,
    '/components/people-picker',
    '/lovable-v0',
    '/shadcn',
    '/framer',
    '/makerkit',
    '/nextjs',
    '/supabase',
    '/better-auth',
    '/nuxt-ui',
    '/filament',
    '/laravel',
    '/clerk',
    '/appwrite',
    '/privacy',
    '/support',
    '/blog',
  ];
  app.get('/sitemap.xml', (c) => {
    const SITE = 'https://navii.dev';
    const urls = [
      ...listedPages.map(path => SITE + path),
      ...docSlugs().map((s) => `${SITE}/docs/${s}`),
      ...blogReleaseVersions().map((v) => `${SITE}/blog/v${v}`),
    ];
    const body =
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n') +
      `\n</urlset>\n`;
    return new Response(body, {
      status: 200,
      headers: {
        'content-type': 'application/xml; charset=utf-8',
        'cache-control': 'public, max-age=86400',
      },
    });
  });

  app.get('/build', (c) => c.redirect('/builder', 301));

  app.get('/builder', (c) => {
    return new Response(builderHtml(), {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=300',
      },
    });
  });

  app.get('/build/render', async (c) => {
    const q: Record<string, string | undefined> = {};
    for (const k of ['body','palette','background','eyes','mouth','accessory','topper','antenna','outfit','hueShift','bodyScale','eyeGapShift','mouthCurveScale','antennaTilt']) {
      const v = c.req.query(k);
      if (v !== undefined) q[k] = v;
    }
    const spec = parseBuildQuery(q);
    const size = clampInt(c.req.query('size'), 16, 1024, 96);
    const animated = c.req.query('animated') === '1' || c.req.query('animated') === 'true';
    const tileBg = c.req.query('tileBg');
    const wantsPng = /\.png$/i.test(c.req.path);

    const opts: AvatarOptions = { size };
    if (animated && !wantsPng) opts.animated = true;
    if (tileBg) opts.tileBg = tileBg;

    const svg = buildSpecToSvg(spec, opts);

    if (wantsPng) {
      try {
        const png = await svgToPng(svg, size);
        return new Response(png as BodyInit, {
          status: 200,
          headers: {
            'content-type': 'image/png',
            'cache-control': 'public, max-age=31536000, immutable',
            'access-control-allow-origin': '*',
          },
        });
      } catch (err) {
        log.error({ err: (err as Error).message }, 'build png raster failed');
        return c.text(`PNG rasterization unavailable: ${(err as Error).message}`, 501);
      }
    }

    return new Response(svg, {
      status: 200,
      headers: {
        'content-type': 'image/svg+xml; charset=utf-8',
        'cache-control': 'public, max-age=31536000, immutable',
        'access-control-allow-origin': '*',
      },
    });
  });

  app.get('/build/render.png', async (c) => {
    // Convenience alias — same as /build/render with `.png` semantics.
    const q: Record<string, string | undefined> = {};
    for (const k of ['body','palette','background','eyes','mouth','accessory','topper','antenna','outfit','hueShift','bodyScale','eyeGapShift','mouthCurveScale','antennaTilt']) {
      const v = c.req.query(k);
      if (v !== undefined) q[k] = v;
    }
    const spec = parseBuildQuery(q);
    const size = clampInt(c.req.query('size'), 16, 1024, 96);
    const tileBg = c.req.query('tileBg');
    const opts: AvatarOptions = { size };
    if (tileBg) opts.tileBg = tileBg;
    const svg = buildSpecToSvg(spec, opts);
    try {
      const png = await svgToPng(svg, size);
      return new Response(png as BodyInit, {
        status: 200,
        headers: {
          'content-type': 'image/png',
          'cache-control': 'public, max-age=31536000, immutable',
          'access-control-allow-origin': '*',
        },
      });
    } catch (err) {
      log.error({ err: (err as Error).message }, 'build png raster failed');
      return c.text(`PNG rasterization unavailable: ${(err as Error).message}`, 501);
    }
  });

  /**
   * GET /random, GET /random.png — render a fresh avatar inline (no redirect).
   *
   * The URL stays `/random` across refreshes; each request picks a new seed
   * internally and returns the SVG/PNG directly. The chosen seed is surfaced
   * via the `X-Navii-Seed` response header so callers can persist it.
   *
   * Caching: `cache-control: no-store` so browsers + CDNs never reuse the
   * response. Refresh = new avatar.
   *
   * All `/avatar/:seed` query params are honored (size, palette, background,
   * tileBg, title, animated). PNG path is NOT in-process cached — random
   * seeds blow the cache.
   */
  async function renderRandom(c: { req: { query(k: string): string | undefined } }, wantsPng: boolean): Promise<Response> {
    const seed = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);

    const size = clampInt(c.req.query('size'), 16, 1024, 96);
    const paletteId = c.req.query('palette');
    const background = c.req.query('background');
    const title = c.req.query('title');
    const animated = c.req.query('animated') === '1' || c.req.query('animated') === 'true';
    const tileBg = c.req.query('tileBg');

    const avatarOpts: AvatarOptions = { size };
    if (paletteId) avatarOpts.paletteId = paletteId;
    if (background === 'ring' || background === 'solid' || background === 'none') {
      avatarOpts.background = background;
    }
    if (title) avatarOpts.title = title;
    if (animated && !wantsPng) avatarOpts.animated = true;
    if (tileBg) avatarOpts.tileBg = tileBg;

    const svg = createAvatar(seed, avatarOpts);

    const commonHeaders = {
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
      'access-control-expose-headers': 'x-navii-seed',
      'x-navii-seed': seed,
    };

    if (wantsPng) {
      try {
        const png = await svgToPng(svg, size);
        return new Response(png as BodyInit, {
          status: 200,
          headers: { ...commonHeaders, 'content-type': 'image/png' },
        });
      } catch (err) {
        log.error({ err: (err as Error).message }, 'random png raster failed');
        return new Response(`PNG rasterization unavailable: ${(err as Error).message}`, { status: 501 });
      }
    }

    return new Response(svg, {
      status: 200,
      headers: { ...commonHeaders, 'content-type': 'image/svg+xml; charset=utf-8' },
    });
  }

  app.get('/random', (c) => renderRandom(c, false));
  app.get('/random.png', (c) => renderRandom(c, true));

  app.get('/avatar/:seed{.+}', async (c) => {
    const rawSeed = c.req.param('seed');
    const decoded = decodeURIComponent(rawSeed);
    const wantsPng = /\.png$/i.test(decoded);
    const seed = stripExt(decoded);
    if (!seed) return c.text('seed required', 400);

    // packs= comma-separated list. Unknown ids are silently skipped by the
    // engine (resolvePacks ignores them), so no enum validation needed here.
    const packsRaw = c.req.query('packs');
    const packs = packsRaw
      ? packsRaw.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined;
    const job = c.req.query('job')?.trim();
    // Email-shaped seed = plaintext PII on the wire (URL, logs, Referer,
    // CDN cache keys). Honor the request but flag it. Clients should hash
    // with `seedFromEmail()` from @usenavii/core instead.
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(seed);
    if (looksLikeEmail) {
      log.warn({ seedShape: 'email' }, 'plaintext email seed');
    }

    const size = clampInt(c.req.query('size'), 16, 1024, 96);
    const paletteId = c.req.query('palette');
    const background = c.req.query('background');
    const title = c.req.query('title');
    const animated = c.req.query('animated') === '1' || c.req.query('animated') === 'true';
    const tileBg = c.req.query('tileBg');
    const mood = parseMood(c.req.query('mood'));
    // style= biases seeded picks via masc/femme/neutral. Only meaningful
    // alongside packs but harmless otherwise — engine treats undefined style
    // as "no bias".
    const styleRaw = c.req.query('style');
    const style =
      styleRaw === 'masc' || styleRaw === 'femme' || styleRaw === 'neutral'
        ? styleRaw
        : undefined;

    const avatarOpts: AvatarOptions = { size };
    if (paletteId) avatarOpts.paletteId = paletteId;
    if (background === 'ring' || background === 'solid' || background === 'none') {
      avatarOpts.background = background;
    }
    if (title) avatarOpts.title = title;
    if (animated && !wantsPng) avatarOpts.animated = true;
    if (tileBg) avatarOpts.tileBg = tileBg;
    if (mood) avatarOpts.mood = mood;
    if (packs && packs.length > 0) avatarOpts.packs = packs;
    if (job) avatarOpts.job = job;
    if (job || packs?.includes('professions')) avatarOpts.professionParts = parseProfessionParts(c.req.query());
    if (style) avatarOpts.style = style;

    const fit = c.req.query('fit') === 'mascot';
    const render = () => fit ? fittedAvatar(seed, avatarOpts) : createAvatar(seed, avatarOpts);

    if (wantsPng) {
      const cacheKey = (fit ? 'mascot:' : '') + canonicalKey(seed, size, paletteId, background, title, tileBg, mood, packs, style, job, avatarOpts.professionParts);
      let png = pngCache.get(cacheKey);
      if (!png) {
        try {
          png = await svgToPng(await render(), size);
          pngCache.set(cacheKey, png);
        } catch (err) {
          log.error({ err: (err as Error).message }, 'png raster failed');
          return c.text(
            `PNG rasterization unavailable: ${(err as Error).message}. Install @resvg/resvg-js.`,
            501,
          );
        }
      }
      const headers: Record<string, string> = {
        'content-type': 'image/png',
        'cache-control': 'public, max-age=31536000, immutable',
        'access-control-allow-origin': '*',
      };
      if (looksLikeEmail) headers['x-navii-warning'] = 'plaintext-email-seed; hash with seedFromEmail()';
      return new Response(png as BodyInit, { status: 200, headers });
    }

    const svgHeaders: Record<string, string> = {
      'content-type': 'image/svg+xml; charset=utf-8',
      'cache-control': 'public, max-age=31536000, immutable',
      'access-control-allow-origin': '*',
    };
    if (looksLikeEmail) svgHeaders['x-navii-warning'] = 'plaintext-email-seed; hash with seedFromEmail()';
    try {
      return new Response(await render(), { status: 200, headers: svgHeaders });
    } catch (err) {
      if (!fit) throw err;
      log.error({ err: (err as Error).message }, 'mascot fitting failed');
      return c.text('Mascot fitting unavailable', 501);
    }
  });

  app.get('/gallery', (c) => {
    const count = clampInt(c.req.query('count'), 1, 500, 96);
    const size = clampInt(c.req.query('size'), 16, 512, 96);
    const prefix = c.req.query('prefix') ?? 'user';
    const animated = c.req.query('animated') === '1' || c.req.query('animated') === 'true';
    const seeds = Array.from({ length: count }, (_, i) => `${prefix}-${i}`);
    return c.html(renderGallery(seeds, size, animated, prefix));
  });

  app.get('/accra-packs', (c) => {
    const count = clampInt(c.req.query('count'), 12, 240, 72);
    const size = clampInt(c.req.query('size'), 48, 180, 96);
    const animated = c.req.query('animated') === '1' || c.req.query('animated') === 'true';
    return c.html(renderAccraPacksDemo(count, size, animated));
  });

  app.get('/lagos-packs', (c) => {
    const count = clampInt(c.req.query('count'), 12, 240, 72);
    const size = clampInt(c.req.query('size'), 48, 180, 96);
    const animated = c.req.query('animated') === '1' || c.req.query('animated') === 'true';
    return c.html(renderLagosPacksDemo(count, size, animated));
  });

  app.get('/nairobi-packs', (c) => {
    const count = clampInt(c.req.query('count'), 12, 240, 72);
    const size = clampInt(c.req.query('size'), 48, 180, 96);
    const animated = c.req.query('animated') === '1' || c.req.query('animated') === 'true';
    return c.html(renderNairobiPacksDemo(count, size, animated));
  });

  app.get('/command-center-packs', (c) => {
    const count = clampInt(c.req.query('count'), 12, 240, 72);
    const size = clampInt(c.req.query('size'), 48, 180, 96);
    const animated = c.req.query('animated') === '1' || c.req.query('animated') === 'true';
    return c.html(renderCommandCenterPacksDemo(count, size, animated));
  });

  // Normalize only unmatched page requests. A final slash can be part of an avatar seed.
  const pagePaths = new Set([
    ...listedPages, '/docs', '/gallery', '/million', '/thanks',
    '/accra-packs', '/lagos-packs', '/nairobi-packs', '/command-center-packs',
    ...docSlugs().map(slug => '/docs/' + slug),
    ...blogReleaseVersions({ includePatches: true }).flatMap(v => ['/blog/v' + v, '/blog/' + v]),
  ]);
  app.notFound((c) => {
    const { method, url } = c.req;
    if (method === 'GET' || method === 'HEAD') {
      const { pathname, search } = new URL(url);
      if (pathname.endsWith('/')) {
        const path = pathname.replace(/\/+$/, '');
        if (pagePaths.has(path)) {
          return c.redirect(path + search, 308);
        }
      }
      if (pathname.startsWith('/ui/')) return c.text('Navii UI page not found', 404);
    }
    return c.redirect('/', 302);
  });

  return app;
}

/**
 * Post-purchase confirmation page. Polar redirects buyers here after
 * successful checkout with `checkout_id` and `customer_session_token` query
 * params. The session token is one-time-use and authenticates the buyer for
 * the customer portal — we hand it back via a deep link.
 *
 * License key arrives separately via email; we don't have it on this redirect.
 */
function thanksHtml(checkoutId: string, customerSessionToken: string): string {
  const cid = checkoutId.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 64);
  const portalUrl = customerSessionToken
    ? `https://polar.sh/customer-portal?customer_session_token=${encodeURIComponent(customerSessionToken)}`
    : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Thanks — Navii</title>
<meta name="robots" content="noindex" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<meta name="theme-color" content="#fffefb" />
<style>
  ${siteTheme}
  body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.5 system-ui, sans-serif; }
  .card { max-width: 600px; margin: 48px auto; padding-inline: var(--gutter); text-align: center; }
  h1 { font: var(--page-heading); letter-spacing: var(--page-tracking); margin: 12px 0 var(--page-gap); }
  .sub, .checkout-id { color: var(--muted); }
  .row { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-top: 28px; }
  .btn { padding: 12px 20px; border-radius: 999px; font-weight: 600; text-decoration: none; }
  .btn.primary { background: var(--ink); color: white; }
  .btn.primary:hover { background: var(--accent-2); }
  .btn.ghost { color: var(--ink); border: 1px solid var(--line-2); }
  .btn.ghost:hover { background: var(--bg-2); }
  .checkout-id { font-size: 13px; overflow-wrap: anywhere; }
</style>
<style>${siteNavStyles}
${siteFooterStyles}</style>
</head>
<body id="top">
  ${siteNav()}
  <main class="card">
    <img src="/avatar/thanks.svg?job=artist&amp;size=128" width="128" height="128" alt="" />
    <h1>Thank you for supporting Navii.</h1>
    <p class="sub">All features are now free. You can use Navii without a license key.</p>

    <div class="row">
      <a class="btn primary" href="https://www.figma.com/community/plugin/1640037999835658823">Open plugin in Figma</a>
      ${portalUrl ? `<a class="btn ghost" href="${portalUrl}" rel="noopener">Manage purchase</a>` : ''}
    </div>

    ${cid ? `<p class="checkout-id">Checkout ID: ${cid}</p>` : ''}
  </main>
${siteFooter}
</body>
</html>`;
}

function stripExt(s: string): string {
  return s.replace(/\.(svg|png)$/i, '');
}

function clampInt(raw: string | undefined, min: number, max: number, fallback: number): number {
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function clampFloat(raw: string | undefined, min: number, max: number, fallback: number): number {
  if (!raw) return fallback;
  const n = Number.parseFloat(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function canonicalKey(
  seed: string,
  size: number,
  palette: string | undefined,
  background: string | undefined,
  title: string | undefined,
  tileBg: string | undefined,
  mood?: string | undefined,
  packs?: readonly string[] | undefined,
  style?: string | undefined,
  job?: string,
  parts?: AvatarOptions['professionParts'],
): string {
  // Palette pools follow the requested pack order.
  return JSON.stringify([seed, size, palette, background, title, tileBg, mood, packs, style, job, parts]);
}

function galleryStyles(size: number): string {
  return `
    ${siteTheme}
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--ink); font: 14px/1.5 system-ui, sans-serif; }
    .shell { max-width: 1192px; margin: auto; padding: 36px var(--gutter); }
    .shell > header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: 24px; }
    h1 { margin: 0; font: var(--page-heading); letter-spacing: var(--page-tracking); }
    .meta { margin: var(--page-gap) 0 0; color: var(--muted); font-size: var(--page-intro); max-width: 58ch; }
    .controls, .swatches { display: flex; gap: 8px; flex-wrap: wrap; }
    .controls a { display: flex; align-items: center; justify-content: center; padding: 0 10px; min-height: var(--group-height); font-size: 13px;
      border-radius: 999px; border: 1px solid var(--line-2); font-weight: 600; color: var(--ink); text-decoration: none; }
    .controls a:hover { border-color: var(--accent); }
    .controls [aria-current] { background: var(--accent); border-color: var(--accent); color: white; }
    .swatches { margin-bottom: 24px; }
    .swatches span { width: 32px; height: 32px; border: 1px solid #0001; border-radius: 50%; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, ${Math.max(size + 26, 110)}px), 1fr)); gap: 12px; }
    figure { margin: 0; padding: 12px; display: flex; flex-direction: column; align-items: center;
      min-width: 0; gap: 10px; background: var(--bg-2); border: 1px solid var(--line); border-radius: var(--radius); }
    figure img, .avatar svg { display: block; max-width: 100%; height: auto; }
    .avatar { width: ${size}px; max-width: 100%; }
    .avatar svg { width: 100%; }
    figcaption { font-size: 13px; text-align: center; color: var(--muted); overflow-wrap: anywhere; }
    @media (max-width: 540px) {
      .controls { width: 100%; gap: 5px; }
      .controls a { flex: auto; padding-inline: 5px; font-size: 13px; }
    }`;
}

function galleryControls(count: number, size: number, animated: boolean, prefix?: string): string {
  const gallery = prefix !== undefined;
  const suffix = gallery ? '&amp;prefix=' + encodeURIComponent(prefix) : '';
  const presets = gallery ? [[200, 64], [24, 192]] as const : [[72, 96], [144, 80]] as const;
  return `<nav class="controls" aria-label="Gallery controls">
    ${presets.map(([n, px]) => {
      const current = count === n && size === px ? ' aria-current="true"' : '';
      return `<a${current} href="?count=${n}&amp;size=${px}${suffix}${animated ? '&amp;animated=1' : ''}">${n} avatars</a>`;
    }).join('')}
    <a href="?count=${count}&amp;size=${size}${suffix}${animated ? '' : '&amp;animated=1'}">${animated ? 'Static' : 'Animated'}</a>
  </nav>`;
}

function renderGallery(seeds: string[], size: number, animated: boolean, prefix: string): string {
  const animQuery = animated ? `&animated=1` : '';
  const tiles = seeds
    .map((s) => {
      const url = `/avatar/${encodeURIComponent(s)}?size=${size}${animQuery}`;
      const label = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
      return `<figure><img src="${url}" width="${size}" height="${size}" loading="lazy" alt="${label}" /><figcaption>${label}</figcaption></figure>`;
    })
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  ${pageMeta('/gallery', 'Navii gallery', 'Explore generated mascot avatars in this Navii gallery.')}
  <style>
    ${galleryStyles(size)}
  </style>
<style>${siteNavStyles}
${siteFooterStyles}</style>
</head>
<body id="top">
  ${siteNav()}
  <main class="shell">
    <header>
      <div>
        <h1>Avatar gallery</h1>
        <p class="meta">${seeds.length} ${animated ? 'animated' : 'static'} avatars at ${size}px</p>
      </div>
      ${galleryControls(seeds.length, size, animated, prefix)}
    </header>
    <div class="grid">${tiles}</div>
  </main>
${siteFooter}
</body>
</html>`;
}

function renderAccraPacksDemo(count: number, size: number, animated: boolean): string {
  const seeds = [
    'ama', 'kwame', 'akosua', 'kofi', 'esi', 'yaw', 'abena', 'kojo', 'afia', 'kwesi', 'adjoa', 'akua',
    'accra-founder', 'oscar', 'nana', 'efua', 'kweku', 'yaa', 'selasi', 'adwoa', 'navii-accra', 'gallery-01',
    'founder-page', 'team-card', 'pitch-deck', 'product-lead', 'design-lead', 'growth-lead', 'ops-lead', 'community',
    'labadi', 'osu', 'ridge', 'cantonments', 'east-legon', 'jamestown', 'airport', 'spintex', 'madina', 'tema',
  ];
  const palettes = [
    'accra-gallery:gallery-gold',
    'accra-gallery:green-red',
    'accra-gallery:red-black',
    'accra-gallery:black-red',
    'accra-gallery:red-gold',
  ];
  const styles: Array<'masc' | 'femme' | 'neutral' | undefined> = [undefined, 'masc', 'femme', 'neutral'];
  const moods: Array<'neutral' | 'happy' | 'serious' | 'sleepy' | 'wink'> = ['neutral', 'happy', 'serious', 'sleepy', 'wink'];
  const items = Array.from({ length: count }, (_, i) => {
    const seed = seeds[i % seeds.length] + '-' + Math.floor(i / seeds.length);
    const paletteId = palettes[i % palettes.length]!;
    const style = styles[Math.floor(i / palettes.length) % styles.length];
    const mood = moods[Math.floor(i / (palettes.length * styles.length)) % moods.length];
    const svg = createAvatar(seed, {
      size,
      packs: ['accra-gallery'],
      paletteId,
      ...(style ? { style } : {}),
      ...(mood !== 'neutral' ? { mood } : {}),
      animated,
    });
    const label = [seed, paletteId.replace('accra-gallery:', ''), style ?? 'auto', mood].join(' / ');
    return `
      <figure>
        <div class="avatar">${svg}</div>
        <figcaption>${escapeHtml(label)}</figcaption>
      </figure>`;
  }).join('');
  const animQuery = animated ? '&animated=1' : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  ${pageMeta('/accra-packs', 'Accra Gallery demo', 'Explore generated mascot avatars in this Navii gallery.')}
  <style>
    ${galleryStyles(size)}
  </style>
<style>${siteNavStyles}
${siteFooterStyles}</style>
</head>
<body id="top">
  ${siteNav()}
  <main class="shell">
    <header>
      <div>
        <h1>Accra Gallery</h1>
        <p class="meta">Ghanaian colours, bold shapes and patterned details.</p>
      </div>
      ${galleryControls(count, size, animated)}
    </header>
    <div class="swatches" aria-label="Accra Gallery palette">
      <span style="background:#111827"></span>
      <span style="background:#F3CF4E"></span>
      <span style="background:#B12F28"></span>
      <span style="background:#2F6A3E"></span>
      <span style="background:#F8D04A"></span>
    </div>
    <section class="grid">${items}</section>
  </main>
${siteFooter}
</body>
</html>`;
}

function renderLagosPacksDemo(count: number, size: number, animated: boolean): string {
  const seeds = [
    'eko', 'lagos', 'danfo', 'naija', 'yemi', 'tunde', 'ada', 'wale', 'sade', 'seun', 'ife', 'zainab',
    'lagos-founder', 'eko-night', 'mainland', 'island', 'ikeja', 'yaba', 'lekki', 'surulere', 'oshodi', 'vi',
    'team-card', 'pitch-deck', 'product-lead', 'design-lead', 'growth-lead', 'ops-lead', 'community', 'studio',
    'route-01', 'route-02', 'bus-stop', 'city-energy', 'flag-first', 'danfo-line', 'green-white', 'street-black',
  ];
  const palettes = [
    'lagos-danfo:green-white',
    'lagos-danfo:white-green',
    'lagos-danfo:danfo-green',
    'lagos-danfo:deep-green',
    'lagos-danfo:street-black',
  ];
  const styles: Array<'masc' | 'femme' | 'neutral' | undefined> = [undefined, 'masc', 'femme', 'neutral'];
  const moods: Array<'neutral' | 'happy' | 'serious' | 'sleepy' | 'wink'> = ['neutral', 'happy', 'serious', 'sleepy', 'wink'];
  const items = Array.from({ length: count }, (_, i) => {
    const seed = seeds[i % seeds.length] + '-' + Math.floor(i / seeds.length);
    const paletteId = palettes[i % palettes.length]!;
    const style = styles[Math.floor(i / palettes.length) % styles.length];
    const mood = moods[Math.floor(i / (palettes.length * styles.length)) % moods.length];
    const svg = createAvatar(seed, {
      size,
      packs: ['lagos-danfo'],
      paletteId,
      ...(style ? { style } : {}),
      ...(mood !== 'neutral' ? { mood } : {}),
      animated,
    });
    const label = [seed, paletteId.replace('lagos-danfo:', ''), style ?? 'auto', mood].join(' / ');
    return `
      <figure>
        <div class="avatar">${svg}</div>
        <figcaption>${escapeHtml(label)}</figcaption>
      </figure>`;
  }).join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  ${pageMeta('/lagos-packs', 'Lagos Danfo demo', 'Explore generated mascot avatars in this Navii gallery.')}
  <style>
    ${galleryStyles(size)}
  </style>
<style>${siteNavStyles}
${siteFooterStyles}</style>
</head>
<body id="top">
  ${siteNav()}
  <main class="shell">
    <header>
      <div>
        <h1>Lagos Danfo</h1>
        <p class="meta">Yellow and black stripes inspired by Lagos danfo buses.</p>
      </div>
      ${galleryControls(count, size, animated)}
    </header>
    <div class="swatches" aria-label="Lagos Danfo palette">
      <span style="background:#111827"></span>
      <span style="background:#008753"></span>
      <span style="background:#F8F7EF"></span>
      <span style="background:#008753"></span>
      <span style="background:#F5C51B"></span>
    </div>
    <section class="grid">${items}</section>
  </main>
${siteFooter}
</body>
</html>`;
}

function renderNairobiPacksDemo(count: number, size: number, animated: boolean): string {
  const seeds = [
    'nairobi', 'matatu', 'ngong', 'westlands', 'karen', 'kilimani', 'langata', 'kariobangi', 'eastleigh', 'parklands', 'ruaraka', 'kibera',
    'nairobi-founder', 'matatu-night', 'route-46', 'route-11', 'route-23', 'city-hop', 'stage-left', 'stage-right', 'neon-line', 'shuka-grid',
    'team-card', 'pitch-deck', 'product-lead', 'design-lead', 'growth-lead', 'ops-lead', 'community', 'studio',
    'uhuru', 'tom-mboya', 'archives', 'river-road', 'electric-stage', 'safari-neon', 'route-poster', 'green-light',
  ];
  const palettes = [
    'nairobi-matatu:route-black',
    'nairobi-matatu:kanu-red',
    'nairobi-matatu:city-green',
    'nairobi-matatu:yellow-stripe',
    'nairobi-matatu:shuka-blue',
  ];
  const styles: Array<'masc' | 'femme' | 'neutral' | undefined> = [undefined, 'masc', 'femme', 'neutral'];
  const moods: Array<'neutral' | 'happy' | 'serious' | 'sleepy' | 'wink'> = ['neutral', 'happy', 'serious', 'sleepy', 'wink'];
  const items = Array.from({ length: count }, (_, i) => {
    const seed = seeds[i % seeds.length] + '-' + Math.floor(i / seeds.length);
    const paletteId = palettes[i % palettes.length]!;
    const style = styles[Math.floor(i / palettes.length) % styles.length];
    const mood = moods[Math.floor(i / (palettes.length * styles.length)) % moods.length];
    const svg = createAvatar(seed, {
      size,
      packs: ['nairobi-matatu'],
      paletteId,
      ...(style ? { style } : {}),
      ...(mood !== 'neutral' ? { mood } : {}),
      animated,
    });
    const label = [seed, paletteId.replace('nairobi-matatu:', ''), style ?? 'auto', mood].join(' / ');
    return `
      <figure>
        <div class="avatar">${svg}</div>
        <figcaption>${escapeHtml(label)}</figcaption>
      </figure>`;
  }).join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  ${pageMeta('/nairobi-packs', 'Nairobi Matatu demo', 'Explore generated mascot avatars in this Navii gallery.')}
  <style>
    ${galleryStyles(size)}
  </style>
<style>${siteNavStyles}
${siteFooterStyles}</style>
</head>
<body id="top">
  ${siteNav()}
  <main class="shell">
    <header>
      <div>
        <h1>Nairobi Matatu</h1>
        <p class="meta">Route stickers, matatu stripes and Kenyan flag colours.</p>
      </div>
      ${galleryControls(count, size, animated)}
    </header>
    <div class="swatches" aria-label="Nairobi Matatu palette">
      <span style="background:#101820"></span>
      <span style="background:#C8102E"></span>
      <span style="background:#00843D"></span>
      <span style="background:#F5C51B"></span>
      <span style="background:#1E4EA8"></span>
      <span style="background:#F8F7EF"></span>
    </div>
    <section class="grid">${items}</section>
  </main>
${siteFooter}
</body>
</html>`;
}

function renderCommandCenterPacksDemo(count: number, size: number, animated: boolean): string {
  const seeds = [
    'workspace', 'operator', 'project', 'team-seat', 'integration', 'automation', 'bot', 'agent', 'sync', 'admin',
    'workflow', 'handoff', 'access', 'tenant', 'cluster', 'node', 'audit', 'inbox', 'release', 'roadmap',
    'north-star', 'activation', 'retention', 'revenue', 'product-led', 'design-system', 'ops', 'support',
    'identity', 'segment', 'role', 'feature-flag', 'incident', 'success', 'blocked', 'shipped',
  ];
  const palettes = [
    'command-center:graphite',
    'command-center:slate',
    'command-center:cloud',
    'command-center:moss',
    'command-center:cobalt',
    'command-center:sand',
  ];
  const styles: Array<'masc' | 'femme' | 'neutral' | undefined> = [undefined, 'masc', 'femme', 'neutral'];
  const moods: Array<'neutral' | 'happy' | 'serious' | 'sleepy' | 'wink'> = ['neutral', 'happy', 'serious', 'sleepy', 'wink'];
  const items = Array.from({ length: count }, (_, i) => {
    const seed = seeds[i % seeds.length] + '-' + Math.floor(i / seeds.length);
    const paletteId = palettes[i % palettes.length]!;
    const style = styles[Math.floor(i / palettes.length) % styles.length];
    const mood = moods[Math.floor(i / (palettes.length * styles.length)) % moods.length];
    const svg = createAvatar(seed, {
      size,
      packs: ['command-center'],
      paletteId,
      ...(style ? { style } : {}),
      ...(mood !== 'neutral' ? { mood } : {}),
      animated,
    });
    const label = [seed, paletteId.replace('command-center:', ''), style ?? 'auto', mood].join(' / ');
    return `
      <figure>
        <div class="avatar">${svg}</div>
        <figcaption>${escapeHtml(label)}</figcaption>
      </figure>`;
  }).join('');
  const glyph = (seed: string, paletteId: string, glyphSize = 40): string => createAvatar(seed, {
    size: glyphSize,
    packs: ['command-center'],
    paletteId,
  });

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  ${pageMeta('/command-center-packs', 'Command Center demo', 'Explore generated mascot avatars in this Navii gallery.')}
  <style>
    ${galleryStyles(size)}
    .tabs {
      display: inline-flex;
      gap: 2px;
      padding: 3px;
      margin: 0 0 22px;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: rgba(255,255,255,0.62);
    }
    .tab {
      appearance: none; min-height: var(--segment-height);
      border: 0;
      border-radius: 999px;
      padding: 0 10px;
      color: rgba(17, 24, 39, 0.64);
      background: transparent;
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }
    .tab[aria-selected="true"] {
      color: #f8fafc;
      background: var(--accent);
    }
    .tab-panel[hidden] { display: none; }
    .use-cases {
      display: grid;
      grid-template-columns: 300px minmax(0, 1fr);
      gap: 16px;
      align-items: start;
    }
    .app-side,
    .app-main,
    .product-card {
      background: rgba(255,255,255,0.74);
      border: 1px solid rgba(17, 24, 39, 0.1);
      border-radius: 8px;
      box-shadow: 0 1px 0 rgba(17, 24, 39, 0.04);
    }
    .app-side {
      padding: 14px;
      display: grid;
      gap: 14px;
    }
    .app-main {
      padding: 16px;
      display: grid;
      gap: 16px;
    }
    .use-title {
      margin: 0 0 10px;
      color: rgba(17, 24, 39, 0.54);
      font-size: 11px;
      font-weight: 800;
      letter-spacing: .08em;
      text-transform: uppercase;
    }
    .workspace-item,
    .member-row,
    .integration-row,
    .activity-row,
    .table-row {
      display: grid;
      grid-template-columns: auto 1fr auto;
      gap: 10px;
      align-items: center;
      min-width: 0;
      padding: 9px;
      border-radius: 7px;
    }
    .workspace-item.active,
    .member-row,
    .integration-row,
    .table-row {
      background: rgba(17,24,39,0.035);
    }
    .glyph-sm,
    .glyph-md {
      display: grid;
      place-items: center;
      overflow: hidden;
      border-radius: 8px;
      border: 1px solid rgba(17, 24, 39, 0.08);
      background: #fff;
    }
    .glyph-sm { width: 34px; height: 34px; }
    .glyph-md { width: 42px; height: 42px; }
    .glyph-sm svg,
    .glyph-md svg { width: 100%; height: 100%; display: block; }
    .item-copy {
      min-width: 0;
      display: grid;
      gap: 1px;
    }
    .item-copy strong {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 13px;
    }
    .item-copy span,
    .muted {
      color: rgba(17, 24, 39, 0.54);
      font-size: 12px;
    }
    .pill {
      border: 1px solid rgba(17, 24, 39, 0.1);
      border-radius: 999px;
      padding: 3px 7px;
      color: rgba(17, 24, 39, 0.62);
      font-size: 11px;
      font-weight: 750;
      background: rgba(255,255,255,0.7);
    }
    .product-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }
    .product-card {
      padding: 13px;
      min-height: 126px;
      display: grid;
      align-content: space-between;
      gap: 14px;
    }
    .card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .metric {
      margin: 8px 0 0;
      font-size: 26px;
      line-height: 1;
      font-weight: 850;
    }
    .bar {
      height: 7px;
      overflow: hidden;
      border-radius: 999px;
      background: rgba(17,24,39,0.08);
    }
    .bar span {
      display: block;
      height: 100%;
      border-radius: inherit;
      background: #567568;
    }
    .split {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .panel-lite {
      border: 1px solid rgba(17, 24, 39, 0.08);
      border-radius: 8px;
      padding: 12px;
      background: rgba(247,248,250,0.64);
    }
    .stack {
      display: grid;
      gap: 8px;
    }
    @media (max-width: 960px) {
      .use-cases, .split, .product-grid { grid-template-columns: minmax(0, 1fr); }
    }
  </style>
<style>${siteNavStyles}
${siteFooterStyles}</style>
</head>
<body id="top">
  ${siteNav()}
  <main class="shell">
    <header>
      <div>
        <h1>Command Center</h1>
        <p class="meta">Geometric avatars for workspaces, teams and integrations.</p>
      </div>
      ${galleryControls(count, size, animated)}
    </header>
    <div class="swatches" aria-label="Command Center palette">
      <span style="background:#111827"></span>
      <span style="background:#475569"></span>
      <span style="background:#F7F8FA"></span>
      <span style="background:#567568"></span>
      <span style="background:#3B5B8F"></span>
      <span style="background:#D8C7A3"></span>
    </div>
    <div class="tabs" role="tablist" aria-label="Command Center preview views">
      <button class="tab" type="button" role="tab" aria-selected="true" aria-controls="gallery-panel" id="gallery-tab" data-tab-target="gallery">Gallery</button>
      <button class="tab" type="button" role="tab" aria-selected="false" aria-controls="use-cases-panel" id="use-cases-tab" data-tab-target="use-cases">In Product</button>
    </div>
    <section class="tab-panel" id="gallery-panel" role="tabpanel" aria-labelledby="gallery-tab" data-tab-panel="gallery">
      <div class="grid">${items}</div>
    </section>
    <section class="tab-panel" id="use-cases-panel" role="tabpanel" aria-labelledby="use-cases-tab" data-tab-panel="use-cases" hidden>
      <div class="use-cases">
        <aside class="app-side">
          <section>
            <h2 class="use-title">Workspace switcher</h2>
            <div class="stack">
              <div class="workspace-item active">
                <div class="glyph-md">${glyph('workspace-primary', 'command-center:graphite', 42)}</div>
                <div class="item-copy"><strong>Northstar CRM</strong><span>Production workspace</span></div>
                <span class="pill">Live</span>
              </div>
              <div class="workspace-item">
                <div class="glyph-md">${glyph('workspace-growth', 'command-center:moss', 42)}</div>
                <div class="item-copy"><strong>Growth Lab</strong><span>Experiments</span></div>
                <span class="pill">12</span>
              </div>
              <div class="workspace-item">
                <div class="glyph-md">${glyph('workspace-sandbox', 'command-center:sand', 42)}</div>
                <div class="item-copy"><strong>Sandbox</strong><span>Internal tools</span></div>
                <span class="pill">Dev</span>
              </div>
            </div>
          </section>
          <section>
            <h2 class="use-title">Team seats</h2>
            <div class="stack">
              <div class="member-row">
                <div class="glyph-sm">${glyph('seat-product-lead', 'command-center:cloud', 34)}</div>
                <div class="item-copy"><strong>Product lead</strong><span>Owner</span></div>
                <span class="pill">Admin</span>
              </div>
              <div class="member-row">
                <div class="glyph-sm">${glyph('seat-support', 'command-center:cobalt', 34)}</div>
                <div class="item-copy"><strong>Support ops</strong><span>8 queues</span></div>
                <span class="pill">Ops</span>
              </div>
              <div class="member-row">
                <div class="glyph-sm">${glyph('seat-finance', 'command-center:slate', 34)}</div>
                <div class="item-copy"><strong>Finance</strong><span>Billing</span></div>
                <span class="pill">View</span>
              </div>
            </div>
          </section>
        </aside>
        <div class="app-main">
          <section>
            <h2 class="use-title">Project cards</h2>
            <div class="product-grid">
              <article class="product-card">
                <div class="card-head">
                  <div class="glyph-md">${glyph('project-retention', 'command-center:moss', 42)}</div>
                  <span class="pill">On track</span>
                </div>
                <div>
                  <strong>Retention engine</strong>
                  <p class="metric">84%</p>
                </div>
                <div class="bar"><span style="width:84%"></span></div>
              </article>
              <article class="product-card">
                <div class="card-head">
                  <div class="glyph-md">${glyph('project-billing', 'command-center:graphite', 42)}</div>
                  <span class="pill">Review</span>
                </div>
                <div>
                  <strong>Billing rules</strong>
                  <p class="metric">31</p>
                </div>
                <div class="bar"><span style="width:58%;background:#3B5B8F"></span></div>
              </article>
              <article class="product-card">
                <div class="card-head">
                  <div class="glyph-md">${glyph('project-segment', 'command-center:sand', 42)}</div>
                  <span class="pill">Beta</span>
                </div>
                <div>
                  <strong>Segment sync</strong>
                  <p class="metric">9k</p>
                </div>
                <div class="bar"><span style="width:67%;background:#8A7858"></span></div>
              </article>
            </div>
          </section>
          <div class="split">
            <section class="panel-lite">
              <h2 class="use-title">Integration list</h2>
              <div class="stack">
                <div class="integration-row">
                  <div class="glyph-sm">${glyph('integration-stripe', 'command-center:graphite', 34)}</div>
                  <div class="item-copy"><strong>Stripe billing</strong><span>Synced 2m ago</span></div>
                  <span class="pill">Healthy</span>
                </div>
                <div class="integration-row">
                  <div class="glyph-sm">${glyph('integration-slack', 'command-center:moss', 34)}</div>
                  <div class="item-copy"><strong>Slack alerts</strong><span>18 channels</span></div>
                  <span class="pill">Active</span>
                </div>
                <div class="integration-row">
                  <div class="glyph-sm">${glyph('integration-sheets', 'command-center:cloud', 34)}</div>
                  <div class="item-copy"><strong>Sheets export</strong><span>Daily digest</span></div>
                  <span class="pill">Auto</span>
                </div>
              </div>
            </section>
            <section class="panel-lite">
              <h2 class="use-title">Activity feed</h2>
              <div class="stack">
                <div class="activity-row">
                  <div class="glyph-sm">${glyph('activity-release', 'command-center:cobalt', 34)}</div>
                  <div class="item-copy"><strong>Release approved</strong><span>Workspace policy updated</span></div>
                  <span class="muted">Now</span>
                </div>
                <div class="activity-row">
                  <div class="glyph-sm">${glyph('activity-audit', 'command-center:slate', 34)}</div>
                  <div class="item-copy"><strong>Audit export</strong><span>Prepared by automation</span></div>
                  <span class="muted">1h</span>
                </div>
                <div class="activity-row">
                  <div class="glyph-sm">${glyph('activity-customer', 'command-center:sand', 34)}</div>
                  <div class="item-copy"><strong>Customer table</strong><span>3 records enriched</span></div>
                  <span class="muted">4h</span>
                </div>
              </div>
            </section>
          </div>
          <section class="panel-lite">
            <h2 class="use-title">Customer table</h2>
            <div class="stack">
              <div class="table-row">
                <div class="glyph-sm">${glyph('customer-enterprise', 'command-center:graphite', 34)}</div>
                <div class="item-copy"><strong>Enterprise account</strong><span>32 seats · yearly</span></div>
                <span class="pill">Priority</span>
              </div>
              <div class="table-row">
                <div class="glyph-sm">${glyph('customer-startup', 'command-center:moss', 34)}</div>
                <div class="item-copy"><strong>Startup account</strong><span>6 seats · monthly</span></div>
                <span class="pill">Trial</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </section>
  </main>
  <script>
    const tabs = document.querySelectorAll('[data-tab-target]');
    const panels = document.querySelectorAll('[data-tab-panel]');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab-target');
        tabs.forEach((item) => item.setAttribute('aria-selected', String(item === tab)));
        panels.forEach((panel) => {
          panel.hidden = panel.getAttribute('data-tab-panel') !== target;
        });
      });
    });
  </script>
${siteFooter}
</body>
</html>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
