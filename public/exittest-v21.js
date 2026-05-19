/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v21 EXIT TEST (MIXED BILINGUAL)
   ────────────────────────────────────────────────────────────────
   Replaces v20 exit test. Now:
     • 8 questions mixing English + French
     • Q1 (intro) and Q7 (future plans) are in French — like
       real Moroccan university exit interviews
     • Other questions in English
     • Voice recognition auto-switches language per question
     • Each question shows its language flag
     • AI grades each answer in whichever language the student used
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

// Kill the v20 exit test completely
window.addEventListener('load',function(){
  setTimeout(function(){
    // Remove old button
    const oldBtn=document.getElementById('v20-launch');
    if(oldBtn) oldBtn.remove();
    // Remove old sidebar card
    document.querySelectorAll('[data-v20-card]').forEach(el=>el.remove());
  },1000);
});

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else setTimeout(init,200);

// ─── MIXED QUESTIONS (like real exit interview) ───────────────
// l = language ("en" | "fr")
const QUESTIONS=[
  {l:'fr',t:'introduction',q:"Présentez-vous en français — votre nom, votre formation, et parlez-moi d'un projet dont vous êtes fier.",hint:"Parlez lentement et clairement."},
  {l:'en',t:'technical',q:"Explain the difference between a stack and a queue, and give a real-world use case for each.",hint:"LIFO vs FIFO."},
  {l:'en',t:'technical',q:"What is Big-O notation? Give the time complexity of binary search and explain why.",hint:"Search space halves each iteration."},
  {l:'en',t:'ai',q:"Explain supervised vs unsupervised vs reinforcement learning, with one example of each.",hint:"Labeled data vs clustering vs rewards."},
  {l:'en',t:'system-design',q:"How would you design a URL shortener like bit.ly? Cover the database, the hashing, and handling collisions.",hint:"Think about scale and lookup speed."},
  {l:'en',t:'technical',q:"Describe how the TCP 3-way handshake works. Why is it three steps and not two?",hint:"SYN, SYN-ACK, ACK."},
  {l:'fr',t:'career',q:"Où vous voyez-vous dans 5 ans ? Quel type de travail en informatique souhaitez-vous faire après vos études ?",hint:"Industrie ? Recherche ? Startup ?"},
  {l:'en',t:'reflection',q:"What was the hardest CS concept you learned, and how did you finally understand it? Be specific and honest.",hint:"Think concretely — a specific breakthrough moment."}
];

const STATE={
  idx:0,answers:[],startedAt:0,questionStart:0,
  rec:null,liveTranscript:'',timerInt:null
};

function init(){
  injectCSS();
  addLaunchButton();
  addSidebarCard();
}

function injectCSS(){
  if(document.getElementById('v21-exit-css')) return;
  const s=document.createElement('style');
  s.id='v21-exit-css';
  s.textContent=`
    #v21-exit{position:fixed;inset:0;z-index:2147483646;display:none;overflow-y:auto;
      background:radial-gradient(ellipse at center,rgba(14,18,32,0.78),rgba(5,7,13,0.96));
      backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);padding:32px 20px;
      font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    #v21-exit.open{display:block;animation:v21fade .3s ease}
    @keyframes v21fade{from{opacity:0}to{opacity:1}}
    .v21-card{max-width:780px;margin:20px auto;padding:40px 44px;
      background:linear-gradient(180deg,rgba(14,18,32,0.98),rgba(7,9,18,0.99));
      border:1px solid rgba(212,175,55,0.45);border-radius:22px;
      box-shadow:0 40px 100px rgba(0,0,0,0.7),0 0 80px rgba(212,175,55,0.12);
      color:#f4efe4;position:relative}
    .v21-close{position:absolute;top:28px;right:32px;width:40px;height:40px;
      background:rgba(7,9,18,0.7);border:1px solid rgba(110,231,255,0.3);
      color:#9ba4b5;border-radius:10px;font-size:18px;cursor:pointer;
      display:flex;align-items:center;justify-content:center;transition:all .2s}
    .v21-close:hover{border-color:#e76f51;color:#e76f51;background:rgba(231,111,81,0.1)}

    .v21-badge{display:inline-block;padding:5px 14px;
      background:linear-gradient(90deg,#d4af37,#6ee7ff);color:#0a0d15;
      border-radius:999px;font-family:"Space Mono",monospace;
      font-size:10px;font-weight:700;letter-spacing:2.5px;margin-bottom:16px}
    .v21-title{font-family:"Cormorant Garamond",Georgia,serif;font-size:42px;
      font-weight:500;letter-spacing:-0.5px;margin:0 0 12px;color:#fff;line-height:1.05}
    .v21-title em{font-style:italic;background:linear-gradient(135deg,#f4d57a,#6ee7ff);
      -webkit-background-clip:text;background-clip:text;color:transparent}
    .v21-sub{color:rgba(244,239,228,0.7);font-size:15px;line-height:1.6;margin:0 0 22px}

    .v21-qlist{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 20px;
      padding:14px;background:rgba(5,7,13,0.6);border:1px solid rgba(110,231,255,0.18);
      border-radius:14px}
    .v21-qitem{padding:10px 8px;background:rgba(7,9,18,0.7);border-radius:8px;
      text-align:center;font-family:"Space Mono",monospace;font-size:10px;
      letter-spacing:1.5px;text-transform:uppercase;color:#9ba4b5;
      border:1px solid rgba(110,231,255,0.1)}
    .v21-qitem .flag{font-size:16px;margin-bottom:3px;display:block}
    .v21-qitem b{color:#f4d57a;display:block;font-size:9px;margin-top:2px}

    .v21-overview{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:24px}
    .v21-stat{padding:12px 14px;background:rgba(7,9,18,0.6);
      border:1px solid rgba(110,231,255,0.18);border-radius:12px}
    .v21-stat .n{font-family:"Cormorant Garamond",serif;font-size:28px;color:#f4d57a;line-height:1}
    .v21-stat .l{font-family:"Space Mono",monospace;font-size:9px;letter-spacing:1.5px;
      text-transform:uppercase;color:#9ba4b5;margin-top:3px}

    .v21-start-btn{width:100%;padding:18px;margin-top:8px;
      background:linear-gradient(135deg,#f4d57a,#d4af37);color:#0a0d15;border:none;
      border-radius:14px;font-family:"Space Mono",monospace;font-size:13px;
      font-weight:700;letter-spacing:2px;text-transform:uppercase;cursor:pointer;
      box-shadow:0 12px 32px rgba(212,175,55,0.35);transition:all .25s}
    .v21-start-btn:hover{transform:translateY(-2px);
      box-shadow:0 18px 40px rgba(212,175,55,0.45);
      background:linear-gradient(135deg,#f8e29c,#f4d57a)}

    .v21-progress{display:flex;gap:4px;margin-bottom:24px}
    .v21-progress .p{flex:1;height:4px;background:rgba(110,231,255,0.15);border-radius:2px}
    .v21-progress .p.done{background:linear-gradient(90deg,#22c55e,#6ee7ff)}
    .v21-progress .p.cur{background:linear-gradient(90deg,#d4af37,#f4d57a);
      box-shadow:0 0 12px rgba(212,175,55,0.5)}

    .v21-qmeta{display:flex;align-items:center;gap:14px;margin-bottom:16px;flex-wrap:wrap}
    .v21-qnum{font-family:"Space Mono",monospace;font-size:11px;letter-spacing:2px;
      text-transform:uppercase;color:#d4af37;padding:6px 14px;
      background:rgba(212,175,55,0.08);border-left:3px solid #d4af37;
      border-radius:0 8px 8px 0}
    .v21-lang-tag{font-family:"Space Mono",monospace;font-size:11px;font-weight:700;
      padding:6px 12px;border-radius:999px;letter-spacing:1.5px}
    .v21-lang-tag.fr{background:rgba(59,130,246,0.15);color:#60a5fa;border:1px solid rgba(59,130,246,0.4)}
    .v21-lang-tag.en{background:rgba(34,197,94,0.15);color:#4ade80;border:1px solid rgba(34,197,94,0.4)}
    .v21-timer{margin-left:auto;font-family:"Space Mono",monospace;font-size:16px;
      font-weight:700;color:#f4d57a;padding:6px 14px;background:rgba(7,9,18,0.6);
      border:1px solid rgba(212,175,55,0.3);border-radius:999px;min-width:70px;text-align:center}
    .v21-timer.warn{color:#e76f51;border-color:#e76f51;animation:v21pulse 1s infinite}
    @keyframes v21pulse{0%,100%{box-shadow:0 0 0 0 rgba(231,111,81,0.5)}50%{box-shadow:0 0 0 8px rgba(231,111,81,0)}}

    .v21-question{font-family:"Cormorant Garamond",Georgia,serif;font-size:26px;
      font-weight:500;line-height:1.35;color:#fff;margin-bottom:8px}
    .v21-hint{color:rgba(244,239,228,0.5);font-size:13px;font-style:italic;margin-bottom:20px}

    .v21-answer{width:100%;min-height:180px;box-sizing:border-box;padding:18px 22px;
      background:rgba(5,7,13,0.8);border:1px solid rgba(110,231,255,0.25);
      border-radius:14px;color:#f4efe4;font-family:-apple-system,sans-serif;
      font-size:15px;line-height:1.5;outline:none;resize:vertical;transition:all .2s;margin-bottom:20px}
    .v21-answer:focus{border-color:#d4af37;background:rgba(14,18,32,0.9);
      box-shadow:0 0 0 3px rgba(212,175,55,0.12)}

    .v21-controls{display:flex;gap:10px;flex-wrap:wrap}
    .v21-mic,.v21-skip,.v21-next{padding:12px 20px;border:none;border-radius:12px;
      font-family:"Space Mono",monospace;font-size:11px;font-weight:700;
      letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;transition:all .2s;
      display:flex;align-items:center;gap:8px}
    .v21-mic{background:rgba(231,111,81,0.15);border:1px solid rgba(231,111,81,0.45);color:#e76f51}
    .v21-mic:hover{background:rgba(231,111,81,0.25);transform:translateY(-1px)}
    .v21-mic.listening{background:#e76f51;color:#fff;animation:v21pulse 1s infinite}
    .v21-skip{background:transparent;border:1px solid rgba(155,164,181,0.3);color:#9ba4b5}
    .v21-skip:hover{border-color:#9ba4b5;color:#f4efe4}
    .v21-next{margin-left:auto;background:linear-gradient(135deg,#f4d57a,#d4af37);color:#0a0d15;
      box-shadow:0 8px 20px rgba(212,175,55,0.3)}
    .v21-next:hover{transform:translateY(-2px);box-shadow:0 12px 26px rgba(212,175,55,0.45)}

    .v21-grading{text-align:center;padding:80px 20px}
    .v21-grading .spin{width:60px;height:60px;margin:0 auto 24px;
      border:3px solid rgba(212,175,55,0.15);border-top-color:#d4af37;
      border-radius:50%;animation:v21spin 0.8s linear infinite}
    @keyframes v21spin{to{transform:rotate(360deg)}}
    .v21-grading h3{font-family:"Cormorant Garamond",serif;font-size:28px;
      font-weight:500;margin:0 0 8px;color:#fff}
    .v21-grading p{color:#9ba4b5;font-size:13px;margin:0}

    .v21-report-header{text-align:center;padding:20px 0 24px;
      border-bottom:1px solid rgba(212,175,55,0.2);margin-bottom:24px}
    .v21-big-score{font-family:"Cormorant Garamond",serif;font-size:120px;
      font-weight:500;line-height:1;margin:12px 0;
      background:linear-gradient(135deg,#facc15,#f4d57a,#6ee7ff);
      -webkit-background-clip:text;background-clip:text;color:transparent}
    .v21-level{font-family:"Cormorant Garamond",serif;font-style:italic;
      font-size:24px;color:#f4d57a;font-weight:500}
    .v21-summary{padding:18px 22px;background:linear-gradient(90deg,rgba(212,175,55,0.08),transparent);
      border-left:3px solid #d4af37;border-radius:0 12px 12px 0;
      margin-bottom:24px;line-height:1.6;font-size:14px}
    .v21-per-q{margin-bottom:12px;padding:16px 20px;background:rgba(7,9,18,0.6);
      border:1px solid rgba(110,231,255,0.18);border-radius:14px}
    .v21-per-q h4{margin:0 0 10px;color:#f4d57a;font-family:"Cormorant Garamond",serif;
      font-size:18px;font-weight:500;display:flex;align-items:center;gap:10px}
    .v21-per-q .qs{margin-left:auto;font-family:"Space Mono",monospace;font-size:14px;
      color:#6ee7ff;background:rgba(110,231,255,0.12);padding:4px 10px;border-radius:8px}
    .v21-per-q .qtext{color:rgba(244,239,228,0.75);font-size:13px;line-height:1.5;margin-bottom:8px;font-style:italic}
    .v21-per-q .sec{margin-top:8px;font-size:13px;line-height:1.55}
    .v21-per-q .sec b{color:#6ee7ff}

    .v21-report-actions{display:flex;gap:10px;margin-top:24px}
    .v21-report-actions button{flex:1;padding:14px;
      background:linear-gradient(180deg,rgba(212,175,55,0.15),rgba(110,231,255,0.08));
      border:1px solid rgba(212,175,55,0.3);color:#f4d57a;border-radius:12px;
      font-family:"Space Mono",monospace;font-size:11px;font-weight:700;
      letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;transition:all .2s}
    .v21-report-actions button:hover{transform:translateY(-2px);
      box-shadow:0 8px 22px rgba(212,175,55,0.25);border-color:#d4af37}

    @media print{body *{visibility:hidden}.v21-card,.v21-card *{visibility:visible}
      #v21-exit{position:relative;background:#fff;backdrop-filter:none}
      .v21-card{box-shadow:none;border:none;background:#fff;color:#000;margin:0}
      .v21-close,.v21-report-actions{display:none!important}
      .v21-title,.v21-big-score{color:#000!important;-webkit-text-fill-color:#000}
      .v21-level,.v21-per-q h4{color:#000!important}}
    @media(max-width:600px){.v21-card{padding:28px 22px}.v21-title{font-size:30px}
      .v21-question{font-size:20px}.v21-overview,.v21-qlist{grid-template-columns:repeat(2,1fr)}
      .v21-big-score{font-size:80px}.v21-close{top:28px;right:24px}}
  `;
  document.head.appendChild(s);
}

function addLaunchButton(){
  const iv=setInterval(()=>{
    const hud=document.getElementById('hud');
    if(!hud || hud.style.display==='none' || !hud.style.display) return;
    if(document.getElementById('v21-launch')) return;
    const btn=document.createElement('button');
    btn.id='v21-launch';
    btn.innerHTML='🎓 Exit Test';
    Object.assign(btn.style,{
      position:'fixed',top:'14px',right:'180px',zIndex:'9900',
      padding:'10px 16px',
      background:'linear-gradient(135deg,rgba(231,111,81,0.95),rgba(212,175,55,0.9))',
      color:'#0a0d15',border:'none',borderRadius:'999px',
      fontFamily:'"Space Mono",monospace',fontSize:'11px',fontWeight:'700',
      letterSpacing:'1.5px',textTransform:'uppercase',cursor:'pointer',
      boxShadow:'0 8px 22px rgba(231,111,81,0.35),0 0 0 1px rgba(255,255,255,0.1) inset',
      transition:'all .22s'
    });
    btn.onmouseover=()=>{btn.style.transform='translateY(-2px)';btn.style.boxShadow='0 12px 28px rgba(231,111,81,0.5)'};
    btn.onmouseout=()=>{btn.style.transform='';btn.style.boxShadow='0 8px 22px rgba(231,111,81,0.35),0 0 0 1px rgba(255,255,255,0.1) inset'};
    btn.onclick=openTest;
    document.body.appendChild(btn);
  },800);
}

function addSidebarCard(){
  const iv=setInterval(()=>{
    const sb=document.getElementById('v17-sb-body');
    if(!sb) return;
    if(document.querySelector('[data-v21-card]')){clearInterval(iv);return}
    const cat=document.createElement('div');
    cat.className='v17-cat';
    cat.innerHTML='🎓 Exit Test (EN / FR mix)';
    sb.appendChild(cat);
    const card=document.createElement('div');
    card.className='v17-card';
    card.setAttribute('data-v21-card','1');
    card.style.cssText='background:linear-gradient(90deg,rgba(231,111,81,0.14),rgba(212,175,55,0.08));border-color:rgba(231,111,81,0.35)';
    card.innerHTML='<span class="i">🎓</span><div class="t"><b>CS Professor Interview</b><em>8 questions · mixed EN/FR · voice or text · AI-graded</em></div>';
    card.onclick=openTest;
    sb.appendChild(card);
    clearInterval(iv);
  },500);
}

function openTest(){
  let root=document.getElementById('v21-exit');
  if(!root){root=document.createElement('div');root.id='v21-exit';document.body.appendChild(root)}
  STATE.idx=0;STATE.answers=[];STATE.liveTranscript='';
  renderIntro(root);
  root.classList.add('open');
}

function closeTest(){
  const root=document.getElementById('v21-exit');if(root) root.classList.remove('open');
  if(STATE.rec){try{STATE.rec.stop()}catch(e){}}
  if(STATE.timerInt){clearInterval(STATE.timerInt);STATE.timerInt=null}
}
window.v21CloseTest=closeTest;

function renderIntro(root){
  const qlist=QUESTIONS.map((q,i)=>`
    <div class="v21-qitem">
      <span class="flag">${q.l==='fr'?'🇫🇷':'🇬🇧'}</span>
      Q${i+1}
      <b>${q.t.replace('-',' ')}</b>
    </div>`).join('');

  root.innerHTML=`
    <div class="v21-card">
      <button class="v21-close" onclick="window.v21CloseTest()">✕</button>
      <span class="v21-badge">EXIT INTERVIEW · BILINGUAL</span>
      <h1 class="v21-title">CS Professor <em>Exit Test</em></h1>
      <p class="v21-sub">A simulated oral interview by a senior professor at Al Akhawayn University. ${QUESTIONS.length} questions mixing <b>English and French</b> — just like real graduate interviews in Morocco. Introduction and career questions are in French; technical questions are in English. Answer by <b>typing</b> or <b>speaking</b>. Voice recognition switches language automatically per question.</p>

      <div class="v21-qlist">${qlist}</div>

      <div class="v21-overview">
        <div class="v21-stat"><div class="n">${QUESTIONS.length}</div><div class="l">Questions</div></div>
        <div class="v21-stat"><div class="n">2</div><div class="l">Languages</div></div>
        <div class="v21-stat"><div class="n">90s</div><div class="l">Per Question</div></div>
        <div class="v21-stat"><div class="n">AI</div><div class="l">Graded</div></div>
      </div>

      <button class="v21-start-btn" onclick="window.v21StartTest()">Begin Interview →</button>
    </div>
  `;
}

window.v21StartTest=function(){
  STATE.startedAt=Date.now();STATE.idx=0;STATE.answers=[];
  renderQuestion();
};

function renderQuestion(){
  const root=document.getElementById('v21-exit');
  const q=QUESTIONS[STATE.idx];
  if(!q){return finishTest()}

  STATE.liveTranscript='';STATE.questionStart=Date.now();
  const progress=QUESTIONS.map((_,i)=>{
    if(i<STATE.idx) return '<div class="p done"></div>';
    if(i===STATE.idx) return '<div class="p cur"></div>';
    return '<div class="p"></div>';
  }).join('');

  const isLast=STATE.idx===QUESTIONS.length-1;
  const isFr=q.l==='fr';
  const nextLabel=isLast?'Submit':'Next →';
  const micLabel=isFr?'🎤 Parler':'🎤 Speak';
  const placeholder=isFr?'Tapez votre réponse ici... ou cliquez sur "Parler"':'Type your answer here... or click "Speak"';
  const flag=isFr?'🇫🇷 FRENCH':'🇬🇧 ENGLISH';

  root.innerHTML=`
    <div class="v21-card">
      <button class="v21-close" onclick="window.v21CloseTest()">✕</button>
      <div class="v21-progress">${progress}</div>
      <div class="v21-qmeta">
        <span class="v21-qnum">Q${STATE.idx+1} / ${QUESTIONS.length} · ${q.t.toUpperCase()}</span>
        <span class="v21-lang-tag ${q.l}">${flag}</span>
        <span class="v21-timer" id="v21-timer">1:30</span>
      </div>
      <div class="v21-question">${q.q}</div>
      <div class="v21-hint">💡 ${q.hint}</div>
      <textarea id="v21-ans" class="v21-answer" placeholder="${placeholder}"></textarea>
      <div class="v21-controls">
        <button class="v21-mic" id="v21-mic" onclick="window.v21ToggleMic()">${micLabel}</button>
        <button class="v21-skip" onclick="window.v21Skip()">${isFr?'Passer':'Skip'}</button>
        <button class="v21-next" onclick="window.v21Next()">${nextLabel}</button>
      </div>
    </div>
  `;
  startTimer(90);
}

function startTimer(sec){
  if(STATE.timerInt){clearInterval(STATE.timerInt)}
  let rem=sec;
  const t=document.getElementById('v21-timer');
  const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
  if(t) t.textContent=fmt(rem);
  STATE.timerInt=setInterval(()=>{
    rem--;
    if(t){t.textContent=fmt(Math.max(0,rem));if(rem<=15) t.classList.add('warn')}
    if(rem<=0){clearInterval(STATE.timerInt);STATE.timerInt=null;window.v21Next()}
  },1000);
}

window.v21Skip=function(){
  const q=QUESTIONS[STATE.idx];
  STATE.answers.push({q:q.q,a:'(skipped)',time:Math.round((Date.now()-STATE.questionStart)/1000),language:q.l});
  STATE.idx++;
  if(STATE.rec){try{STATE.rec.stop()}catch(e){}}
  renderQuestion();
};

window.v21Next=function(){
  const ta=document.getElementById('v21-ans');
  const q=QUESTIONS[STATE.idx];
  const ans=((ta&&ta.value)||STATE.liveTranscript||'').trim();
  STATE.answers.push({q:q.q,a:ans||'(no answer)',time:Math.round((Date.now()-STATE.questionStart)/1000),language:q.l});
  STATE.idx++;
  if(STATE.rec){try{STATE.rec.stop()}catch(e){}}
  if(STATE.idx>=QUESTIONS.length) finishTest();
  else renderQuestion();
};

window.v21ToggleMic=function(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const btn=document.getElementById('v21-mic');
  if(!SR){alert('Speech recognition not available. Please type your answer.');return}
  if(STATE.rec && btn.classList.contains('listening')){try{STATE.rec.stop()}catch(e){}btn.classList.remove('listening');return}
  const rec=new SR();STATE.rec=rec;
  const q=QUESTIONS[STATE.idx];
  rec.lang=q.l==='fr'?'fr-FR':'en-US';  // ← auto-switches per question
  rec.continuous=true;rec.interimResults=true;
  rec.onresult=e=>{
    let final='',interim='';
    for(let i=e.resultIndex;i<e.results.length;i++){
      const tr=e.results[i][0].transcript;
      if(e.results[i].isFinal) final+=tr+' ';else interim+=tr;
    }
    if(final) STATE.liveTranscript+=final;
    const ta=document.getElementById('v21-ans');
    if(ta) ta.value=(STATE.liveTranscript+interim).trim();
  };
  rec.onerror=e=>{console.warn('Speech error:',e.error);btn.classList.remove('listening')};
  rec.onend=()=>btn.classList.remove('listening');
  try{rec.start();btn.classList.add('listening')}catch(e){alert('Microphone access denied.')}
};

function finishTest(){
  if(STATE.timerInt){clearInterval(STATE.timerInt);STATE.timerInt=null}
  const root=document.getElementById('v21-exit');
  root.innerHTML=`
    <div class="v21-card">
      <button class="v21-close" onclick="window.v21CloseTest()">✕</button>
      <div class="v21-grading">
        <div class="spin"></div>
        <h3>Grading your responses...</h3>
        <p>AI professor is analyzing your answers (English + French)</p>
      </div>
    </div>`;
  gradeWithAI();
}

async function gradeWithAI(){
  let report=null;
  try{
    const r=await fetch('/api/exit-test/grade',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({answers:STATE.answers,language:'mixed'})
    });
    if(r.ok){const d=await r.json();report=d.report}
  }catch(e){console.warn('Grading failed:',e)}
  if(!report) report=localGrade(STATE.answers);
  renderReport(report);
}

function localGrade(answers){
  const per=answers.map((a,i)=>{
    const words=(a.a||'').trim().split(/\s+/).filter(Boolean).length;
    let score=0;
    if(a.a==='(skipped)'||a.a==='(no answer)') return {q_index:i,score:0,strengths:'—',weaknesses:'Not answered.',improvements:'Always attempt, even briefly.'};
    if(words>5) score+=3;
    if(words>30) score+=2;
    if(words>80) score+=2;
    if(/\b(because|therefore|however|algorithm|complexity|function|class|data|structure|system|parce|donc|cependant|algorithme|complexit|fonction|classe|donn|structure|syst)\w*/i.test(a.a||'')) score+=2;
    if(a.time>20 && a.time<240) score+=1;
    return {q_index:i,score:Math.min(score,10),
      strengths:words>30?'Sufficient structure and length.':'Answered briefly.',
      weaknesses:words<30?'Too short — elaborate more.':'Could include more technical terms.',
      improvements:'Use concrete examples and technical vocabulary from your coursework.'};
  });
  const total=per.reduce((a,b)=>a+b.score,0);
  const overall=Math.round(total/(per.length*10)*100);
  const level=overall>=75?'Senior':overall>=55?'Mid':'Junior';
  return {per_question:per,overall_score:overall,level,
    summary:`You demonstrated a ${level.toLowerCase()}-level grasp of CS fundamentals. Practice explaining concepts aloud in both English and French — it's a key skill for tech careers in Morocco and internationally.`,offline:true};
}

function renderReport(report){
  const root=document.getElementById('v21-exit');
  const name=(window.myName||'Student');
  const dateStr=new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});

  const perQs=(report.per_question||[]).map((p,i)=>{
    const q=QUESTIONS[p.q_index]||QUESTIONS[i];
    const ans=STATE.answers[p.q_index]||STATE.answers[i];
    const flag=q&&q.l==='fr'?'🇫🇷':'🇬🇧';
    return `
      <div class="v21-per-q">
        <h4>${flag} Q${(p.q_index||i)+1} · ${q?q.t.toUpperCase():''} <span class="qs">${p.score||0}/10</span></h4>
        <div class="qtext">${q?q.q:''}</div>
        <div class="sec"><b>Your answer:</b> ${ans?(ans.a||'—').slice(0,220):'—'}${ans&&ans.a&&ans.a.length>220?'...':''}</div>
        <div class="sec"><b>✓ Strengths:</b> ${p.strengths||'—'}</div>
        <div class="sec"><b>⚠ Weaknesses:</b> ${p.weaknesses||'—'}</div>
        <div class="sec"><b>→ Improvement:</b> ${p.improvements||'—'}</div>
      </div>`;
  }).join('');

  root.innerHTML=`
    <div class="v21-card">
      <button class="v21-close" onclick="window.v21CloseTest()">✕</button>
      <div class="v21-report-header">
        <span class="v21-badge">INTERVIEW REPORT</span>
        <h1 class="v21-title">${name}</h1>
        <p class="v21-sub" style="margin-bottom:0">${dateStr} · CS Exit Test · Bilingual (EN + FR)</p>
        <div class="v21-big-score">${report.overall_score||0}</div>
        <div class="v21-level">${report.level||'—'}</div>
      </div>
      <div class="v21-summary">${report.summary||'—'}</div>
      <h3 style="font-family:'Cormorant Garamond',serif;font-weight:500;color:#f4d57a;margin:0 0 14px">Per-question breakdown</h3>
      ${perQs}
      <div class="v21-report-actions">
        <button onclick="window.print()">📄 Print / PDF</button>
        <button onclick="window.v21Restart()">🔄 Restart</button>
        <button onclick="window.v21CloseTest()">✕ Close</button>
      </div>
    </div>`;
}

window.v21Restart=function(){
  STATE.idx=0;STATE.answers=[];STATE.liveTranscript='';
  renderIntro(document.getElementById('v21-exit'));
};

})();
