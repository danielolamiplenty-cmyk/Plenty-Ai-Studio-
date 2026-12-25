export async function POST(req) {
  const { prompt } = await req.json();
  const full = prompt;
  const url = "https://gen.pollinations.ai/image/" + encodeURIComponent(full) + "?model=flux&width=720&height=1280";
  const res = await fetch(url, {
    headers: { Authorization: "Bearer " + process.env.POLLINATIONS_KEY }
  });
  if (!res.ok) {
    const text = await res.text();
    return new Response(text, { status: res.status });
  }
  const buffer = await res.arrayBuffer();
  return new Response(buffer, { headers: { "Content-Type": "image/jpeg" } });
}
