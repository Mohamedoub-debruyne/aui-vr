/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v20 EXIT TEST
   ────────────────────────────────────────────────────────────────
   CS Professor Exit Interview:
     • 8 questions covering: intro, technical CS, career goals
     • Bilingual: English + French
     • Voice recognition OR typing
     • Per-question timer (90s each)
     • AI-graded report with score, level, strengths, weaknesses
     • Downloadable report (print-to-PDF friendly)
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else setTimeout(init,200);

// ─── Question bank (bilingual) ────────────────────────────────
const QUESTIONS={
  en:[
    {t:"intro",q:"Please introduce yourself — your name, what you study, and one thing you're passionate about.",hint:"Take your time. Speak naturally."},
    {t:"technical",q:"Explain the difference between a stack and a queue. Give a real use case for each.",hint:"Think LIFO vs FIFO."},
    {t:"technical",q:"What is Big-O notation? Give the complexity of binary search and explain why.",hint:"Think about how search space shrinks each step."},
    {t:"technical",q:"Describe how a TCP handshake works. Why is it three-way?",hint:"SYN, SYN-ACK, ACK."},
    {t:"ai",q:"What is the difference between supervised, unsupervised, and reinforcement learning? Give one example of each.",hint:"Labels / no labels / rewards."},
    {t:"design",q:"Walk me through how you would design a simple URL shortener like bit.ly. Mention the database and the hashing approach.",hint:"Collisions, lookup speed, storage."},
    {t:"career",q:"Where do you see yourself 5 years from now? What kind of CS work do you want to be doing?",hint:"Industry? Research? Entrepreneurship?"},
    {t:"reflection",q:"What was the hardest concept in your CS degree, and how did you finally understand it?",hint:"Be specific and honest."}
  ],
  fr:[
    {t:"intro",q:"Présentez-vous — votre nom, ce que vous étudiez, et une chose qui vous passionne.",hint:"Prenez votre temps."},
    {t:"technical",q:"Expliquez la différence entre une pile (stack) et une file (queue). Donnez un cas d'usage réel pour chacune.",hint:"LIFO contre FIFO."},
    {t:"technical",q:"Qu'est-ce que la notation Big-O ? Donnez la complexité de la recherche dichotomique et expliquez pourquoi.",hint:"L'espace de recherche est divisé par 2 à chaque étape."},
    {t:"technical",q:"Décrivez le fonctionnement du handshake TCP. Pourquoi est-il en trois étapes ?",hint:"SYN, SYN-ACK, ACK."},
    {t:"ai",q:"Quelle est la différence entre l'apprentissage supervisé, non supervisé, et par renforcement ? Donnez un exemple de chacun.",hint:"Étiquettes / pas d'étiquettes / récompenses."},
    {t:"design",q:"Comment concevriez-vous un raccourcisseur d'URL comme bit.ly ? Mentionnez la base de données et l'approche de hachage.",hint:"Collisions, vitesse, stockage."},
    {t:"career",q:"Où vous voyez-vous dans 5 ans ? Quel type de travail CS voulez-vous faire ?",hint:"Industrie ? Recherche ? Entrepreneuriat ?"},
    {t:"reflection",q:"Quel a été le concept le plus difficile de votre diplôme CS, et comment l'avez-vous finalement compris ?",hint:"Soyez précis et honnête."}
  ]
};

const STATE={
  lang:'en',
  idx:0,
  answers:[],
  startedAt:0,
  questionStart:0,
  mode:'intro', // intro | question | grading | report
  rec:null,
  liveTranscript:'',
  timerInt:null,
};

function init(){
  injectCSS();
  addLaunchButton();
  addSidebarCard();
}

// ─── Inject CSS ──────────────────────────────────────────────
function injectCSS(){
  if(document.getElementById('v20-exit-css')) return;
  const s=document.createElement('style');
  s.id='v20-exit-css';
  s.textContent=`
    #v20-exit{position:fixed;inset:0;z-index:2147483646;display:none;overflow-y:auto;
      background:radial-gradient(ellipse at center,rgba(14,18,32,0.78),rgba(5,7,13,0.96));
      backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);padding:32px 20px;
      font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    #v20-exit.open{display:block;animation:v20fade .3s ease}
    @keyframes v20fade{from{opacity:0}to{opacity:1}}
    .v20-card{max-width:780px;margin:20px auto;padding:40px 44px;
      background:linear-gradient(180deg,rgba(14,18,32,0.98),rgba(7,9,18,0.99));
      border:1px solid rgba(212,175,55,0.45);border-radius:22px;
      box-shadow:0 40px 100px rgba(0,0,0,0.7),0 0 80px rgba(212,175,55,0.12);
      color:#f4efe4}
    .v20-close{position:absolute;top:40px;right:40px;width:40px;height:40px;
      background:rgba(7,9,18,0.7);border:1px solid rgba(110,231,255,0.3);
      color:#9ba4b5;border-radius:10px;font-size:18px;cursor:pointer;
      display:flex;align-items:center;justify-content:center;transition:all .2s}
    .v20-close:hover{border-color:#e76f51;color:#e76f51;background:rgba(231,111,81,0.1)}

    .v20-badge{display:inline-block;padding:5px 14px;
      background:linear-gradient(90deg,#d4af37,#6ee7ff);color:#0a0d15;
      border-radius:999px;font-family:"Space Mono",monospace;
      font-size:10px;font-weight:700;letter-spacing:2.5px;margin-bottom:16px}
    .v20-title{font-family:"Cormorant Garamond",Georgia,serif;font-size:42px;
      font-weight:500;letter-spacing:-0.5px;margin:0 0 12px;color:#fff;line-height:1.05}
    .v20-title em{font-style:italic;background:linear-gradient(135deg,#f4d57a,#6ee7ff);
      -webkit-background-clip:text;background-clip:text;color:transparent}
    .v20-sub{color:rgba(244,239,228,0.7);font-size:15px;line-height:1.6;margin:0 0 28px}

    .v20-lang-toggle{display:flex;gap:0;padding:4px;margin:0 0 22px;
      background:rgba(5,7,13,0.7);border:1px solid rgba(110,231,255,0.2);
      border-radius:12px;width:260px}
    .v20-lang-toggle button{flex:1;padding:10px;background:transparent;
      color:#9ba4b5;border:none;border-radius:8px;
      font-family:"Space Mono",monospace;font-size:11px;font-weight:700;
      letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;transition:all .2s}
    .v20-lang-toggle button.a{
      background:linear-gradient(135deg,rgba(212,175,55,0.25),rgba(110,231,255,0.12));
      color:#f4d57a;box-shadow:0 0 0 1px rgba(212,175,55,0.35) inset}

    .v20-overview{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:24px}
    .v20-stat{padding:12px 14px;background:rgba(7,9,18,0.6);
      border:1px solid rgba(110,231,255,0.18);border-radius:12px}
    .v20-stat .n{font-family:"Cormorant Garamond",serif;font-size:28px;color:#f4d57a;line-height:1}
    .v20-stat .l{font-family:"Space Mono",monospace;font-size:9px;letter-spacing:1.5px;
      text-transform:uppercase;color:#9ba4b5;margin-top:3px}

    .v20-start-btn{width:100%;padding:18px;margin-top:8px;
      background:linear-gradient(135deg,#f4d57a,#d4af37);color:#0a0d15;border:none;
      border-radius:14px;font-family:"Space Mono",monospace;font-size:13px;
      font-weight:700;letter-spacing:2px;text-transform:uppercase;cursor:pointer;
      box-shadow:0 12px 32px rgba(212,175,55,0.35);transition:all .25s}
    .v20-start-btn:hover{transform:translateY(-2px);
      box-shadow:0 18px 40px rgba(212,175,55,0.45);
      background:linear-gradient(135deg,#f8e29c,#f4d57a)}

    /* Question screen */
    .v20-progress{display:flex;gap:4px;margin-bottom:24px}
    .v20-progress .p{flex:1;height:4px;background:rgba(110,231,255,0.15);border-radius:2px;overflow:hidden;position:relative}
    .v20-progress .p.done{background:linear-gradient(90deg,#22c55e,#6ee7ff)}
    .v20-progress .p.cur{background:linear-gradient(90deg,#d4af37,#f4d57a);
      box-shadow:0 0 12px rgba(212,175,55,0.5)}

    .v20-qmeta{display:flex;align-items:center;gap:14px;margin-bottom:16px}
    .v20-qnum{font-family:"Space Mono",monospace;font-size:11px;letter-spacing:2px;
      text-transform:uppercase;color:#d4af37;padding:6px 14px;
      background:rgba(212,175,55,0.08);border-left:3px solid #d4af37;
      border-radius:0 8px 8px 0}
    .v20-timer{margin-left:auto;font-family:"Space Mono",monospace;font-size:16px;
      font-weight:700;color:#f4d57a;padding:6px 14px;background:rgba(7,9,18,0.6);
      border:1px solid rgba(212,175,55,0.3);border-radius:999px;min-width:70px;text-align:center}
    .v20-timer.warn{color:#e76f51;border-color:#e76f51;animation:v20pulse 1s infinite}
    @keyframes v20pulse{0%,100%{box-shadow:0 0 0 0 rgba(231,111,81,0.5)}50%{box-shadow:0 0 0 8px rgba(231,111,81,0)}}

    .v20-question{font-family:"Cormorant Garamond",Georgia,serif;font-size:26px;
      font-weight:500;line-height:1.35;color:#fff;margin-bottom:8px}
    .v20-hint{color:rgba(244,239,228,0.5);font-size:13px;font-style:italic;margin-bottom:20px}

    .v20-answer-area{position:relative;margin-bottom:20px}
    .v20-answer{width:100%;min-height:180px;box-sizing:border-box;
      padding:18px 22px;background:rgba(5,7,13,0.8);
      border:1px solid rgba(110,231,255,0.25);border-radius:14px;
      color:#f4efe4;font-family:-apple-system,sans-serif;font-size:15px;
      line-height:1.5;outline:none;resize:vertical;transition:all .2s}
    .v20-answer:focus{border-color:#d4af37;background:rgba(14,18,32,0.9);
      box-shadow:0 0 0 3px rgba(212,175,55,0.12)}
    .v20-answer::placeholder{color:rgba(155,164,181,0.4)}

    .v20-controls{display:flex;gap:10px;flex-wrap:wrap}
    .v20-mic{padding:12px 20px;background:rgba(231,111,81,0.15);
      border:1px solid rgba(231,111,81,0.45);color:#e76f51;
      border-radius:12px;font-family:"Space Mono",monospace;font-size:11px;
      font-weight:700;letter-spacing:1.5px;text-transform:uppercase;
      cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:8px}
    .v20-mic:hover{background:rgba(231,111,81,0.25);transform:translateY(-1px)}
    .v20-mic.listening{background:#e76f51;color:#fff;animation:v20pulse 1s infinite}
    .v20-skip{padding:12px 20px;background:transparent;
      border:1px solid rgba(155,164,181,0.3);color:#9ba4b5;border-radius:12px;
      font-family:"Space Mono",monospace;font-size:11px;font-weight:700;
      letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;transition:all .2s}
    .v20-skip:hover{border-color:#9ba4b5;color:#f4efe4}
    .v20-next{margin-left:auto;padding:12px 28px;
      background:linear-gradient(135deg,#f4d57a,#d4af37);color:#0a0d15;border:none;
      border-radius:12px;font-family:"Space Mono",monospace;font-size:11px;
      font-weight:700;letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;
      transition:all .2s;box-shadow:0 8px 20px rgba(212,175,55,0.3)}
    .v20-next:hover{transform:translateY(-2px);box-shadow:0 12px 26px rgba(212,175,55,0.45)}

    /* Grading screen */
    .v20-grading{text-align:center;padding:80px 20px}
    .v20-grading .spin{width:60px;height:60px;margin:0 auto 24px;
      border:3px solid rgba(212,175,55,0.15);border-top-color:#d4af37;
      border-radius:50%;animation:v20spin 0.8s linear infinite}
    @keyframes v20spin{to{transform:rotate(360deg)}}
    .v20-grading h3{font-family:"Cormorant Garamond",serif;font-size:28px;
      font-weight:500;margin:0 0 8px;color:#fff}
    .v20-grading p{color:#9ba4b5;font-size:13px;margin:0}

    /* Report */
    .v20-report-header{text-align:center;padding:20px 0 24px;
      border-bottom:1px solid rgba(212,175,55,0.2);margin-bottom:24px}
    .v20-big-score{font-family:"Cormorant Garamond",serif;font-size:120px;
      font-weight:500;line-height:1;margin:12px 0;
      background:linear-gradient(135deg,#facc15,#f4d57a,#6ee7ff);
      -webkit-background-clip:text;background-clip:text;color:transparent}
    .v20-level{font-family:"Cormorant Garamond",serif;font-style:italic;
      font-size:24px;color:#f4d57a;font-weight:500}
    .v20-summary{padding:18px 22px;background:linear-gradient(90deg,rgba(212,175,55,0.08),transparent);
      border-left:3px solid #d4af37;border-radius:0 12px 12px 0;
      margin-bottom:24px;line-height:1.6;font-size:14px}
    .v20-per-q{margin-bottom:12px;padding:16px 20px;background:rgba(7,9,18,0.6);
      border:1px solid rgba(110,231,255,0.18);border-radius:14px}
    .v20-per-q h4{margin:0 0 10px;color:#f4d57a;font-family:"Cormorant Garamond",serif;
      font-size:18px;font-weight:500;display:flex;align-items:center;gap:10px}
    .v20-per-q .qs{margin-left:auto;font-family:"Space Mono",monospace;font-size:14px;
      color:#6ee7ff;background:rgba(110,231,255,0.12);padding:4px 10px;border-radius:8px}
    .v20-per-q .qtext{color:rgba(244,239,228,0.75);font-size:13px;line-height:1.5;margin-bottom:8px;font-style:italic}
    .v20-per-q .sec{margin-top:8px;font-size:13px;line-height:1.55}
    .v20-per-q .sec b{color:#6ee7ff}

    .v20-report-actions{display:flex;gap:10px;margin-top:24px}
    .v20-report-actions button{flex:1;padding:14px;
      background:linear-gradient(180deg,rgba(212,175,55,0.15),rgba(110,231,255,0.08));
      border:1px solid rgba(212,175,55,0.3);color:#f4d57a;
      border-radius:12px;font-family:"Space Mono",monospace;font-size:11px;
      font-weight:700;letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;transition:all .2s}
    .v20-report-actions button:hover{transform:translateY(-2px);
      box-shadow:0 8px 22px rgba(212,175,55,0.25);border-color:#d4af37}

    @media(max-width:600px){
      .v20-card{padding:28px 22px}
      .v20-title{font-size:30px}
      .v20-question{font-size:20px}
      .v20-overview{grid-template-columns:repeat(2,1fr)}
      .v20-big-score{font-size:80px}
      .v20-close{top:28px;right:24px}
    }

    /* Print-friendly report (for PDF) */
    @media print{
      body *{visibility:hidden}
      .v20-card, .v20-card *{visibility:visible}
      #v20-exit{position:relative;background:#fff;backdrop-filter:none}
      .v20-card{box-shadow:none;border:none;background:#fff;color:#000;margin:0}
      .v20-close,.v20-report-actions{display:none!important}
      .v20-title,.v20-big-score{color:#000!important;-webkit-text-fill-color:#000}
      .v20-level,.v20-per-q h4{color:#000!important}
    }
  `;
  document.head.appendChild(s);
}

// ─── Launch button (floating top-right) ──────────────────────
function addLaunchButton(){
  // Wait until user enters room
  const iv=setInterval(()=>{
    const hud=document.getElementById('hud');
    if(!hud || hud.style.display==='none' || !hud.style.display) return;
    if(document.getElementById('v20-launch')) return;
    const btn=document.createElement('button');
    btn.id='v20-launch';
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
  // Inject into v17 sidebar under "Others"
  const iv=setInterval(()=>{
    const sb=document.getElementById('v17-sb-body');
    if(!sb) return;
    if(document.querySelector('[data-v20-card]')){clearInterval(iv);return}
    const cat=document.createElement('div');
    cat.className='v17-cat';
    cat.innerHTML='🎓 Exit Test';
    sb.appendChild(cat);
    const card=document.createElement('div');
    card.className='v17-card';
    card.setAttribute('data-v20-card','1');
    card.style.cssText='background:linear-gradient(90deg,rgba(231,111,81,0.14),rgba(212,175,55,0.08));border-color:rgba(231,111,81,0.35)';
    card.innerHTML='<span class="i">🎓</span><div class="t"><b>CS Professor Interview</b><em>8 questions · EN/FR · voice or text · AI-graded</em></div>';
    card.onclick=openTest;
    sb.appendChild(card);
    clearInterval(iv);
  },500);
}

// ─── Open the test ───────────────────────────────────────────
function openTest(){
  let root=document.getElementById('v20-exit');
  if(!root){
    root=document.createElement('div');
    root.id='v20-exit';
    document.body.appendChild(root);
  }
  STATE.mode='intro';
  STATE.idx=0;
  STATE.answers=[];
  STATE.liveTranscript='';
  renderIntro(root);
  root.classList.add('open');
}

function closeTest(){
  const root=document.getElementById('v20-exit');
  if(root) root.classList.remove('open');
  if(STATE.rec){try{STATE.rec.stop()}catch(e){}}
  if(STATE.timerInt){clearInterval(STATE.timerInt);STATE.timerInt=null}
}
window.v20CloseTest=closeTest;

// ─── INTRO screen ────────────────────────────────────────────
function renderIntro(root){
  const qs=QUESTIONS[STATE.lang];
  root.innerHTML=`
    <div class="v20-card" style="position:relative">
      <button class="v20-close" onclick="window.v20CloseTest()">✕</button>
      <span class="v20-badge">EXIT INTERVIEW</span>
      <h1 class="v20-title">CS Professor <em>Exit Test</em></h1>
      <p class="v20-sub">Simulated oral interview by a senior professor at Al Akhawayn University. ${qs.length} questions covering your introduction, core CS fundamentals, and career vision. Answer by <b>typing</b> or <b>speaking</b>. An AI examiner will grade your responses and generate a report.</p>

      <div class="v20-lang-toggle" role="tablist">
        <button class="${STATE.lang==='en'?'a':''}" onclick="window.v20SetLang('en')">English</button>
        <button class="${STATE.lang==='fr'?'a':''}" onclick="window.v20SetLang('fr')">Français</button>
      </div>

      <div class="v20-overview">
        <div class="v20-stat"><div class="n">${qs.length}</div><div class="l">Questions</div></div>
        <div class="v20-stat"><div class="n">90s</div><div class="l">Per Question</div></div>
        <div class="v20-stat"><div class="n">🎤</div><div class="l">Voice or Text</div></div>
        <div class="v20-stat"><div class="n">AI</div><div class="l">Graded</div></div>
      </div>

      <button class="v20-start-btn" onclick="window.v20StartTest()">Begin Interview →</button>
    </div>
  `;
}

window.v20SetLang=function(l){
  STATE.lang=l;
  renderIntro(document.getElementById('v20-exit'));
};

window.v20StartTest=function(){
  STATE.startedAt=Date.now();
  STATE.mode='question';
  STATE.idx=0;
  renderQuestion();
};

// ─── QUESTION screen ─────────────────────────────────────────
function renderQuestion(){
  const root=document.getElementById('v20-exit');
  const qs=QUESTIONS[STATE.lang];
  const q=qs[STATE.idx];
  if(!q){return finishTest()}

  STATE.liveTranscript='';
  STATE.questionStart=Date.now();

  const progress=qs.map((_,i)=>{
    if(i<STATE.idx) return '<div class="p done"></div>';
    if(i===STATE.idx) return '<div class="p cur"></div>';
    return '<div class="p"></div>';
  }).join('');

  const isLast=STATE.idx===qs.length-1;
  const nextLabel=isLast?(STATE.lang==='fr'?'Soumettre':'Submit'):(STATE.lang==='fr'?'Suivante →':'Next →');
  const skipLabel=STATE.lang==='fr'?'Passer':'Skip';
  const micLabel=STATE.lang==='fr'?'🎤 Parler':'🎤 Speak';
  const placeholder=STATE.lang==='fr'?'Tapez votre réponse ici... ou cliquez sur "Parler"':'Type your answer here... or click "Speak"';

  root.innerHTML=`
    <div class="v20-card" style="position:relative">
      <button class="v20-close" onclick="window.v20CloseTest()">✕</button>
      <div class="v20-progress">${progress}</div>
      <div class="v20-qmeta">
        <span class="v20-qnum">Q${STATE.idx+1} / ${qs.length} · ${q.t.toUpperCase()}</span>
        <span class="v20-timer" id="v20-timer">1:30</span>
      </div>
      <div class="v20-question">${q.q}</div>
      <div class="v20-hint">💡 ${q.hint}</div>
      <div class="v20-answer-area">
        <textarea id="v20-ans" class="v20-answer" placeholder="${placeholder}"></textarea>
      </div>
      <div class="v20-controls">
        <button class="v20-mic" id="v20-mic" onclick="window.v20ToggleMic()">${micLabel}</button>
        <button class="v20-skip" onclick="window.v20Skip()">${skipLabel}</button>
        <button class="v20-next" onclick="window.v20Next()">${nextLabel}</button>
      </div>
    </div>
  `;
  // Timer
  startTimer(90);
}

function startTimer(sec){
  if(STATE.timerInt){clearInterval(STATE.timerInt)}
  let rem=sec;
  const t=document.getElementById('v20-timer');
  const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
  if(t) t.textContent=fmt(rem);
  STATE.timerInt=setInterval(()=>{
    rem--;
    if(t){
      t.textContent=fmt(Math.max(0,rem));
      if(rem<=15) t.classList.add('warn');
    }
    if(rem<=0){clearInterval(STATE.timerInt);STATE.timerInt=null;window.v20Next()}
  },1000);
}

window.v20Skip=function(){
  const q=QUESTIONS[STATE.lang][STATE.idx];
  STATE.answers.push({q:q.q,a:'(skipped)',time:Math.round((Date.now()-STATE.questionStart)/1000)});
  STATE.idx++;
  if(STATE.rec){try{STATE.rec.stop()}catch(e){}}
  renderQuestion();
};

window.v20Next=function(){
  const ta=document.getElementById('v20-ans');
  const q=QUESTIONS[STATE.lang][STATE.idx];
  const ans=((ta&&ta.value)||STATE.liveTranscript||'').trim();
  STATE.answers.push({q:q.q,a:ans||'(no answer)',time:Math.round((Date.now()-STATE.questionStart)/1000)});
  STATE.idx++;
  if(STATE.rec){try{STATE.rec.stop()}catch(e){}}
  if(STATE.idx>=QUESTIONS[STATE.lang].length) finishTest();
  else renderQuestion();
};

window.v20ToggleMic=function(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const btn=document.getElementById('v20-mic');
  if(!SR){alert('Speech recognition not available in this browser. Please type your answer.');return}
  if(STATE.rec && btn.classList.contains('listening')){
    try{STATE.rec.stop()}catch(e){}
    btn.classList.remove('listening');
    return;
  }
  const rec=new SR();
  STATE.rec=rec;
  rec.lang=STATE.lang==='fr'?'fr-FR':'en-US';
  rec.continuous=true;
  rec.interimResults=true;
  rec.onresult=e=>{
    let final='',interim='';
    for(let i=e.resultIndex;i<e.results.length;i++){
      const tr=e.results[i][0].transcript;
      if(e.results[i].isFinal) final+=tr+' ';
      else interim+=tr;
    }
    if(final) STATE.liveTranscript+=final;
    const ta=document.getElementById('v20-ans');
    if(ta) ta.value=(STATE.liveTranscript+interim).trim();
  };
  rec.onerror=e=>{console.warn('Speech error:',e.error);btn.classList.remove('listening')};
  rec.onend=()=>{btn.classList.remove('listening')};
  try{
    rec.start();
    btn.classList.add('listening');
    btn.innerHTML=STATE.lang==='fr'?'⏹ Arrêter':'⏹ Stop';
    const origLabel=STATE.lang==='fr'?'🎤 Parler':'🎤 Speak';
    const resetLabel=()=>{btn.innerHTML=origLabel};
    rec.addEventListener('end',resetLabel);
  }catch(e){alert('Microphone access denied or unavailable.')}
};

// ─── GRADING screen ──────────────────────────────────────────
function finishTest(){
  if(STATE.timerInt){clearInterval(STATE.timerInt);STATE.timerInt=null}
  const root=document.getElementById('v20-exit');
  root.innerHTML=`
    <div class="v20-card" style="position:relative">
      <button class="v20-close" onclick="window.v20CloseTest()">✕</button>
      <div class="v20-grading">
        <div class="spin"></div>
        <h3>${STATE.lang==='fr'?'Évaluation en cours...':'Grading your responses...'}</h3>
        <p>${STATE.lang==='fr'?'Le professeur IA analyse vos réponses':'AI professor is analyzing your answers'}</p>
      </div>
    </div>
  `;
  gradeWithAI();
}

async function gradeWithAI(){
  let report=null;
  try{
    const r=await fetch('/api/exit-test/grade',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({answers:STATE.answers,language:STATE.lang})
    });
    if(r.ok){
      const d=await r.json();
      report=d.report;
    }
  }catch(e){console.warn('Grading API failed:',e)}
  if(!report){
    report=localGrade(STATE.answers);
  }
  renderReport(report);
}

function localGrade(answers){
  const per=answers.map((a,i)=>{
    const len=(a.a||'').trim().length;
    const words=(a.a||'').trim().split(/\s+/).filter(Boolean).length;
    let score=0;
    if(a.a==='(skipped)'||a.a==='(no answer)') return {q_index:i,score:0,strengths:'—',weaknesses:'Not answered.',improvements:'Attempt every question, even briefly.'};
    if(words>5) score+=3;
    if(words>30) score+=2;
    if(words>80) score+=2;
    if(/\b(because|therefore|however|algorithm|complexity|function|variable|class|data|structure|system|parce|donc|cependant|algorithme|complexité|fonction|variable|classe|données|structure|système)\b/i.test(a.a||'')) score+=2;
    if(a.time>20 && a.time<240) score+=1;
    return {
      q_index:i,
      score:Math.min(score,10),
      strengths:words>30?'Sufficient length and structured response.':'Answered briefly.',
      weaknesses:words<30?'Response too short — elaborate more.':'Could include more technical vocabulary.',
      improvements:'Use concrete examples and technical terms from your coursework.'
    };
  });
  const total=per.reduce((a,b)=>a+b.score,0);
  const overall=Math.round(total/(per.length*10)*100);
  const level=overall>=75?'Senior':overall>=55?'Mid':'Junior';
  return {per_question:per,overall_score:overall,level,summary:`You demonstrated a ${level.toLowerCase()}-level grasp of CS fundamentals. Keep practicing by explaining concepts aloud and using concrete code examples.`,offline:true};
}

// ─── REPORT screen ───────────────────────────────────────────
function renderReport(report){
  const root=document.getElementById('v20-exit');
  const qs=QUESTIONS[STATE.lang];
  const name=(window.myName||'Student');
  const dateStr=new Date().toLocaleDateString(STATE.lang==='fr'?'fr-FR':'en-US',{year:'numeric',month:'long',day:'numeric'});

  const perQs=(report.per_question||[]).map((p,i)=>{
    const q=qs[p.q_index]||qs[i];
    const ans=STATE.answers[p.q_index]||STATE.answers[i];
    const qt=STATE.lang==='fr'?'Question':'Question';
    return `
      <div class="v20-per-q">
        <h4>Q${(p.q_index||i)+1} <span class="qs">${p.score||0}/10</span></h4>
        <div class="qtext">${q?q.q:''}</div>
        <div class="sec"><b>${STATE.lang==='fr'?'Votre réponse':'Your answer'}:</b> ${ans?(ans.a||'—').slice(0,200):'—'}${ans&&ans.a&&ans.a.length>200?'...':''}</div>
        <div class="sec"><b>✓ ${STATE.lang==='fr'?'Points forts':'Strengths'}:</b> ${p.strengths||'—'}</div>
        <div class="sec"><b>⚠ ${STATE.lang==='fr'?'Faiblesses':'Weaknesses'}:</b> ${p.weaknesses||'—'}</div>
        <div class="sec"><b>→ ${STATE.lang==='fr'?'Amélioration':'Improvement'}:</b> ${p.improvements||'—'}</div>
      </div>`;
  }).join('');

  root.innerHTML=`
    <div class="v20-card" style="position:relative">
      <button class="v20-close" onclick="window.v20CloseTest()">✕</button>
      <div class="v20-report-header">
        <span class="v20-badge">${STATE.lang==='fr'?'RAPPORT D\'ENTRETIEN':'INTERVIEW REPORT'}</span>
        <h1 class="v20-title">${name}</h1>
        <p class="v20-sub" style="margin-bottom:0">${dateStr} · CS Exit Test · ${STATE.lang.toUpperCase()}</p>
        <div class="v20-big-score">${report.overall_score||0}</div>
        <div class="v20-level">${report.level||'—'}</div>
      </div>
      <div class="v20-summary">${report.summary||'—'}</div>
      <h3 style="font-family:'Cormorant Garamond',serif;font-weight:500;color:#f4d57a;margin:0 0 14px">${STATE.lang==='fr'?'Analyse par question':'Per-question breakdown'}</h3>
      ${perQs}
      <div class="v20-report-actions">
        <button onclick="window.print()">📄 ${STATE.lang==='fr'?'Imprimer / PDF':'Print / PDF'}</button>
        <button onclick="window.v20Restart()">🔄 ${STATE.lang==='fr'?'Recommencer':'Restart'}</button>
        <button onclick="window.v20CloseTest()">✕ ${STATE.lang==='fr'?'Fermer':'Close'}</button>
      </div>
    </div>
  `;
}

window.v20Restart=function(){
  STATE.idx=0;STATE.answers=[];STATE.liveTranscript='';STATE.mode='intro';
  renderIntro(document.getElementById('v20-exit'));
};

})();
