export async function GET(req) {
  const u = new URL(req.url).searchParams;
  const prompt = u.get("prompt") || "a red car";
  const width = u.get("width") || "720";
  const height = u.get("height") || "1280";
  const seed = u.get("seed") || String(Date.now());
  const image = u.get("image");

  const map = { turbo:"flux", flux:"zimage", chatgpt:"gptimage", carbon:"flux", argon:"zimage", gemini:"nanobanana" };
  const raw = String(u.get("model") || "flux").toLowerCase();
  const model = map[raw] || raw;

  const key = process.env.POLLINATIONS_KEY || process.env.POLLINATIONS_API_KEY;
  if (!key) return new Response("ERROR: No API key found", { status: 200, headers: { "Content-Type": "text/plain" } });

  let url = "https://gen.pollinations.ai/image/" + encodeURIComponent(prompt)
    + "?model=" + encodeURIComponent(model)
    + "&width=" + width + "&height=" + height
    + "&seed=" + seed + "&nologo=true";
  if (image) url += "&image=" + encodeURIComponent(image);

  try {
     let res = await fetch(url, { headers: { Authorization: "Bearer " + key } });
    if (!res.ok && model !== "flux") { url = url.replace("model=" + encodeURIComponent(model), "model=flux"); res = await fetch(url, { headers: { Authorization: "Bearer " + key } }); }
                           if (!res.ok) return new Response("POLLINATIONS ERROR " + res.status + ": " + await res.text(), { status: 200, headers: { "Content-Type": "text/plain" } });
    return new Response(await res.arrayBuffer(), {
      headers: { "Content-Type": res.headers.get("content-type") || "image/jpeg" }
    });
  } catch (e) {
    return new Response("CRASH: " + e.message, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
}
