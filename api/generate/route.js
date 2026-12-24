export async function POST(req) {
  const { prompt } = await req.json();
  const full = prompt + ", ultra realistic, cinematic Bible film, vertical";
  const url = "https://gen.pollinations.ai/image/" + encodeURIComponent(full) + "?model=flux&width=720&height=1280&seed=" + Math.floor(Math.random()*1000000);
  const res = await fetch(url, {
    headers: { Authorization: "Bearer " + process.env.POLLINATIONS_KEY }
  });
  if (!res.ok) {
    const text = await res.text();
    return new Response(text, { status: res.status });
  }
  const blob = await res.blob();
  return new Response(blob, { headers: { "Content-Type": blob.type || "image/jpeg" } });
}
