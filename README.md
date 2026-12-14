# Row Anchor Check

Compare two list restoration strategies when prepending 12 synthetic messages and removing a temporary loading row. The raw scroll offset stays at zero and the viewport jumps to Message 89; the stable strategy preserves Message 101 at a 38px viewport inset. Click Reset or scroll to compare behavior from another offset.

## Development

Requires Node.js 22.18+ and npm. Run `npm ci`, then `npm run build` and `npm run preview`; open the loopback address printed by Vite. To test, run `npx playwright install chromium` and `npm test` after building. You can set `CHROMIUM_PATH` to an existing Chromium binary. The standalone preview HTML also works offline.

The fixture uses predetermined mixed row heights and disables native scroll anchoring. It illustrates an application-level strategy, not an upstream TanStack Virtual regression. For unknown heights use measured row sizes and handle changes above the viewport; if the saved ID is deleted, choose a product-specific fallback. No real API, messages, credentials, or deployment.
