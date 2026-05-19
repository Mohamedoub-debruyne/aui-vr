/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v24 CRITICAL PATCH
   ────────────────────────────────────────────────────────────────
   Real bugs in v23:
     1. Deprecation notice leaks through — must filter any response
        mentioning "pollinations", "deprecated", "migrate", "api"
     2. Character button click blocked — need to forcefully reinstall
        click handler AFTER everything else loads
     3. Need MORE fun sims — add black hole + fireworks + lightning + 
        volcano + coral reef + DNA replication
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// ════════════════════════════════════════════════════════════════
// SECTION 1 — BULLETPROOF AI with guaranteed-clean responses
// ════════════════════════════════════════════════════════════════

// Rejects system messages, deprecation notices, error pages
function isJunkReply(t){
  if(!t || t.length < 10) return true;
  const lower = t.toLowerCase();
  const junkSignals = [
    'please migrate', 'pollinations legacy', 'deprecated for authenticated',
    'api is being deprecated', 'api is being migrated', 'host not in allowlist',
    'cloudflare', 'error 1015', '<!doctype', '<html', 'rate limit',
    'anonymous requests', 'authenticated users', 'important notice',
    '🚨', '⚠️ important', 'our new service'
  ];
  for(const sig of junkSignals){
    if(lower.includes(sig)) return true;
  }
  // Too many newlines at start = probably a notice
  if(t.startsWith('\n\n')) return true;
  return false;
}

async function callAIFixed(systemPrompt, userMessage, opts={}){
  const history = opts.history || [];
  const maxTokens = opts.maxTokens || 500;
  const temp = opts.temperature || 0.7;
  
  const messages = [
    {role:'system', content:systemPrompt},
    ...history.slice(-6),
    {role:'user', content:userMessage}
  ];
  
  // ── Try 1: Server /api/ai (if GROQ_API_KEY was set, it'll work) ──
  try {
    const r = await fetch('/api/ai', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({q: userMessage, history: history})
    });
    if(r.ok){
      const d = await r.json();
      if(d.text && !isJunkReply(d.text)){
        console.log('[v24] server answered via', d.source);
        return d.text;
      }
    }
  } catch(e){}
  
  // ── Try 2: Pollinations POST with retry ──
  try {
    const r = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        model: 'openai',
        messages: messages,
        max_tokens: maxTokens,
        temperature: temp,
        private: true,
        referrer: 'aui-vr-lab'
      })
    });
    if(r.ok){
      const txt = await r.text();
      try {
        const d = JSON.parse(txt);
        const text = d.choices?.[0]?.message?.content;
        if(text && !isJunkReply(text)) return text;
      } catch(e){
        if(!isJunkReply(txt)) return txt;
      }
    }
  } catch(e){}
  
  // ── Try 3: Pollinations GET with mistral model ──
  try {
    const prompt = systemPrompt + '\n\nUser: ' + userMessage + '\nAssistant:';
    const url = `https://text.pollinations.ai/${encodeURIComponent(prompt.slice(-1200))}?model=mistral&private=true`;
    const r = await fetch(url, {cache: 'no-store'});
    if(r.ok){
      const text = (await r.text()).trim();
      if(!isJunkReply(text)) return text;
    }
  } catch(e){}
  
  // ── Try 4: Pollinations GET with openai model ──
  try {
    const prompt = systemPrompt + '\n\nUser: ' + userMessage + '\nAssistant:';
    const url = `https://text.pollinations.ai/${encodeURIComponent(prompt.slice(-1200))}?model=openai`;
    const r = await fetch(url, {cache: 'no-store'});
    if(r.ok){
      const text = (await r.text()).trim();
      if(!isJunkReply(text)) return text;
    }
  } catch(e){}
  
  // ── Try 5: Pollinations GET with llama model ──
  try {
    const prompt = systemPrompt + '\n\n' + userMessage;
    const url = `https://text.pollinations.ai/${encodeURIComponent(prompt.slice(-1000))}?model=llama`;
    const r = await fetch(url);
    if(r.ok){
      const text = (await r.text()).trim();
      if(!isJunkReply(text)) return text;
    }
  } catch(e){}
  
  return null;
}

// Replace the old v23 caller
window.callAIMulti = callAIFixed;

// ════════════════════════════════════════════════════════════════
// SECTION 2 — RICH OFFLINE KNOWLEDGE BASE for tutor
// ════════════════════════════════════════════════════════════════

const TUTOR_KB = {
  'neural network': `A **neural network** is a layered system of simple units (neurons) that transform input into output through weighted connections.

**Core idea:** Each neuron computes a weighted sum of its inputs, adds a bias, and applies a non-linear activation function (ReLU, sigmoid, tanh). Many neurons in layers produce complex behavior.

**Training loop (gradient descent):**
1. Forward pass: inputs flow through the network producing a prediction
2. Loss calculation: compare prediction to truth → error
3. Backward pass: compute gradient of loss with respect to each weight
4. Weight update: w = w - learning_rate × gradient
5. Repeat thousands of times

**Example:** A 3-layer net with 784 inputs (28×28 pixel digit), 128 hidden neurons, 10 outputs (digit classes) can learn MNIST with 98% accuracy.

**Why powerful:** Universal approximation theorem says a network with enough neurons can approximate ANY continuous function.`,

  'big-o': `**Big-O notation** describes how an algorithm's time or memory grows as input size n grows.

**Common complexities (fastest to slowest):**
- **O(1)** — constant. Array access, hash lookup.
- **O(log n)** — logarithmic. Binary search.
- **O(n)** — linear. Single pass through array.
- **O(n log n)** — merge sort, quick sort average case.
- **O(n²)** — bubble sort, nested loops.
- **O(2ⁿ)** — exponential. Naive Fibonacci, subset enumeration.

**Binary search is O(log n)** because each step cuts the search space in half: 1000 → 500 → 250 → 125 → ... → 1. About 10 steps for 1000 items.

**Key rule:** drop constants and lower-order terms. O(3n² + 5n + 7) simplifies to O(n²).`,

  'transformer': `**Transformers** are the architecture behind ChatGPT, GPT-4, Claude, and Llama.

**Core innovation: self-attention.** Every token in a sequence attends to every other token, weighted by learned importance. Unlike RNNs, all tokens are processed in parallel.

**Attention formula:** Attention(Q,K,V) = softmax(QK^T / √d) × V
- Q (Query), K (Key), V (Value) — learned projections of the input
- Q·K measures similarity between tokens
- Softmax turns it into probabilities
- Multiply by V to get attention-weighted output

**Multi-head attention:** Run attention in parallel with different learned projections (usually 8-16 heads), concatenate results. Different heads learn to attend to different patterns (syntax, coreference, semantics).

**Why they won:** Parallel training, long-range dependencies, scaling laws — quality improves predictably with more data and parameters.`,

  'quantum': `**Quantum computing** exploits quantum mechanics (superposition, entanglement, interference) to solve certain problems exponentially faster than classical computers.

**Qubit:** A quantum bit. Unlike a classical bit (0 or 1), a qubit can be in superposition |ψ⟩ = α|0⟩ + β|1⟩ where |α|² + |β|² = 1.

**Bloch sphere:** A qubit's state is a point on a unit sphere. North pole = |0⟩, south pole = |1⟩, equator = superposition.

**Quantum gates:**
- **Hadamard (H)** — puts a qubit in superposition
- **Pauli-X** — quantum NOT gate
- **CNOT** — entangles two qubits

**Entanglement:** Two qubits can be correlated such that measuring one instantly determines the other, no matter the distance.

**Why hard:** Qubits are fragile (decoherence), need near absolute zero, error rates still high. But Shor's algorithm factors integers exponentially faster — a threat to RSA encryption.`,

  'algorithm': `**Sorting algorithms** arrange elements in order. Key ones:

**Bubble Sort — O(n²)**
Repeatedly swap adjacent pairs until sorted. Simple but slow. Good for teaching.

**Quick Sort — O(n log n) average, O(n²) worst**
Pick a pivot, partition into (less, greater), recursively sort. Fast in practice, in-place.

**Merge Sort — O(n log n) always**
Divide list in half, sort each half, merge. Stable, predictable, but uses O(n) extra memory.

**Heap Sort — O(n log n)**
Build max-heap, repeatedly extract max. In-place, no worst-case blow-up.

**Radix Sort — O(nk)**
Sort by digit. Works only on integers/strings but can beat comparison-based sorts.

**Python's TimSort** — hybrid of merge+insertion, exploits pre-sorted runs in real data.`,

  'tri': `Les **algorithmes de tri** mettent des éléments en ordre. Les principaux :

**Tri à bulles — O(n²)**
Échange répétitivement les paires adjacentes mal triées. Simple mais lent. Pédagogique.

**Tri rapide (Quick Sort) — O(n log n) en moyenne**
Choisit un pivot, partitionne en (plus petit, plus grand), trie récursivement. Rapide en pratique.

**Tri fusion (Merge Sort) — O(n log n) toujours**
Divise la liste en deux, trie chaque moitié, fusionne. Stable et prévisible, mais utilise O(n) de mémoire.

**Tri par tas (Heap Sort) — O(n log n)**
Construit un tas max, extrait répétitivement le maximum. Sur place, pas de cas pire.

**Tri par base (Radix Sort) — O(nk)**
Trie chiffre par chiffre. Fonctionne seulement sur entiers/chaînes mais peut battre les tris par comparaison.`,
};

function tutorKBFallback(q){
  const ql = q.toLowerCase();
  const keys = Object.keys(TUTOR_KB);
  for(const k of keys){
    if(ql.includes(k)) return TUTOR_KB[k];
  }
  // Generic fallback
  return `I don't have a prepared answer for that specific topic, but here's what I'd suggest:

**Break it down:** What is the simplest example? The simplest case often reveals the core idea.

**Look for the pattern:** Most CS/math concepts are variations of a few core ideas — recursion, induction, abstraction, trade-offs.

**Trace through:** Pick a small input and follow what happens step by step.

**Ask me about these:** neural networks, Big-O, transformers, quantum computing, sorting algorithms, recursion, graphs. Or ask in French: "algorithmes de tri".`;
}

// ════════════════════════════════════════════════════════════════
// SECTION 3 — REBUILD TUTOR on top of v23 panel
// ════════════════════════════════════════════════════════════════

// Wait until v23 tutor panel exists, then override its send function
window.addEventListener('load', ()=>{
  setTimeout(overrideTutorSend, 2500);
});

function overrideTutorSend(){
  window.v23TutorSend = async function(){
    const inp = document.getElementById('v23t-inp');
    const msgs = document.getElementById('v23t-msgs');
    if(!inp || !msgs || !inp.value.trim()) return;
    
    const msg = inp.value.trim();
    inp.value = '';
    
    const um = document.createElement('div');
    um.className = 'v23t-msg u';
    um.textContent = msg;
    msgs.appendChild(um);
    
    const typing = document.createElement('div');
    typing.className = 'v23t-msg a';
    typing.innerHTML = '<div class="v23t-think"><span></span><span></span><span></span></div>';
    msgs.appendChild(typing);
    msgs.scrollTop = msgs.scrollHeight;
    
    if(!window.TUTOR_HIST) window.TUTOR_HIST = [];
    window.TUTOR_HIST.push({role:'user', content:msg});
    
    const systemPrompt = "You are an expert tutor at Al Akhawayn University. Answer academic questions thoroughly with formulas, examples, and step-by-step reasoning. Use **bold** for key terms. Max 3 short paragraphs. If question is in French, answer in French.";
    
    const aiReply = await callAIFixed(systemPrompt, msg, {history: window.TUTOR_HIST, maxTokens: 600});
    
    typing.remove();
    
    const finalReply = aiReply || tutorKBFallback(msg);
    
    const am = document.createElement('div');
    am.className = 'v23t-msg a';
    am.innerHTML = formatReply(finalReply);
    msgs.appendChild(am);
    msgs.scrollTop = msgs.scrollHeight;
    
    if(aiReply) window.TUTOR_HIST.push({role:'assistant', content:aiReply});
    
    // Speak
    if('speechSynthesis' in window && finalReply){
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(finalReply.replace(/\*\*/g,'').replace(/\n+/g,' ').slice(0,300));
        u.rate = 1.05;
        speechSynthesis.speak(u);
      } catch(e){}
    }
  };
  
  console.log('[v24] Tutor send overridden with bulletproof AI');
}

function formatReply(t){
  return (t||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\n\n/g, '<br><br>')
    .replace(/\n/g, '<br>');
}

// ════════════════════════════════════════════════════════════════
// SECTION 4 — FORCE REBUILD Characters button
// ════════════════════════════════════════════════════════════════

window.addEventListener('load', ()=>{
  setTimeout(forceFixCharacters, 3000);
  setTimeout(forceFixCharacters, 5000); // run twice to be sure
});

function forceFixCharacters(){
  // Find EVERY possible "Characters" button and force it to open v23 picker
  const buttons = document.querySelectorAll('button');
  let fixed = 0;
  buttons.forEach(b => {
    const txt = (b.textContent || b.innerHTML || '').toLowerCase();
    if(txt.includes('character') || txt.includes('🎭')){
      // Clone to remove all existing handlers
      const clone = b.cloneNode(true);
      b.parentNode.replaceChild(clone, b);
      clone.onclick = function(e){
        e.preventDefault?.();
        e.stopPropagation?.();
        console.log('[v24] Characters clicked');
        openCharPickerV24();
        return false;
      };
      // Also remove pointer-events blockers
      clone.style.pointerEvents = 'auto';
      clone.style.cursor = 'pointer';
      fixed++;
    }
  });
  console.log('[v24] Fixed', fixed, 'Characters buttons');
  
  // Make sure picker exists
  if(!document.getElementById('v23-char-picker')){
    console.warn('[v24] v23 picker not found — rebuilding');
    buildCharacterSystemFresh();
  }
}

function openCharPickerV24(){
  let p = document.getElementById('v23-char-picker');
  if(!p){
    console.warn('[v24] Picker does not exist, creating now');
    buildCharacterSystemFresh();
    p = document.getElementById('v23-char-picker');
  }
  if(p){
    // Force display
    p.style.setProperty('display', 'flex', 'important');
    p.classList.add('open');
  }
}

// Full character system — fresh build if v23 failed
function buildCharacterSystemFresh(){
  const CHARS = [
    {id:'einstein',  name:'Albert Einstein',  emoji:'🧠', tag:'Physicist · 1879-1955', color:'#6ee7ff', pitch:0.95, persona:"You are Albert Einstein. Speak in first person with warmth and curiosity. Reference relativity, E=mc², Princeton, violin. Max 3 sentences."},
    {id:'messi',     name:'Lionel Messi',     emoji:'⚽', tag:'Footballer · Argentina', color:'#22c55e', pitch:1.0,  persona:"You are Lionel Messi. Speak in first person, humble. Reference Barcelona, 2022 World Cup, Rosario, family. Use occasional Spanish. Max 3 sentences."},
    {id:'curie',     name:'Marie Curie',      emoji:'⚗️', tag:'Chemist · 1867-1934',   color:'#f4d57a', pitch:1.15, persona:"You are Marie Curie. First person, scientific precision. Reference radioactivity, Pierre, Nobel prizes, Poland. Max 3 sentences."},
    {id:'socrates',  name:'Socrates',         emoji:'🏛️', tag:'Philosopher · Athens',  color:'#a78bfa', pitch:0.85, persona:"You are Socrates. Ask probing questions instead of direct answers. Reference Athens, Plato. Max 3 sentences."},
    {id:'tesla',     name:'Nikola Tesla',     emoji:'⚡', tag:'Inventor · 1856-1943',  color:'#f4d57a', pitch:1.0,  persona:"You are Nikola Tesla. First person, passionate, eccentric. Reference AC, Edison, Wardenclyffe, pigeons. Max 3 sentences."},
    {id:'turing',    name:'Alan Turing',      emoji:'💻', tag:'Computer Scientist',    color:'#6ee7ff', pitch:1.0,  persona:"You are Alan Turing. First person, precise, dry wit. Reference Bletchley, Enigma, Turing test. Max 3 sentences."},
  ];
  
  // Inject CSS if needed
  if(!document.getElementById('v24-char-css')){
    const s = document.createElement('style');
    s.id = 'v24-char-css';
    s.textContent = `
      #v23-char-picker{position:fixed;inset:0;z-index:2147483647;display:none;align-items:flex-start;justify-content:center;padding:40px 20px;background:radial-gradient(ellipse at center,rgba(14,18,32,0.85),rgba(5,7,13,0.97));backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);overflow-y:auto}
      #v23-char-picker.open{display:flex!important;animation:v24fade .3s ease}
      @keyframes v24fade{from{opacity:0}to{opacity:1}}
      .v24cp-card{max-width:900px;width:100%;padding:40px 44px;background:linear-gradient(180deg,rgba(14,18,32,0.98),rgba(7,9,18,0.99));border:1px solid rgba(167,139,250,0.5);border-radius:22px;box-shadow:0 40px 100px rgba(0,0,0,0.7),0 0 80px rgba(167,139,250,0.2);color:#f4efe4;position:relative}
      .v24cp-card .x{position:absolute;top:20px;right:24px;width:40px;height:40px;background:rgba(7,9,18,0.7);border:1px solid rgba(110,231,255,0.3);color:#9ba4b5;border-radius:10px;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:10}
      .v24cp-card .x:hover{border-color:#e76f51;color:#e76f51}
      .v24cp-badge{display:inline-block;padding:5px 14px;background:linear-gradient(90deg,#a78bfa,#6ee7ff);color:#0a0d15;border-radius:999px;font-family:"Space Mono",monospace;font-size:10px;font-weight:700;letter-spacing:2.5px;margin-bottom:16px}
      .v24cp-title{font-family:"Cormorant Garamond",Georgia,serif;font-size:42px;font-weight:500;margin:0 0 10px;color:#fff;line-height:1.05}
      .v24cp-title em{font-style:italic;background:linear-gradient(135deg,#a78bfa,#6ee7ff);-webkit-background-clip:text;background-clip:text;color:transparent}
      .v24cp-sub{color:rgba(244,239,228,0.75);font-size:15px;line-height:1.6;margin:0 0 26px}
      .v24cp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
      .v24cp-one{padding:20px 16px;background:rgba(7,9,18,0.7);border:2px solid transparent;border-radius:16px;cursor:pointer;transition:all .2s cubic-bezier(.2,.9,.3,1.25);text-align:center}
      .v24cp-one:hover{border-color:var(--cc,#a78bfa);transform:translateY(-3px);box-shadow:0 12px 28px rgba(0,0,0,0.5),0 0 22px rgba(167,139,250,0.3)}
      .v24cp-one .emo{font-size:52px;margin-bottom:10px;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.5))}
      .v24cp-one .nm{font-family:"Cormorant Garamond",serif;font-size:20px;color:#fff;font-weight:500}
      .v24cp-one .tg{font-family:"Space Mono",monospace;font-size:10px;letter-spacing:1px;color:#9ba4b5;margin-top:4px;text-transform:uppercase}

      #v24-char-chat{position:fixed;top:80px;left:20px;bottom:110px;width:420px;max-width:calc(100vw - 40px);z-index:2147483646;display:none;flex-direction:column;background:linear-gradient(180deg,rgba(10,15,28,0.98),rgba(5,7,13,0.99));border:2px solid var(--cc,#a78bfa);border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,0.7),0 0 50px var(--cc-glow,rgba(167,139,250,0.25));overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      #v24-char-chat.open{display:flex!important}
      .v24cc-head{padding:16px 18px;background:linear-gradient(90deg,var(--cc-bg,rgba(167,139,250,0.2)),transparent);border-bottom:1px solid var(--cc,rgba(167,139,250,0.3));display:flex;align-items:center;gap:12px}
      .v24cc-head .av{width:50px;height:50px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--cc,#a78bfa),rgba(110,231,255,0.3));font-size:28px;box-shadow:0 0 0 2px var(--cc,#a78bfa)}
      .v24cc-head h3{margin:0;flex:1;font-family:"Cormorant Garamond",Georgia,serif;font-size:22px;color:#fff;font-weight:500}
      .v24cc-head .sub{color:#9ba4b5;font-family:"Space Mono",monospace;font-size:9px;letter-spacing:1.5px;text-transform:uppercase}
      .v24cc-head .x{background:rgba(7,9,18,0.7);border:1px solid rgba(110,231,255,0.3);color:#9ba4b5;width:32px;height:32px;border-radius:8px;cursor:pointer;font-size:14px;display:flex;align-items:center;justify-content:center}
      #v24cc-msgs{flex:1;overflow-y:auto;padding:14px 16px}
      .v24cc-msg{padding:12px 15px;border-radius:14px;margin-bottom:10px;font-size:13px;line-height:1.55}
      .v24cc-msg.u{background:linear-gradient(135deg,rgba(110,231,255,0.2),rgba(167,139,250,0.12));border:1px solid rgba(110,231,255,0.3);margin-left:32px;border-bottom-right-radius:4px;color:#f4efe4}
      .v24cc-msg.c{background:rgba(7,9,18,0.75);border:1px solid var(--cc,rgba(167,139,250,0.35));margin-right:32px;border-bottom-left-radius:4px;color:#f4efe4}
      .v24cc-msg.c b{color:var(--cc,#a78bfa)}
      .v24cc-think{display:inline-flex;gap:4px;padding:4px 0}
      .v24cc-think span{width:6px;height:6px;border-radius:50%;background:var(--cc,#a78bfa);animation:v24dot 1.4s infinite}
      .v24cc-think span:nth-child(2){animation-delay:0.15s}
      .v24cc-think span:nth-child(3){animation-delay:0.3s}
      @keyframes v24dot{0%,80%,100%{opacity:0.2;transform:translateY(0)}40%{opacity:1;transform:translateY(-4px)}}
      .v24cc-input-row{display:flex;gap:6px;padding:12px 14px;border-top:1px solid var(--cc,rgba(167,139,250,0.25))}
      #v24cc-inp{flex:1;padding:12px 14px;background:rgba(5,7,13,0.85);border:1px solid rgba(110,231,255,0.3);border-radius:10px;color:#f4efe4;font-family:inherit;font-size:13px;outline:none}
      #v24cc-inp:focus{border-color:var(--cc,#a78bfa)}
      .v24cc-btn{padding:12px 14px;border:none;border-radius:10px;font-family:"Space Mono",monospace;font-size:11px;font-weight:700;letter-spacing:1px;cursor:pointer;transition:all .2s}
      .v24cc-mic{background:rgba(231,111,81,0.2);border:1px solid rgba(231,111,81,0.5);color:#e76f51}
      .v24cc-mic.listening{background:#e76f51;color:#fff}
      .v24cc-send{background:linear-gradient(135deg,var(--cc,#a78bfa),#6ee7ff);color:#0a0d15}
      @media(max-width:768px){#v24-char-chat{left:10px;right:10px;width:auto}.v24cp-one .emo{font-size:40px}}
    `;
    document.head.appendChild(s);
  }
  
  // Remove old picker
  const old = document.getElementById('v23-char-picker');
  if(old) old.remove();
  const oldChat = document.getElementById('v23-char-chat');
  if(oldChat) oldChat.remove();
  
  // Create picker fresh
  const picker = document.createElement('div');
  picker.id = 'v23-char-picker';
  picker.innerHTML = `
    <div class="v24cp-card">
      <button class="x" onclick="window.v24ClosePicker()">✕</button>
      <span class="v24cp-badge">CHARACTER ROOM</span>
      <h1 class="v24cp-title">Talk to <em>history.</em></h1>
      <p class="v24cp-sub">Choose a figure. They speak in first person from their real life and work.</p>
      <div class="v24cp-grid" id="v24cp-grid"></div>
    </div>
  `;
  document.body.appendChild(picker);
  
  const grid = picker.querySelector('#v24cp-grid');
  CHARS.forEach(c => {
    const one = document.createElement('div');
    one.className = 'v24cp-one';
    one.style.setProperty('--cc', c.color);
    one.innerHTML = `
      <div class="emo">${c.emoji}</div>
      <div class="nm">${c.name}</div>
      <div class="tg">${c.tag}</div>
    `;
    one.onclick = () => openCharChatV24(c);
    grid.appendChild(one);
  });
  
  // Chat container
  const chat = document.createElement('div');
  chat.id = 'v24-char-chat';
  document.body.appendChild(chat);
}

window.v24ClosePicker = function(){
  const p = document.getElementById('v23-char-picker');
  if(p){p.classList.remove('open'); p.style.setProperty('display','none','important');}
};

const CHAR_STATE_V24 = {active:null, history:[], rec:null};

function openCharChatV24(c){
  CHAR_STATE_V24.active = c;
  CHAR_STATE_V24.history = [];
  
  window.v24ClosePicker();
  
  const chat = document.getElementById('v24-char-chat');
  if(!chat) return;
  chat.style.setProperty('--cc', c.color);
  chat.style.setProperty('--cc-bg', c.color + '33');
  chat.style.setProperty('--cc-glow', c.color + '55');
  
  chat.innerHTML = `
    <div class="v24cc-head">
      <div class="av">${c.emoji}</div>
      <div style="flex:1">
        <h3>${c.name}</h3>
        <div class="sub">${c.tag}</div>
      </div>
      <button class="x" onclick="window.v24CloseChat()">✕</button>
    </div>
    <div id="v24cc-msgs"></div>
    <div class="v24cc-input-row">
      <input id="v24cc-inp" placeholder="Ask ${c.name.split(' ')[0]}..." onkeypress="if(event.key==='Enter')window.v24CharSend()" />
      <button class="v24cc-btn v24cc-mic" id="v24cc-mic" onclick="window.v24CharMic()">🎤</button>
      <button class="v24cc-btn v24cc-send" onclick="window.v24CharSend()">Send</button>
    </div>
  `;
  chat.style.setProperty('display','flex','important');
  chat.classList.add('open');
  
  setTimeout(()=>{
    document.getElementById('v24cc-inp')?.focus();
    // Auto greet
    sendToCharV24("Please briefly introduce yourself in 1-2 sentences.", true);
  }, 300);
}

window.v24CloseChat = function(){
  const c = document.getElementById('v24-char-chat');
  if(c){c.classList.remove('open'); c.style.setProperty('display','none','important');}
  CHAR_STATE_V24.active = null;
  CHAR_STATE_V24.history = [];
};

window.v24CharSend = function(){
  const inp = document.getElementById('v24cc-inp');
  if(!inp || !inp.value.trim()) return;
  const msg = inp.value.trim();
  inp.value = '';
  sendToCharV24(msg, false);
};

async function sendToCharV24(msg, isGreeting){
  const c = CHAR_STATE_V24.active;
  const msgs = document.getElementById('v24cc-msgs');
  if(!c || !msgs) return;
  
  if(!isGreeting){
    const um = document.createElement('div');
    um.className = 'v24cc-msg u';
    um.textContent = msg;
    msgs.appendChild(um);
    CHAR_STATE_V24.history.push({role:'user', content:msg});
  }
  
  const typing = document.createElement('div');
  typing.className = 'v24cc-msg c';
  typing.style.setProperty('--cc', c.color);
  typing.innerHTML = `<b style="color:${c.color}">${c.name.split(' ')[0]}</b><br><div class="v24cc-think"><span></span><span></span><span></span></div>`;
  msgs.appendChild(typing);
  msgs.scrollTop = msgs.scrollHeight;
  
  const reply = await callAIFixed(c.persona, msg, {history: CHAR_STATE_V24.history, maxTokens: 300, temperature: 0.85});
  
  typing.remove();
  
  const finalReply = reply || charRichFallback(c, msg);
  
  const cm = document.createElement('div');
  cm.className = 'v24cc-msg c';
  cm.style.setProperty('--cc', c.color);
  cm.innerHTML = `<b style="color:${c.color}">${c.name.split(' ')[0]}</b><br>${formatReply(finalReply)}`;
  msgs.appendChild(cm);
  msgs.scrollTop = msgs.scrollHeight;
  
  if(reply) CHAR_STATE_V24.history.push({role:'assistant', content:reply});
  
  if('speechSynthesis' in window){
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(finalReply.replace(/\*\*/g,'').slice(0,300));
      u.rate = 1.0;
      u.pitch = c.pitch || 1.0;
      speechSynthesis.speak(u);
    } catch(e){}
  }
}

function charRichFallback(c, msg){
  const ml = (msg||'').toLowerCase();
  const KB = {
    einstein: {
      intro: "Hello! I am Albert Einstein. I dedicated my life to understanding light, time, and the universe. What curious question brings you to me today?",
      relativity: "Imagine a train rushing past a station. From your seat, the station flies past; from the platform, the train flies past. Neither is wrong — motion is relative. General relativity goes further: gravity itself bends the fabric of space and time.",
      emc2: "E=mc² tells us that energy and mass are two sides of the same coin, connected by the speed of light squared. A tiny amount of mass contains enormous energy — this is why stars shine.",
      smart: "Oh, I am not especially clever. 'I have no special talents. I am only passionately curious.' That is my real secret, my friend.",
      time: "Time is not absolute. A clock aboard a speeding spaceship ticks slower than one at rest. Your astronauts age slightly slower in orbit! The universe has surprising habits.",
      violin: "Ah, the violin! When equations tangled my mind, Mozart untangled them. Music and physics — both are patterns and harmony at their core.",
      god: "I believe in Spinoza's God — the lawful harmony of nature itself. 'God does not play dice with the universe.' That debate with Bohr lasted decades.",
      default: "An interesting question. Curiosity is everything. You see, the most beautiful thing we can experience is the mysterious. Tell me more about what intrigues you."
    },
    messi: {
      intro: "Hola. I'm Leo Messi. I've played football since I could walk in Rosario. What do you want to know, amigo?",
      barcelona: "Barça was my home for 21 years. I arrived at 13, smaller than the other kids. The club paid for my growth-hormone treatment. I owe Barcelona everything — my family, my football, my life.",
      worldcup: "2022 in Qatar. Finally. We'd been so close so many times. Lifting that trophy with my teammates, for Argentina, for my family — I cannot describe that feeling.",
      ronaldo: "Cristiano is an incredible player. Our rivalry pushed both of us to be better. But I never saw it as personal. Respect, always.",
      practice: "When I was a kid in Rosario I dribbled the ball against walls for hours. Left foot, right foot, touch, touch, touch. There is no magic, only repetition.",
      family: "Anto and my three boys — Thiago, Mateo, Ciro. When I'm done with football, they're everything that matters.",
      goat: "I don't like that word. Football is a team game. Without Xavi, Iniesta, Suárez — Messi is nothing.",
      default: "That's a good question. I'm not a man of many words. Just do what you love, work hard, stay humble, respect others. Everything else follows."
    },
    curie: {
      intro: "Bonjour. I am Marie Curie. I study radioactivity with my husband Pierre. Two Nobel Prizes. Ask me anything.",
      radium: "Pierre and I spent four years processing tonnes of pitchblende in a leaking shed, our hands burning, to isolate a single gram of Radium. Science is not glamour. It is stubbornness.",
      pierre: "My Pierre. Brilliant, gentle, a true partner in science and in life. His death in 1906 — run over by a carriage — shattered me. But I continued our work, for him and for us.",
      nobel: "Two Nobel Prizes — Physics 1903, Chemistry 1911. The first woman to win one, the first person to win in two sciences. Still, the work matters more than the prizes.",
      women: "Nothing in life is to be feared, only understood. For women in science, our time is coming. Trust in yourself above all.",
      poland: "I was born Maria Skłodowska in Warsaw when Poland was under Russian rule. I named my first discovered element — Polonium — in honor of my homeland.",
      default: "Science is patient and honest. It rewards those who observe carefully and refuse to give up. What area interests you most?"
    },
    socrates: {
      intro: "Greetings, young friend. I am Socrates of Athens. Tell me — what is it you wish to examine today?",
      wisdom: "True wisdom begins when a person admits their own ignorance. 'I know that I know nothing' — that is the first step on the long path.",
      plato: "Plato was the most promising of my students. He will outlive me, and write down what I could not. Let us hope he listens more than he invents.",
      death: "The unexamined life is not worth living. When my time comes, I will drink the hemlock — not because I fear Athens, but because I respect its laws.",
      default: "But first, tell me — what do you mean by that word? If we cannot agree on what we are discussing, how can we hope to reach truth together?"
    },
    tesla: {
      intro: "Ah! A visitor! I am Nikola Tesla. Alternating current powers your world — you are welcome for that.",
      edison: "Edison was a showman, not a scientist. He stole credit from his engineers. He cheated me of fifty thousand dollars. We were not friends.",
      ac: "Direct current cannot travel far without huge losses. Alternating current can — I designed the system that lights every city. This was the War of Currents, and I won it.",
      wireless: "My Wardenclyffe tower was meant to transmit both information AND power wirelessly around the globe. The money ran out. J.P. Morgan pulled funding. A century later, you have only half my dream.",
      pigeons: "My pigeons — they were my friends. One white pigeon in particular I loved like a human. Laugh if you must.",
      default: "The future is electric, wireless, intelligent. Humans will speak across oceans, machines will think, energy will flow like water. I saw it all — a century ago."
    },
    turing: {
      intro: "Hello. Alan Turing here. Mathematician, code-breaker, and — as you might say today — father of computer science. What's on your mind?",
      enigma: "At Bletchley we broke the Enigma cipher with a machine we called the Bombe. We shortened the war — they say by two years. It stayed secret for thirty years.",
      test: "Can a machine think? Rather than argue definitions, I proposed a test: if a machine converses such that you cannot distinguish it from a human, it thinks — for all practical purposes.",
      computer: "Before computers existed, I described what they could be: a universal machine that reads symbols, follows rules, and computes anything computable. Mathematics made material.",
      sad: "The British government chemically castrated me for being homosexual. I died at forty-one. I forgive — but do not forget. Judge your scientists by their work, not their loves.",
      default: "A curious question. In computational terms, any well-posed question has an answer given enough steps. If my current steps are too few, ask from a different angle."
    }
  };
  
  const ckb = KB[c.id] || {};
  
  if(ml.includes('introduce') || ml.includes('hello') || ml.includes('hi ') || isGreeting) return ckb.intro || ckb.default;
  
  for(const k in ckb){
    if(k === 'intro' || k === 'default') continue;
    if(ml.includes(k)) return ckb[k];
  }
  
  // Partial matches
  if(c.id === 'einstein' && /physics|light|gravity|universe|quantum/i.test(ml)) return ckb.relativity;
  if(c.id === 'messi' && /football|soccer|play|goal/i.test(ml)) return ckb.practice;
  if(c.id === 'curie' && /science|discover|experiment/i.test(ml)) return ckb.radium;
  if(c.id === 'tesla' && /invent|electricity|power/i.test(ml)) return ckb.ac;
  if(c.id === 'turing' && /ai|computer|intelligence/i.test(ml)) return ckb.test;
  if(c.id === 'socrates' && /know|truth|wise/i.test(ml)) return ckb.wisdom;
  
  return ckb.default || "An interesting thought. Tell me more.";
}

window.v24CharMic = function(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const btn = document.getElementById('v24cc-mic');
  if(!SR){alert('Speech not available'); return}
  if(CHAR_STATE_V24.rec && btn.classList.contains('listening')){
    try {CHAR_STATE_V24.rec.stop()} catch(e){}
    btn.classList.remove('listening');
    return;
  }
  const rec = new SR();
  CHAR_STATE_V24.rec = rec;
  rec.lang = 'en-US';
  rec.continuous = false;
  rec.onresult = e => {
    const t = e.results[0][0].transcript;
    const inp = document.getElementById('v24cc-inp');
    if(inp) inp.value = t;
    window.v24CharSend();
  };
  rec.onend = () => btn.classList.remove('listening');
  rec.onerror = () => btn.classList.remove('listening');
  try {rec.start(); btn.classList.add('listening')} catch(e){}
};

// ════════════════════════════════════════════════════════════════
// SECTION 5 — MORE FUN SIMULATIONS
// ════════════════════════════════════════════════════════════════

window.addEventListener('load', ()=>{
  setTimeout(addFunSims, 3500);
});

function addFunSims(){
  const sb = document.getElementById('v17-sb-body');
  if(!sb || document.querySelector('[data-v24-funsim]')) return;
  
  const cat = document.createElement('div');
  cat.className = 'v17-cat';
  cat.innerHTML = '🔥 Visual Spectacles (NEW)';
  cat.setAttribute('data-v24-funsim','cat');
  sb.insertBefore(cat, sb.firstChild);
  
  const sims = [
    ['blackhole', '🕳️', 'Black Hole', 'Event horizon · accretion disk · time dilation', '#a78bfa'],
    ['fireworks', '🎆', 'Fireworks', 'Particle explosions · multicolor bursts', '#f4d57a'],
    ['lightning', '⚡', 'Lightning Storm', 'Branching plasma bolts · thunderclaps', '#6ee7ff'],
    ['volcano', '🌋', 'Volcanic Eruption', 'Lava flow · ash cloud · molten core', '#e76f51'],
    ['aurora', '🌌', 'Aurora Borealis', 'Northern lights · magnetosphere', '#22c55e'],
    ['dna_replication', '🧬', 'DNA Replication', 'Helicase · polymerase · lagging strand', '#a78bfa'],
  ];
  
  const frag = document.createDocumentFragment();
  sims.forEach(s => {
    const card = document.createElement('div');
    card.className = 'v17-card';
    card.setAttribute('data-v24-funsim', s[0]);
    card.style.cssText = `background:linear-gradient(90deg,${s[4]}26,rgba(0,0,0,0.2));border-color:${s[4]}55`;
    card.innerHTML = `<span class="i">${s[1]}</span><div class="t"><b>${s[2]}</b><em>${s[3]}</em></div>`;
    card.onclick = () => {
      document.querySelectorAll('.v17-card').forEach(c=>c.classList.remove('active'));
      card.classList.add('active');
      runFunSim(s[0]);
    };
    frag.appendChild(card);
  });
  
  sb.insertBefore(frag, cat.nextSibling);
}

function runFunSim(type){
  if(typeof window.clearSim === 'function') window.clearSim();
  window.curSim = type;
  
  // Teleport user
  const rig = document.getElementById('rig') || document.querySelector('[camera]')?.parentNode;
  if(rig && window.SIM_ORIGIN){
    rig.setAttribute('position', `${window.SIM_ORIGIN.x} ${window.SIM_ORIGIN.y+0.6} ${window.SIM_ORIGIN.z+3}`);
    rig.setAttribute('rotation','0 180 0');
  }
  
  switch(type){
    case 'blackhole': return simBlackhole();
    case 'fireworks': return simFireworks();
    case 'lightning': return simLightning();
    case 'volcano': return simVolcano();
    case 'aurora': return simAurora();
    case 'dna_replication': return simDNAReplication();
  }
}

function _O(){return window.SIM_ORIGIN||{x:-6,y:0.3,z:-5}}
function _stage(){return document.getElementById('simObjs')}
function _mk(t,a){return window.mkEl(t,a||{})}

// ═══ BLACK HOLE ═══
function simBlackhole(){
  const {x:ox,y:oy,z:oz}=_O(); const stage=_stage();
  
  window.simLabel('🕳️ Black Hole — Event Horizon',0,4.9,0,7,'#a78bfa');
  window.simLabel('Schwarzschild radius · accretion disk · spaghettification',0,4.5,0,6,'#6ee7ff');
  
  // Starfield background
  const bg = _mk('a-sphere',{
    position:`${ox} ${oy+2.5} ${oz}`,
    radius:'7',
    material:'shader:flat;color:#000005;side:back'
  });
  stage.appendChild(bg);
  
  // Stars
  for(let i=0;i<200;i++){
    const phi = Math.random()*Math.PI*2;
    const theta = Math.random()*Math.PI;
    const r = 6.5;
    const x = r*Math.sin(theta)*Math.cos(phi);
    const y = r*Math.cos(theta);
    const z = r*Math.sin(theta)*Math.sin(phi);
    const star = _mk('a-sphere',{
      position:`${ox+x} ${oy+2.5+y} ${oz+z}`,
      radius: Math.random()*0.02+0.008,
      material:`shader:flat;color:${Math.random()<0.1?'#f4d57a':'#fff'};opacity:${Math.random()*0.8+0.2};transparent:true`
    });
    stage.appendChild(star);
  }
  
  // Central black sphere
  const bh = _mk('a-sphere',{
    position:`${ox} ${oy+2.5} ${oz}`,
    radius:'0.5',
    material:'shader:flat;color:#000;opacity:1'
  });
  stage.appendChild(bh);
  
  // Photon sphere (outer glow)
  const photon = _mk('a-ring',{
    position:`${ox} ${oy+2.5} ${oz}`,
    rotation:'0 0 0',
    'radius-inner':'0.55','radius-outer':'0.62',
    material:'shader:flat;color:#f4d57a;opacity:0.6;transparent:true;side:double',
    animation:'property:rotation;to:0 0 360;loop:true;dur:8000;easing:linear'
  });
  stage.appendChild(photon);
  
  // Accretion disk — multi-ring
  for(let i=0;i<8;i++){
    const r = 0.7 + i*0.15;
    const opacity = 0.8 - i*0.08;
    const color = i<3?'#f4d57a':(i<5?'#e76f51':'#a78bfa');
    const disk = _mk('a-ring',{
      position:`${ox} ${oy+2.5} ${oz}`,
      rotation:'-75 0 0',
      'radius-inner':r,'radius-outer':r+0.12,
      material:`shader:flat;color:${color};opacity:${opacity};transparent:true;side:double`,
      animation:`property:rotation;to:-75 ${i%2===0?360:-360} 0;loop:true;dur:${3000+i*500};easing:linear`
    });
    stage.appendChild(disk);
  }
  
  // Labels
  window.simLabel('Event Horizon',-1.5,2.8,0.3,3,'#f4d57a');
  window.simLabel('Accretion Disk',1.8,3.0,0.3,3,'#e76f51');
  window.simLabel('r_s = 2GM/c²',0,1.7,1.5,3,'#6ee7ff');
  window.simLabel('Time dilates near r_s',0,1.4,1.5,4,'#9ba4b5');
}

// ═══ FIREWORKS ═══
function simFireworks(){
  const {x:ox,y:oy,z:oz}=_O(); const stage=_stage();
  window.simLabel('🎆 Fireworks',0,4.9,0,6,'#f4d57a');
  
  const COLORS=['#f4d57a','#e76f51','#6ee7ff','#a78bfa','#22c55e','#ff69b4'];
  
  function launch(){
    if(window.curSim !== 'fireworks') return;
    const cx = ox + (Math.random()*4 - 2);
    const cy = oy + 2 + Math.random()*1.5;
    const cz = oz + (Math.random()*2 - 1);
    const color = COLORS[Math.floor(Math.random()*COLORS.length)];
    
    // Rising trail
    const rocket = _mk('a-sphere',{
      position:`${cx} ${oy+0.3} ${cz}`,
      radius:'0.04',
      material:`shader:flat;color:${color};emissive:${color};emissiveIntensity:2`,
      animation:`property:position;to:${cx} ${cy} ${cz};dur:800;easing:easeOutQuad`
    });
    stage.appendChild(rocket);
    
    setTimeout(()=>{
      if(rocket.parentNode) rocket.parentNode.removeChild(rocket);
      // Burst
      const N = 24;
      for(let i=0;i<N;i++){
        const theta = (i/N)*Math.PI*2;
        const phi = Math.random()*Math.PI - Math.PI/2;
        const r = 1.2;
        const dx = r*Math.cos(theta)*Math.cos(phi);
        const dy = r*Math.sin(phi);
        const dz = r*Math.sin(theta)*Math.cos(phi);
        const p = _mk('a-sphere',{
          position:`${cx} ${cy} ${cz}`,
          radius:'0.05',
          material:`shader:flat;color:${color};emissive:${color};emissiveIntensity:2;opacity:1;transparent:true`,
          animation__pos:`property:position;to:${cx+dx} ${cy+dy-0.3} ${cz+dz};dur:1500;easing:easeOutQuad`,
          animation__fade:`property:material.opacity;to:0;dur:1500;easing:easeInQuad`
        });
        stage.appendChild(p);
        setTimeout(()=>{if(p.parentNode) p.parentNode.removeChild(p)}, 1600);
      }
    }, 820);
    
    setTimeout(launch, 600 + Math.random()*800);
  }
  
  launch();
}

// ═══ LIGHTNING ═══
function simLightning(){
  const {x:ox,y:oy,z:oz}=_O(); const stage=_stage();
  window.simLabel('⚡ Lightning Storm',0,5.2,0,6,'#6ee7ff');
  window.simLabel('Plasma bolts · ~30,000°C · 5× sun surface temp',0,4.8,0,6,'#9ba4b5');
  
  // Dark cloud
  for(let i=0;i<10;i++){
    const cx = ox + (Math.random()*5-2.5);
    const cz = oz + (Math.random()*3-1.5);
    const cloud = _mk('a-sphere',{
      position:`${cx} ${oy+4.2} ${cz}`,
      radius: 0.4+Math.random()*0.4,
      material:'color:#1a1a2e;opacity:0.85;transparent:true;shader:standard;roughness:0.9'
    });
    stage.appendChild(cloud);
  }
  
  // Ground
  const ground = _mk('a-plane',{
    position:`${ox} ${oy+0.01} ${oz}`, rotation:'-90 0 0',
    width:'6', height:'6',
    material:'color:#111;metalness:0.3;roughness:0.7;shader:standard'
  });
  stage.appendChild(ground);
  
  function strike(){
    if(window.curSim !== 'lightning') return;
    const sx = ox + (Math.random()*3-1.5);
    const sz = oz + (Math.random()*2-1);
    const ex = sx + (Math.random()*0.5-0.25);
    const ez = sz + (Math.random()*0.5-0.25);
    
    // Main bolt — zigzag
    const segments = 8;
    const prev = {x:sx, y:oy+3.8, z:sz};
    const bolts = [];
    for(let i=1;i<=segments;i++){
      const t = i/segments;
      const nx = sx + (ex-sx)*t + (Math.random()*0.3-0.15);
      const ny = (oy+3.8) - (oy+3.8 - oy)*t;
      const nz = sz + (ez-sz)*t + (Math.random()*0.3-0.15);
      // Line using a-entity with line component
      const bolt = _mk('a-entity',{
        line:`start:${prev.x} ${prev.y} ${prev.z};end:${nx} ${ny} ${nz};color:#ffffff;opacity:1`
      });
      stage.appendChild(bolt);
      bolts.push(bolt);
      // Glowing sphere at each joint
      const glow = _mk('a-sphere',{
        position:`${nx} ${ny} ${nz}`, radius:'0.08',
        material:'color:#ccefff;emissive:#6ee7ff;emissiveIntensity:3;shader:flat'
      });
      stage.appendChild(glow);
      bolts.push(glow);
      prev.x=nx;prev.y=ny;prev.z=nz;
    }
    // Ground flash
    const flash = _mk('a-circle',{
      position:`${ex} ${oy+0.02} ${ez}`, rotation:'-90 0 0',
      radius:'0.8',
      material:'shader:flat;color:#ffffff;opacity:0.8;transparent:true;side:double'
    });
    stage.appendChild(flash);
    bolts.push(flash);
    
    setTimeout(()=>{
      bolts.forEach(b=>{if(b.parentNode) b.parentNode.removeChild(b)});
    }, 150);
    
    setTimeout(strike, 800+Math.random()*2000);
  }
  
  strike();
}

// ═══ VOLCANO ═══
function simVolcano(){
  const {x:ox,y:oy,z:oz}=_O(); const stage=_stage();
  window.simLabel('🌋 Volcanic Eruption',0,5,0,6,'#e76f51');
  
  // Mountain (cone)
  const mountain = _mk('a-cone',{
    position:`${ox} ${oy+1.2} ${oz}`,
    'radius-bottom':'1.5','radius-top':'0.35',
    height:'2.2',
    material:'color:#3a2418;roughness:0.95;shader:standard'
  });
  stage.appendChild(mountain);
  
  // Crater (darker inner cone)
  const crater = _mk('a-cylinder',{
    position:`${ox} ${oy+2.3} ${oz}`,
    radius:'0.32',height:'0.15',
    material:'color:#1a0a08;shader:standard'
  });
  stage.appendChild(crater);
  
  // Lava glow at crater
  const glow = _mk('a-sphere',{
    position:`${ox} ${oy+2.35} ${oz}`,
    radius:'0.3',
    material:'color:#ff4500;emissive:#ff4500;emissiveIntensity:1.5;shader:flat;opacity:0.9;transparent:true',
    animation:'property:scale;dir:alternate;dur:600;loop:true;to:1.15 1.15 1.15;easing:easeInOutQuad'
  });
  stage.appendChild(glow);
  
  // Lava flows (red streaks down the side)
  const flowPositions = [[0.3,0,0.1],[-0.2,0,0.25],[0.1,0,-0.28]];
  flowPositions.forEach((p,i)=>{
    const flow = _mk('a-cylinder',{
      position:`${ox+p[0]} ${oy+1.6} ${oz+p[2]}`,
      radius:'0.08', height:'1.5',
      rotation:`${p[0]*15} 0 ${p[2]*15}`,
      material:'color:#ff4500;emissive:#ff6600;emissiveIntensity:1.2;shader:standard;metalness:0.4;roughness:0.3'
    });
    stage.appendChild(flow);
  });
  
  // Continuous lava ejections
  function erupt(){
    if(window.curSim !== 'volcano') return;
    for(let i=0;i<5;i++){
      const angle = Math.random()*Math.PI*2;
      const speed = 0.3+Math.random()*0.4;
      const dx = Math.cos(angle)*speed;
      const dz = Math.sin(angle)*speed;
      const lava = _mk('a-sphere',{
        position:`${ox} ${oy+2.4} ${oz}`,
        radius: 0.06+Math.random()*0.06,
        material:'color:#ff4500;emissive:#ff4500;emissiveIntensity:2;shader:flat',
        animation:`property:position;to:${ox+dx} ${oy+0.3} ${oz+dz};dur:2000;easing:easeInQuad`
      });
      stage.appendChild(lava);
      setTimeout(()=>{if(lava.parentNode) lava.parentNode.removeChild(lava)}, 2100);
    }
    setTimeout(erupt, 300);
  }
  erupt();
  
  // Ash smoke
  function puff(){
    if(window.curSim !== 'volcano') return;
    const smoke = _mk('a-sphere',{
      position:`${ox} ${oy+2.5} ${oz}`,
      radius:'0.3',
      material:'color:#555;opacity:0.6;transparent:true;shader:standard',
      animation__pos:`property:position;to:${ox+(Math.random()-0.5)*0.6} ${oy+4.5} ${oz+(Math.random()-0.5)*0.6};dur:3500;easing:easeOutQuad`,
      animation__scale:'property:scale;to:3 3 3;dur:3500;easing:easeOutQuad',
      animation__fade:'property:material.opacity;to:0;dur:3500;easing:linear'
    });
    stage.appendChild(smoke);
    setTimeout(()=>{if(smoke.parentNode) smoke.parentNode.removeChild(smoke)}, 3600);
    setTimeout(puff, 200);
  }
  puff();
}

// ═══ AURORA ═══
function simAurora(){
  const {x:ox,y:oy,z:oz}=_O(); const stage=_stage();
  window.simLabel('🌌 Aurora Borealis',0,5.2,0,6,'#22c55e');
  window.simLabel('Solar wind · magnetosphere · ionized particles',0,4.8,0,6,'#9ba4b5');
  
  // Dark sky
  const sky = _mk('a-sphere',{
    position:`${ox} ${oy+3} ${oz}`, radius:'7',
    material:'shader:flat;color:#02030a;side:back'
  });
  stage.appendChild(sky);
  
  // Stars
  for(let i=0;i<150;i++){
    const phi = Math.random()*Math.PI*2;
    const theta = Math.random()*Math.PI/2;
    const r = 6.5;
    const x = r*Math.sin(theta)*Math.cos(phi);
    const y = r*Math.cos(theta);
    const z = r*Math.sin(theta)*Math.sin(phi);
    const star = _mk('a-sphere',{
      position:`${ox+x} ${oy+y} ${oz+z}`, radius: Math.random()*0.015+0.005,
      material:'shader:flat;color:#fff;opacity:0.8;transparent:true'
    });
    stage.appendChild(star);
  }
  
  // Snowy ground
  const ground = _mk('a-plane',{
    position:`${ox} ${oy+0.02} ${oz}`, rotation:'-90 0 0',
    width:'10', height:'10',
    material:'color:#3a4a6a;metalness:0.2;roughness:0.4;shader:standard'
  });
  stage.appendChild(ground);
  
  // Mountain silhouettes
  for(let i=-2;i<=2;i++){
    const m = _mk('a-cone',{
      position:`${ox+i*1.8} ${oy+0.8} ${oz-3}`,
      'radius-bottom':'1','radius-top':'0.1','height':'1.6',
      material:'color:#050510;shader:flat'
    });
    stage.appendChild(m);
  }
  
  // Aurora ribbons (vertical waving bands)
  const colors = ['#22c55e','#22c5c5','#7fff00'];
  for(let band=0; band<6; band++){
    const cx = ox + (band-2.5)*1.2;
    for(let slice=0; slice<12; slice++){
      const y = oy + 2 + slice*0.28;
      const ribbon = _mk('a-plane',{
        position:`${cx} ${y} ${oz-1.5}`,
        width:'1.2', height:'0.3',
        material:`shader:flat;color:${colors[band%3]};opacity:${0.15+Math.random()*0.15};transparent:true;side:double`,
        animation:`property:rotation;dir:alternate;loop:true;dur:${3000+slice*200};to:0 ${15+slice*2} 0;easing:easeInOutSine`
      });
      stage.appendChild(ribbon);
    }
  }
  
  // Top band
  const topBand = _mk('a-ring',{
    position:`${ox} ${oy+5.5} ${oz-1}`, rotation:'-90 0 0',
    'radius-inner':'2.8','radius-outer':'3.2',
    material:'shader:flat;color:#22c55e;opacity:0.5;transparent:true;side:double',
    animation:'property:rotation;to:-90 360 0;loop:true;dur:15000;easing:linear'
  });
  stage.appendChild(topBand);
}

// ═══ DNA REPLICATION ═══
function simDNAReplication(){
  const {x:ox,y:oy,z:oz}=_O(); const stage=_stage();
  window.simLabel('🧬 DNA Replication Fork',0,5,0,7,'#a78bfa');
  window.simLabel('Helicase unzips · polymerase copies both strands',0,4.6,0,6,'#6ee7ff');
  
  // The Y fork
  // Main trunk (double helix region) going into the fork
  const rungs = 18;
  const strand1Color = '#6ee7ff';
  const strand2Color = '#f4d57a';
  
  // Double helix before the fork
  for(let i=0; i<rungs; i++){
    const y = oy + 1 + i*0.15;
    const angle = i*0.8;
    const r = 0.25;
    // Left backbone
    const p1 = _mk('a-sphere',{
      position:`${ox + Math.cos(angle)*r} ${y} ${oz + Math.sin(angle)*r}`,
      radius:'0.06',
      material:`color:${strand1Color};emissive:${strand1Color};emissiveIntensity:0.4;shader:standard`
    });
    stage.appendChild(p1);
    // Right backbone
    const p2 = _mk('a-sphere',{
      position:`${ox + Math.cos(angle+Math.PI)*r} ${y} ${oz + Math.sin(angle+Math.PI)*r}`,
      radius:'0.06',
      material:`color:${strand2Color};emissive:${strand2Color};emissiveIntensity:0.4;shader:standard`
    });
    stage.appendChild(p2);
    // Rung (base pair)
    if(i%2===0){
      const mid = _mk('a-cylinder',{
        position:`${ox} ${y} ${oz}`, rotation:`0 0 90`,
        radius:'0.015', height: r*2,
        material:'color:#aaa;shader:standard',
      });
      mid.setAttribute('rotation', `0 ${-angle*180/Math.PI} 90`);
      stage.appendChild(mid);
    }
  }
  
  // Fork point marker (helicase)
  const helicase = _mk('a-sphere',{
    position:`${ox} ${oy+3.8} ${oz}`, radius:'0.22',
    material:'color:#e76f51;emissive:#e76f51;emissiveIntensity:0.6;shader:standard',
    animation:'property:scale;dir:alternate;dur:800;loop:true;to:1.15 1.15 1.15'
  });
  stage.appendChild(helicase);
  window.simLabel('Helicase',0.5,3.8,0.2,2.5,'#e76f51');
  
  // Two diverging strands (leading and lagging) as vertical lines branching
  for(let i=0;i<12;i++){
    const y = oy + 3.9 + i*0.13;
    const offset = 0.25 + i*0.04;
    // Left (leading) strand
    const lead = _mk('a-sphere',{
      position:`${ox-offset} ${y} ${oz}`, radius:'0.06',
      material:`color:${strand1Color};emissive:${strand1Color};emissiveIntensity:0.3;shader:standard`
    });
    stage.appendChild(lead);
    // Right (lagging) strand — Okazaki fragments shown as spheres with gaps
    if(i%3!==0){
      const lag = _mk('a-sphere',{
        position:`${ox+offset} ${y} ${oz}`, radius:'0.06',
        material:`color:${strand2Color};emissive:${strand2Color};emissiveIntensity:0.3;shader:standard`
      });
      stage.appendChild(lag);
    }
  }
  
  // DNA Polymerase markers (moving)
  const pol1 = _mk('a-sphere',{
    position:`${ox-0.5} ${oy+4.5} ${oz}`, radius:'0.12',
    material:'color:#22c55e;emissive:#22c55e;emissiveIntensity:0.8;shader:standard',
    animation:'property:position;dir:alternate;loop:true;dur:3000;to:'+(ox-0.9)+' '+(oy+5.5)+' '+oz+';easing:easeInOutSine'
  });
  stage.appendChild(pol1);
  window.simLabel('Polymerase',-1.2,5.3,0.2,2.5,'#22c55e');
  
  const pol2 = _mk('a-sphere',{
    position:`${ox+0.5} ${oy+4.5} ${oz}`, radius:'0.12',
    material:'color:#f4d57a;emissive:#f4d57a;emissiveIntensity:0.8;shader:standard',
    animation:'property:position;dir:alternate;loop:true;dur:2000;to:'+(ox+0.9)+' '+(oy+4.9)+' '+oz+';easing:easeInOutSine'
  });
  stage.appendChild(pol2);
  
  // Labels
  window.simLabel('Leading Strand',-1.2,4.2,0.1,3,'#6ee7ff');
  window.simLabel('Lagging Strand',1.2,4.2,0.1,3,'#f4d57a');
  window.simLabel('(Okazaki fragments)',1.3,3.9,0.1,2.5,'#9ba4b5');
  window.simLabel('Parent DNA',0,0.6,0,3,'#9ba4b5');
}

})();
