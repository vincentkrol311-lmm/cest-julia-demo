/* Julia: 7 Easter Eggs zum Antippen, dezenter Zaehler und seltene kleine Hinweise.
   Nichts wird gespeichert: Beim Neuladen der Seite faengt der Zaehler wieder bei 0 an. */
(function(){
  'use strict';
  var NS='http://www.w3.org/2000/svg', ALLE=['julia','ordner','nashorn','fenster','schrank','uhr','urkunde'];
  var svg=null, stage=null, gefunden={}, pille=null, pilleT=null;
  function $(id){ return document.getElementById(id); }
  function el(tag,attr,html){ var e=document.createElementNS(NS,tag); for(var k in attr) e.setAttribute(k,attr[k]); if(html) e.innerHTML=html; return e; }
  function nacht(){ return stage.getAttribute('data-tageszeit')==='nacht'; }
  function weich(u){ return u<=0?0:u>=1?1:u*u*(3-2*u); }
  /* Ablauf ueber die Zeit; fn bekommt die vergangenen Millisekunden */
  /* Bewegungsunschaerfe aus der Geschwindigkeit: tempo() merkt sich den letzten Wert und liefert Einheiten je Millisekunde */
  function tempo(){ var a=null,t0=0; return function(wert,t){ var v=a===null||t<=t0?0:Math.abs(wert-a)/(t-t0); a=wert; t0=t; return v; }; }
  function wisch(e,x,y,feld){ if(window.__wisch) window.__wisch(e,x,y,feld); }
  function lauf(ms,fn,ende){ var t0=performance.now(); (function f(){ var t=performance.now()-t0; if(t>=ms){ fn(ms); if(ende) ende(); return; } fn(t); requestAnimationFrame(f); })(); }

  /* ----- Zaehler ----- */
  function entdeckt(name){
    if(!stage||gefunden[name]) return;
    gefunden[name]=1;
    var n=ALLE.filter(function(k){ return gefunden[k]; }).length, voll=n===ALLE.length;
    if(!pille){ pille=document.createElement('div'); pille.className='ei-pille'; pille.setAttribute('role','status'); ($('pillenPlatz')||document.getElementById('pillenPlatz')||stage).appendChild(pille); }
    clearTimeout(pilleT);
    pilleT=setTimeout(function(){
      pille.innerHTML='<i aria-hidden="true">★</i>'+(voll?'Alle 7 entdeckt!':n+' von '+ALLE.length+' entdeckt');
      pille.classList.toggle('voll',voll); pille.classList.add('da');
      pilleT=setTimeout(function(){ pille.classList.remove('da'); },voll?5200:2800);
    },700);
  }

  /* ----- Fenster: nachts eine Sternschnuppe, sonst ein Schlepper, der tutet ----- */
  var sternBis=0, schlepper=null;
  function sternschnuppe(x){
    if(Date.now()<sternBis) return; sternBis=Date.now()+1500;
    var vor=svg.querySelector('#elphi').parentNode, host=svg.querySelector('#e-stern');
    if(!host){ host=el('g',{id:'e-stern','clip-path':'url(#panes)'}); vor.parentNode.insertBefore(host,vor); }
    var x0=Math.max(150,Math.min(268,x+24)), y0=20+Math.random()*6, dx=-58, dy=19, L=26, q=Math.sqrt(dx*dx+dy*dy);
    host.innerHTML='<defs><linearGradient id="eSchweif" x1="0" x2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".25" stop-color="#DCE8FF" stop-opacity=".7"/><stop offset="1" stop-color="#BFD2FF" stop-opacity="0"/></linearGradient></defs>'+
      '<g class="s"><path d="M0 -.42 Q'+L*.4+' -.3 '+L+' 0 Q'+L*.4+' .3 0 .42 Z" fill="url(#eSchweif)"/><circle r="1.7" fill="#DCE8FF" opacity=".35"/><circle r=".62" fill="#FFFFFF"/></g>';
    var g=host.querySelector('.s'), w=Math.atan2(-dy,-dx)*180/Math.PI;
    lauf(1050,function(t){
      var u=t/1050, e=1-Math.pow(1-u,1.7), s=Math.min(1,u*5);
      g.setAttribute('transform','translate('+(x0+dx*e).toFixed(2)+' '+(y0+dy*e).toFixed(2)+') rotate('+w.toFixed(1)+') scale('+s.toFixed(3)+' 1)');
      g.setAttribute('opacity',(u<.12?u/.12:u>.55?Math.max(0,1-(u-.55)/.45):1).toFixed(3));
    },function(){ host.innerHTML=''; });
  }
  /* Hamburger Schlepper: kommt angefahren, tutet, der Matrose winkt, dann spritzt er eine Wasserfontaene wie beim Hafengeburtstag */
  var GROSS=1.42, SCHLEPPER='<path d="M-1.4 -2.4 Q0 4.6 5 6.6 H36 Q39.6 5 39.8 -.4 L30 .6 L13 .3 Q5 -.6 -1.4 -2.4 Z" fill="#22304C"/><path d="M1 3.2 Q2.6 5.7 5 6.6 H36 Q38.4 5.6 39.2 3.4 Z" fill="#9E3B30"/><path d="M-1.4 -2.4 Q5 -.6 13 .3 L30 .6 L39.8 -.4" fill="none" stroke="#F2F5F9" stroke-width=".7"/>'+
    '<rect x="9.5" y="-5.6" width="15" height="6" rx=".5" fill="#F4F7FA"/><rect x="9.5" y="-1" width="15" height="1.3" fill="#C9D3DF"/><g fill="#2B3B55"><circle cx="13" cy="-2.9" r=".9"/><circle cx="17" cy="-2.9" r=".9"/><circle cx="21" cy="-2.9" r=".9"/></g>'+
    '<rect x="10.4" y="-11" width="9" height="5.6" rx=".5" fill="#F4F7FA"/><rect x="11" y="-9.8" width="7.8" height="2.4" fill="#25344A"/><path d="M13.6 -9.8 V-7.4 M16.2 -9.8 V-7.4" stroke="#F4F7FA" stroke-width=".4"/><rect x="9.8" y="-11.8" width="10.2" height="1.1" rx=".4" fill="#22304C"/><rect x="14" y="-13" width="1.8" height="1.3" fill="#C0504A"/><path d="M14.9 -12.8 L12.8 -14" stroke="#C0504A" stroke-width=".9" stroke-linecap="round"/><path d="M18.6 -11.8 V-15.4" stroke="#55606E" stroke-width=".4"/><path d="M18.8 -15.4 H22 V-13.4 H18.8 Z" fill="#D63A32"/><path d="M19.6 -13.7 V-14.7 H20 V-14.4 H20.8 V-14.7 H21.2 V-13.7 Z" fill="#FFFFFF"/>'+
    '<path d="M23 -5.4 L23.4 -12.4 H27.8 L28.2 .4 H23 Z" fill="#22304C"/><rect x="23.2" y="-10.6" width="4.8" height="2.5" fill="#E85D04"/><g fill="#1A2233"><circle cx="1.2" cy=".4" r="1.1"/><circle cx="7" cy="2.4" r="1.1"/><circle cx="35" cy="2.6" r="1.1"/><circle cx="29.6" cy="2.8" r="1.1"/></g>';
  var MATROSE='<g transform="translate(33.4 .5)"><path d="M-1.1 0 V-2.6 H1.1 V0" fill="#22304C"/><path d="M-1.5 -2.3 Q-1.7 -5.6 0 -5.6 Q1.7 -5.6 1.5 -2.3 Z" fill="#F2A516"/><rect x="-1.5" y="-3.7" width="3" height=".55" fill="#F2F5F9"/><path d="M-1.2 -5 L-2.1 -2.9" stroke="#F2A516" stroke-width=".95" stroke-linecap="round"/><g class="arm" transform="rotate(20 1.1 -5)"><path d="M1.1 -5 L2.6 -7.8" stroke="#F2A516" stroke-width=".95" stroke-linecap="round"/><circle cx="2.8" cy="-8.3" r=".6" fill="#F0C9A8"/></g><circle cy="-6.9" r="1.35" fill="#F0C9A8"/><path d="M-1.5 -7.3 Q-1.3 -8.8 0 -8.8 Q1.3 -8.8 1.5 -7.3 Z" fill="#1E3A6E"/></g>';
  function tuten(){
    if(!schlepper||schlepper.tutet) return; schlepper.tutet=true;
    var s=schlepper;
    /* zweimal kurz: Dampfwoelkchen aus dem Schornstein und kleine Schallbogen */
    [0,720].forEach(function(t0){ setTimeout(function(){
      if(schlepper!==s) return;
      for(var i=0;i<4;i++) (function(i){
        var p=el('ellipse',{rx:2.3,ry:2,fill:'#FFFFFF',opacity:0}); s.dampf.appendChild(p);
        setTimeout(function(){ var x=s.x+25.6*GROSS, y=s.y-13.2*GROSS, ms=1700+i*180; lauf(ms,function(t){ var u=t/ms, r=.5+1.75*u; p.setAttribute('transform','translate('+(x+(3+i*1.5)*u*2).toFixed(2)+' '+(y-(17+i*2.4)*(1-Math.pow(1-u,1.6))).toFixed(2)+') scale('+r.toFixed(2)+')'); p.setAttribute('opacity',(Math.min(1,u/.1)*Math.pow(1-u,.9)*.9).toFixed(3)); },function(){ p.remove(); }); },i*85);
      })(i);
      lauf(560,function(t){ var u=t/560; s.schall.setAttribute('opacity',(Math.sin(u*Math.PI)*.9).toFixed(3)); s.ruck=Math.sin(u*Math.PI)*-.8; });
    },t0); });
    setTimeout(function(){ s.tutet=false; },2600);
  }
  function fontaene(s){
    /* zwei Wasserstrahlen im Bogen, dazu ein zarter Regenbogen */
    var MS=5200, N=30, g=s.wasser, farben=['#FFFFFF','#DDF0FF','#BFE0FA'], tr=[], x0=s.x+13.2*GROSS, y0=s.y-14*GROSS;
    var bogen=['#F2766B','#F6B65C','#F5E27A','#8FD6A0','#7FB6EE','#A898E0'].map(function(c,i){ return '<path d="M'+(x0-31+i*1.1)+' '+(s.y+3)+' A'+(31-i*1.1)+' '+(33-i*1.1)+' 0 0 1 '+(x0+31-i*1.1)+' '+(s.y+3)+'" stroke="'+c+'"/>'; }).join('');
    g.innerHTML='<g class="r" fill="none" stroke-width="1.15" opacity="0">'+bogen+'</g><path class="l" fill="none" stroke="#EAF6FF" stroke-width="1.5" stroke-linecap="round" opacity=".7"/><path class="q" fill="none" stroke="#EAF6FF" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>';
    var r=g.querySelector('.r'), l=g.querySelector('.l'), q=g.querySelector('.q');
    for(var i=0;i<N*2;i++){ var c=el('circle',{r:(.45+(i*7%5)*.13).toFixed(2),fill:farben[i%3],opacity:0}); g.appendChild(c); tr.push(c); }
    function ort(side,u,j){ return [x0+side*(24+j*2.6)*u, y0-(58+j*5)*u+(82+j*4)*u*u]; }
    lauf(MS,function(t){
      var k=weich(t/600)*(1-weich((t-MS+900)/800));
      [[l,-1],[q,1]].forEach(function(a){ var d='',n=Math.round(9*Math.min(1,t/500)); for(var m=0;m<=n;m++){ var p=ort(a[1],m/9*.62,0); d+=(m?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1); } a[0].setAttribute('d',d); a[0].setAttribute('opacity',(k*.62).toFixed(3)); });
      tr.forEach(function(c,i){ var side=i%2?1:-1, u=((t/1050)+i*.6180339)%1, j=((i*37)%11)/5-1, p=ort(side,u,j); if(t<1050&&u>t/1050) return; c.setAttribute('cx',p[0].toFixed(2)); c.setAttribute('cy',p[1].toFixed(2)); c.setAttribute('opacity',(k*(p[1]>s.y+7?0:.95*(1-u*.35))).toFixed(2)); });
      r.setAttribute('opacity',(.34*weich((t-900)/1200)*(1-weich((t-MS+1300)/1200))).toFixed(3));
    },function(){ g.innerHTML=''; });
  }
  function schiff(){
    if(schlepper){ if(schlepper.x<262) tuten(); return; }
    var vor=svg.querySelector('#gull-f1').parentNode.parentNode, host=el('g',{id:'e-schiff','clip-path':'url(#panes)'}); vor.parentNode.insertBefore(host,vor);
    host.innerHTML='<g class="w"></g><g class="k"><ellipse cx="20" cy="6.6" rx="24" ry="1.1" fill="#FFFFFF" opacity=".45"/><g class="f">'+MATROSE+SCHLEPPER+'</g><g class="b" fill="none" stroke="#FFFFFF" stroke-width=".9" stroke-linecap="round" opacity="0"><path d="M21.4 -14.6 Q19.9 -12.6 21.4 -10.6 M30 -14.6 Q31.5 -12.6 30 -10.6 M32 -16 Q34.4 -12.6 32 -9.2"/></g></g><g class="d"></g>';
    if(window.__lotse){ window.__lotse.raeume(); window.__lotse.sperre(true); }
    var s=schlepper={x:277,y:92.6,ruck:0,tutet:false,wasser:host.querySelector('.w'),dampf:host.querySelector('.d'),schall:host.querySelector('.b')}, k=host.querySelector('.k'), arm=host.querySelector('.arm'), ziel=211; /* Julia geht nach links, das Schiff haelt rechts neben ihr */
    if(window.JuliaZeit) window.JuliaZeit.faerben(host.querySelector('.f'));
    var AN=2600+(277-ziel)*11, HALT=8200, AB=1800+(ziel-20)*22, hup=false, spritz=false, zurueck=false, heran=false;
    if(window.__evtMark) window.__evtMark(AN+HALT+AB);
    lauf(AN+HALT+AB,function(t){
      if(t<AN) s.x=277-(277-ziel)*(1-Math.pow(1-t/AN,2)); else if(t<AN+HALT) s.x=ziel; else s.x=ziel-(ziel-20)*Math.pow((t-AN-HALT)/AB,1.7);
      var y=s.y+Math.sin(t/520)*.4+s.ruck;
      k.setAttribute('transform','translate('+s.x.toFixed(2)+' '+y.toFixed(2)+') rotate('+(Math.sin(t/700)*.6).toFixed(2)+' 20 4) scale('+GROSS+')');
      arm.setAttribute('transform','rotate('+(t>AN-1400?12+26*Math.sin(t/135):150).toFixed(1)+' 1.1 -5)');
      if(!heran&&t>450){ heran=true; if(window.__nah) window.__nah(true); }
      if(!hup&&t>AN-900){ hup=true; tuten(); }
      if(!spritz&&t>AN+1900){ spritz=true; fontaene(s); }
      if(t>AN+HALT+500){ if(!zurueck){ zurueck=true; if(window.__nah) window.__nah(false); if(window.__schauEnde) window.__schauEnde(); } }
      else if(window.__schau) window.__schau((s.x+28)*(stage.clientWidth/390),t>AN+1900&&t<AN+7100);
    },function(){ host.remove(); if(schlepper===s) schlepper=null; if(window.__lotse) window.__lotse.sperre(false); });
  }
  /* Handabdruecke auf der Scheibe, wenn Julia weggeht. Sie verblassen nach ein paar Sekunden */
  function abdruck(haende){
    try{
      var m=svg.getScreenCTM().inverse(), vor=svg.querySelector('#gull-f1').parentNode.parentNode, g=el('g',{'clip-path':'url(#panes)',fill:'#FFFFFF'}), h='';
      haende.forEach(function(e,i){ var b=e.getBoundingClientRect(), p=new DOMPoint(b.left+b.width/2,b.top+b.height/2).matrixTransform(m), k=i?1:-1;
        h+='<g transform="translate('+p.x.toFixed(2)+' '+p.y.toFixed(2)+') scale('+k+' 1)"><ellipse cx="1" cy="4.4" rx="4.8" ry="5"/><rect x="-4.6" y="-9" width="2.3" height="9" rx="1.1" transform="rotate(-9 -3.4 0)"/><rect x="-1.6" y="-11" width="2.4" height="10.6" rx="1.2"/><rect x="1.4" y="-10.4" width="2.3" height="10" rx="1.1" transform="rotate(5 2.5 0)"/><rect x="4" y="-8" width="2" height="8.6" rx="1" transform="rotate(13 5 0)"/><rect x="-7.4" y="-1" width="2.3" height="7" rx="1.1" transform="rotate(-42 -6 6)"/></g>'; });
      g.innerHTML=h; vor.parentNode.insertBefore(g,vor);
      lauf(5200,function(t){ g.setAttribute('opacity',(.5*(1-weich((t-1600)/3500))).toFixed(3)); },function(){ g.remove(); });
    }catch(e){}
  }
  function fenster(ev){
    if(uhrAn) return false;
    var x=230; try{ var p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(svg.getScreenCTM().inverse()); if(isFinite(p.x)) x=p.x; }catch(e){}
    if(window.JuliaNeujahr&&window.JuliaNeujahr.fenster()||window.JuliaHafen&&window.JuliaHafen.fenster()||window.JuliaHalloween&&window.JuliaHalloween.fenster()) return true;
    if(nacht()){ if(!window.JuliaFeste||!window.JuliaFeste.fenster()) sternschnuppe(x); } else schiff();
    return true;
  }

  /* ----- Schrank: Tuer geht auf, im CEST-Karton steckt eine kleine Weste ----- */
  var schrankAn=false;
  /* Tuer in echter Perspektive: Scharnier links, die freie Kante kommt auf uns zu und wird dadurch groesser */
  function tuer(grad){
    var fest=$('schrank-tuer'), g=$('schrank-3d');
    if(grad<=.05){ fest.style.display=''; g.style.display='none'; g.innerHTML=''; return; }
    fest.style.display='none'; g.style.display='';
    var a=grad*Math.PI/180, C=Math.cos(a), S=Math.sin(a), D=250, my=134.9, T=1.7*weich(grad/30); /* Dicke, Schatten und Kante laufen bis 0 aus: das letzte Bild ist gleich der festen Tuer */
    function pt(u,v,w){ var z=u*S+w*C, k=D/(D-z), x=277+(u*C-w*S)*1; return ((x-277)*k+277).toFixed(2)+' '+(my+v*k).toFixed(2); }
    function vier(u0,v0,u1,v1,w,f,extra){ return '<path d="M'+pt(u0,v0,w)+' L'+pt(u1,v0,w)+' L'+pt(u1,v1,w)+' L'+pt(u0,v1,w)+' Z" fill="'+f+'"'+(extra||'')+'/>'; }
    var vorn=C>0.02, h='';
    function linie(p,f,b){ return '<path d="M'+p.map(function(q){ return pt(q[0],q[1],T); }).join(' L')+'" fill="none" stroke="'+f+'" stroke-width="'+b+'"/>'; }
    function griff(u0,v0,u1,v1,w,f){ /* runde Enden wie bei der festen Tuer */
      var r=(v1-v0)/2, p=[], i, b; for(i=0;i<=6;i++){ b=Math.PI*(i/6-.5); p.push(pt(u1-r+r*Math.cos(b),v0+r+r*Math.sin(b),w)); } for(i=0;i<=6;i++){ b=Math.PI*(i/6+.5); p.push(pt(u0+r+r*Math.cos(b),v0+r+r*Math.sin(b),w)); }
      return '<path d="M'+p.join(' L')+' Z" fill="'+f+'"/>';
    }
    if(vorn){
      h+=vier(0,-16.5,52,16.5,T,'url(#mFront)',' stroke="#B9C6D6" stroke-width=".5"')+vier(4,-12.5,48,15.5,T,'#EDF2F7');
      h+=linie([[4,16.1],[4,-12.5],[48,-12.5]],'#AFBDCE',.7)+linie([[48,-12.5],[48,16.1]],'#FFFFFF',.8);
      h+=griff(41.5,-5.9,49.9,-4.2,T,'#1B2A4A" opacity=".2')+griff(41,-7.1,49.4,-5.3,T*1.5,'url(#mGold)');
      h+=vier(0,-16.5,52,16.5,T,'#1B2A4A',' opacity="'+(.32*S*S).toFixed(3)+'"');
    }else h+=vier(0,-16.5,52,16.5,0,'#CDB08A',' stroke="#A98357" stroke-width=".4"')+vier(3.4,-13.2,48.6,13.2,0,'#BE9E75',' stroke="#9A7850" stroke-width=".5"')+vier(0,-16.5,52,16.5,0,'#1B2A4A',' opacity=".12"');
    /* Holzkante an der freien Seite */
    h+='<path d="M'+pt(52,-16.5,0)+' L'+pt(52,-16.5,T)+' L'+pt(52,16.5,T)+' L'+pt(52,16.5,0)+' Z" fill="#D9BC92"/>';
    g.innerHTML=h;
  }
  function schrank(){
    if(schrankAn) return false; schrankAn=true;
    var innen=$('schrank-innen'), kar=$('e-karton'), we=$('e-weste'), l=$('e-klappe-l'), r=$('e-klappe-r'); innen.style.display=''; var vT=tempo(), vW=tempo();
    lauf(6000,function(t){
      var auf=weich(t/900), zu=weich((t-4850)/1100); tuer(112*(auf-zu)); wisch($('schrank-3d'),Math.min(1.1,vT(112*(auf-zu),t)*5),0,[255,100,95,70]);
      var h=t>620&&t<980?Math.sin((t-620)/360*Math.PI)*2.2:0; kar.setAttribute('transform','translate(0 '+(-h).toFixed(2)+')');
      var k=weich((t-1000)/320)-weich((t-4300)/350); l.setAttribute('transform','rotate('+(-118*k).toFixed(1)+' 290 133)'); r.setAttribute('transform','rotate('+(118*k).toFixed(1)+' 316 133)');
      var u=(t-1250)/520, w=u<=0?0:u>=1?1:1+2.4*Math.pow(u-1,3)+1.4*Math.pow(u-1,2); w-=weich((t-3900)/420); /* leicht ueberschwingen */
      wisch(we,0,Math.min(.8,vW(13.5*(1-w),t)*14),[280,100,46,60]);
      we.setAttribute('transform','translate(0 '+(13.5*(1-w)).toFixed(2)+') rotate('+(t>1700&&t<3900?Math.sin((t-1700)/170)*3*Math.exp(-(t-1700)/700):0).toFixed(2)+' 303 134)');
    },function(){ innen.style.display='none'; tuer(0); wisch($('schrank-3d'),0,0); wisch(we,0,0); schrankAn=false; });
    return true;
  }

  /* ----- Wanduhr: ein ganzer Tag laeuft im Zeitraffer durch, danach steht alles wieder richtig ----- */
  var uhrAn=false, TAG_MS=6400;
  function uhr(){
    if(uhrAn||!window.JuliaZeit) return false; if(window.__nah) window.__nah(false,700);
    if(!window.JuliaZeit.zeitraffer(TAG_MS,function(){ uhrAn=false; })) return false;
    uhrAn=true; if(window.__evtMark) window.__evtMark(TAG_MS);
    return true;
  }
  /* ----- Urkunde: Julia auf dem Bild zwinkert, am Augenwinkel blitzt ein Stern, danach funkelt die Medaille ----- */
  var bildAn=false;
  function wackeln(a){ var t='rotate('+a.toFixed(2)+' 352 9)', r=$('z-rahmen-u'); $('urkunde').setAttribute('transform',t+' translate(16 0)'); if(r) r.setAttribute('transform',t); }
  function funkeln(e,s,x,y,g){ var an=s>0&&s<1, k=an?Math.sin(s*Math.PI):0; e.setAttribute('opacity',k.toFixed(3)); if(an) e.setAttribute('transform','translate('+x+' '+y+') rotate('+(s*70).toFixed(1)+') scale('+(k*g).toFixed(3)+')'); }
  function urkunde(){
    if(bildAn) return false; bildAn=true;
    var po=$('urkunde-portrait'), auf=$('uk-auge'), zu=$('uk-zwinker'), st=$('uk-stern'), ruhig=false;
    lauf(2700,function(t){
      if(t<1150) wackeln(1.7*Math.sin(t/95)*Math.exp(-t/420)*(1-weich((t-650)/450))); else if(!ruhig){ ruhig=true; wackeln(0); } /* danach haengt alles ganz still, die Schrift zittert nicht */
      var g=weich((t-250)/260)-weich((t-1850)/380); po.setAttribute('transform','translate(336 '+(28.9+.35*g).toFixed(2)+') scale('+(1.36+.2*g).toFixed(3)+') translate(-336 -27.3)');
      var z=t>640&&t<1500; auf.style.display=z?'none':''; zu.style.display=z?'':'none';
      funkeln(st,(t-660)/800,338.2,26.1,.42); funkeln($('uk-medaille'),(t-1720)/820,348.3,37.6,1.1);
    },function(){ wackeln(0); bildAn=false; });
    return true;
  }

  /* ----- Kleine Hinweise ----- */
  var HINWEIS={
    nashorn:function(){ if(window.__rhinoOhr) window.__rhinoOhr(); },
    ordner:function(){ if(window.__binderKippel) window.__binderKippel(); },
    schrank:function(){ if(!schrankAn){ schrankAn=true; $('schrank-innen').style.display=''; lauf(1300,function(t){ tuer(13*Math.sin(t/1300*Math.PI)); },function(){ $('schrank-innen').style.display='none'; tuer(0); schrankAn=false; }); } },
    urkunde:function(){ if(!bildAn){ bildAn=true; lauf(1100,function(t){ wackeln(1.1*Math.sin(t/110)*Math.exp(-t/380)); },function(){ wackeln(0); bildAn=false; }); } },
    uhr:function(){ if(!uhrAn){ uhrAn=true; var m=$('uhr-m'), z=m.getAttribute('transform')||''; lauf(900,function(t){ m.setAttribute('transform',z+' rotate('+(13*Math.sin(t/75)*Math.exp(-t/260)).toFixed(2)+')'); },function(){ m.setAttribute('transform',z); uhrAn=false; }); } }
  };
  function hinweise(){
    /* erst nach 25 s, dann alle 50 bis 80 s, nur wenn gerade niemand tippt; was schon entdeckt ist, lockt nicht mehr */
    var folge=['nashorn','schrank','ordner','urkunde','uhr'], n=0, zuletzt=Date.now(), rest=25000, tick=Date.now(), test=$('zeitTest');
    ['pointerdown','keydown','input'].forEach(function(ev){ document.addEventListener(ev,function(){ zuletzt=Date.now(); },true); });
    if(test) test.addEventListener('click',function(){ rest=12000; });
    setInterval(function(){
      var now=Date.now(), dt=Math.min(1500,now-tick); tick=now;
      if(window.__stagePaused||document.hidden) return;
      rest-=dt; if(rest>0||now-zuletzt<8000) return;
      rest=50000+Math.random()*30000;
      for(var i=0;i<folge.length;i++){ var k=folge[n++%folge.length]; if(!gefunden[k]&&!(k==='ordner'&&window.__binderTipped&&window.__binderTipped())){ HINWEIS[k](); return; } }
    },1000);
  }

  /* ----- Am Computer: leichtes Aufleuchten ----- */
  function aufleuchten(paare){
    if(!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    svg.appendChild(el('defs',{},'<radialGradient id="eGlanz"><stop offset="0" stop-color="#FFE3A3" stop-opacity=".62"/><stop offset=".55" stop-color="#FFD27A" stop-opacity=".28"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient><filter id="eWeich" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.5"/></filter>'));
    paare.forEach(function(p){
      var g=el('g',{'class':'e-glanz'},p[1]); p[2].parentNode.insertBefore(g,p[2]);
      p[0].addEventListener('mouseenter',function(){ g.classList.add('an'); }); p[0].addEventListener('mouseleave',function(){ g.classList.remove('an'); }); p[0].addEventListener('click',function(){ g.classList.remove('an'); });
    });
  }

  /* Tagsueber wandert ab und zu ein Lichtstreifen ueber das Metall-Logo, als haette draussen etwas reflektiert */
  function logoGlanz(){
    var g=$('logo-glanz'), r=$('logo-streif'); if(!g||!r) return;
    setTimeout(function(){
      if(!nacht()&&document.body.classList.contains('chat-open')&&!document.hidden){
        g.style.display=''; lauf(1900,function(t){ r.setAttribute('x',(-14+112*weich(t/1900)).toFixed(2)); },function(){ g.style.display='none'; });
      }
      logoGlanz();
    },8000+Math.random()*5000);
  }
  function flaeche(id,x,y,w,h,vor){ var r=el('rect',{id:id,x:x,y:y,width:w,height:h,fill:'transparent',style:'cursor:pointer;pointer-events:all'}); if(vor) vor.parentNode.insertBefore(r,vor); else svg.appendChild(r); return r; }
  window.JuliaEntdecken={ schlepper:SCHLEPPER,abdruck:abdruck,
    entdeckt:entdeckt,
    init:function(s){
      svg=s; stage=$('stage'); if(!svg||!stage||!$('schrank-tuer')||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var hf=flaeche('fenster-hit',94,16,182,94,$('logo-rahmen')), hs=flaeche('schrank-hit',274,116,116,36), hu=flaeche('uhr-hit',292,10,32,39), hb=flaeche('urkunde-hit',329,2,46,50);
      [[hf,fenster,'fenster'],[hs,schrank,'schrank'],[hu,uhr,'uhr'],[hb,urkunde,'urkunde']].forEach(function(p){ p[0].addEventListener('click',function(ev){ ev.stopPropagation(); if(p[1](ev)) entdeckt(p[2]); }); });
      aufleuchten([
        [$('ordner-hit'),'<rect x="22.8" y="40.8" width="12.9" height="26" rx="1.6" fill="#FFD27A" filter="url(#eWeich)"/>',$('ordner-kipp')],
        [$('terrarium'),'<ellipse cx="336.4" cy="92" rx="25" ry="17" fill="url(#eGlanz)"/>',$('rh-breath')],
        [hu,'<circle cx="308" cy="25" r="14.2" fill="#FFD27A" filter="url(#eWeich)"/>',$('wanduhr')],
        [hb,'<rect x="330.6" y="7.6" width="42.8" height="42.8" rx="1.6" fill="#FFD27A" filter="url(#eWeich)"/>',$('urkunde')],
        [hs,'<rect x="276" y="117.4" width="54" height="35" rx="1" fill="#FFD27A" filter="url(#eWeich)"/>',$('schrank-innen')]
      ]);
      hinweise(); logoGlanz();
    }
  };
})();
