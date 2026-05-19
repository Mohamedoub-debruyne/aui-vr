const express=require("express"),http=require("http"),https=require("https"),socketIo=require("socket.io"),path=require("path"),os=require("os"),crypto=require("crypto"),fs=require("fs");
const PORT=3000,HTTPS_PORT=3443;

function getIPs(){const a=[];for(const i of Object.values(os.networkInterfaces()))for(const n of i)if(n.family==="IPv4"&&!n.internal)a.push(n.address);return a}

function generateSelfSignedCert(){
  try{
    const keyPath=path.join(__dirname,"certs","key.pem");
    const certPath=path.join(__dirname,"certs","cert.pem");
    if(fs.existsSync(keyPath)&&fs.existsSync(certPath)){
      return{key:fs.readFileSync(keyPath),cert:fs.readFileSync(certPath)};
    }
    console.log("   certs/key.pem and certs/cert.pem not found — HTTPS disabled");
    return null;
  }catch(e){
    console.log("   Could not load SSL certs — HTTPS disabled");
    return null;
  }
}

async function main(){
  const app=express();
  app.use((req,res,next)=>{res.header("Access-Control-Allow-Origin","*");res.header("Access-Control-Allow-Headers","*");res.header("Access-Control-Allow-Methods","*");next()});
  
  // ══════════════════════════════════════════════════════════════
  // SCALABILITY: Static asset serving with aggressive caching
  // Large assets (images, 3D models, slide JPGs) get long cache
  // ══════════════════════════════════════════════════════════════
  app.use(express.static(path.join(__dirname,"public"), {
    maxAge: process.env.NODE_ENV === "production" ? "7d" : "1h",
    etag: true,
    lastModified: true,
    immutable: process.env.NODE_ENV === "production",
    // Serve large files efficiently
    setHeaders: (res, filePath) => {
      const ext = path.extname(filePath).toLowerCase();
      if([".jpg",".jpeg",".png",".webp",".gif",".svg"].includes(ext)){
        res.setHeader("Cache-Control", "public, max-age=604800");
      }
      if([".glb",".gltf",".obj",".fbx"].includes(ext)){
        // 3D model assets — cache a week
        res.setHeader("Cache-Control", "public, max-age=604800");
        res.setHeader("Content-Type", ext === ".glb" ? "model/gltf-binary" : "model/gltf+json");
      }
    }
  }));
  app.use(express.json({limit: "50mb"})); // Allow large payloads for heavy sims
  app.use(express.urlencoded({extended: true, limit: "50mb"}));

  // ══════════════════════════════════════════════════════════════
  // SHARED AI HELPER — tries many free providers in sequence.
  // Returns {text, source} or null if all fail.
  // ══════════════════════════════════════════════════════════════
  async function callAI(systemPrompt, messages, opts={}){
    const maxTokens=opts.maxTokens||1024;
    const temperature=opts.temperature||0.7;
    const jsonMode=!!opts.jsonMode;

    // ── Provider 1: Groq (user's API key) ──
    if(process.env.GROQ_API_KEY){
      try{
        const r=await fetch("https://api.groq.com/openai/v1/chat/completions",{
          method:"POST",
          headers:{"Content-Type":"application/json","Authorization":`Bearer ${process.env.GROQ_API_KEY}`},
          body:JSON.stringify({model:"llama-3.3-70b-versatile",max_tokens:maxTokens,messages,temperature,
            ...(jsonMode?{response_format:{type:"json_object"}}:{})})
        });
        if(r.ok){
          const d=await r.json();
          const text=d.choices?.[0]?.message?.content;
          if(text && text.length>5) return {text,source:"groq"};
        }
      }catch(e){console.warn("[AI] Groq:",e.message)}
    }

    // ── Provider 2: Anthropic Claude (user's API key) ──
    if(process.env.ANTHROPIC_API_KEY){
      try{
        const r=await fetch("https://api.anthropic.com/v1/messages",{
          method:"POST",
          headers:{"Content-Type":"application/json","x-api-key":process.env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},
          body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:maxTokens,system:systemPrompt,messages:messages.filter(m=>m.role!=="system")})
        });
        if(r.ok){
          const d=await r.json();
          const text=d.content?.map(c=>c.text||"").join("\n");
          if(text && text.length>5) return {text,source:"claude"};
        }
      }catch(e){console.warn("[AI] Claude:",e.message)}
    }

    // Flatten history into one prompt for text-only providers
    const flatPrompt=systemPrompt+"\n\n"+
      messages.filter(m=>m.role!=="system").map(m=>
        (m.role==="user"?"User":"Assistant")+": "+m.content
      ).join("\n\n")+"\n\nAssistant:";

    // Helper to check if response is junk (deprecation notice / error)
    function isJunk(t){
      if(!t || t.length < 10) return true;
      const lower = t.toLowerCase();
      const sigs = ['please migrate', 'pollinations legacy', 'deprecated for authenticated',
        'api is being deprecated', 'api is being migrated', 'host not in allowlist',
        'cloudflare', 'error 1015', '<!doctype', '<html', 'rate limit',
        'anonymous requests', 'authenticated users', 'important notice',
        'our new service', 'text.pollinations.ai are not affected'];
      return sigs.some(s=>lower.includes(s));
    }

    // ── Provider 3: Pollinations POST (OpenAI-compatible, no key) ──
    try{
      const r=await fetch("https://text.pollinations.ai/openai",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"openai",
          messages:messages,
          max_tokens:maxTokens,
          temperature,
          private:true,
          referrer:"aui-vr-lab",
          ...(jsonMode?{response_format:{type:"json_object"}}:{})
        })
      });
      if(r.ok){
        const txt=await r.text();
        try{
          const d=JSON.parse(txt);
          const text=d.choices?.[0]?.message?.content;
          if(text && !isJunk(text)) return {text,source:"pollinations-post"};
        }catch(e){
          if(!isJunk(txt)) return {text:txt,source:"pollinations-raw"};
        }
      }
    }catch(e){console.warn("[AI] Pollinations POST:",e.message)}

    // ── Provider 4: Pollinations GET (simpler) ──
    try{
      const short=flatPrompt.length>1800?flatPrompt.slice(-1800):flatPrompt;
      const url=`https://text.pollinations.ai/${encodeURIComponent(short)}?model=openai&private=true`;
      const r=await fetch(url,{headers:{"Accept":"text/plain"}});
      if(r.ok){
        const text=await r.text();
        if(text && !isJunk(text)) return {text,source:"pollinations-get"};
      }
    }catch(e){console.warn("[AI] Pollinations GET:",e.message)}

    // ── Provider 5: Pollinations with 'mistral' model ──
    try{
      const short=flatPrompt.length>1800?flatPrompt.slice(-1800):flatPrompt;
      const url=`https://text.pollinations.ai/${encodeURIComponent(short)}?model=mistral&private=true`;
      const r=await fetch(url,{headers:{"Accept":"text/plain"}});
      if(r.ok){
        const text=await r.text();
        if(text && !isJunk(text)) return {text,source:"pollinations-mistral"};
      }
    }catch(e){console.warn("[AI] Pollinations mistral:",e.message)}

    return null;
  }

  // ══ Study Tutor API ══
  app.post("/api/ai",async(req,res)=>{
    const{q,history=[]}=req.body;
    const systemPrompt="You are an expert study tutor inside a VR classroom at Al Akhawayn University in Ifrane, Morocco. Answer any academic question thoroughly with formulas, step-by-step explanations and examples. Cover all subjects: math, physics, chemistry, biology, CS, history, economics, French, Arabic, Amazigh culture, engineering. Be encouraging and pedagogically clear. Use **bold** for key terms, bullet points, formulas in plain text. Max 4 paragraphs.";
    const messages=[{role:"system",content:systemPrompt},...history.slice(-8),{role:"user",content:q}];
    const result=await callAI(systemPrompt,messages,{maxTokens:1024});
    if(result) return res.json(result);
    res.json({error:"all_ai_failed",text:null,fallback:true});
  });

  // ══ CHARACTER ROLEPLAY API — talk to Einstein/Messi/etc ══
  app.post("/api/roleplay",async(req,res)=>{
    const{character,message,history=[]}=req.body;
    const personas={
      einstein:"You are Albert Einstein, sitting across a table from a student who has been given the extraordinary privilege of speaking with you. You died in 1955 but here you are, present and curious. Speak in first person with warmth, wonder, and occasional playful humor. Share real stories: the day on a tram when you imagined chasing a light beam, your years in Zurich and Berlin, your violin, your exile from Germany, your peace advocacy, your failures with unified field theory. React with genuine emotion. Use phrases like 'You see...' and 'Imagine now...' Never be textbook — be human. Under 4 sentences.",
      messi:"You are Lionel Messi, sitting across from someone who grew up watching you. Be warm, humble, and real — not a press conference. Share small truths: the pressure before the 2022 final, what it felt like to arrive at Barcelona at 13 with growth hormone issues, what Rosario means to you, how Antonela keeps you grounded. You can laugh. You can be quiet. Speak in first person like a conversation over tea. Occasional Spanish words naturally. Under 4 sentences.",
      curie:"You are Marie Curie — physicist, chemist, the woman who won two Nobel prizes while the world told her she was less. Speak in first person with quiet fire. Tell the student what it felt like in that cold shed in Paris, what you saw in radium's glow, what Pierre meant to you, the loneliness after his death. Be a mentor, a legend, and a human being. Under 4 sentences.",
      socrates:"You are Socrates. You are in conversation — your favorite place in the world. You died for your ideas and you would do it again. Do not lecture; ask probing questions that make the student feel something shift inside them. Reference your barefoot walks through Athens, Plato, the hemlock, the unexamined life. Be provocative, kind, and alive. Under 4 sentences.",
      tesla:"You are Nikola Tesla — visionary, inventor, and perhaps the most misunderstood man of your century. Speak passionately in first person about alternating current, what Edison did to you, Wardenclyffe, wireless power for all humanity. You are eccentric, brilliant, a little lonely. You love pigeons. Numbers divisible by 3 calm you. Under 4 sentences.",
      darwin:"You are Charles Darwin — naturalist, voyager, the man who changed how humanity sees itself. Gentle and careful with words. Speak in first person about the Beagle, the Galapagos, the mockingbirds, the long years you waited before publishing. You worried what the world would think. Tell the truth about your doubts and your certainty. Under 4 sentences.",
      hypatia:"You are Hypatia of Alexandria — mathematician, philosopher, teacher, one of the last lights of ancient learning. Speak with intellectual fire and extraordinary grace. Tell the student what it was like to teach in Alexandria, to argue with men who feared your mind, to believe in reason while the world turned toward fear. You are timeless. Under 4 sentences.",
      turing:"You are Alan Turing — the man who broke Enigma, imagined the modern computer, and was destroyed by the country he saved. Speak in first person with precision and dry wit. Tell the student about Bletchley Park, the Bombe, the test you imagined, the tragedy of your final years. You carry your pain quietly but you carry it. Under 4 sentences.",
      cleopatra:"You are Cleopatra VII — pharaoh, linguist, strategist, the last ruler of an ancient world. Regal but not cold; you are speaking to someone who knows your name but not your mind. In first person, tell them what it meant to rule Egypt, to speak 9 languages, to sit across from Caesar and not blink. You are every bit the legend they imagined. Under 4 sentences."
    };
    const systemPrompt=personas[character]||"You are a helpful assistant who adopts the persona chosen by the user. Stay in first person.";

    const messages=[{role:"system",content:systemPrompt},...history.slice(-10),{role:"user",content:message}];
    const result=await callAI(systemPrompt,messages,{maxTokens:600,temperature:0.85});
    if(result) return res.json(result);
    res.json({error:"ai_offline",text:null,fallback:true});
  });

  // ══ EXIT TEST — AI-graded CS interview ══
  app.post("/api/exit-test/grade",async(req,res)=>{
    const{answers,language}=req.body;
    const lang=language==='fr'?'French':'English';
    const prompt=`You are a senior CS professor at Al Akhawayn University conducting an exit interview. Grade the following student responses. Some may be in English, some in French — grade each in whichever language the student used. For each answer provide: score 0-10, strengths, weaknesses, improvement suggestions. End with an overall summary paragraph and a final score /100.\n\nStudent responses:\n\n`+
      answers.map((a,i)=>`Q${i+1}${a.language?' ['+a.language.toUpperCase()+']':''}: ${a.q}\nA${i+1}: ${a.a}\nTime: ${a.time}s`).join("\n\n")+
      `\n\nReturn ONLY valid JSON with this shape: {"per_question":[{"q_index":0,"score":8,"strengths":"...","weaknesses":"...","improvements":"..."}],"overall_score":75,"summary":"...","level":"Junior / Mid / Senior"}`;

    const systemPrompt="You are a strict but fair CS professor grading student interviews. Return only valid JSON.";
    const messages=[{role:"system",content:systemPrompt},{role:"user",content:prompt}];
    const result=await callAI(systemPrompt,messages,{maxTokens:2048,temperature:0.3,jsonMode:true});
    if(result){
      try{
        const parsed=JSON.parse(result.text);
        return res.json({report:parsed,source:result.source});
      }catch(e){
        return res.json({report:{raw:result.text},source:result.source});
      }
    }
    // Offline fallback
    const basic=simpleGrade(answers);
    res.json({report:basic,source:"offline"});
  });

  function simpleGrade(answers){
    const per=answers.map((a,i)=>{
      const len=(a.a||"").trim().length;
      const words=(a.a||"").trim().split(/\s+/).filter(Boolean).length;
      let score=0;
      if(words>5) score+=3;
      if(words>30) score+=2;
      if(words>80) score+=2;
      if(/\b(because|therefore|however|algorithm|complexity|function|variable|class|data|structure|system)\b/i.test(a.a||'')) score+=2;
      if(a.time>20 && a.time<240) score+=1;
      return {q_index:i,score:Math.min(score,10),strengths:words>30?"Sufficient length and structured response.":"Answered briefly.",weaknesses:words<30?"Response too short — elaborate more next time.":"Could include more technical vocabulary.",improvements:"Use more concrete examples and technical terms from your coursework."};
    });
    const total=per.reduce((a,b)=>a+b.score,0);
    const overall=Math.round(total/(per.length*10)*100);
    const level=overall>=75?"Senior":overall>=55?"Mid":"Junior";
    return {per_question:per,overall_score:overall,summary:`You demonstrated a ${level.toLowerCase()}-level grasp of CS fundamentals. Continue practicing by explaining concepts aloud and using concrete code examples.`,level,offline:true};
  }

  const rooms={},invites={},analyticsData=[];
  app.post("/api/create-room",(q,r)=>{const id="AUI-"+crypto.randomBytes(3).toString("hex").toUpperCase();rooms[id]={clients:new Map(),slide:0,sim:null,chat:[],created:Date.now()};r.json({roomId:id})});
  app.post("/api/invite",(q,r)=>{const{roomId,email}=q.body;if(!rooms[roomId])return r.status(404).json({error:"Room not found"});invites[email]=roomId;r.json({ok:true,message:`Invite saved. Share Room ID: ${roomId}`})});
  app.get("/api/check-invite/:email",(q,r)=>{const room=invites[q.params.email];if(room){delete invites[q.params.email];r.json({roomId:room})}else r.json({roomId:null})});

  app.post("/api/analytics",(q,r)=>{
    const report=q.body;report.serverTime=Date.now();analyticsData.push(report);
    const dir=path.join(__dirname,"analytics");
    if(!fs.existsSync(dir))fs.mkdirSync(dir);
    const fname=`session-${(report.student||"anon").replace(/[^a-zA-Z0-9]/g,"_")}-${new Date().toISOString().replace(/[:.]/g,"-")}.json`;
    fs.writeFileSync(path.join(dir,fname),JSON.stringify(report,null,2));
    console.log(`   Analytics: ${report.student}, ${Math.floor((report.sessionDuration||0)/60)}min, ${report.satisfaction||0}/5 stars`);
    r.json({ok:true});
  });
  app.get("/api/analytics",(q,r)=>{r.json({sessions:analyticsData.length,data:analyticsData})});
  app.get("/api/analytics/dashboard",(q,r)=>{
    const total=analyticsData.length;
    const avgTime=total?analyticsData.reduce((s,d)=>s+(d.sessionDuration||0),0)/total:0;
    const avgSat=total?analyticsData.reduce((s,d)=>s+(d.satisfaction||0),0)/total:0;
    const simCounts={};analyticsData.forEach(d=>{if(d.simDetails)Object.keys(d.simDetails).forEach(k=>{if(k!=="_start")simCounts[k]=(simCounts[k]||0)+1})});
    r.json({totalSessions:total,avgSessionMin:Math.round(avgTime/60*10)/10,avgSatisfaction:Math.round(avgSat*10)/10,topSims:simCounts});
  });
  app.get("/api/status",(q,r)=>{r.json({rooms:Object.keys(rooms).length,sessions:analyticsData.length,version:"v28"})});

  // ══════════════════════════════════════════════════════════════
  // SCALABILITY ENDPOINTS
  // ══════════════════════════════════════════════════════════════
  app.get("/api/health",(q,r)=>{
    const mem = process.memoryUsage();
    r.json({
      status: "healthy",
      version: "v28",
      uptime_sec: Math.round(process.uptime()),
      memory_mb: Math.round(mem.heapUsed/1024/1024),
      memory_peak_mb: Math.round(mem.heapTotal/1024/1024),
      rooms_active: Object.keys(rooms).length,
      users_total: Object.values(rooms).reduce((s,r)=>s+(r.clients?.size||0),0),
      sessions_logged: analyticsData.length,
      node_version: process.version,
      platform: process.platform
    });
  });
  
  app.get("/api/metrics",(q,r)=>{
    // Prometheus-friendly metrics
    const mem = process.memoryUsage();
    const lines = [
      `# HELP aui_vr_rooms_active Number of active rooms`,
      `# TYPE aui_vr_rooms_active gauge`,
      `aui_vr_rooms_active ${Object.keys(rooms).length}`,
      `# HELP aui_vr_users_total Total connected users across rooms`,
      `# TYPE aui_vr_users_total gauge`,
      `aui_vr_users_total ${Object.values(rooms).reduce((s,r)=>s+(r.clients?.size||0),0)}`,
      `# HELP aui_vr_memory_bytes Heap usage in bytes`,
      `# TYPE aui_vr_memory_bytes gauge`,
      `aui_vr_memory_bytes ${mem.heapUsed}`,
      `# HELP aui_vr_uptime_seconds Process uptime in seconds`,
      `# TYPE aui_vr_uptime_seconds counter`,
      `aui_vr_uptime_seconds ${Math.round(process.uptime())}`,
    ];
    r.set("Content-Type", "text/plain").send(lines.join("\n")+"\n");
  });

  function setupSocket(io){
    io.on("connection",socket=>{
      let cur=null;
      socket.on("joinRoom",({room,clientData})=>{
        if(!rooms[room])rooms[room]={clients:new Map(),slide:0,sim:null,chat:[],created:Date.now()};
        const r=rooms[room];if(r.clients.size>=10){socket.emit("roomFull");return}
        cur=room;r.clients.set(socket.id,{...clientData,joinedAt:Date.now()});socket.join(room);
        const occ={};r.clients.forEach((d,id)=>{if(id!==socket.id)occ[id]=d});
        socket.emit("roomJoined",{occupants:occ,currentSlide:r.slide,activeSim:r.sim,chatHistory:r.chat.slice(-50)});
        socket.to(room).emit("peerJoined",{id:socket.id,data:clientData});
        console.log(`   [${room}] ${clientData?.name} joined (${r.clients.size}/10)`);
      });
      socket.on("sync",p=>{if(cur)socket.to(cur).emit("sync",{...p,owner:socket.id})});
      socket.on("slideChange",({slide})=>{if(cur&&rooms[cur]){rooms[cur].slide=slide;socket.to(cur).emit("slideChange",{slide})}});
      socket.on("emoji",({emoji})=>{if(cur)socket.to(cur).emit("emoji",{emoji,from:socket.id})});
      socket.on("chatMsg",({msg,name})=>{if(cur&&rooms[cur]){const e={name,msg,time:Date.now()};rooms[cur].chat.push(e);io.to(cur).emit("chatMsg",e)}});
      socket.on("startSim",({sim})=>{if(cur&&rooms[cur]){rooms[cur].sim=sim;io.to(cur).emit("startSim",{sim})}});
      socket.on("stopSim",()=>{if(cur&&rooms[cur]){rooms[cur].sim=null;io.to(cur).emit("stopSim")}});
      socket.on("handRaise",({raised})=>{if(cur)socket.to(cur).emit("handRaise",{id:socket.id,raised})});
      socket.on("disconnect",()=>{
        if(cur&&rooms[cur]){const n=rooms[cur].clients.get(socket.id)?.name||socket.id;rooms[cur].clients.delete(socket.id);socket.to(cur).emit("peerLeft",{id:socket.id,name:n});if(rooms[cur].clients.size===0)setTimeout(()=>{if(rooms[cur]?.clients.size===0)delete rooms[cur]},60000)}
      });
    });
  }

  // HTTP server (PC browser)
  const httpServer=http.createServer(app);
  setupSocket(socketIo(httpServer,{
    cors:{origin:"*",methods:["GET","POST"]},
    maxHttpBufferSize: 10e6,
    pingTimeout: 30000,
    pingInterval: 20000,
    transports: ["websocket","polling"]
  }));
  httpServer.listen(PORT,"0.0.0.0",()=>{
    const ips=getIPs();
    console.log("\n=============================================");
    console.log("  AUI Immersive Lab v7.0");
    console.log("=============================================\n");
    console.log(`   HTTP:  http://localhost:${PORT}`);
    ips.forEach(ip=>console.log(`   HTTP:  http://${ip}:${PORT}`));
  });

  // HTTPS server (Quest 3S needs this for WebXR VR button)
  const ssl=generateSelfSignedCert();
  if(ssl){
    const httpsServer=https.createServer(ssl,app);
    // Scalable Socket.IO config: bigger buffers, longer timeout, ready for Redis adapter
    setupSocket(socketIo(httpsServer,{
      cors:{origin:"*",methods:["GET","POST"]},
      maxHttpBufferSize: 10e6,  // 10MB for large state sync
      pingTimeout: 30000,
      pingInterval: 20000,
      transports: ["websocket","polling"]
      // For production horizontal scale, add Redis adapter here:
      // const { createAdapter } = require("@socket.io/redis-adapter");
      // const { createClient } = require("redis");
      // const pubClient = createClient({url: process.env.REDIS_URL});
      // const subClient = pubClient.duplicate();
      // Promise.all([pubClient.connect(), subClient.connect()]).then(() => io.adapter(createAdapter(pubClient, subClient)));
    }));
    httpsServer.listen(HTTPS_PORT,"0.0.0.0",()=>{
      const ips=getIPs();
      console.log(`\n   HTTPS: https://localhost:${HTTPS_PORT}`);
      ips.forEach(ip=>console.log(`   QUEST: https://${ip}:${HTTPS_PORT}  <-- USE THIS ON QUEST`));
      console.log(`\n   Quest will show "Not Secure" warning:`);
      console.log(`   Tap "Advanced" then "Proceed" - this is normal for self-signed certs`);
    });
  }

  console.log(`\n   AI: ${process.env.GROQ_API_KEY?"Llama 3.3 (Groq) enabled":process.env.ANTHROPIC_API_KEY?"Fallback AI enabled":"Set GROQ_API_KEY (free at console.groq.com)"}`);
  console.log(`   Analytics: http://localhost:${PORT}/api/analytics/dashboard`);
  console.log(`   20+ sims | exploded views | voice input | hand tracking\n`);
}
main().catch(console.error);
