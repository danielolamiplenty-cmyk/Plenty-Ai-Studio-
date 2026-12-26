export async function POST(req) {
  try {
    const incoming = await req.formData();
    const file = incoming.get("file");
    if (!file) return new Response("No file", { status: 400 });
    const fd = new FormData();
    fd.append("file", file, "photo.jpg");
    const r = await fetch("https://media.pollinations.ai/upload", {
      method: "POST",
      headers: { Authorization: "Bearer " + process.env.POLLINATIONS_KEY },
      body: fd
    });
    const text = await r.text();
    if (!r.ok) return new Response("Upload failed " + r.status + ": " + text.slice(0, 200), { status: 502 });
    return new Response(JSON.parse(text).url);
  } catch (e) {
    return new Response("Upload crash: " + e.message, { status: 500 });
  }
}
