# Daylight reminder server

A small Cloudflare Worker that sends one gentle reminder a day as a phone notification, even when Daylight is closed.

**What it stores:** the push subscription for each phone (a delivery address and two keys), the chosen time of day (morning, noon or night), the time zone, and the date of the last reminder.

**What it never stores:** habit names, tasks, notes, or moods. Those stay on the device.

Subscriptions are deleted when the user turns reminders off, or when the push service reports that the subscription is gone. Endpoints are never written to logs.

## Setup (done by you, with your own Cloudflare account)

1. `npm run keys` and keep the two printed values somewhere safe.
2. `npx wrangler kv namespace create SUBS` and paste the returned id into `wrangler.toml`.
3. Put `VAPID_PUBLIC_KEY` and your `VAPID_SUBJECT` into `wrangler.toml`.
4. `npx wrangler secret put VAPID_PRIVATE_JWK` and paste the JSON value.
5. `npx wrangler deploy`. Note the Worker URL it prints.
6. Rebuild the app with `VITE_PUSH_API=<Worker URL>` and `VITE_VAPID_PUBLIC_KEY=<public key>`.

Do not paste the private key or any Cloudflare token into chat.

## Tests

`npm test`
