export async function GET(req) {
  const u = new URL(req.url).searchParams;
    
const prompt = u.get("prompt");
    
const model = u.get("model")
    
  const allowed = { gptimage: "gptimage", nanobanana: "nanobanana", flux: "flux" };
  const m = allowed[model] || "gptimage";
  const url = "https://gen.pollinations.ai/image/" + encodeURIComponent(prompt) + "?model=" + m + "&width=720&height=1280&nologo=true&seed=" + Date.now();
  const res = await fetch(url, {
    headers: { Authorization: "Bearer " + process.env.POLLINATIONS_KEY }
  });
  if (!res.ok) {
    const text = await res.text();
    return new Response(text, { status: res.status });
  }
  const blob = await res.blob();
  return new Response(blob, { headers: { "Content-Type": blob.type || "image/jpeg" } });
}
