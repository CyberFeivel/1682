(function(){
 var G={
  en:{t:'Protected page',p:'Password',o:'Open',w:'Wrong password.',c:'Checking…',l:'Language',s:'Show',h:'Hide',x:'This browser cannot open the page. Please use a current browser.',e:'This version has expired.'},
  de:{t:'Geschützte Seite',p:'Passwort',o:'Öffnen',w:'Falsches Passwort.',c:'Wird geprüft …',l:'Sprache',s:'Zeigen',h:'Verbergen',x:'Dieser Browser kann die Seite nicht öffnen. Bitte einen aktuellen Browser verwenden.',e:'Diese Version ist abgelaufen.'},
  ko:{t:'보호된 페이지',p:'비밀번호',o:'열기',w:'비밀번호가 틀렸습니다.',c:'확인 중…',l:'언어',s:'보기',h:'숨기기',x:'이 브라우저에서는 페이지를 열 수 없습니다. 최신 브라우저를 사용하세요.',e:'이 버전은 만료되었습니다.'},
  es:{t:'Página protegida',p:'Contraseña',o:'Abrir',w:'Contraseña incorrecta.',c:'Comprobando…',l:'Idioma',s:'Mostrar',h:'Ocultar',x:'Este navegador no puede abrir la página. Usa un navegador actualizado.',e:'Esta versión ha caducado.'},
  nl:{t:'Beveiligde pagina',p:'Wachtwoord',o:'Openen',w:'Onjuist wachtwoord.',c:'Controleren…',l:'Taal',s:'Tonen',h:'Verbergen',x:'Deze browser kan de pagina niet openen. Gebruik een actuele browser.',e:'Deze versie is verlopen.'},
  pt:{t:'Página protegida',p:'Senha',o:'Abrir',w:'Senha incorreta.',c:'Verificando…',l:'Idioma',s:'Mostrar',h:'Ocultar',x:'Este navegador não consegue abrir a página. Use um navegador atualizado.',e:'Esta versão expirou.'},
  ar:{t:'صفحة محمية',p:'كلمة المرور',o:'فتح',w:'كلمة المرور غير صحيحة.',c:'جارٍ التحقق…',l:'اللغة',s:'إظهار',h:'إخفاء',x:'لا يمكن لهذا المتصفح فتح الصفحة. يُرجى استخدام متصفح حديث.',e:'انتهت صلاحية هذا الإصدار.'}
 };
 var NAMES={en:'English',de:'Deutsch',ko:'한국어',es:'Español',nl:'Nederlands',pt:'Português',ar:'العربية'};
 var N=document.currentScript.nonce,KEY='c',IDLE=30*60000;
 function $(i){return document.getElementById(i)}
 function forget(){try{sessionStorage.removeItem(KEY);localStorage.removeItem('kvk-pw');sessionStorage.removeItem('kvk-pw')}catch(e){}}
 var lang='en',shown=false;
 try{var q=new URLSearchParams(location.search).get('lang');if(G[q])lang=q;else{var s=localStorage.getItem('lang');if(G[s])lang=s}}catch(e){}
 function texts(){var g=G[lang];document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.title=g.t;
  $('g_t').textContent=g.t;$('g_p').textContent=g.p;$('gopen').textContent=g.o;$('g_l').textContent=g.l;$('gshow').textContent=shown?g.h:g.s;$('glang').value=lang}
 $('glang').innerHTML=Object.keys(NAMES).map(function(l){return '<option value="'+l+'">'+NAMES[l]+'</option>'}).join('');
 $('glang').onchange=function(){lang=this.value;try{localStorage.setItem('lang',lang)}catch(e){}texts()};
 $('gshow').onclick=function(){shown=!shown;$('gpw').type=shown?'text':'password';texts();$('gpw').focus()};
 texts();
 function b64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
 async function open(E,pw){
  var S=crypto.subtle,base=await S.importKey('raw',new TextEncoder().encode(pw.trim()),'PBKDF2',false,['deriveKey']);
  var key=await S.deriveKey({name:'PBKDF2',salt:b64(E.s),iterations:E.n,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
  var o=JSON.parse(new TextDecoder().decode(await S.decrypt({name:'AES-GCM',iv:b64(E.i)},key,b64(E.d))));
  if(Date.now()>o.exp)throw 'exp';
  return o;
 }
 function run(js){var s=document.createElement('script');s.nonce=N;s.textContent=js;document.head.appendChild(s)}
 function lock(){forget();location.reload()}
 function idle(){var last=Date.now();['pointerdown','keydown','scroll'].forEach(function(e){addEventListener(e,function(){last=Date.now()},{passive:true})});
  function chk(){if(Date.now()-last>IDLE)lock()}
  setInterval(chk,15000);document.addEventListener('visibilitychange',chk)}
 async function go(code,silent){
  var m=$('gmsg'),b=$('gopen');
  if(!window.crypto||!crypto.subtle||!window.A){m.textContent=G[lang].x;return}
  b.disabled=true;m.className='gmsg wait';m.textContent=G[lang].c;
  var o;
  try{o=await open(window.A,code)}catch(e){forget();b.disabled=false;m.className='gmsg';m.textContent=e==='exp'?G[lang].e:silent?'':G[lang].w;return}
  try{sessionStorage.setItem(KEY,code)}catch(e){}
  var st=document.createElement('style');st.textContent=o.css;document.head.appendChild(st);
  document.body.className='';document.body.innerHTML=o.body;
  window.__g={lock:lock};idle();run(o.js);scrollTo(0,0);
 }
 $('gform').onsubmit=function(e){e.preventDefault();if($('gpw').value)go($('gpw').value,false)};
 var sv=null;try{localStorage.removeItem('kvk-pw');sv=sessionStorage.getItem(KEY)}catch(e){}
 if(sv)go(sv,true);
})();
