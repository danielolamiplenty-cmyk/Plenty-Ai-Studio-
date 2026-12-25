export async function POST(req) {
  const { prompt, model } = await req.json();
  if (!prompt) return new Response("Missing prompt", { status: 400 });

  const key = process.env.POLLINATIONS_KEY || process.env.POLLINATIONS_API_KEY;
  const seed = Date.now();
  const m = model || "flux";

  const url = "https://gen.pollinations.ai/image/" + encodeURIComponent(prompt) + "?model=" + m + "&width=720&height=1280&seed=" + seed;

  const res = await fetch(url, {
    headers: { Authorization: "Bearer " + key }
  });

  if (!res.ok) {
    const text = await res.text();
    return new Response(text, { status: res.status });
  }

  const buffer = await res.arrayBuffer();
  return new Response(buffer, {
    headers: { "Content-Type": "image/jpeg" }
  });
}
