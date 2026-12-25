"use client";
import { useState } from "react";

const STYLES = [
  {name:"🍎 TikTok Story", add:", full body character with arms and legs, cute face, 3D Pixar animation style, standing, expressive, vertical 9:16, ultra detailed"},
  {name:"🎬 Cinematic", add:", ultra realistic, cinematic film, dramatic lighting, emotional story scene, vertical 9:16"},
  {name:"📸 Realistic", add:", photorealistic, real photo, 8k, natural skin, vertical 9:16"},
  {name:"🌸 Anime", add:", anime style, studio ghibli, vibrant, vertical 9:16"},
  {name:"🧸 3D Cartoon", add:", 3D cartoon render, Pixar style, cute, colorful, vertical 9:16"},
  {name:"👑 Luxury", add:", luxury, gold, rich, elegant, ultra detailed, vertical 9:16"},
  {name:"📖 Bible Film", add:", ancient Bible times, realistic cinematic film, robes, desert, dramatic light, vertical 9:16"},
  {name:"🌍 African Village", add:", African village, realistic, colorful clothes, red earth, huts, cinematic, vertical 9:16"},
  {name:"🎥 Nollywood", add:", Nigerian Nollywood movie scene, realistic, dramatic expression, Lagos, vertical 9:16"},
  {name:"😢 Sad Story", add:", emotional sad story, crying, tears, dramatic, cinematic realistic, vertical 9:16"},
  {name:"😂 Funny Meme", add:", funny meme, exaggerated face, comedy, cartoon, vertical 9:16"},
  {name:"👶 Cute Baby", add:", cute baby, big eyes, adorable, soft light, 3D cartoon, vertical 9:16"},
  {name:"🐶 Animal Story", add:", cute animal full body with clothes, standing like human, 3D Pixar, expressive, vertical 9:16"},
  {name:"🦸 Superhero", add:", superhero, cape, powerful pose, comic movie, dramatic, vertical 9:16"},
  {name:"👻 Horror", add:", horror, dark, scary, creepy atmosphere, cinematic, vertical 9:16"},
  {name:"💍 Wedding", add:", beautiful wedding, elegant dress, romantic, luxury decoration, realistic, vertical 9:16"},
  {name:"👗 Fashion", add:", fashion model, stylish outfit, studio photo, elegant pose, vertical 9:16"},
  {name:"🍔 Food", add:", delicious food photography, steam, restaurant style, ultra detailed, vertical 9:16"},
  {name:"🤖 Cyberpunk", add:", cyberpunk, neon lights, futuristic city, sci-fi, vertical 9:16"},
  {name:"🎨 Painting", add:", oil painting, artistic, brush strokes, masterpiece, vertical 9:16"},
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState(STYLES[0]);
  const [type, setType] = useState("image");
  const [seconds, setSeconds] = useState(5);
  const [credits, setCredits] = useState(200);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const cost = type === "image" ? 2 : seconds * 2;
  const canGenerate = credits >= cost;

  async function generate() {
    if (!canGenerate) return alert("Not enough credits. Upgrade to continue.");
    if (!prompt) return alert("Write a prompt first");
    if (type === "video") return alert("Video coming next. Try Image now.");
    setLoading(true); setError(""); setResult("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt + style.add })
      });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      setResult(URL.createObjectURL(blob));
      setCredits(credits - cost);
    } catch (e) { setError(e.message); }
    setLoading(false);
  }

  return (
    <div style={{maxWidth:800, margin:'0 auto', padding:20}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h1 style={{fontSize:32}}>Plenty AI Studio</h1>
        <div style={{background:'#1e1e2e', padding:'10px 15px', borderRadius:20}}>⭐ {credits} credits</div>
      </div>
      <p>200 free credits every day. Make TikTok stories, Bible films, anything.</p>
      <div style={{display:'flex', gap:10, margin:'20px 0'}}>
        <button onClick={()=>setType("image")} style={{flex:1, padding:14, borderRadius:15, background:type==="image"?'#a855f7':'#222', color:'white', border:'none'}}>Image - 2 credits</button>
        <button onClick={()=>setType("video")} style={{flex:1, padding:14, borderRadius:15, background:type==="video"?'#a855f7':'#222', color:'white', border:'none'}}>Video</button>
      </div>
      {type==="video" && (
        <div style={{display:'flex', gap:8, flexWrap:'wrap', marginBottom:15}}>
          {[5,10,15,20,30,60].map(s => (
            <button key={s} onClick={()=>setSeconds(s)} style={{padding:'10px 14px', borderRadius:20, background:seconds===s?'#3b82f6':'#222', color:'white', border:'none'}}>{s===60 ? "1 min" : s+"s"} - {s*2} credits</button>
          ))}
        </div>
      )}
      <p style={{marginBottom:8}}>Choose Style:</p>
      <div style={{display:'flex', gap:8, flexWrap:'wrap', marginBottom:15}}>
        {STYLES.map(s => (
          <button key={s.name} onClick={()=>setStyle(s)} style={{padding:'10px 14px', borderRadius:20, background:style.name===s.name?'#a855f7':'#222', color:'white', border:'none'}}>{s.name}</button>
        ))}
      </div>
      <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="a red apple man wearing suit, sad, in a village" style={{width:'100%', height:100, padding:15, borderRadius:15, background:'#16161f', color:'white', border:'1px solid #333', boxSizing:'border-box'}} />
      <button onClick={generate} disabled={loading} style={{width:'100%', padding:16, marginTop:15, borderRadius:15, background:canGenerate?'linear-gradient(90deg,#a855f7,#3b82f6)':'#444', color:'white', border:'none', fontSize:18, fontWeight:'bold'}}>
        {loading ? "Generating... wait" : canGenerate ? `Generate - ${cost} credits` : `Need ${cost} credits - Upgrade`}
      </button>
      <button style={{width:'100%', padding:14, marginTop:10, borderRadius:15, background:'#f59e0b', color:'black', border:'none', fontWeight:'bold'}}>👑 Upgrade - Get More Credits</button>
      {error && <p style={{color:'red', marginTop:15, wordBreak:'break-word'}}>{error}</p>}
      {result && (
  <div>
    <img src={result} style={{width:'100%', marginTop:20, borderRadius:15}} />
    <a href={result} download="plenty-ai.png" style={{display:'block', textAlign:'center', padding:16, marginTop:12, borderRadius:15, background:'#22c55e', color:'white', fontWeight:'bold', textDecoration:'none'}}>⬇ Download Image</a>
  </div>
)}
</div>
  )
}
