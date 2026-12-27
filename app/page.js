"use client";
import { useState, useEffect } from "react";

const MODELS = [
  {name:"Plenty Pro", sub:"Best quality", api:"pro"},
  {name:"Argon", sub:"Artistic", api:"argon"},
  {name:"Carbon", sub:"Fastest", api:"carbon"},
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState(MODELS[0]);
  const [ratio, setRatio] = useState("9:16");
  const [loading, setLoading] = useState(false);
  const [chats, setChats] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [sidebar, setSidebar] = useState(false);
  const [view, setView] = useState("chat");
  const [menu, setMenu] = useState(false);
  const [ref, setRef] = useState("");
    const [refUrl, setRefUrl] = useState("");
  const [refName, setRefName] = useState("");
  const [viewer, setViewer] = useState(null);
const [vmenu, setVmenu] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("plenty_chats") || "[]");
      setChats(saved);
      if (saved.length) setActiveId(saved[0].id);
    } catch {}
  }, []);

  function save(list) {
    setChats(list);
    try { localStorage.setItem("plenty_chats", JSON.stringify(list)); } catch {}
  }

  const active = chats.find(c => c.id === activeId);
  const messages = active ? active.messages : [];
  const allImages = chats.flatMap(c => c.messages);

  function newChat() {
    setView("chat"); setSidebar(false); setPrompt(""); setMenu(false);
    if (active && active.messages.length === 0) return;
    const chat = {id: Date.now(), title: "New creation", messages: []};
    save([chat, ...chats]);
    setActiveId(chat.id);
    window.scrollTo(0,0);
  }

  function openChat(id) {
    setActiveId(id); setView("chat"); setSidebar(false);
    window.scrollTo(0,0);
  }
    function deleteChat(id) {
    const list = chats.filter(c => c.id !== id);
    save(list);
    if (activeId === id) { setActiveId(list[0]?.id || null); setView("chat"); }
  }
  function deleteImage(url) {
    save(chats.map(c => ({...c, messages: c.messages.filter(m => m.url !== url)})));
  }
  function connectGemini() {
    const key = prompt("Paste your Gemini API key");
    if (key) { localStorage.setItem("plenty_gemini_key", key.trim()); alert("Gemini connected ✅"); }
  }
    async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
        setRef(URL.createObjectURL(file)); setRefUrl("");
    setRefName("Uploading " + file.name);
    const errors = [];

      
  try {
    const fd = new FormData();
    fd.append("file", file);
    const opt = { method: "POST", body: fd };
    const r = await fetch("/api/generate/upload", opt);
    const url = (await r.text()).trim();
    if (r.ok && url.startsWith("http")) {
      setRefUrl(url); setRefName(file.name); return;
    }
    errors.push("pollinations: " + url.slice(0, 80));
  } catch (e) { errors.push("pollinations: " + e.message); }
    try {
      const fd = new FormData();
      fd.append("files[]", file);
      const r = await fetch("https://uguu.se/upload?output=json", {method:"POST", body:fd});
      const j = await r.json();
      const url = j?.files?.[0]?.url;
            if (url) { setRefUrl(url); setRefName(file.name); return; }
      errors.push("uguu: " + JSON.stringify(j).slice(0,80));
    } catch (e) { errors.push("uguu: " + e.message); }

    // Direct from browser: tmpfiles
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("https://tmpfiles.org/api/v1/upload", {method:"POST", body:fd});
      const j = await r.json();
      const url = j?.data?.url;
            if (url) { setRefUrl(url.replace("tmpfiles.org/", "tmpfiles.org/dl/")); setRefName(file.name); return; }
    } catch (e) { errors.push("tmpfiles: " + e.message); }

    setRefName("");
    alert("Upload failed: " + errors.join(" | "));
  }

  async function generate() {
    const text = prompt.trim();
    if (!text || loading) return;
    setLoading(true); setMenu(false); setView("chat");
        let finalText = text;
    try {
      const r = await fetch("https://text.pollinations.ai/" + encodeURIComponent("Rewrite this as one detailed professional image prompt. Rules for every subject: clear main subject, perfect composition, rule of thirds, subject actively doing the action correctly, correct anatomy hands and fingers, realistic proportions, bright balanced natural light, rich clean colours, shallow depth of field, ultra detailed, photorealistic modern editorial DSLR photo, sharp focus, 8k quality. Choose best camera angle for the subject, medium shot for people unless user asks close-up or full body, never back view unless user asks. Keep the user original idea, location and culture exactly, do not change it to another country or style. No distortion, no extra fingers, no blurry, no cartoon, no watermark, avoid readable text unless user asks. If Lagos or Nigeria church is mentioned, describe a modern Nigerian Pentecostal church hall, never a European cathedral, no stained glass, congregation in colorful Nigerian attire, choir in matching uniform, bright hall with banner and plastic chairs. If a boy in church is mentioned, he is a teenage Nigerian boy in white shirt, blue choir waistcoat and blue tie, close-up three-quarter view, trumpet large in foreground. If a trumpet is mentioned, side profile view, actively playing, mouthpiece pressed to his lips, trumpet held horizontally with both hands, large golden bell pointing to the left. Medium wide shot, full upper body, head fully inside frame with space above it, never cropped, church banner and congregation visible in background. Exactly one trumpet only, exactly one bell on the right side only, small silver mouthpiece at his lips on the left, no bell near his mouth, no double trumpet.  Only return the prompt, no quotes, no explanation: " + text));
          const t = (await r.text()).trim();
      if (r.ok && t.length > 20 && t.length < 900) finalText = t;
        
    } catch(e) {}
    finalText += ", ultra detailed, photorealistic, modern professional editorial photography, perfect composition, sharp focus, bright balanced light, rich clean colours, correct anatomy, no distortion, no extra fingers, no blurry, no watermark";
    let chatId = activeId;
    let list = chats;
    if (!active) {
      const chat = {id: Date.now(), title: text.slice(0,40), messages: []};
      list = [chat, ...chats];
      chatId = chat.id;
      setActiveId(chatId);
    }

    const sizes = {"9:16":[704,1280], "16:9":[1280,704], "1:1":[1024,1024], "4:5":[864,1088]};
    const [w,h] = sizes[ratio];
    const seed = Math.floor(Math.random() * 999999);
    let url;
        if (ref && refUrl) {
      const edit = "Edit this exact photo. Keep the exact same person and identity: same face shape, same eyes, nose, lips and eyebrows, same skin tone, same age, same hairstyle and hairline. Do not beautify, slim, age, or replace the person. Only make this change: " + text;
      url = "/api/generate?prompt=" + encodeURIComponent(edit) + "&width="+w+"&height="+h+"&seed="+seed+"&model=kontext&image="+encodeURIComponent(refUrl);
        } else {
      url = "/api/generate?prompt=" + encodeURIComponent(finalText) + "&width="+w+"&height="+h+"&seed="+seed+"&model="+model.api;    
    }

    const img = new Image();
    img.onload = () => {
      const updated = list.map(c => c.id === chatId ? {
        ...c,
        title: c.messages.length === 0 ? text.slice(0,40) : c.title,
        messages: [...c.messages, {prompt:text, url:url, model:ref ? "Reference Edit" : model.name, date:Date.now()}]
      } : c);
      save(updated);
      setPrompt(""); setLoading(false); setRef(null); setRefUrl(""); setRefName("");
      setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 100);
    };
        img.onerror = () => { setLoading(false); fetch(url).then(r => r.text()).then(t => alert(t.slice(0,200))); };
    img.src = url;
  }

  return (
    <div className="page">
      <style jsx>{`
        *{box-sizing:border-box}
        .page{min-height:100vh;background:#0b0618;color:#fff;font-family:Arial,sans-serif}
        .top{position:fixed;top:0;left:0;right:0;height:58px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;background:rgba(11,6,24,.92);backdrop-filter:blur(10px);z-index:20;border-bottom:1px solid #241547}
        .icon{width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:#fff;font-size:22px}
        .title{font-weight:700;font-size:17px}
        .title span{color:#a78bfa}
        .side{position:fixed;top:0;left:0;bottom:0;width:82%;max-width:320px;background:#150b2e;z-index:40;padding:18px 14px;transform:translateX(-105%);transition:.25s;display:flex;flex-direction:column}
        .side.open{transform:none;box-shadow:20px 0 50px rgba(0,0,0,.5)}
        .logo{font-size:21px;font-weight:800;padding:4px 8px 18px}
        .logo span{color:#a78bfa}
        .nav{width:100%;text-align:left;background:transparent;border:0;color:#fff;padding:13px 10px;border-radius:12px;font-size:16px}
        .nav:active{background:#2a1a55}
        .label{color:#9b8fc7;font-size:12px;letter-spacing:1px;padding:18px 10px 6px}
        .recent{overflow:auto;flex:1}
        .recent div{padding:11px 10px;color:#ddd6fe;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-radius:10px}
        .recent div.on{background:#2a1a55}
        .profile{border-top:1px solid #2a1a55;padding:14px 10px 4px;display:flex;gap:10px;align-items:center}
        .avatar{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#7c3aed,#db2777);display:flex;align-items:center;justify-content:center;font-weight:800}
        .main{padding:78px 16px 170px;max-width:760px;margin:auto}
        .empty{text-align:center;padding-top:18vh}
        .empty h1{font-size:30px;margin:0 0 10px}
        .empty p{color:#b7a9e8;margin:0}
        .msg{margin:0 0 26px}
        .bubble{margin-left:auto;width:fit-content;max-width:85%;background:#2a1a55;padding:11px 15px;border-radius:20px;line-height:1.45}
        .who{color:#a78bfa;font-size:13px;margin:14px 0 8px;font-weight:700}
        .result{width:100%;border-radius:18px;display:block;background:#1b1038}
        .actions{display:flex;gap:10px;margin-top:10px}
        .actions a,.actions button{background:#1e1242;color:#fff;border:1px solid #3b2780;padding:9px 14px;border-radius:20px;text-decoration:none;font-size:14px}
        .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
        .grid img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:14px}
        .bottom{position:fixed;left:0;right:0;bottom:0;padding:10px 12px 16px;background:linear-gradient(transparent,#0b0618 25%);z-index:20}
        .bar{max-width:760px;margin:auto;background:#1c113d;border:1px solid #3b2780;border-radius:28px;padding:7px;display:flex;align-items:flex-end;gap:6px}
        .bar textarea{flex:1;background:transparent;border:0;outline:0;color:#fff;font-size:16px;padding:10px 4px;resize:none;font-family:Arial}
        .plus{width:40px;height:40px;border-radius:50%;border:0;background:#2a1a55;color:#fff;font-size:24px;flex:none}
        .send{width:40px;height:40px;border-radius:50%;border:0;background:#7c3aed;color:#fff;font-size:19px;flex:none}
        .sheet{max-width:760px;margin:0 auto 10px;background:#1c113d;border:1px solid #3b2780;border-radius:20px;padding:14px}
        .sheet h3{margin:4px 0 10px;font-size:14px;color:#b7a9e8}
        .chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
        .chip{background:#2a1a55;color:#fff;border:1px solid #3b2780;border-radius:20px;padding:9px 13px}
        .chip.on{background:#7c3aed;border-color:#7c3aed}
        .refbox{max-width:760px;margin:0 auto 8px;background:#1c113d;border:1px solid #3b2780;border-radius:16px;padding:8px;display:flex;align-items:center;gap:10px}
        .refbox img{width:52px;height:52px;object-fit:cover;border-radius:10px}
        .refload{width:52px;height:52px;border-radius:10px;background:#2a1a55;display:flex;align-items:center;justify-content:center}
        .refbox span{flex:1;color:#c4b5fd;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .refbox button{background:#2a1a55;color:#fff;border:0;width:30px;height:30px;border-radius:50%}
        .loading{text-align:center;color:#c4b5fd;padding:18px}
      `}</style>

      <div className={sidebar ? "side open" : "side"}>
        <div className="logo">Plenty <span>AI</span> Studio</div>
        <button className="nav" onClick={newChat}>✎&nbsp; New creation</button>
        <button className="nav" onClick={() => {setView("library"); setSidebar(false);}}>▦&nbsp; Library</button>
        <button className="nav" onClick={() => {setView("projects"); setSidebar(false);}}>▤&nbsp; Projects</button>
        <button className="nav" onClick={() => {setView("plugins"); setSidebar(false);}}>⬡&nbsp; Plugins</button>
        <div className="label">RECENT</div>
        <div className="recent">
          {chats.filter(c => c.messages.length > 0).map(c => <div key={c.id} className={c.id === activeId ? "on" : ""} onClick={() => openChat(c.id)} style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{overflow:"hidden",textOverflow:"ellipsis"}}>{c.title}</span><button onClick={e => {e.stopPropagation(); deleteChat(c.id);}} style={{background:"transparent",border:0,color:"#ff8fa3",fontSize:16}}>🗑</button></div>)}
        </div>
        <div className="profile">
          <div className="avatar">P</div>
          <div><b>Guest</b><br/><small style={{color:"#9b8fc7"}}>Login coming next</small></div>
        </div>
      </div>

      <header className="top">
        <button className="icon" onClick={() => setSidebar(!sidebar)}>☰</button>
        <div className="title">Plenty <span>AI</span></div>
        <button className="icon" onClick={newChat}>✎</button>
      </header>

      <main className="main">
        {view === "library" && <>
<h2>Library</h2>
{allImages.length === 0 ? <p style={{color:"#b7a9e8"}}>Your creations will appear here.</p> : <div className="grid">{[...allImages].reverse().map((m,i) => <div key={i} style={{position:"relative"}}><img src={m.url} alt={m.prompt} style={{width:"100%"}} /><button onClick={() => deleteImage(m.url)} style={{position:"absolute",top:8,right:8,background:"#000a",border:0,borderRadius:"50%",width:34,height:34}}>🗑</button></div>)}</div>}
</>}
{view === "projects" && <><h2>Projects</h2><p style={{color:"#b7a9e8"}}>Project folders are coming next.</p></>}
{view === "plugins" && <>
<h2>Plugins</h2>
<p style={{color:"#b7a9e8"}}>Connect Plenty AI to your other tools.</p>
{[["✨ Plenty Brain","Auto-improves every prompt before generation","Connected ✓",() => alert("Plenty Brain is ON ✨ It improves every prompt automatically")],["✦ Gemini","Better prompts and image help","Connect",connectGemini],["◉ OpenAI / ChatGPT","Use your OpenAI API key","Connect",() => alert("OpenAI connection next")],["✉ Gmail","Send creations to email","Connect",() => alert("Gmail login next")],["# Slack","Send creations to a channel","Connect",() => alert("Slack connection next")],["🎨 Canva","Open creations in Canva","Coming soon",() => {}]].map(p => <div key={p[0]} style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:"#1c113d",border:"1px solid #2a1a55",borderRadius:16,padding:16,marginBottom:12}}><div><b>{p[0]}</b><br/><small style={{color:"#b7a9e8"}}>{p[1]}</small></div><button onClick={p[3]} style={{background:"#7c3aed",color:"#fff",border:0,borderRadius:20,padding:"9px 16px",fontWeight:700}}>{p[2]}</button></div>)}
</>}
        {view === "chat" && <>
          {messages.length === 0 && !loading &&
            <div className="empty"><h1>What do you want to create?</h1><p>Describe it in your own words.</p></div>}
           {messages.length === 0 && !loading && <div style={{display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center",padding:"0 16px 16px"}}>
{[
["🎺 Trumpet in church","a young Nigerian trumpet player in blue and gold choir uniform playing trumpet inside a bright church, golden light through stained glass windows, joyful worship atmosphere, photorealistic"],
["🎤 Choir singing","a Nigerian choir singing in a modern church, blue waistcoats with gold trim over white shirts, hands raised, warm stage lights, photorealistic, wide shot"],
["🌇 Lagos street","a trumpet player performing on a Lagos street at sunset, colorful Ankara shirt, crowd watching and smiling, golden hour light, photorealistic"],
["🎹 Gospel concert","a gospel concert stage with drums, keyboard, trumpet and singers, purple and gold stage lights, audience hands raised, photorealistic, wide shot"],
["🏠 Practice at home","a young musician practicing trumpet at home by a window, morning sunlight, music sheets on a stand, cozy room, photorealistic portrait"],
["🥁 Marching band","a marching band in blue and white uniforms performing at a Nigerian school celebration, trumpet players in front, sunny day, colorful flags, photorealistic"]
].map(([label,p]) => <button key={label} onClick={() => { setRef(null); setRefUrl(""); setRefName(""); setPrompt(p); }} style={{background:"#1c1830",color:"#fff",border:"1px solid #3a335e",borderRadius:999,padding:"10px 14px",fontSize:14}}>{label}</button>)}
</div>}
          {messages.map((m,i) => (
            <div className="msg" key={i}>
              <div className="bubble">{m.prompt}</div>
              <div className="who">Plenty AI · {m.model}</div>
              <img className="result" src={m.url} alt={m.prompt} onClick={() => { setViewer(m); setVmenu(false); }} style={{cursor:"pointer"}} />
              <div className="actions">
                <a href={m.url} download="plenty-ai.jpg">Download</a>
                <button onClick={() => setPrompt(m.prompt)}>Reuse prompt</button>
              </div>
            </div>
          ))}
          {loading && <div className="loading">Creating your image...</div>}
        </>}
      </main>
{viewer && (
<div style={{position:"fixed",inset:0,background:"#000",zIndex:100,display:"flex",flexDirection:"column"}}>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 14px"}}>
<button onClick={() => setViewer(null)} style={{background:"none",border:0,color:"#fff",fontSize:26}}>✕</button>
<div style={{display:"flex",gap:22,alignItems:"center"}}>
<button onClick={() => { setRef(viewer.url); setRefUrl(window.location.origin + viewer.url); setRefName("Editing this image"); setPrompt(""); setViewer(null); }} style={{background:"none",border:0,color:"#fff",fontSize:22}}>✏️</button>
<a href={viewer.url} download="plenty-ai.jpg" style={{color:"#fff",fontSize:24,textDecoration:"none"}}>⬇️</a>
<button onClick={() => setVmenu(!vmenu)} style={{background:"none",border:0,color:"#fff",fontSize:26}}>⋮</button>
</div>
</div>
{vmenu && (
<div style={{position:"absolute",top:56,right:12,background:"#1c113d",border:"1px solid #3b2780",borderRadius:14,padding:8,zIndex:101}}>
<button onClick={() => { setPrompt(viewer.prompt); setViewer(null); }} style={{display:"block",width:"100%",textAlign:"left",background:"none",border:0,color:"#fff",padding:"10px 14px",fontSize:15}}>Reuse prompt</button>
<button onClick={() => { navigator.clipboard.writeText(viewer.prompt); setVmenu(false); }} style={{display:"block",width:"100%",textAlign:"left",background:"none",border:0,color:"#fff",padding:"10px 14px",fontSize:15}}>Copy prompt</button>
<button onClick={() => { deleteImage(viewer.url); setViewer(null); }} style={{display:"block",width:"100%",textAlign:"left",background:"none",border:0,color:"#ff6b6b",padding:"10px 14px",fontSize:15}}>Delete image</button>
</div>
)}
<img src={viewer.url} alt={viewer.prompt} style={{flex:1,width:"100%",objectFit:"contain",minHeight:0}} />
</div>
)}
      <div className="bottom">
        {menu && <div className="sheet">
          <h3>MODEL</h3>
          <div className="chips">
            {MODELS.map(m => <button key={m.name} className={model.name===m.name ? "chip on" : "chip"} onClick={() => setModel(m)}>{m.name} · {m.sub}</button>)}
          </div>
          <h3>SIZE</h3>
          <div className="chips">
            {["9:16","16:9","1:1","4:5"].map(r => <button key={r} className={ratio===r ? "chip on" : "chip"} onClick={() => setRatio(r)}>{r}</button>)}
          </div>
          <label className="chip" style={{display:"inline-block"}}>
            Add reference photo
            <input type="file" accept="image/*" onChange={upload} style={{display:"none"}} />
          </label>
          {ref && <button className="chip" style={{marginLeft:8}} onClick={() => {setRef(""); setRefName("");}}>Remove reference</button>}
        </div>}
        {refName && <div className="refbox">
          {ref ? <img src={ref} alt="reference" /> : <div className="refload">…</div>}
          <span>{refName}</span>
          <button onClick={() => {setRef(""); setRefName("");}}>✕</button>
        </div>}
        <div className="bar">
          <button className="plus" onClick={() => setMenu(!menu)}>+</button>
          <textarea rows="1" value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Message Plenty AI" />
          <button className="send" onClick={generate}>{loading ? "…" : "↑"}</button>
        </div>
      </div>
    </div>
  );
}
