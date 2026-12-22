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
  function lauf(ms,fn,ende){ var t0=performance.now(); (function f(){ var t=performance.now()-t0; if(t>=ms){ fn(ms); if(ende) ende(); return; } fn(t); requestAnimationFrame(f); })(); }

  /* ----- Zaehler ----- */
  function entdeckt(name){
    if(!stage||gefunden[name]) return;
    gefunden[name]=1;
    var n=ALLE.filter(function(k){ return gefunden[k]; }).length, voll=n===ALLE.length;
    if(!pille){ pille=document.createElement('div'); pille.className='ei-pille'; pille.setAttribute('role','status'); stage.appendChild(pille); }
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
      g.setAttribute('transform','translate('+(x0+dx*e).toFixed(2)+' '+(y0+dy*e).toFixed(2)+') rotate('+w.toFixed(1)+') scale('+(-s).toFixed(3)+' 1)');
      g.setAttribute('opacity',(u<.12?u/.12:u>.55?Math.max(0,1-(u-.55)/.45):1).toFixed(3));
    },function(){ host.innerHTML=''; });
  }
  var SCHLEPPER='<path d="M52 .2 L40 2.6 H4 L-1 4.4" fill="none" stroke="#FFFFFF" stroke-width="0"/>'+
    '<path d="M-1.4 -2.4 Q0 4.6 5 6.6 H36 Q39.6 5 39.8 -.4 L30 .6 L13 .3 Q5 -.6 -1.4 -2.4 Z" fill="#22304C"/><path d="M1 3.2 Q2.6 5.7 5 6.6 H36 Q38.4 5.6 39.2 3.4 Z" fill="#9E3B30"/><path d="M-1.4 -2.4 Q5 -.6 13 .3 L30 .6 L39.8 -.4" fill="none" stroke="#F2F5F9" stroke-width=".7"/>'+
    '<rect x="9.5" y="-5.6" width="15" height="6" rx=".5" fill="#F4F7FA"/><g fill="#2B3B55"><circle cx="13" cy="-2.6" r=".9"/><circle cx="17" cy="-2.6" r=".9"/><circle cx="21" cy="-2.6" r=".9"/></g>'+
    '<rect x="10.4" y="-11" width="9" height="5.6" rx=".5" fill="#F4F7FA"/><rect x="11" y="-9.8" width="7.8" height="2.4" fill="#25344A"/><rect x="9.8" y="-11.8" width="10.2" height="1.1" rx=".4" fill="#22304C"/><path d="M14.8 -11.8 V-16.4 M12.9 -14.6 H16.7" stroke="#55606E" stroke-width=".5"/>'+
    '<path d="M23 -5.4 L23.4 -12.4 H27.8 L28.2 -.2 H23 Z" fill="#22304C"/><rect x="23.2" y="-10.6" width="4.8" height="2.5" fill="#E85D04"/><g fill="#1A2233"><circle cx="1.2" cy=".4" r="1"/><circle cx="34" cy="2.6" r="1"/><circle cx="30.6" cy="2.8" r="1"/></g>';
  function tuten(){
    if(!schlepper||schlepper.tutet) return; schlepper.tutet=true;
    var s=schlepper;
    /* zweimal kurz: je drei Dampfwoelkchen aus dem Schornstein und kleine Schallbogen */
    [0,720].forEach(function(t0){ setTimeout(function(){
      if(schlepper!==s) return;
      for(var i=0;i<4;i++) (function(i){
        var p=el('ellipse',{rx:2,ry:1.7,fill:'#FFFFFF',opacity:0}); s.dampf.appendChild(p);
        setTimeout(function(){ var x=s.x+25.6*1.1, y=s.y-13.5*1.1; lauf(1700+i*180,function(t){ var u=t/(1700+i*180), r=.5+1.75*u; p.setAttribute('transform','translate('+(x+(3+i*1.5)*u*2).toFixed(2)+' '+(y-(15+i*2.4)*(1-Math.pow(1-u,1.6))).toFixed(2)+') scale('+r.toFixed(2)+')'); p.setAttribute('opacity',(Math.min(1,u/.1)*Math.pow(1-u,.9)*.9).toFixed(3)); },function(){ p.remove(); }); },i*85);
      })(i);
      lauf(560,function(t){ var u=t/560; s.schall.setAttribute('opacity',(Math.sin(u*Math.PI)*.9).toFixed(3)); s.ruck=Math.sin(u*Math.PI)*-.7; });
    },t0); });
    setTimeout(function(){ s.tutet=false; },2600);
  }
  function schiff(){
    if(schlepper){ if(schlepper.x<262) tuten(); return; }
    var vor=svg.querySelector('#gull-f1').parentNode.parentNode, host=el('g',{id:'e-schiff','clip-path':'url(#panes)'}); vor.parentNode.insertBefore(host,vor);
    host.innerHTML='<filter id="eSchiffWeich" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation=".28"/></filter><g class="k"><ellipse cx="20" cy="7" rx="23" ry="1" fill="#FFFFFF" opacity=".35"/><g filter="url(#eSchiffWeich)"><g class="f">'+SCHLEPPER+'</g></g><g class="b" fill="none" stroke="#FFFFFF" stroke-width=".9" stroke-linecap="round" opacity="0"><path d="M20.6 -15.6 Q18.9 -13.4 20.6 -11.2 M18.3 -17.2 Q15.4 -13.4 18.3 -9.6"/></g></g><g class="d"></g>';
    var s=schlepper={x:277,y:100,ruck:0,tutet:false,dampf:host.querySelector('.d'),schall:host.querySelector('.b')}, k=host.querySelector('.k'), gehupt=false;
    if(window.JuliaZeit) window.JuliaZeit.faerben(host.querySelector('.f'));
    lauf(14500,function(t){
      s.x=277-233*(t/14500); var y=s.y+Math.sin(t/520)*.35+s.ruck;
      k.setAttribute('transform','translate('+s.x.toFixed(2)+' '+y.toFixed(2)+') rotate('+(Math.sin(t/700)*.5).toFixed(2)+' 20 4) scale(1.1)');
      if(!gehupt&&s.x<240){ gehupt=true; tuten(); }
    },function(){ host.remove(); if(schlepper===s) schlepper=null; });
  }
  function fenster(ev){
    var x=230; try{ var p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(svg.getScreenCTM().inverse()); if(isFinite(p.x)) x=p.x; }catch(e){}
    if(nacht()) sternschnuppe(x); else schiff();
    return true;
  }

  /* ----- Schrank: Tuer geht auf, im CEST-Karton steckt eine kleine Weste ----- */
  var schrankAn=false;
  function tuer(s){ var d=$('schrank-tuer'); d.setAttribute('transform','translate(277 0) scale('+s.toFixed(3)+' 1) translate(-277 0)'); $('schrank-tuer-schatten').setAttribute('opacity',((1-s)*.42).toFixed(3)); }
  function schrank(){
    if(schrankAn) return false; schrankAn=true;
    var innen=$('schrank-innen'), kar=$('e-karton'), we=$('e-weste'), l=$('e-klappe-l'), r=$('e-klappe-r'); innen.style.display='';
    lauf(5600,function(t){
      var auf=weich(t/620), zu=weich((t-4850)/700); tuer(1-.86*(auf-zu));
      var h=t>620&&t<980?Math.sin((t-620)/360*Math.PI)*2.2:0; kar.setAttribute('transform','translate(0 '+(-h).toFixed(2)+')');
      var k=weich((t-1000)/320)-weich((t-4300)/350); l.setAttribute('transform','rotate('+(-118*k).toFixed(1)+' 290 133)'); r.setAttribute('transform','rotate('+(118*k).toFixed(1)+' 316 133)');
      var u=(t-1250)/520, w=u<=0?0:u>=1?1:1+2.4*Math.pow(u-1,3)+1.4*Math.pow(u-1,2); w-=weich((t-3900)/420); /* leicht ueberschwingen */
      we.setAttribute('transform','translate(0 '+(13.5*(1-w)).toFixed(2)+') rotate('+(t>1700&&t<3900?Math.sin((t-1700)/170)*3*Math.exp(-(t-1700)/700):0).toFixed(2)+' 303 134)');
    },function(){ innen.style.display='none'; $('schrank-tuer').removeAttribute('transform'); $('schrank-tuer-schatten').setAttribute('opacity','0'); schrankAn=false; });
    return true;
  }

  /* ----- Wanduhr: die Zeiger drehen eine schnelle Runde und stehen dann wieder richtig ----- */
  var uhrAn=false;
  function uhr(){
    if(uhrAn) return false; uhrAn=true;
    var h=$('uhr-h'), m=$('uhr-m'), w=function(e){ return parseFloat((/rotate\(([-\d.]+)/.exec(e.getAttribute('transform'))||[0,0])[1]); }, h0=w(h), m0=w(m);
    lauf(2500,function(t){
      var u=t/2500, e=u<.82?weich(u/.82):1, n=u>.82?Math.sin((u-.82)/.18*Math.PI*2.5)*7*(1-(u-.82)/.18):0;
      m.setAttribute('transform','rotate('+(m0+360*6*e+n).toFixed(2)+')'); h.setAttribute('transform','rotate('+(h0+360*e+n*.35).toFixed(2)+')');
    },function(){ uhrAn=false; if(window.JuliaZeit) window.JuliaZeit.zeiger(); });
    return true;
  }

  /* ----- Mitarbeiterin des Monats: das Bild wackelt, Julia zwinkert, am Auge blitzt ein Stern ----- */
  var bildAn=false;
  function wackeln(a){ var t='rotate('+a.toFixed(2)+' 352 9)', r=$('z-rahmen-u'); $('urkunde').setAttribute('transform',t+' translate(16 0)'); if(r) r.setAttribute('transform',t); }
  function urkunde(){
    if(bildAn) return false; bildAn=true;
    var po=$('urkunde-portrait'), auf=$('uk-auge'), zu=$('uk-zwinker'), st=$('uk-stern');
    lauf(2300,function(t){
      wackeln(1.7*Math.sin(t/95)*Math.exp(-t/420));
      var g=weich((t-250)/260)-weich((t-1850)/380); po.setAttribute('transform','translate(336 '+(28.9+.7*g).toFixed(2)+') scale('+(1.36+.3*g).toFixed(3)+') translate(-336 -27.3)');
      var z=t>640&&t<1500; auf.style.display=z?'none':''; zu.style.display=z?'':'none';
      var s=(t-680)/760; st.setAttribute('opacity',s>0&&s<1?Math.sin(s*Math.PI).toFixed(3):'0'); if(s>0&&s<1) st.setAttribute('transform','translate(339.6 24.9) rotate('+(s*70).toFixed(1)+') scale('+(Math.sin(s*Math.PI)*1.1).toFixed(3)+')');
    },function(){ wackeln(0); bildAn=false; });
    return true;
  }

  /* ----- Kleine Hinweise ----- */
  var HINWEIS={
    nashorn:function(){ if(window.__rhinoOhr) window.__rhinoOhr(); },
    ordner:function(){ if(window.__binderKippel) window.__binderKippel(); },
    schrank:function(){ if(!schrankAn){ schrankAn=true; $('schrank-innen').style.display=''; lauf(1300,function(t){ tuer(1-.09*Math.sin(t/1300*Math.PI)); },function(){ $('schrank-innen').style.display='none'; $('schrank-tuer').removeAttribute('transform'); $('schrank-tuer-schatten').setAttribute('opacity','0'); schrankAn=false; }); } },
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

  function flaeche(id,x,y,w,h,vor){ var r=el('rect',{id:id,x:x,y:y,width:w,height:h,fill:'transparent',style:'cursor:pointer;pointer-events:all'}); if(vor) vor.parentNode.insertBefore(r,vor); else svg.appendChild(r); return r; }
  window.JuliaEntdecken={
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
      hinweise();
    }
  };
})();
