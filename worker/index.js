// Runs in front of the static export (see wrangler.jsonc).
// Sends www.tianahorn.com to the bare domain, keeping the path and query,
// and serves everything else from the built `out/` assets.
export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname === "www.tianahorn.com") {
      url.hostname = "tianahorn.com"
      return Response.redirect(url.toString(), 301)
    }
    return env.ASSETS.fetch(request)
  },
}
