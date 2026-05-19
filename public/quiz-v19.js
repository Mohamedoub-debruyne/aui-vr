/* ════════════════════════════════════════════════════════════════
   AUI IMMERSIVE LAB — v19 QUIZ FIX
   ────────────────────────────────────────────────────────────────
   Restores v10's HTML-modal quiz (the popup on screen) and:
     • Makes sure #quizPanel is above the A-Frame canvas
     • Restyles it to match v12+ aesthetic (glass + gold)
     • Hooks BOTH the sidebar card AND the dock "Quiz" button
     • Intercepts startSim('quiz') and reroutes to startQuiz()
   ════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else setTimeout(init,100);

function init(){
  injectQuizCSS();
  rerouteQuizSim();
  console.log('[v19 quiz] %cPopup quiz restored','color:#facc15;font-weight:bold');
}

// ═══════════════════════════════════════════════════════════════
// 1. Inject CSS — styled modal, max z-index, cinematic look
// ═══════════════════════════════════════════════════════════════
function injectQuizCSS(){
  const css=document.createElement('style');
  css.id='v19-quiz-css';
  css.textContent=`
    /* Force the quiz panel to ALWAYS sit above the A-Frame canvas */
    #quizPanel{
      z-index: 2147483647 !important;
      background: radial-gradient(ellipse at center, rgba(14,18,32,0.75), rgba(5,7,13,0.95)) !important;
      backdrop-filter: blur(16px) !important;
      -webkit-backdrop-filter: blur(16px) !important;
      padding: 40px 20px !important;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
    }

    /* Inner card */
    #quizPanel > div{
      max-width: 640px !important;
      margin: 40px auto !important;
      padding: 36px 40px !important;
      background: linear-gradient(180deg, rgba(14,18,32,0.98), rgba(7,9,18,0.99)) !important;
      border: 1px solid rgba(212,175,55,0.45) !important;
      border-radius: 22px !important;
      box-shadow:
        0 40px 100px rgba(0,0,0,0.7),
        0 0 80px rgba(250,204,21,0.15),
        0 0 0 1px rgba(255,255,255,0.04) inset !important;
    }

    /* Header (h2 + close) */
    #quizPanel h2{
      font-family: "Cormorant Garamond", Georgia, serif !important;
      font-size: 32px !important;
      font-weight: 500 !important;
      letter-spacing: -0.3px !important;
      background: linear-gradient(135deg, #facc15, #f4d57a, #d4af37) !important;
      -webkit-background-clip: text !important;
      background-clip: text !important;
      color: transparent !important;
      -webkit-text-fill-color: transparent !important;
      margin: 0 !important;
    }
    #quizPanel button[onclick*="quizPanel"][onclick*="none"]{
      background: rgba(7,9,18,0.7) !important;
      border: 1px solid rgba(110,231,255,0.3) !important;
      color: #9ba4b5 !important;
      width: 36px !important;
      height: 36px !important;
      border-radius: 10px !important;
      font-size: 18px !important;
      cursor: pointer !important;
      transition: all 0.2s !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    #quizPanel button[onclick*="quizPanel"][onclick*="none"]:hover{
      border-color: #e76f51 !important;
      color: #e76f51 !important;
      background: rgba(231,111,81,0.1) !important;
    }

    /* Progress text */
    #quizProgress{
      font-family: "Space Mono", monospace !important;
      font-size: 11px !important;
      letter-spacing: 2px !important;
      text-transform: uppercase !important;
      color: rgba(212,175,55,0.7) !important;
      padding: 8px 14px !important;
      background: rgba(212,175,55,0.08) !important;
      border-left: 3px solid #d4af37 !important;
      border-radius: 0 8px 8px 0 !important;
      display: inline-block !important;
      margin-bottom: 18px !important;
    }

    /* Question text */
    #quizQuestion{
      font-family: "Cormorant Garamond", Georgia, serif !important;
      font-size: 26px !important;
      font-weight: 500 !important;
      line-height: 1.35 !important;
      color: #fff !important;
      margin-bottom: 24px !important;
    }

    /* Answer buttons — override inline style colors with aesthetic gradients */
    #quizAnswers button{
      background: linear-gradient(180deg, rgba(14,18,32,0.8), rgba(7,9,18,0.9)) !important;
      border: 1px solid rgba(110,231,255,0.25) !important;
      color: #f4efe4 !important;
      padding: 16px 22px !important;
      margin: 8px 0 !important;
      border-radius: 14px !important;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
      font-size: 15px !important;
      font-weight: 500 !important;
      letter-spacing: 0.2px !important;
      transition: all 0.2s cubic-bezier(.2,.9,.3,1.25) !important;
      position: relative !important;
      overflow: hidden !important;
      text-align: left !important;
      line-height: 1.4 !important;
    }
    #quizAnswers button:hover{
      background: linear-gradient(180deg, rgba(212,175,55,0.15), rgba(110,231,255,0.08)) !important;
      border-color: rgba(212,175,55,0.55) !important;
      transform: translateX(4px) !important;
      box-shadow: 0 6px 20px rgba(0,0,0,0.4), 0 0 18px rgba(212,175,55,0.2) !important;
    }

    /* Explanation box */
    #quizExplain{
      background: linear-gradient(90deg, rgba(212,175,55,0.08), transparent) !important;
      border-left: 3px solid #d4af37 !important;
      border-radius: 0 10px 10px 0 !important;
      padding: 14px 18px !important;
      color: #f4efe4 !important;
      font-size: 14px !important;
      line-height: 1.55 !important;
      margin-top: 18px !important;
    }

    /* Score card */
    #quizScoreNum{
      font-family: "Cormorant Garamond", Georgia, serif !important;
      font-size: 120px !important;
      font-weight: 500 !important;
      line-height: 1 !important;
      background: linear-gradient(135deg, #facc15, #f4d57a, #6ee7ff) !important;
      -webkit-background-clip: text !important;
      background-clip: text !important;
      color: transparent !important;
      -webkit-text-fill-color: transparent !important;
      text-shadow: none !important;
      margin: 20px 0 10px !important;
    }
    #quizScoreMsg{
      font-family: "Cormorant Garamond", serif !important;
      font-style: italic !important;
      font-size: 24px !important;
      font-weight: 500 !important;
    }

    /* Mobile */
    @media(max-width: 600px){
      #quizPanel > div{padding: 28px 22px !important; margin: 12px !important}
      #quizPanel h2{font-size: 24px !important}
      #quizQuestion{font-size: 20px !important}
      #quizAnswers button{padding: 13px 16px !important; font-size: 14px !important}
      #quizScoreNum{font-size: 80px !important}
    }
  `;
  document.head.appendChild(css);
}

// ═══════════════════════════════════════════════════════════════
// 2. Intercept any startSim('quiz') call and reroute to popup
// ═══════════════════════════════════════════════════════════════
function rerouteQuizSim(){
  let attempts=0;
  function wrap(){
    if(typeof window.startSim!=='function'){
      if(attempts++<20){setTimeout(wrap,200);return}
      console.warn('[v19] startSim never appeared');return;
    }
    if(window.startSim.__v19wrapped) return;
    const orig=window.startSim;
    window.startSim=function(type){
      if(type==='quiz'){
        console.log('[v19] startSim(quiz) → rerouting to startQuiz()');
        if(typeof window.startQuiz==='function'){
          window.startQuiz();
        }else{
          console.warn('[v19] startQuiz not found');
        }
        return;
      }
      return orig.apply(this,arguments);
    };
    window.startSim.__v19wrapped=true;
    console.log('[v19] startSim wrapped for quiz rerouting');
  }
  wrap();
}

})();
