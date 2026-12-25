export async function POST(req) {
  try {
    const incoming = await req.formData();
    const file = incoming.get("file");
    if (!file) return new Response("No file", { status: 400 });

    const fd = new FormData();
    fd.append("reqtype", "fileupload");
    fd.append("time", "72h");
    fd.append("fileToUpload", file);

    const r = await fetch("https://litterbox.catbox.moe/resources/internals/api.php", {
      method: "POST",
      body: fd,
    });
    const url = (await r.text()).trim();
    if (!url.startsWith("http")) return new Response("Upload error: " + url, { status: 502 });
    return new Response(url);
  } catch (e) {
    return new Response("Upload crash: " + e.message, { status: 500 });
  }
}
