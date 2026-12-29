# Navii API — Hetzner deploy

Single-box deploy. Assumes host already runs Caddy as reverse proxy (detected
on `204.168.183.130`). API container binds to `127.0.0.1:8787`; Caddy on the
host forwards traffic + handles TLS via Let's Encrypt.

## Prereqs on the box
- Docker + Docker Compose v2
- Caddy installed and managing the active `Caddyfile` (already in place)
- DNS A record: `api.navii.dev` → `204.168.183.130` ✅ done

## 1. Build + push image

On your laptop:

```sh
# from repo root — push to GHCR (release.yml does this automatically on git tag v*)
docker build -t ghcr.io/uxderrick/navii-api:latest -f packages/api/Dockerfile .
docker push ghcr.io/uxderrick/navii-api:latest
```

Or trigger the GitHub Action: `git tag v0.1.0 && git push --tags`.

## 2. Bootstrap on the box

```sh
ssh root@204.168.183.130
mkdir -p /opt/navii && cd /opt/navii

# copy these three files from the repo
#   deploy/docker-compose.yml
#   deploy/.env.example  →  /opt/navii/.env
#   deploy/Caddyfile.snippet

# pull image (login first if GHCR package is private)
docker login ghcr.io -u <github-user>
docker compose pull
docker compose up -d
docker compose ps
curl -s http://127.0.0.1:8787/healthz   # → {"ok":true,...}
```

## 3. Wire host Caddy

Find the host's active Caddyfile (commonly `/etc/caddy/Caddyfile`).

```sh
# append the navii block
cat /opt/navii/Caddyfile.snippet >> /etc/caddy/Caddyfile

caddy validate --config /etc/caddy/Caddyfile
systemctl reload caddy
```

Caddy auto-issues a TLS cert for `api.navii.dev` on first request.

## 4. Verify

```sh
curl -sI https://api.navii.dev/healthz
curl -sI 'https://api.navii.dev/avatar/alice?size=128'
curl -o /tmp/a.png 'https://api.navii.dev/avatar/alice.png?size=256' && file /tmp/a.png
open 'https://api.navii.dev/gallery?count=96&size=128'
```

## Update flow (steady state)

After initial deploy is wired:

```sh
# local — ship code
git commit -am "…" && git push
git tag v0.1.x && git push origin v0.1.x
# release.yml: test → build → push to ghcr.io/uxderrick/navii-api (~90s)

# on box — adopt new image
ssh root@204.168.183.130 'cd /opt/navii && docker compose pull && docker compose up -d'
```

Verify:

```sh
curl -sI https://api.navii.dev/healthz
```

Notes:
- Never re-tag an existing version; always bump (`v0.1.2` → `v0.1.3`).
- Anything imported at runtime must live in `dependencies`, not `devDependencies` (pnpm deploy strips dev).
- Logs: `docker compose -f /opt/navii/docker-compose.yml logs --tail=100 -f api`.

## Env reference

| Var                  | Default     | Notes                                |
| -------------------- | ----------- | ------------------------------------ |
| `PORT`               | `8787`      | Container-internal port              |
| `HOST`               | `0.0.0.0`   | Bind inside container                |
| `TRUST_PROXY`        | `1`         | Read `X-Forwarded-For` from host Caddy |
| `RATE_LIMIT_PER_MIN` | `120`       | Per-IP limit on `/avatar/*`          |
| `PNG_CACHE_SIZE`     | `1000`      | LRU entries for PNG raster cache     |
| `LOG_LEVEL`          | `info`      | `debug` \| `info` \| `warn` \| `error` |

## Notes

- LRU cache and rate-limit buckets are per-process. Scale beyond one replica → swap to Redis.
- API never binds publicly — only the host Caddy reaches it via `127.0.0.1:8787`.
- Logs: `docker compose logs -f api`.

### Homepage numbers

The optional section reads a snapshot at `NAVII_NUMBERS_FILE`. Compose mounts
`./numbers` read-only in the API. A missing or invalid snapshot hides the section
on startup. The server checks the file every minute and retains a valid snapshot
for up to 24 hours after collection. Cached HTML can persist another five minutes.

On the host, place `refresh-numbers.mjs` beside the Compose file in a trusted
directory. Use Node 24 and a host account already authorized to run Docker.
Run `node refresh-numbers.mjs` once, then schedule it every 15 minutes with the host
scheduler. Ensure the API container user can read the directory and file.
Check the exit status and modification time of `numbers/numbers.json`.
No Docker socket, database credentials or analytics records enter the API.

The first run counts successful GET responses (HTTP 200) on nonempty
`/avatar/` paths from May 23, 2026, the first day of Umami coverage. This
includes api.navii.dev, its explicit port 443 and navii-api.uxderrick.com.
Each refresh adds events from the previous cutoff up to, but excluding, one
minute before collection. npm totals begin at each package's registry creation
date. The collector requests at most 365 days per range and adds only new
published days. Stars are the current GitHub count. Downloads and requests
can include automation.

Only `lifetime-v1` snapshots are reused. To rebuild after historical changes,
move the previous snapshot outside the mounted directory and run the collector
again. Preserve the backup until all sources succeed. The collector replaces
the file atomically. Run only one collector at a time.
An upstream outage leaves the prior file in place. To disable the section, unset
`NAVII_NUMBERS_FILE` and restart the API.

Visible homepage tabs refresh from `/numbers.json` every five minutes and when
returning to the tab. This endpoint only exposes the display totals, labels and
refresh timestamp. It returns JSON null without a valid snapshot.
