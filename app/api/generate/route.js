export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const prompt = searchParams.get("prompt") || "a trumpet";
    const width = searchParams.get("width") || "1024";
    const height = searchParams.get("height") || "1280";
    const seed = searchParams.get("seed") || "1";
    const image = searchParams.get("image") || "";
    const wanted = searchParams.get("model") || "pro";
    const key = process.env.POLLINATIONS_KEY;
    if (image) {
      const src = await fetch(image, { headers: { Authorization: "Bearer " + key } });
      if (!src.ok) return new Response("Fetch photo failed: " + src.status, { status: 502 });
      const blob = await src.blob();
      const fd = new FormData();
      fd.append("image", blob, "photo.jpg");
      fd.append("prompt", prompt + ", preserve the exact same person, same face, same skin tone, same hairstyle, same clothes, same pose, same camera distance and framing, do not zoom, do not crop, upright portrait, natural head proportions, do not stretch face, no earrings, no jewelry, no added accessories");
      fd.append("model", "klein");
      
                const size = "768x1024";
      fd.append("size", size);
      const r = await fetch("https://gen.pollinations.ai/v1/images/edits", {
        method: "POST",
        headers: { Authorization: "Bearer " + key },
        body: fd
      });
    const ct = r.headers.get("content-type") || "";
    if (!r.ok) return new Response("Edit failed " + r.status, { status: 500 });
    if (ct.includes("image")) return new Response(await r.blob(), { headers: { "Content-Type": ct } });
    const text = await r.text();
    const b64 = JSON.parse(text).data[0].b64_json;
    return new Response(Buffer.from(b64, "base64"), { headers: { "Content-Type": "image/jpeg" } });
    }
    const models = { pro: "gptimage", argon: "flux", carbon: "turbo" };
    const url = "https://gen.pollinations.ai/image/" + encodeURIComponent(prompt)
      + "?width=" + width + "&height=" + height + "&seed=" + seed
      + "&model=" + (models[wanted] || "flux") + "&nologo=true";+ "&model=" + (models[wanted] || "flux") + "&nologo=true&quality=high";
    const r = await fetch(url, { headers: { Authorization: "Bearer " + key } });
    if (!r.ok) return new Response("Generate failed: " + r.status, { status: 502 });
    const blob = await r.blob();
    return new Response(blob, { headers: { "Content-Type": blob.type || "image/jpeg" } });
  } catch (e) {
    return new Response("Crash: " + e.message, { status: 500 });
  }
}
