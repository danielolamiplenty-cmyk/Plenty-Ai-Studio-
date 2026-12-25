export async function GET(req) {
  const u = new URL(req.url).searchParams;
  const prompt = u.get("prompt") || "a red car";
  const seed = u.get("seed") || "42";
  const image = u.get("image");
  const raw = String(u.get("model") || "pro").toLowerCase();

  const round32 = (n) => Math.max(256, Math.round(n / 32) * 32);
  const width = round32(Number(u.get("width") || 704));
  const height = round32(Number(u.get("height") || 1280));

  const chains = {
    pro: ["black-forest-labs/flux.1.1-pro", "tongyi-mai/z-image-turbo"],
    gptimage: ["black-forest-labs/flux.1.1-pro", "tongyi-mai/z-image-turbo"],
    chatgpt: ["black-forest-labs/flux.1.1-pro", "tongyi-mai/z-image-turbo"],
    argon: ["tongyi-mai/z-image-turbo", "black-forest-labs/flux.1-schnell"],
    flux: ["tongyi-mai/z-image-turbo", "black-forest-labs/flux.1-schnell"],
    nanobanana: ["tongyi-mai/z-image-turbo", "black-forest-labs/flux.1-schnell"],
    gemini: ["tongyi-mai/z-image-turbo", "black-forest-labs/flux.1-schnell"],
    carbon: ["black-forest-labs/flux.1-schnell"],
    turbo: ["black-forest-labs/flux.1-schnell"],
    kontext: ["black-forest-labs/flux.1-kontext-pro"],
  };
  const models = chains[raw] || [raw];

  const key = process.env.POLLINATIONS_KEY || process.env.POLLINATIONS_API_KEY;
  if (!key) return new Response("ERROR: No API key found", { status: 500 });

  const errors = [];
  for (const model of models) {
    let url = "https://gen.pollinations.ai/image/" + encodeURIComponent(prompt)
      + "?model=" + encodeURIComponent(model)
      + "&width=" + width + "&height=" + height;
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
