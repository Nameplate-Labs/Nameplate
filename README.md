# Nameplate (dashboard setup)

1. Cloudflare dashboard > D1: create a database named `nameplate`. Copy its ID into `wrangler.jsonc`.
2. Open the database's Console and run the contents of `schema.sql`.
3. Push this folder to GitHub.
4. Workers & Pages: create a Worker by importing the repository. Name it `nameplate`; keep the deploy command `npx wrangler deploy`.
5. Worker > Settings > Variables and Secrets: add `DISCORD_CLIENT_ID` (text) and `DISCORD_CLIENT_SECRET` (secret), then deploy.
6. Discord Developer Portal > OAuth2: add the redirect `https://YOUR_WORKER_URL/auth/callback`.

The `DB` binding comes from `wrangler.jsonc`, so there is nothing to bind by hand.

## License

AGPL-3.0, with an attribution term. See `LICENSE` and `NOTICE`.
