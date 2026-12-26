export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const prompt = searchParams.get("prompt") || "a trumpet";
    const width = searchParams.get("width") || "704";
    const height = searchParams.get("height") || "1280";
    const seed = searchParams.get("seed") || "1";
    const image = searchParams.get("image") || "";
    const wanted = searchParams.get("model") || "pro";

    const models = {
      pro: "flux",
      argon: "flux",
      carbon: "turbo",
      kontext: "kontext",
    };
    const model = image ? "kontext" : (models[wanted] || "flux");

    let url = "https://gen.pollinations.ai/image/" + encodeURIComponent(prompt)
      + "?width=" + width
      + "&height=" + height
      + "&seed=" + seed
      + "&model=" + model
      + "&nologo=true";
    if (image) url += "&image=" + encodeURIComponent(image);

    const r = await fetch(url, { headers: { Authorization: "Bearer " + process.env.POLLINATIONS_KEY } });
    if (!r.ok) return new Response("Generate failed: " + r.status, { status: 502 });
    const blob = await r.blob();
    return new Response(blob, { headers: { "Content-Type": blob.type || "image/jpeg" } });
  } catch (e) {
    return new Response("Generate crash: " + e.message, { status: 500 });
  }
}
