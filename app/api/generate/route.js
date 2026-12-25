export async function POST(req) {
  const { prompt, model } = await req.json();
  if (!prompt) return new Response("Missing prompt", { status: 400 });

  const key = process.env.POLLINATIONS_KEY || process.env.POLLINATIONS_API_KEY;
  const seed = Date.now();
  const map = {
  chatgpt: "gptimage",
  "gpt-image": "gptimage",
  gptimage: "gptimage",
  carbon: "flux",
  argon: "turbo",
  gemini: "nanobanana",
  nanobanana: "nanobanana",
  flux: "flux",
  turbo: "turbo",
};
const keyName = String(model || "").toLowerCase();
const m = map[keyName] || Object.entries(map).find(([k]) => keyName.includes(k))?.[1] || "flux";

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
