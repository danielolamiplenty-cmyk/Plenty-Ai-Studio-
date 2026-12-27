export const runtime = "nodejs";
export const maxDuration = 60;
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    let prompt = searchParams.get("prompt") || "a trumpet";
    const image = searchParams.get("image") || "";
    const key = process.env.POLLINATIONS_KEY;

    if (image) {
      const src = await fetch(image, { headers: { Authorization: "Bearer " + key } });
      if (!src.ok) return new Response("Fetch photo failed: " + src.status, { status: 502 });
      const blob = await src.blob();
      const fd = new FormData();
      fd.append("image", blob, "photo.jpg");
      fd.append("prompt", prompt + ", preserve the exact same person, same face, same skin tone, same hairstyle, same clothes, same pose, same camera distance and framing, do not zoom, do not crop, upright portrait, natural head proportions, do not stretch face, no earrings, no jewelry, no added accessories");
      fd.append("model", "klein");
      fd.append("size", "768x1024");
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

    const account = process.env.CF_ACCOUNT_ID;
    const token = process.env.CF_API_TOKEN;
    if (!account || !token) return new Response("Cloudflare keys missing", { status: 500 });

    if (/trumpet/i.test(prompt)) {
      prompt += ", one real brass trumpet held correctly, trumpet perfectly horizontal and parallel to the floor, mouthpiece touching the lips, large round bell facing forward, exactly three valves on top, right hand fingers pressing the three valves from above, left hand wrapped around the valve casing, correct instrument anatomy, no extra mouthpiece, no floating parts, no deformed hands";
    }
    prompt += ", photorealistic, natural skin, sharp focus, realistic proportions, detailed background, documentary photo";

    const fd = new FormData();
    fd.append("prompt", prompt);
    fd.append("width", "832");
    fd.append("height", "1216");
    fd.append("steps", "25");

    let r = await fetch(
      "https://api.cloudflare.com/client/v4/accounts/" + account + "/ai/run/@cf/black-forest-labs/flux-2-dev",
      {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
        body: fd
      }
    );

    let ct = r.headers.get("content-type") || "";
    if (r.ok && ct.includes("image")) {
      return new Response(await r.blob(), { headers: { "Content-Type": ct } });
    }
    if (r.ok) {
      const data = await r.json().catch(() => null);
      const b64 = data?.result?.image;
      if (b64) return new Response(Buffer.from(b64, "base64"), { headers: { "Content-Type": "image/jpeg" } });
    }

    const fd2 = new FormData();
    fd2.append("prompt", prompt);
    fd2.append("width", "768");
    fd2.append("height", "1024");
    r = await fetch(
      "https://api.cloudflare.com/client/v4/accounts/" + account + "/ai/run/@cf/black-forest-labs/flux-2-klein-4b",
      {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
        body: fd2
      }
    );
    ct = r.headers.get("content-type") || "";
    if (ct.includes("image")) {
      return new Response(await r.blob(), { headers: { "Content-Type": ct } });
    }
    const data = await r.json().catch(() => null);
    const b64 = data?.result?.image;
    if (!r.ok || !b64) {
      return new Response("Cloudflare failed " + r.status + ": " + JSON.stringify(data).slice(0, 300), { status: 502 });
    }
    return new Response(Buffer.from(b64, "base64"), { headers: { "Content-Type": "image/jpeg" } });
  } catch (e) {
    return new Response("Crash: " + e.message, { status: 500 });
  }
}
