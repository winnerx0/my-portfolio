This is an [Astro](https://astro.build) portfolio site.

## Getting Started

First, run the development server:

```bash
bun dev
```

Open [http://localhost:4321](http://localhost:4321) with your browser to see the result.

You can start editing the page by modifying `src/pages/index.astro`. The page auto-updates as you edit the file.

Run `bun run build` to create a production build in `dist/`, then use `bun run preview` to test it locally.

## Spotify currently listening

The page polls `/api/spotify` every 30 seconds. The endpoint refreshes a
Spotify access token server-side and reads the current playback state. When
playback is inactive or unavailable, the card shows its fallback state.

Create an app in the Spotify Developer Dashboard and obtain a user refresh
token through the Authorization Code flow with the
`user-read-currently-playing` scope. Add these variables to your Vercel project
environment settings (or a local ignored `.env` file):

```env
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
SPOTIFY_REFRESH_TOKEN=
```

Keep the secret and refresh token private. Redeploy after setting the variables.
The Spotify app must allow the account used to authorize the token.
