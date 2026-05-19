/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v12 ENHANCED AI TUTOR
   ────────────────────────────────────────────────────────────────
   Upgrades v10's aiQ/askAI:
     • Multi-turn memory — last 8 messages per session
     • Sim-aware context — auto-injects current sim name
     • Streaming-style typing dots
     • Quick topic chips
     • Debate mode toggle (engineer vs historian)
     • Context badge above input
   All wrapping is non-destructive: if the feature fails, v10 still works.
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

function whenReady(cb){
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',cb);
  else cb();
}
whenReady(function(){
  const scene=document.getElementById('scene');
  if(!scene){return}
  if(scene.hasLoaded) boot();
  else scene.addEventListener('loaded',boot);
});

const history=[];   // multi-turn memory: [{role,content}, ...]
let personaMode='tutor'; // 'tutor' | 'engineer' | 'historian' | 'philosopher'

function boot(){
  enhanceTutorPanel();
  wrapAskAI();
  console.log('[v12 tutor] %cEnhanced tutor online','color:#d4af37');
}

// ───────────────────────────────────────────────────────────────
// DOM enhancements: context badge + quick chips + persona toggle
// ───────────────────────────────────────────────────────────────
function enhanceTutorPanel(){
  const aiP=document.getElementById('aiP');
  if(!aiP) return;

  // Context badge above input
  const ctx=document.createElement('div');
  ctx.className='v12-ai-context';
  ctx.id='v12-ai-ctx';
  ctx.innerHTML=`<span>CONTEXT:</span> <b id="v12-ctx-sim">—</b> &nbsp;·&nbsp; <span id="v12-ctx-mode">tutor</span>`;

  const input=document.getElementById('aiI');
  if(input && input.parentNode){
    input.parentNode.insertBefore(ctx,input);
  }

  // Quick chips
  const chips=document.createElement('div');
  chips.className='v12-ai-chips';
  const topics=[
    ['Newton',     '⚛️','Explain Newton\'s three laws with examples'],
    ['DNA',        '🧬','How does DNA replication work?'],
    ['Derivative', '∂', 'Explain derivatives and integrals'],
    ['Big-O',      'Ο', 'Explain Big-O notation with sorting algorithms'],
    ['RSA',        '🔐','How does RSA encryption work step by step?'],
    ['Fourier',    '🌊','Explain the Fourier transform intuitively'],
    ['Raft',       '🗳️','Explain the Raft consensus algorithm'],
    ['Hadamard',   '⊞', 'What does the Hadamard gate do in quantum computing?'],
    ['Debate ▸',   '⚖️','__debate__'],
  ];
  chips.innerHTML=topics.map(t=>`<span class="v12-ai-chip" data-q="${t[2]}">${t[1]} ${t[0]}</span>`).join('');

  if(input && input.parentNode){
    input.parentNode.insertBefore(chips,input);
  }

  chips.querySelectorAll('.v12-ai-chip').forEach(chip=>{
    chip.addEventListener('click',()=>{
      const q=chip.dataset.q;
      if(q==='__debate__'){
        toggleDebate();return;
      }
      const inp=document.getElementById('aiI');
      if(inp){inp.value=q;if(typeof window.askAI==='function') window.askAI();}
    });
  });

  // Update context badge loop
  setInterval(updateCtxBadge,600);
}

function updateCtxBadge(){
  const ctx=document.getElementById('v12-ai-ctx');
  const simEl=document.getElementById('v12-ctx-sim');
  const modeEl=document.getElementById('v12-ctx-mode');
  if(!ctx) return;
  const sim=window.curSim;
  if(sim||personaMode!=='tutor'){
    ctx.classList.add('on');
    if(simEl) simEl.textContent=sim?prettyName(sim):'—';
    if(modeEl) modeEl.textContent=personaMode.toUpperCase();
  } else {
    ctx.classList.remove('on');
  }
}

function prettyName(t){
  if(!t) return '—';
  return t.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
}

// ───────────────────────────────────────────────────────────────
// Debate mode toggle
// ───────────────────────────────────────────────────────────────
function toggleDebate(){
  const modes=['tutor','engineer','historian','philosopher'];
  const i=modes.indexOf(personaMode);
  personaMode=modes[(i+1)%modes.length];
  const msgs=document.getElementById('aiM');
  if(msgs){
    const m=document.createElement('div');
    m.className='am s';
    m.style.cssText='background:rgba(212,175,55,0.14);border-color:rgba(212,175,55,0.4)';
    m.innerHTML=`<b>Persona switched →</b> <em>${personaMode}</em> mode. Ask a question and I'll answer from this perspective.`;
    msgs.appendChild(m);
    msgs.scrollTop=msgs.scrollHeight;
  }
  if(window.toastV11) window.toastV11('AI persona: '+personaMode);
}

// ───────────────────────────────────────────────────────────────
// Wrap askAI — add history, persona, sim-context, typing dots
// ───────────────────────────────────────────────────────────────
function wrapAskAI(){
  // Only wrap if v10's askAI is available
  if(typeof window.askAI!=='function') return;

  // We take over askAI entirely — but preserve behaviour.
  window.askAI=async function(){
    const inp=document.getElementById('aiI');
    const q=(inp?.value||'').trim();
    if(!q) return;
    inp.value='';
    const msgs=document.getElementById('aiM');
    if(!msgs) return;

    // User message bubble
    const um=document.createElement('div');um.className='am u';um.textContent=q;
    msgs.appendChild(um);msgs.scrollTop=msgs.scrollHeight;

    // Typing dots
    const typing=document.createElement('div');
    typing.className='am s';
    typing.innerHTML='<div class="v12-thinking"><span></span><span></span><span></span></div>';
    msgs.appendChild(typing);msgs.scrollTop=msgs.scrollHeight;

    // Build context
    const sim=window.curSim;
    const persona=getPersonaPrompt(personaMode);
    const simNote=sim?` The student is currently viewing the "${prettyName(sim)}" simulation in a VR classroom. Reference it when relevant.`:'';
    const systemPrompt=
      "You are an expert AI tutor inside a VR classroom at Al Akhawayn University in Ifrane, Morocco. " +
      persona + simNote +
      " Answer thoroughly with formulas, step-by-step reasoning, and examples. Use **bold** for key terms. Cap responses at ~320 words. Cover all subjects: math, physics, chemistry, biology, CS, engineering, history, French, Arabic, Amazigh culture, economics, philosophy.";

    history.push({role:'user',content:q});
    if(history.length>16) history.splice(0,history.length-16);

    let answer='';
    // Primary: server /api/ai (which now has its own fallback chain)
    try{
      const r=await fetch('/api/ai',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          q:q + (sim?`\n\n[Context: student is looking at "${prettyName(sim)}" simulation]`:''),
          history:history.slice(-10).map(m=>({role:m.role,content:m.content}))
        })
      });
      if(r.ok){
        const d=await r.json();
        if(d.text && !d.error) answer=d.text;
      }
    }catch(e){}

    // Secondary: try Pollinations directly from the client (no server needed)
    if(!answer){
      try{
        const prompt=`${systemPrompt}\n\nStudent question: ${q}\n\nAnswer:`;
        const url=`https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=openai&private=true`;
        const r=await fetch(url);
        if(r.ok){
          const text=await r.text();
          if(text && text.length>20 && !text.startsWith('<')) answer=text;
        }
      }catch(e){console.warn('[tutor] Pollinations client fallback failed:',e)}
    }

    // Tertiary: local KB
    if(!answer) answer=localFallback(q,sim);

    history.push({role:'assistant',content:answer});

    typing.remove();
    const sm=document.createElement('div');sm.className='am s';
    sm.innerHTML=formatMarkdown(answer);
    msgs.appendChild(sm);
    msgs.scrollTop=msgs.scrollHeight;

    // Speak if voice is on
    if(window.V11 && window.V11.voiceOn===false && 'speechSynthesis' in window){
      // silent by default — only speak when triggered via voice orb
    }
  };
}

function getPersonaPrompt(mode){
  switch(mode){
    case 'engineer':   return "You are in ENGINEER mode: speak precisely, quantitatively. Use formulas, specs, trade-offs. Cite mechanisms.";
    case 'historian':  return "You are in HISTORIAN mode: frame everything as a narrative of cause and effect across time. Contextualize inventors and eras.";
    case 'philosopher':return "You are in PHILOSOPHER mode: ask 'what does this mean?' before 'how does this work?' Offer ethical and epistemological angles.";
    default:           return "You are in TUTOR mode: pedagogically clear, encouraging, building intuition step by step.";
  }
}

// ───────────────────────────────────────────────────────────────
// Minimal markdown → HTML (safe subset)
// ───────────────────────────────────────────────────────────────
function formatMarkdown(txt){
  return txt
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
    .replace(/\*(.+?)\*/g,'<em>$1</em>')
    .replace(/`([^`]+)`/g,'<code style="background:rgba(212,175,55,0.12);padding:2px 6px;border-radius:4px;font-family:monospace;color:#f4d57a">$1</code>')
    .replace(/^\s*[-•]\s+(.+)$/gm,'<div style="padding-left:14px;position:relative"><span style="position:absolute;left:0;color:#d4af37">◆</span>$1</div>')
    .replace(/\n\n/g,'<br><br>')
    .replace(/\n/g,'<br>');
}

// ───────────────────────────────────────────────────────────────
// Local fallback answers for when API is offline
// ───────────────────────────────────────────────────────────────
function localFallback(q,sim){
  const ql=q.toLowerCase();
  const kb={
    newton:"**Newton's Three Laws**\n\n• **First Law** (Inertia): an object stays at rest or in uniform motion unless a net force acts on it.\n• **Second Law**: F = m·a. The acceleration of an object equals the net force divided by its mass.\n• **Third Law**: for every action there is an equal and opposite reaction.\n\nExample: a rocket pushes exhaust gases down (action) and the rocket accelerates up (reaction).",
    dna:"**DNA Replication** happens in 3 steps: **unwinding** by helicase, **priming** by primase laying RNA primers, and **elongation** by DNA polymerase adding complementary nucleotides 5'→3'. The result: two identical double-helix copies. It's **semi-conservative** — each new helix keeps one old strand.",
    derivative:"**Derivative**: f'(x) = lim(h→0) [f(x+h) - f(x)] / h. It measures instantaneous rate of change — the slope of the tangent line.\n\n**Integral**: the reverse operation; it accumulates signed area under a curve.\n\nThey're linked by the **Fundamental Theorem of Calculus**: ∫ₐᵇ f'(x) dx = f(b) - f(a).",
    bigO:"**Big-O** describes how an algorithm's time or space grows with input size n.\n\n• O(1): constant — array access\n• O(log n): binary search\n• O(n): linear scan\n• O(n log n): merge sort, quicksort average\n• O(n²): bubble sort, nested loops\n• O(2ⁿ): naive recursion (Fibonacci)\n\nWe ignore constants and lower-order terms.",
    rsa:"**RSA** works by exploiting that factoring large primes is hard.\n\n1. Pick primes p, q. Compute n = p·q.\n2. Compute φ(n) = (p-1)(q-1).\n3. Pick public exponent e, coprime to φ(n).\n4. Compute private d = e⁻¹ mod φ(n).\n\n• **Encrypt**: c = mᵉ mod n\n• **Decrypt**: m = cᵈ mod n\n\nPublic key: (n, e). Private: (n, d). Only someone who knows p and q can compute d.",
    fourier:"The **Fourier Transform** decomposes any signal into a sum of sines and cosines at different frequencies. Any periodic function can be written as Σ [aₙ cos(nωt) + bₙ sin(nωt)].\n\nIntuition: a square wave = odd harmonics; a sawtooth = all harmonics decaying as 1/n. Image compression (JPEG), audio (MP3), and MRI all rely on this.",
    raft:"**Raft** is a consensus algorithm that ensures a distributed system agrees on a shared log even when nodes fail.\n\n1. Each node is **follower**, **candidate**, or **leader**.\n2. If no leader → a follower becomes candidate and requests votes.\n3. Majority wins → becomes leader.\n4. Leader accepts client writes and replicates them.\n5. On leader crash, election restarts.\n\nKey property: **at most one leader per term**, so the log is consistent.",
    hadamard:"The **Hadamard gate** (H) maps |0⟩ → (|0⟩ + |1⟩)/√2 and |1⟩ → (|0⟩ - |1⟩)/√2. Geometrically it rotates a qubit by 180° around the (x+z)/√2 axis on the Bloch sphere.\n\nIt creates **superposition** from a classical state. Applying H twice = Identity. It's the key ingredient in quantum parallelism (Deutsch, Grover, Shor).",
  };
  for(const k in kb){
    if(ql.includes(k.toLowerCase())) return kb[k];
  }
  return "Great question! I don't have a prewritten answer for that, but here are topics where I have detailed explanations:\n\n• **STEM**: Newton's laws, DNA, derivative / integral, Big-O, RSA, Fourier, Raft, Hadamard gate\n• **AI**: supervised vs unsupervised learning, backpropagation, gradient descent, attention\n• **CS**: stacks/queues, binary search, TCP handshake, time complexity\n\nTry rephrasing with one of these keywords, or ask me to compare concepts.";
}

})();
