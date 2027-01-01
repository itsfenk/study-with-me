# Study Room
Pomodoro timer, sounds, streaks, leaderboard and live study rooms.

## Deploy
1. Push to GitHub, then import the repo in Vercel (framework: Other).
2. Vercel > Storage: connect Upstash Redis.
3. Redeploy.

Never commit `.env` files or Redis tokens.

## Code layout
- `index.html` markup only
- `js/` one file per feature, loaded in order; `js/hooks.js` lets features extend core functions with `before()` / `after()`
- `css/` styles, loaded in order (later files override earlier ones)
- `api/board.js` backend

Adding a JS or CSS file: add its tag in `index.html`, add it to `SHELL` in `sw.js`, and bump `VER`.

## Tests
`node tests/api.test.js` (uses an in-memory fake Redis)

## Lost recovery code
Set `SR_ADMIN_KEY` (16+ random characters) in Vercel > Environment Variables and redeploy. After you have checked who is asking:

    curl -X POST https://YOUR-SITE/api/board -H "Content-Type: application/json" -d '{"action":"reset-code","name":"USER NAME","adminKey":"YOUR KEY"}'

Send the returned code to that user only. Their old code stops working.
