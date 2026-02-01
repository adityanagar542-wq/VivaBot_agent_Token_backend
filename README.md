# VivaBotAI - Ephemeral Token Service

This small service issues ephemeral tokens for the voice API.

## Production checklist ✅

- Set required env variables (see `.env.example`): `GEMINI_API_KEY`, `SERVICE_API_KEY`, `ALLOWED_ORIGINS`.
- Use a process manager (PM2, systemd) or containerize with Docker.
- Run `npm run start` or `pm2 start server.js`.
- Ensure HTTPS is terminated at the proxy/load balancer and `trust proxy` is enabled.
- Configure logs shipping (winston -> external logging service) for production observability.

## Local dev

1. Copy `.env.example` to `.env` and fill values.
2. npm install
3. npm run dev

## Security notes

- Keep `GEMINI_API_KEY` secret.
- Protect `/api/voice/generate-token` by `SERVICE_API_KEY` header (`x-service-key`) or via network restrictions.
- Restrict CORS via `ALLOWED_ORIGINS`.

