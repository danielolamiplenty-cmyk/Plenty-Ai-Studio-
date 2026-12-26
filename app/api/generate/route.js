export async function POST(req) {
  try {
    const incoming = await req.formData();
    const file = incoming.get("file");
    if (!file) return new Response("No file", { status: 400 });

    const errors = [];

    // Host 1: Litterbox
    try {
      const fd = new FormData();
      fd.append("reqtype", "fileupload");
      fd.append("time", "72h");
      fd.append("fileToUpload", file);
      const r = await fetch("https://litterbox.catbox.moe/resources/internals/api.php", { method: "POST", body: fd });
      const url = (await r.text()).trim();
      if (url.startsWith("http")) return new Response(url);
      errors.push("litterbox: " + url.slice(0, 120));
    } catch (e) { errors.push("litterbox: " + e.message); }

    // Host 2: tmpfiles
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("https://tmpfiles.org/api/v1/upload", { method: "POST", body: fd });
      const j = await r.json();
      const url = j?.data?.url;
      if (url) return new Response(url.replace("tmpfiles.org/", "tmpfiles.org/dl/"));
      errors.push("tmpfiles: " + JSON.stringify(j).slice(0, 120));
    } catch (e) { errors.push("tmpfiles: " + e.message); }

    // Host 3: 0x0
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("https://0x0.st", {
        method: "POST",
        body: fd,
        headers: { "User-Agent": "PlentyAIStudio/1.0" },
      });
      const url = (await r.text()).trim();
      if (url.startsWith("http")) return new Response(url);
      errors.push("0x0: " + url.slice(0, 120));
    } catch (e) { errors.push("0x0: " + e.message); }

    return new Response("All hosts failed: " + errors.join(" | "), { status: 502 });
  } catch (e) {
    return new Response("Upload crash: " + e.message, { status: 500 });
  }
}
