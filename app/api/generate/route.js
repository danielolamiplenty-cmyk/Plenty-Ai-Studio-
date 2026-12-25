async function generate(prompt, model) {
  try {
    const map = { chatgpt:"gptimage", "gpt-image":"gptimage", gptimage:"gptimage", carbon:"flux", argon:"turbo", gemini:"nanobanana", nanobanana:"nanobanana", flux:"flux", turbo:"turbo" };
    const k = String(model || "").toLowerCase();
    const m = map[k] || Object.entries(map).find(([x]) => k.includes(x))?.[1] || "flux";
    const key = process.env.POLLINATIONS_KEY || process.env.POLLINATIONS_API_KEY;
    if (!key) return new Response("ERROR: No API key found", { status: 200, headers: { "Content-Type": "text/plain" } });

    const url = "https://gen.pollinations.ai/image/" + encodeURIComponent(prompt) + "?model=" + m + "&width=720&height=1280&seed=" + Date.now();
    const res = await fetch(url, { headers: { Authorization: "Bearer " + key } });
    if (!res.ok) return new Response("POLLINATIONS ERROR " + res.status + ": " + await res.text(), { status: 200, headers: { "Content-Type": "text/plain" } });
    return new Response(await res.arrayBuffer(), { headers: { "Content-Type": "image/jpeg" } });
  } catch (e) {
    return new Response("CRASH: " + e.message, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
}

export async function POST(req) {
  const { prompt, model } = await req.json();
  return generate(prompt, model);
}

export async function GET(req) {
  const u = new URL(req.url).searchParams;
  return generate(u.get("prompt") || "a red car", u.get("model") || "carbon");
}
