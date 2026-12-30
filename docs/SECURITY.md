# Security

The app has no accounts, logins, uploads or payments, and every endpoint is read-only.

## In place

- Surah numbers and translation codes are checked before use; anything else gets a 404.
- Errors return a general message. Details go to the server log only.
- The `X-Powered-By` header is turned off.
- `.env` files are ignored by Git.
- Docker makes MongoDB reachable from the local machine only (`127.0.0.1`).
- The browser stores only listening settings, the last verse heard, the place reached in each surah and siparah, and the best My Quran Journey score of each level.

## Before putting it on the public internet

These are not in place yet:

- HTTPS, usually through a reverse proxy
- Rate limiting on `/api`
- Security headers, including a content security policy that allows audio from `cdn.islamic.network`
- A username and password for MongoDB. The included Docker setup has none, so keep it off public networks.

## Outside services

The server contacts `api.alquran.cloud` for text. Listeners' browsers load audio straight from `cdn.islamic.network`, so that service can see their IP address and which verses they play.
