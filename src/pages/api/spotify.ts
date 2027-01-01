import type { APIRoute } from "astro";

export const prerender = false;

const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
};

function reply(track: unknown, status = 200) {
    return new Response(JSON.stringify({ track }), { status, headers });
}

export const GET: APIRoute = async () => {
    const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN } = process.env;
    if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) {
        return reply(null);
    }

    try {
        const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: {
                Authorization: `Basic ${Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString("base64")}`,
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
                grant_type: "refresh_token",
                refresh_token: SPOTIFY_REFRESH_TOKEN,
            }),
            signal: AbortSignal.timeout(8000),
        });
        if (!tokenResponse.ok) return reply(null, 502);
        const { access_token } = await tokenResponse.json();
        if (!access_token) return reply(null, 502);

        const response = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
            headers: { Authorization: `Bearer ${access_token}` },
            signal: AbortSignal.timeout(8000),
        });
        if (response.status === 204) return reply(null);
        if (!response.ok) return reply(null, 502);

        const data = await response.json();
        if (!data.is_playing || data.currently_playing_type !== "track" || !data.item?.external_urls?.spotify) {
            return reply(null);
        }
        const track = data.item;
        return reply({
            name: track.name,
            artists: track.artists.map((artist: { name: string }) => artist.name).join(", "),
            url: track.external_urls.spotify,
            artwork: track.album?.images?.[0]?.url ?? null,
        });
    } catch {
        return reply(null, 502);
    }
};
