export async function GET(req) {
  const u = new URL(req.url).searchParams;
  const prompt = u.get("prompt") || "a red car";
  const width = Number(u.get("width") || 720);
  const height = Number(u.get("height") || 1280);
  const seed = u.get("seed") || "42";
  const image = u.get("image");
  const raw = String(u.get("model") || "flux").toLowerCase();

  const chains = {
    gptimage: ["openai/gpt-image-1.5", "openai/gpt-image-1-mini"],
    chatgpt: ["openai/gpt-image-1.5", "openai/gpt-image-1-mini"],
    nanobanana: ["google/gemini-2.5-flash-image", "google/gemini-nano-banana-2.1"],
    gemini: ["google/gemini-2.5-flash-image", "google/gemini-nano-banana-2.1"],
    kontext: ["black-forest-labs/flux.1-kontext-pro", "google/gemini-2.5-flash-image"],
    turbo: ["black-forest-labs/flux.1-schnell"],
    carbon: ["black-forest-labs/flux.1-schnell"],
    flux: ["tongyi-mai/z-image-turbo", "black-forest-labs/flux.1-schnell"],
    argon: ["tongyi-mai/z-image-turbo", "black-forest-labs/flux.1-schnell"],
  };
  const models = chains[raw] || [raw];

  const key = process.env.POLLINATIONS_KEY || process.env.POLLINATIONS_API_KEY;
  if (!key) return new Response("ERROR: No API key found", { status: 500 });

  const errors = [];
  for (const model of models) {
    let w = width, h = height;
    if (model.includes("gpt-image")) {
      if (height > width) { w = 1024; h = 1536; }
      else if (width > height) { w = 1536; h = 1024; }
      else { w = 1024; h = 1024; }
    }
    let url = "https://gen.pollinations.ai/image/" + encodeURIComponent(prompt)
      + "?model=" + encodeURIComponent(model)
      + "&width=" + w + "&height=" + h;
    if (model.includes("schnell") || model.includes("z-image")) url += "&seed=" + seed;
    if (image) url += "&image=" + encodeURIComponent(image);

    try {
      const res = await fetch(url, { headers: { Authorization: "Bearer " + key } });
      if (res.ok) {
        return new Response(await res.arrayBuffer(), {
          headers: { "Content-Type": res.headers.get("content-type") || "image/jpeg" }
        });
      }
      errors.push(model + " " + res.status + ": " + (await res.text()).slice(0, 500));
    } catch (e) {
      errors.push(model + " crash: " + e.message);
    }
  }
  return new Response("POLLINATIONS ERROR\n" + errors.join("\n\n"), { status: 502 });
}
