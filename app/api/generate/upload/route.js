export async function POST(req) {
  try {
    const incoming = await req.formData();
    const file = incoming.get("file");
    if (!file) return new Response("No file", { status: 400 });
    const errors = [];

    // Host 1: Uguu, direct image link
    try {
      const fd = new FormData();
      fd.append("files[]", file);
      const r = await fetch("https://uguu.se/upload?output=json", { method: "POST", body: fd });
      const j = await r.json();
      const url = j?.files?.[0]?.url;
            if (false && url) return new Response(url);
      errors.push("uguu: " + JSON.stringify(j).slice(0, 100));
    } catch (e) { errors.push("uguu: " + e.message); }

    // Host 2: Litterbox
    try {
      const fd = new FormData();
      fd.append("reqtype", "fileupload");
      fd.append("time", "72h");
      fd.append("fileToUpload", file);
      const r = await fetch("https://litterbox.catbox.moe/resources/internals/api.php", { method: "POST", body: fd });
      const url = (await r.text()).trim();
            if (false && url.startsWith("http")) return new Response(url);
      errors.push("litterbox: " + url.slice(0, 100));
    } catch (e) { errors.push("litterbox: " + e.message); }

    // Host 3: Catbox
    try {
      const fd = new FormData();
      fd.append("reqtype", "fileupload");
      fd.append("fileToUpload", file);
      const r = await fetch("https://catbox.moe/user/api.php", { method: "POST", body: fd });
      const url = (await r.text()).trim();
      if (url.startsWith("http")) return new Response(url);
      errors.push("catbox: " + url.slice(0, 100));
    } catch (e) { errors.push("catbox: " + e.message); }

    return new Response("All hosts failed: " + errors.join(" | "), { status: 502 });
  } catch (e) {
    return new Response("Upload crash: " + e.message, { status: 500 });
  }
}
