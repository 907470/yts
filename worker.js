// Cloudflare Worker: relays movie info to the site and removes torrent data.
const API = "https://movies-api.accel.li/api/v2/";
const SITE = "https://907470.github.io";
const ALLOWED = ["list_movies.json", "movie_details.json", "movie_suggestions.json"];

export default {
  async fetch(request) {
    const { pathname, search } = new URL(request.url);
    const endpoint = pathname.slice(1);
    const headers = { "Access-Control-Allow-Origin": SITE };
    if (request.method !== "GET" || !ALLOWED.includes(endpoint))
      return new Response("Not found", { status: 404, headers });
    try {
      const res = await fetch(API + endpoint + search);
      const text = await res.text();
      const json = JSON.parse(text, (key, value) =>
        key === "torrents" || key === "url" ? undefined : value);
      return Response.json(json, { status: res.status, headers });
    } catch {
      return Response.json({ status: "error", status_message: "Movie API unavailable" },
        { status: 502, headers });
    }
  }
};
