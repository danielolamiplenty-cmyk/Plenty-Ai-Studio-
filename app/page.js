"use client";
import { useState } from "react";

const STYLES = [
  {name:"🍎 TikTok Story", add:", cute 3D fruit character, full body, Pixar style, vibrant"},
  {name:"😢 Sad Story", add:", emotional, crying, cinematic sad mood, village"},
  {name:"🎬 Cinematic", add:", ultra detailed, cinematic lighting, movie scene"},
  {name:"📸 Realistic", add:", photorealistic, ultra detailed, 8k"},
  {name:"🌸 Anime", add:", anime style, vibrant, detailed"},
  {name:"🧸 3D Cartoon", add:", 3D cartoon, Pixar style, cute, vibrant"},
  {name:"👑 Luxury", add:", luxury, gold, royal, elegant"},
  {name:"📖 Bible Film", add:", ancient bible film, cinematic, robes"},
  {name:"🌍 African Village", add:", African village, traditional, warm sunlight"},
  {name:"🎭 Nollywood", add:", Nigerian Nollywood movie scene, dramatic"},
  {name:"😂 Funny Meme", add:", funny meme, exaggerated expression"},
  {name:"👶 Cute Baby", add:", cute baby, adorable, soft light"},
  {name:"🐶 Animal Story", add:", cute animal character, 3D cartoon story"},
  {name:"🦸 Superhero", add:", superhero, dramatic pose, cinematic"},
  {name:"👻 Horror", add:", horror, dark, scary, fog"},
  {name:"💍 Wedding", add:", beautiful wedding, elegant, happy"},
  {name:"👗 Fashion", add:", fashion model, stylish, studio light"},
  {name:"🍔 Food", add:", delicious food photography, detailed"},
  {name:"🤖 Cyberpunk", add:", cyberpunk, neon lights, futuristic"},
  {name:"🎨 Painting", add:", oil painting, artistic, detailed"},
];
const MODELS = [
  {name:"ChatGPT", sub:"GPT-Image 1", icon:"◎", api:"flux", add:", ultra detailed, professional, photorealistic"},
  {name:"Carbon", sub:"Carbon X • 4K", icon:"⬡", api:"turbo", add:", 4K detail, sharp, cinematic"},
  {name:"Argon", sub:"Argon V2 • Artistic", icon:"A", api:"flux", add:", artistic, vibrant colors, creative"},
  {name:"Gemini", sub:"Gemini 2.0 • Fast", icon:"◆", api:"turbo", add:", fast, creative, detailed, colorful"},
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState(STYLES[0]);
  const [model, setModel] = useState(MODELS[0]);
  const [ratio, setRatio] = useState("9:16");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [ref, setRef] = useState("");
  const [refName, setRefName] = useState("");
  const [memory, setMemory] = useState(true);
  const [history, setHistory] = useState([]);
  const [credits, setCredits] = useState(1250);

  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setRefName("Uploading...");
    try {
      const fd = new FormData();
      fd.append("reqtype", "fileupload");
      fd.append("fileToUpload", file);
      const r = await fetch("https://catbox.moe/user/api.php", {method:"POST", body:fd});
      const url = (await r.text()).trim();
      if (!url.startsWith("http")) throw new Error();
      setRef(url); setRefName(file.name); setMemory(true);
    } catch { setRefName(""); alert("Upload failed. Try again."); }
  }

  function generate() {
    if (!prompt) return alert("Write your prompt first");
    setLoading(true); setCredits(c => c - 12);
    const sizes = {"9:16":[720,1280], "16:9":[1280,720], "1:1":[1024,1024], "4:5":[864,1080]};
    const [w,h] = sizes[ratio];
    const seed = Math.floor(Math.random() * 999999);
    let url;
    if (memory && ref) {
      const edit = "Keep exact same character, same face, same clothes, same style from reference image. Only change this: " + prompt + style.add + model.add;
      url = "https://image.pollinations.ai/prompt/" + encodeURIComponent(edit) + "?width="+w+"&height="+h+"&seed="+seed+"&model=kontext&image="+encodeURIComponent(ref)+"&nologo=true";
    } else {
      const full = prompt + style.add + model.add + ", high quality, detailed";
      url = "https://image.pollinations.ai/prompt/" + encodeURIComponent(full) + "?width="+w+"&height="+h+"&seed="+seed+"&model="+model.api+"&nologo=true";
    }
    const img = new Image();
    img.onload = () => { setResult(url); setHistory([url,...history]); if (memory) {setRef(url); setRefName("Last generated character");} setLoading(false); };
    img.onerror = () => { setLoading(false); alert("Failed. Tap Generate again."); };
    img.src = url;
  }

  return (
    <div className="page">
      <style jsx>{`
        .page{min-height:100vh;background:#06061a;color:#fff;font-family:Arial}
        .top{display:flex;align-items:center;gap:28px;padding:14px 22px;border-bottom:1px solid #1e1e45;background:#080824;position:sticky;top:0;z-index:5}
        .logo{font-size:26px;font-weight:bold}.logo span{color:#38bdf8}
        .nav{color:#cfcfff;font-size:15px}.nav b{color:#a78bfa}
        .upgrade{margin-left:auto;background:#17173d;color:#fff;border:1px solid #44449a;padding:9px 16px;border-radius:10px}
        .layout{display:grid;grid-template-columns:210px 1fr 230px;gap:18px;padding:18px;max-width:1500px;margin:auto}
        .side,.trend{background:#0a0a26;border:1px solid #1e1e45;border-radius:16px;padding:14px;height:fit-content}
        .side div{padding:11px 10px;color:#dedeff}
        .new{background:linear-gradient(90deg,#7c3aed,#2563eb);border-radius:10px;text-align:center;font-weight:bold;color:#fff!important}
        .active{background:#17173d;border-radius:10px}
        .credits{border:1px solid #2b2b5e;border-radius:14px;padding:14px;margin-top:26px}
        h1{font-size:46px;line-height:1.05;margin:8px 0}
        .grad{background:linear-gradient(90deg,#a855f7,#38bdf8);-webkit-background-clip:text;color:transparent}
        .sub{color:#b8b8d9;max-width:560px}
        .box{background:#0d0d2b;border:1px solid #2b2b5e;border-radius:18px;padding:16px;margin-top:18px}
        .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
        .tab{background:linear-gradient(90deg,#7c3aed,#4f46e5);color:#fff;border:none;padding:10px 20px;border-radius:10px;font-weight:bold}
        .tab2{background:transparent;color:#fff;border:none;padding:10px 16px}
        textarea{width:100%;box-sizing:border-box;background:#0a0a24;color:#fff;border:1px solid #23234d;border-radius:14px;padding:16px;font-size:16px;margin-top:14px}
        .grid{display:grid;grid-template-columns:1.1fr .8fr 2fr;gap:14px;margin-top:14px}
        .upload{border:1px dashed #44449a;border-radius:14px;padding:18px;text-align:center;cursor:pointer;background:#0a0a24}
        select{width:100%;background:#0a0a24;color:#fff;border:1px solid #2b2b5e;border-radius:10px;padding:12px;margin-bottom:10px}
        .models{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
        .model{border:1px solid #2b2b5e;border-radius:14px;padding:14px 6px;text-align:center;cursor:pointer;background:#0a0a24}
        .model.on{border-color:#8b5cf6;background:#1b1440}
        .model small{color:#9a9ac7;display:block;margin-top:4px}
        .gen{background:linear-gradient(90deg,#7c3aed,#2563eb);color:#fff;border:none;padding:13px 26px;border-radius:11px;font-weight:bold;font-size:16px;cursor:pointer}
        .trendCard{height:92px;border-radius:12px;margin:12px 0 6px;display:flex;align-items:center;justify-content:center;font-size:38px;cursor:pointer}
        .recent{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:12px}
        .recent img{width:100%;height:190px;object-fit:cover;border-radius:14px;cursor:pointer}
        .empty{height:190px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:44px}
        @media(max-width:1050px){.layout{grid-template-columns:1fr}.side,.trend,.nav{display:none}h1{font-size:36px}.grid{grid-template-columns:1fr}.recent{grid-template-columns:repeat(2,1fr)}}
      `}</style>

      <header className="top">
        <div className="logo">◆ Plenty <span>AI</span></div>
        <div className="nav"><b>Create</b>&nbsp;&nbsp; Explore&nbsp;&nbsp; Models&nbsp;&nbsp; Pricing&nbsp;&nbsp; API</div>
        <button className="upgrade">👑 Upgrade</button>
        <div>👤 <b>Plenty</b><br/><small style={{color:"#9a9ac7"}}>Pro Plan</small></div>
      </header>

      <div className="layout">
        <aside className="side">
          <div className="new">✦ New Creation</div>
          <div className="active">✦ Create</div><div>▦ My Creations</div><div>◎ Explore</div>
          <div>⬡ Models</div><div>☁ Uploads</div><div>◷ History</div><div>♡ Favorites</div>
          <div className="credits">Credits<h2>{credits} <small>/ 5,000</small></h2>
            <div style={{height:6,background:"#22224d",borderRadius:9}}><div style={{width:"35%",height:6,background:"linear-gradient(90deg,#a855f7,#38bdf8)",borderRadius:9}}></div></div>
            <p><small>Pro Plan</small></p><button className="upgrade" style={{margin:0,width:"100%"}}>Manage Plan</button>
          </div>
          <div>⚙ Settings</div><div>? Help & Support</div>
        </aside>

        <main>
          <h1>Create stunning<br/><span className="grad">images & videos</span></h1>
          <p className="sub">Describe your idea, upload a reference, choose a model, and generate professional visuals in seconds.</p>

          <div className="box">
            <div className="row">
              <button className="tab">🖼 Image</button>
              <button className="tab2" onClick={() => alert("Video coming soon")}>▶ Video</button>
              <span style={{marginLeft:"auto",color:"#cfcfff"}}>Model quality: High&nbsp; 🧠 Memory <input type="checkbox" checked={memory} onChange={e=>setMemory(e.target.checked)} /></span>
            </div>

            <textarea rows={4} value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="A mango king wearing gold crown and royal robe, sitting on throne, proud, smiling" />
            <div style={{textAlign:"right",color:"#7777aa"}}>{prompt.length} / 2000</div>

            <div className="grid">
              <label className="upload">☁<br/><b>Upload reference</b><br/><small style={{color:"#9a9ac7"}}>Image or PNG up to 25MB</small>
                {ref && <img src={ref} style={{width:"100%",height:80,objectFit:"cover",borderRadius:10,marginTop:10}} />}
                <input type="file" accept="image/*" onChange={upload} style={{display:"none"}} />
              </label>
              <div>
                <select value={ratio} onChange={e=>setRatio(e.target.value)}><option>9:16</option><option>16:9</option><option>1:1</option><option>4:5</option></select>
                <select value={style.name} onChange={e=>setStyle(STYLES.find(s=>s.name===e.target.value))}>{STYLES.map(s=><option key={s.name}>{s.name}</option>)}</select>
                <select><option>✦ AI Enhance</option><option>Normal</option></select>
              </div>
              <div>
                <b>Select Model</b>
                <div className="models" style={{marginTop:10}}>
                  {MODELS.map(m=>(
                    <div key={m.name} onClick={()=>setModel(m)} className={model.name===m.name?"model on":"model"}>
                      <div style={{fontSize:28}}>{m.icon}</div><b>{m.name}</b><small>{m.sub}</small>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {refName && <p style={{color:"#9a9ac7"}}>Reference: {refName} <button onClick={()=>{setRef("");setRefName("");}}>✕ Remove</button></p>}
            <hr style={{borderColor:"#23234d"}} />
            <div className="row"><small style={{color:"#b8b8d9"}}>Uploads, prompt and model are combined for best results.</small>
              <button className="gen" style={{marginLeft:"auto"}} onClick={generate} disabled={loading}>{loading?"Generating...":"✦ Generate"}</button>
              <span>⚡ 12 credits</span>
            </div>
          </div>

          {result && !loading && (
            <div className="box" style={{textAlign:"center"}}>
              <img src={result} style={{width:"100%",maxWidth:430,borderRadius:16}} />
              <div className="row" style={{justifyContent:"center",marginTop:12}}>
                <a href={result} download target="_blank" className="gen" style={{background:"#16a34a",textDecoration:"none"}}>⬇ Download Image</a>
                <button className="gen" onClick={()=>{setRef(result);setRefName("Last generated character");setMemory(true);window.scrollTo(0,0);}}>🧠 Use as Reference</button>
              </div>
            </div>
          )}

          <h2 style={{marginTop:26}}>Recent Creations</h2>
          <div className="recent">
            {history.length===0 && <>
              <div className="empty" style={{background:"linear-gradient(135deg,#312e81,#0ea5e9)"}}>🏔️</div>
              <div className="empty" style={{background:"linear-gradient(135deg,#111827,#7c3aed)"}}>🏎️</div>
              <div className="empty" style={{background:"linear-gradient(135deg,#831843,#2563eb)"}}>👩🏾</div>
              <div className="empty" style={{background:"linear-gradient(135deg,#1e1b4b,#db2777)"}}>🚀</div>
            </>}
            {history.map((h,i)=><img key={i} src={h} onClick={()=>setResult(h)} />)}
          </div>
        </main>

        <aside className="trend">
          <b>Trending Styles</b>
          <div className="trendCard" style={{background:"linear-gradient(135deg,#451a03,#dc2626)"}} onClick={()=>setStyle(STYLES[2])}>🏔️</div>Cinematic
          <div className="trendCard" style={{background:"linear-gradient(135deg,#831843,#a855f7)"}} onClick={()=>setStyle(STYLES[4])}>🌸</div>Anime
          <div className="trendCard" style={{background:"linear-gradient(135deg,#164e63,#db2777)"}} onClick={()=>setStyle(STYLES[5])}>🧸</div>3D Render
          <div className="trendCard" style={{background:"linear-gradient(135deg,#111827,#7c3aed)"}} onClick={()=>setStyle(STYLES[16])}>👗</div>Fashion
          <div style={{background:"linear-gradient(135deg,#2e1065,#1d4ed8)",borderRadius:14,padding:16,marginTop:20}}>
            <h3>Go Unlimited</h3><p>Generate without limits with Plenty Pro.</p>
            <button style={{width:"100%",padding:12,borderRadius:10,border:"none",fontWeight:"bold"}}>Upgrade Now ›</button>
          </div>
        </aside>
      </div>
    </div>
  );
}
