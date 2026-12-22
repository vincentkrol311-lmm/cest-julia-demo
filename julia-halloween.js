/* Halloween, 29. bis 31. Oktober (Hamburger Datum): zwei Kuerbisse auf der Fensterbank, die im Dunkeln leuchten,
   abends und nachts Fledermaeuse, und nachts zieht einmal nach jedem Oeffnen ein Geisterschiff durch den Nebel (auch bei Tipp aufs Fenster).
   Freundlich statt gruselig. Alles gezeichnet, keine Bilder, kein Ton. */
(function(){
  var NS='http://www.w3.org/2000/svg', svg=null, stage=null, probe=false, spuk=null, reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function el(html,vor,eltern,cls){ var g=document.createElementNS(NS,'g'); g.setAttribute('pointer-events','none'); if(cls) g.setAttribute('class',cls); g.innerHTML=html; eltern.insertBefore(g,vor||null); return g; }
  function an(){ return stage.classList.contains('halloween'); }
  function zeit(){ return stage.getAttribute('data-tageszeit'); }
  function offen(){ return document.body.classList.contains('chat-open')&&!document.hidden; }
  function rafft(){ return !!(window.JuliaZeit&&window.JuliaZeit.laeuft()); }
  function weich(u){ u=Math.max(0,Math.min(1,u)); return u*u*(3-2*u); }
  function halloween(t){ var o={}; new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',month:'2-digit',day:'2-digit'}).formatToParts(new Date(t)).forEach(function(p){ o[p.type]=+p.value; }); return o.month===10&&o.day>=29; }

  /* ----- Kuerbisse: Rippen aus uebereinanderliegenden Ellipsen, Gesicht mit dunklem Rand, dahinter das Kerzenlicht ----- */
  function rippen(b,h){ return [[-.62,.42,'#D9661A'],[.62,.42,'#C85A14'],[-.34,.46,'#EA7A22'],[.34,.46,'#DE6C1B'],[0,.4,'#F58A2E']].map(function(r){ return '<ellipse cx="'+(r[0]*b).toFixed(2)+'" cy="'+(-h/2).toFixed(2)+'" rx="'+(r[1]*b).toFixed(2)+'" ry="'+(h/2*(1-Math.abs(r[0])*.12)).toFixed(2)+'" fill="'+r[2]+'"/>'; }).join('')+
    '<path d="M'+(-b*.17)+' '+(-h*.93)+' Q'+(-b*.36)+' '+(-h/2)+' '+(-b*.17)+' '+(-h*.05)+' M'+(b*.17)+' '+(-h*.93)+' Q'+(b*.36)+' '+(-h/2)+' '+(b*.17)+' '+(-h*.05)+'" fill="none" stroke="#B24A0E" stroke-width=".3" opacity=".55"/><path d="M'+(-b*.72)+' '+(-h*.72)+' Q'+(-b*.5)+' '+(-h*.93)+' '+(-b*.28)+' '+(-h*.92)+'" fill="none" stroke="#FFC98A" stroke-width=".55" stroke-linecap="round" opacity=".8"/>'; }
  var STIEL='<path d="M-.9 0 C-.7 -1.6 -.5 -2.4 .9 -3.3 L2 -2.5 C1 -1.9 .9 -1.2 1 0 Z" fill="#5F7A35"/><path d="M-.2 -.2 C0 -1.5 .3 -2.1 1.3 -2.8" fill="none" stroke="#86A24C" stroke-width=".35"/>';
  var GESICHT='M-5 -7.9 L-3.6 -10.3 L-1.7 -7.7 Q-3.4 -7 -5 -7.9 Z M5 -7.9 L3.6 -10.3 L1.7 -7.7 Q3.4 -7 5 -7.9 Z M0 -7.2 L.9 -5.7 H-.9 Z M-5.8 -5.2 Q-3.6 -4 -2.6 -3.9 L-2.2 -4.7 L-1 -4.6 L-.8 -3.6 Q1 -3.5 2 -3.7 L2.2 -4.6 L3.4 -4.8 L3.6 -4.1 Q4.8 -4.5 5.8 -5.2 Q4.6 -1.5 1.7 -1.3 L1.5 -2.2 L.3 -2.1 L.2 -1.1 Q-4.4 -1.2 -5.8 -5.2 Z';
  var KUERBIS='<defs><radialGradient id="hwLicht"><stop offset="0" stop-color="#FFC24A" stop-opacity=".62"/><stop offset=".4" stop-color="#FF9A2E" stop-opacity=".24"/><stop offset="1" stop-color="#FF8A1E" stop-opacity="0"/></radialGradient><radialGradient id="hwKerze" cy=".72"><stop offset="0" stop-color="#FFF7CC"/><stop offset=".5" stop-color="#FFD24F"/><stop offset="1" stop-color="#FF9A22"/></radialGradient></defs>'+
    '<g class="hw-schein"><circle cx="244" cy="107" r="27" fill="url(#hwLicht)"/></g>'+
    '<g transform="translate(256.8 114.6)"><ellipse cy=".1" rx="5" ry=".8" fill="#1B2A4A" opacity=".24"/>'+rippen(5.2,6.6)+'<g transform="translate(0 -6.2) scale(.66)">'+STIEL+'</g></g>'+
    '<g transform="translate(244 115)"><ellipse cx=".3" cy=".1" rx="9.4" ry="1.1" fill="#1B2A4A" opacity=".26"/>'+rippen(9.4,12.6)+'<g transform="translate(0 -12)">'+STIEL+'</g><path d="'+GESICHT+'" fill="#4A1D08" stroke="#8E3A0C" stroke-width=".5" stroke-linejoin="round"/><path class="hw-kerze" d="'+GESICHT+'" fill="url(#hwKerze)" stroke="#FFB13A" stroke-width=".2" stroke-linejoin="round"/></g>';

  /* ----- Fledermaeuse: flattern in einem kleinen Schwarm am Mond vorbei. Liegen in der leicht unscharfen Ebene der fernen Moewen ----- */
  var schwarm=null, naechste=0;
  function fluegel(f){ var h=''; [-1,1].forEach(function(s){ var p=function(x,y){ return (s*x).toFixed(2)+' '+y.toFixed(2); }; h+='M0 -.5 C'+p(1.2,-1.5+f)+' '+p(2.6,-1.9+f*2)+' '+p(4.4,-.7+f*3)+' Q'+p(3.4,-.1+f*2.2)+' '+p(3,1+f*1.9)+' Q'+p(2.1,.2+f*1.2)+' '+p(1.3,1.1+f*.7)+' Q'+p(.6,.7)+' 0 .8 Z'; }); return h; }
  function flattern(){
    if(schwarm||reduce.matches||rafft()) return; var fern=svg.querySelector('#gull-f1').parentNode, mond=svg.querySelector('#z-himmel .z-mond'), mx=248, my=36, N=window.__spar?4:7;
    try{ var r=mond.getBoundingClientRect(), p=new DOMPoint(r.left+r.width/2,r.top+r.height/2).matrixTransform(svg.getScreenCTM().inverse()); if(r.width&&p.x>110&&p.x<262&&p.y>24&&p.y<60){ mx=p.x; my=p.y; } }catch(e){}
    var h=''; for(var i=0;i<N;i++) h+='<g><path/><path d="M-.75 -.5 L-.7 -1.7 L-.2 -1.1 H.2 L.7 -1.7 L.75 -.5 L.35 1.3 H-.35 Z"/></g>';
    var host=schwarm=el(h,null,fern,'hw-maus'), K=[].slice.call(host.children), t0=performance.now(), MS=9800;
    /* Flugbahn: von links heran, eine Runde um den Mond, rechts hinaus */
    function bahn(u){ if(u<.36){ var a=u/.36; return [88+(mx-19-88)*a,my+20-Math.sin(a*Math.PI)*13-a*20]; } if(u<.8){ var w=Math.PI+(u-.36)/.44*2.5*Math.PI; return [mx+Math.cos(w)*19,my+Math.sin(w)*12]; } var c=(u-.8)/.2; return [mx+c*62,my+12-c*c*26]; }
    (function f(){
      var t=performance.now()-t0; if(t>MS||!offen()||rafft()||!an()){ host.remove(); schwarm=null; return; }
      requestAnimationFrame(f);
      K.forEach(function(k,n){
        var p=bahn(Math.max(0,(t-n*260)/(MS-1900))), s=.78+((n*3)%4)*.14;
        k.setAttribute('transform','translate('+(p[0]+((n*5)%7-3)*1.7).toFixed(2)+' '+(p[1]+((n*3)%5-2)*2.6+Math.sin(t*.006+n*2)*1.3).toFixed(2)+') rotate('+(-6+9*Math.sin(t*.004+n)).toFixed(1)+') scale('+s.toFixed(2)+')'); k.firstChild.setAttribute('d',fluegel(.75*Math.sin(t*.021+n*1.9)));
      });
    })();
  }

  /* ----- Geisterschiff: der Dreimaster vom Hafengeburtstag, aber blass gruen, halb durchsichtig und im Nebel ----- */
  function geist(){ /* alle Farben nach Helligkeit auf ein kuehles Gruen legen */
    return window.JuliaHafen.dreimaster(true).replace(/#[0-9A-F]{6}/gi,function(c){ var v=parseInt(c.slice(1),16), l=(.3*(v>>16)+.59*(v>>8&255)+.11*(v&255))/255; return '#'+[[18,205],[52,248],[62,232]].map(function(q){ return ('0'+Math.round(q[0]+(q[1]-q[0])*l*l).toString(16)).slice(-2); }).join(''); });
  }
  var NEBEL=[[0,0,34,3.4],[24,3,30,3],[-22,4,28,2.8],[48,1.4,26,2.6],[8,6,40,3.2]];
  function geisterschiff(sofort){
    if(spuk||rafft()||reduce.matches||zeit()!=='nacht'||document.getElementById('e-schiff')) return false;
    var lotse=window.__lotse; if(lotse){ if(sofort) lotse.raeume(); else if(!lotse.darf()) return false; lotse.sperre(true); }
    var vor=svg.querySelector('#gull-f1').parentNode.parentNode, host=el('<defs><radialGradient id="hwGeist"><stop offset="0" stop-color="#8CF5D0" stop-opacity=".42"/><stop offset=".5" stop-color="#6FE3C0" stop-opacity=".14"/><stop offset="1" stop-color="#6FE3C0" stop-opacity="0"/></radialGradient><radialGradient id="hwNebel"><stop offset="0" stop-color="#D5F3EC" stop-opacity=".5"/><stop offset="1" stop-color="#BFE6E4" stop-opacity="0"/></radialGradient></defs><g class="s"><ellipse cx="28" cy="-20" rx="56" ry="38" fill="url(#hwGeist)"/><g opacity=".74">'+geist()+'</g><g fill="#C9FFE4"><circle cx="-13" cy="-10.4" r="1"/><circle cx="66" cy="-10" r="1"/><circle cx="32" cy="-47.6" r=".8"/></g></g><g class="n">'+NEBEL.map(function(q){ return '<ellipse rx="'+q[2]*1.35+'" ry="'+q[3]*1.9+'" fill="url(#hwNebel)"/>'; }).join('')+'</g>',vor,vor.parentNode);
    host.setAttribute('id','e-geist'); host.setAttribute('clip-path','url(#panes)');
    var s=host.querySelector('.s'), n=host.querySelector('.n'), W=[].slice.call(n.children), ich=spuk={}, t0=performance.now(), ENDE=15500, letzt=0, nah=false, zurueck=false;
    function ende(){ if(!zurueck){ zurueck=true; if(window.__nah) window.__nah(false); if(window.__schauEnde) window.__schauEnde(); } }
    if(window.__evtMark) window.__evtMark(ENDE);
    setTimeout(flattern,3800);
    (function f(){
      var t=performance.now()-t0;
      if(t>=ENDE||!offen()||rafft()||!an()||zeit()!=='nacht'){ ende(); host.remove(); if(spuk===ich) spuk=null; if(lotse) lotse.sperre(false); return; }
      requestAnimationFrame(f); if(letzt&&t-letzt<(window.__spar?60:30)) return; letzt=t; /* gleitet langsam, halbe Bildrate reicht */
      var x=213-t/ENDE*20, da=weich((t-1600)/2800)*(1-weich((t-11200)/3000)), dunst=weich(t/1800)*(1-weich((t-12600)/2700));
      s.setAttribute('transform','translate('+x.toFixed(2)+' '+(88.6+Math.sin(t/1100)*.7).toFixed(2)+') rotate('+(Math.sin(t/1500)*1.2).toFixed(2)+' 32 0) scale(.96)'); s.setAttribute('opacity',(da*(.9+.1*Math.sin(t/310))).toFixed(3));
      n.setAttribute('opacity',dunst.toFixed(3)); W.forEach(function(e,i){ var q=NEBEL[i]; e.setAttribute('transform','translate('+(x+18+q[0]+Math.sin(t/2600+i*1.9)*9).toFixed(2)+' '+(88.5+q[1]+Math.sin(t/1700+i)*.6).toFixed(2)+')'); });
      if(!nah&&t>450){ nah=true; if(window.__nah) window.__nah(true); }
      if(t>13200) ende(); else if(window.__schau) window.__schau((x+28)*(stage.clientWidth/390),false);
    })();
    return true;
  }

  var offenSeit=0, gezeigt=false;
  function takt(){
    stage.classList.toggle('halloween',probe||halloween(Date.now()));
    if(!an()||!offen()){ offenSeit=0; gezeigt=false; naechste=0; return; }
    var t=Date.now(), z=zeit(); if(!offenSeit||rafft()) offenSeit=t; if(spuk) gezeigt=true;
    if((z==='nacht'||z==='abend')&&!spuk&&!rafft()){ if(!naechste) naechste=t+(z==='nacht'?28000:3500); if(t>naechste){ naechste=t+24000+Math.random()*16000; flattern(); } }
    if(gezeigt||spuk||z!=='nacht') return;
    if(window.__lotse&&t-offenSeit<25000) window.__lotse.darf(); /* bis dahin faehrt kein neues Schiff los */
    if(t-offenSeit>7000&&window.JuliaFeste.frei()&&geisterschiff()) gezeigt=true;
  }
  var CSS='.hw{display:none}.stage.halloween .hw{display:inline}.hw-schein,.hw-kerze{opacity:0;transition:opacity .8s}.stage:is([data-tageszeit="abend"],[data-tageszeit="morgen"]) .hw-schein{opacity:.7}.stage:is([data-tageszeit="abend"],[data-tageszeit="morgen"]) .hw-kerze{opacity:1}.stage[data-tageszeit="nacht"] :is(.hw-schein,.hw-kerze){opacity:1}'+
    '.stage.halloween .hw-schein circle{animation:hwFlacker 2.9s ease-in-out infinite}@keyframes hwFlacker{0%,100%{opacity:1}22%{opacity:.8}38%{opacity:.96}61%{opacity:.74}80%{opacity:.93}}.stage.spar .hw-schein circle{animation:none!important}'+
    '.hw-maus{fill:#04060F;stroke:#8FA0D8;stroke-width:.22;stroke-opacity:.55}.stage[data-tageszeit="abend"] .hw-maus{fill:#2A2140}@media (prefers-reduced-motion:reduce){.stage.halloween .hw-schein circle{animation:none}}';
  window.JuliaHalloween={
    /* nach JuliaFeste.init und JuliaHafen.init aufrufen */
    init:function(s){
      svg=s; stage=document.getElementById('stage'); var bank=svg&&svg.querySelector('#bank-deko'); if(!stage||!bank||!window.JuliaFeste||!window.JuliaHafen) return;
      var st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
      el(KUERBIS,null,bank,'hw'); takt(); setInterval(takt,500);
    },
    fenster:function(){ return !!svg&&an()&&(!!spuk||geisterschiff(true)); },
    halloween:halloween, geisterschiff:geisterschiff, flattern:flattern,
    /* nur zum Testen */
    test:function(ein){ probe=ein; takt(); }
  };
})();
