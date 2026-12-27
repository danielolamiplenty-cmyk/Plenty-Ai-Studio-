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
      fd.append("prompt", prompt + ". Identity lock: the result must clearly resemble the exact same person in the reference photo, same face shape, eyes, nose, lips, eyebrows, skin tone, age, hairstyle and hairline, same head size and camera distance. Do not beautify, do not slim the face, do not change ethnicity, do not add earrings or jewelry unless asked. Change only what was requested, keep everything else unchanged");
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

    if (/trumpet/i.test(prompt)) {
      prompt += ", one real brass trumpet held correctly, trumpet perfectly horizontal and parallel to the floor, mouthpiece touching the lips, large round bell facing forward, exactly three valves on top, right hand fingers pressing the three valves from above, left hand wrapped around the valve casing, correct instrument anatomy, no extra mouthpiece, no floating parts, no deformed hands";
    }
    prompt += ", candid smartphone photo, soft natural window light, balanced exposure, muted natural colors, not oversaturated, natural skin texture, deep focus, sharp detailed background, realistic proportions";
        const zu = "https://gen.pollinations.ai/image/" + encodeURIComponent(prompt) + "?model=gptimage&quality=high&width=832&height=1216&seed=" + Math.floor(Math.random()*999999);
    const zr = await fetch(zu, { headers: { Authorization: "Bearer " + key } });
    if (zr.ok && (zr.headers.get("content-type") || "").includes("image")) return new Response(await zr.blob(), { headers: { "Content-Type": "image/jpeg" } });

    const account = process.env.CF_ACCOUNT_ID;
    const token = process.env.CF_API_TOKEN;
    if (account && token) {
      const fd = new FormData();
      fd.append("prompt", prompt);
      fd.append("width", "832");
      fd.append("height", "1216");
      fd.append("steps", "20");
      fd.append("guidance", "3.5");
      const r = await fetch(
        "https://api.cloudflare.com/client/v4/accounts/" + account + "/ai/run/@cf/black-forest-labs/flux-2-dev",
        { method: "POST", headers: { Authorization: "Bearer " + token }, body: fd }
      );
      const ct = r.headers.get("content-type") || "";
      if (r.ok && ct.includes("image")) {
        return new Response(await r.blob(), { headers: { "Content-Type": ct } });
      }
      const data = await r.json().catch(() => null);
      const b64 = data?.result?.image;
      if (r.ok && b64) {
        return new Response(Buffer.from(b64, "base64"), { headers: { "Content-Type": "image/jpeg" } });
      }
    }

    const url = "https://gen.pollinations.ai/image/" + encodeURIComponent(prompt) +
      "?model=klein&width=832&height=1216&seed=" + Math.floor(Math.random() * 999999);
    const r2 = await fetch(url, { headers: { Authorization: "Bearer " + key } });
    if (!r2.ok) return new Response("Klein failed " + r2.status, { status: 502 });
    return new Response(await r2.blob(), {
      headers: { "Content-Type": r2.headers.get("content-type") || "image/jpeg" }
    });
  } catch (e) {
    return new Response("Crash: " + e.message, { status: 500 });
  }
}
