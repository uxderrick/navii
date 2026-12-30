# Navii production monitoring

On the Ubuntu host, install monitor.mjs and stream.sh as root-owned readable files
in /etc/navii-sentry (0755 directory). Put SENTRY_DSN with the US project DSN in
/etc/navii-sentry/environment (root only, 0600). Never commit the environment file.
Install navii-sentry@.service under /etc/systemd/system and monitor.conf under
/etc/systemd/system/navii-numbers.service.d. Run systemctl daemon-reload and
systemctl enable --now navii-sentry@{gateway,navii-api,navii-api-standby}.service
in Bash. Restart these three units after changing the DSN or scripts.

Each reader follows new lines only. Reconnects can miss events. Identical errors
are sampled once per minute per reader, up to ten categories per minute.
Use Docker and Caddy locally for details. Check systemd status and journal for
delivery errors. There are no raw stack traces or durable retries in this collector.
The existing UTC quarter-hour job sends paired check-ins, with three minutes of
grace and five minutes maximum runtime. Both hooks are best effort and time bounded.

Run node --test deploy/sentry/monitor.test.mjs locally. On the host run
node --env-file=/etc/navii-sentry/environment /etc/navii-sentry/monitor.mjs verify
once and check the synthetic error in Sentry. Confirm a scheduled run under Crons.
Uptime checks are configured separately in Sentry. For rollback disable and stop
only the three collector instances, remove the monitor.conf drop-in and template,
reload systemd and disable the corresponding Sentry cron monitor.
