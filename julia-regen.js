/* Hamburger Schietwetter: ein paar Tropfen an der Scheibe, einzelne laufen herunter, draussen feiner Regen.
   Kein echtes Wetter und keine Abfrage im Internet: es regnet in etwa jeder dritten Stunde (tags 40 %, nachts 20 %, Hamburger Zeit), fuer alle Besucher gleich. Nie an Silvester (Feuerwerk), am 11.3. und bei Sonnenuntergang. */
(function(){
  var NS='http://www.w3.org/2000/svg', svg=null, stage=null, host=null, fest=null, lauf=null, T=[], L=[], probe=null, an=false, raf=0, naechster=0, letzt=0, zuletzt=0, ruhig=matchMedia('(prefers-reduced-motion: reduce)');
  var FELD=[[97.5,182.5],[189.5,272.5]], SCHEIBE=[[20,60.4],[64.6,107]]; /* vier Scheiben: links/rechts und ueber/unter der Sprosse */
  function zufall(a,b){ return a+Math.random()*(b-a); }
  function el(html,vor,cls){ var g=document.createElementNS(NS,'g'); g.setAttribute('pointer-events','none'); g.setAttribute('class','rg '+cls); g.setAttribute('clip-path','url(#panes)'); g.innerHTML=html; vor.parentNode.insertBefore(g,vor); return g; }
  function stunde(t){ try{ return +new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hour:'2-digit',hourCycle:'h23'}).format(t); }catch(e){ return new Date(t).getHours(); } }
  function regenStunde(t){ var s=stunde(t), h=Math.floor(t/36e5), x=(h*7919+104729)%2147483647; x=(x*48271)%2147483647; x=(x*48271)%2147483647; return x%100<(s>=7&&s<22?40:20); }
  function soll(){
    /* feste Regeln, gelten auch fuer den Testknopf: trocken an Silvester, am 11.3., bei Sonnenuntergang und im Zeitraffer */
    if(stage.classList.contains('silvester')||stage.classList.contains('raffer')||stage.getAttribute('data-tageszeit')==='abend'||document.documentElement.classList.contains('party')) return false;
    if(probe!==null) return probe;
    return regenStunde(Date.now());
  }
  /* Tropfen: unten hell (dort spiegelt sich der Himmel), oben dunkler Rand, links oben ein Lichtpunkt */
  function form(r,lang,rund){ var h=r*lang; return (rund?'<ellipse rx="'+r.toFixed(2)+'" ry="'+(h*.95).toFixed(2)+'" transform="rotate('+rund.toFixed(0)+')" fill="url(#rgTropfen)" stroke="#5C7088" stroke-opacity=".42" stroke-width=".16"/>':'<path d="M0 '+(-h*1.15).toFixed(2)+' C'+(r*.75).toFixed(2)+' '+(-h*.75).toFixed(2)+' '+r.toFixed(2)+' '+(-h*.1).toFixed(2)+' '+r.toFixed(2)+' '+(h*.25).toFixed(2)+' C'+r.toFixed(2)+' '+(h*.85).toFixed(2)+' '+(-r).toFixed(2)+' '+(h*.85).toFixed(2)+' '+(-r).toFixed(2)+' '+(h*.25).toFixed(2)+' C'+(-r).toFixed(2)+' '+(-h*.1).toFixed(2)+' '+(-r*.75).toFixed(2)+' '+(-h*.75).toFixed(2)+' 0 '+(-h*1.15).toFixed(2)+' Z" fill="url(#rgTropfen)" stroke="#5C7088" stroke-opacity=".42" stroke-width=".16"/>')+'<ellipse cx="'+(-r*.34).toFixed(2)+'" cy="'+(-h*.2).toFixed(2)+'" rx="'+(r*.22).toFixed(2)+'" ry="'+(h*.26).toFixed(2)+'" fill="#FFFFFF" opacity=".95"/>'; }
  function tropfen(gleich){
    for(var n=0;n<12;n++){ /* nicht zu dicht nebeneinander */
      var f=FELD[Math.random()<.5?0:1], x=zufall(f[0],f[1]), s=SCHEIBE[Math.random()<.5?0:1], y=zufall(s[0],s[1]-2), r=Math.random()<.25?zufall(1,1.45):zufall(.45,.85);
      if(T.every(function(q){ return Math.hypot(q.x-x,q.y-y)>q.r+r+3; })) break;
    }
    var g=document.createElementNS(NS,'g'); g.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')'); g.innerHTML='<g class="'+(gleich?'':'rg-neu')+'">'+form(r,zufall(.9,1.2),zufall(1,24))+'</g>';
    fest.appendChild(g); T.push({g:g,x:x,y:y,r:r,u:s[1]});
  }
  function weg(q){ q.g.remove(); T.splice(T.indexOf(q),1); }
  /* ein grosser Tropfen wird zu schwer: er ruckt los, haelt kurz, nimmt andere mit und laesst eine feine Spur zurueck */
  function losrutschen(){
    var K=T.filter(function(q){ return q.r>.6&&q.u-q.y>14; }); if(!K.length) return; var q=K[Math.floor(Math.random()*K.length)]; weg(q);
    var g=document.createElementNS(NS,'g'); g.innerHTML='<path fill="none" stroke="#FFFFFF" stroke-linecap="round" opacity=".34"/><g></g>'; lauf.appendChild(g);
    L.push({g:g,spur:g.firstChild,kopf:g.lastChild,x:q.x,x0:q.x,y:q.y,u:q.u,r:Math.max(1,q.r),v:0,ziel:zufall(9,22),bis:0,P:[[q.x,q.y]],ph:zufall(0,6),neu:true,ende:0});
  }
  function bild(jetzt){
    if(!an||!offen()){ raf=0; return; }
    raf=requestAnimationFrame(bild); if(jetzt-zuletzt<30) return; zuletzt=jetzt; /* halbe Bildrate reicht fuer Wasser */
    var dt=Math.min(.06,(jetzt-(letzt||jetzt))/1000); letzt=jetzt;
    if(jetzt>naechster){ naechster=jetzt+zufall(2600,6200); if(L.length<(window.__spar?1:3)) losrutschen(); while(T.length<(window.__spar?16:30)) tropfen(false); }
    L=L.filter(function(q){
      if(q.ende){ var o=1-(jetzt-q.ende)/1400; if(o<=0){ q.g.remove(); return false; } q.g.setAttribute('opacity',o.toFixed(2)); return true; }
      if(jetzt>q.bis){ if(Math.random()<dt*.55){ q.bis=jetzt+zufall(250,1100); q.ziel=zufall(8,30); } q.v+=(q.ziel-q.v)*Math.min(1,dt*3.5); } else q.v*=Math.max(0,1-dt*9);
      q.y=Math.min(q.u-q.r*.9,q.y+q.v*dt); /* unten am Rahmen seiner Scheibe ist Schluss */ q.x=q.x0+Math.sin(q.y*.16+q.ph)*.9+Math.sin(q.y*.43+q.ph*2)*.35;
      T.slice().forEach(function(t){ if(t.u===q.u&&Math.abs(t.x-q.x)<t.r+q.r&&t.y>q.y-1&&t.y-q.y<t.r+q.r+.4){ q.r=Math.min(1.75,Math.sqrt(q.r*q.r+t.r*t.r*.5)); q.neu=true; q.ziel=Math.max(q.ziel,20); weg(t); } });
      if(q.neu){ q.neu=false; q.kopf.innerHTML=form(q.r,1.32); }
      var e=q.P[q.P.length-1]; if(q.y-e[1]>1.6){ q.P.push([q.x,q.y]); if(q.P.length>16) q.P.shift(); }
      q.kopf.setAttribute('transform','translate('+q.x.toFixed(2)+' '+q.y.toFixed(2)+') scale(1 '+(1+q.v*.008).toFixed(3)+')');
      q.spur.setAttribute('d','M'+q.P.map(function(p){ return p[0].toFixed(1)+' '+p[1].toFixed(1); }).join('L')+'L'+q.x.toFixed(1)+' '+q.y.toFixed(1)); q.spur.setAttribute('stroke-width',(q.r*.62).toFixed(2));
      if(q.y>=q.u-q.r*.9-.01){ q.ende=jetzt; q.kopf.setAttribute('transform','translate('+q.x.toFixed(2)+' '+(q.y+q.r*.35).toFixed(2)+') scale(1.35 .62)'); } /* laeuft am Rahmen breit und verschwindet */
      return true;
    });
  }
  function offen(){ return document.body.classList.contains('chat-open')&&!document.hidden; }
  function pruefe(){
    var s=soll(); if(s!==an){ an=s; stage.classList.toggle('regen',an); if(an){ T.slice().forEach(weg); for(var i=0;i<(window.__spar?16:30);i++) tropfen(true); naechster=performance.now()+1800; } }
    if(an&&offen()&&!raf&&!ruhig.matches){ letzt=0; raf=requestAnimationFrame(bild); }
  }
  function schnuere(n,dx,op){ var d=''; for(var i=0;i<n;i++){ var x=(i*61.7)%196+92, y=(i*37.3)%96+14, l=5+(i*7)%5; [0,-96].forEach(function(v){ d+='M'+x.toFixed(1)+' '+(y+v).toFixed(1)+'l'+(-l*.16).toFixed(1)+' '+l; }); } return '<path class="rg-fall'+dx+'" d="'+d+'" stroke="#EAF1F8" stroke-width="'+(dx?.32:.22)+'" stroke-linecap="round" opacity="'+op+'" fill="none"/>'; }
  var CSS='.rg{opacity:0;visibility:hidden;transition:opacity 1.8s ease,visibility 0s 1.8s}.stage.regen .rg{opacity:1;visibility:visible;transition:opacity 1.8s ease}'+
    '.stage.raffer .rg{transition-duration:.6s,0s;transition-delay:0s,.6s}.rg-grau{fill:#7E8DA0;fill-opacity:.24}.stage[data-tageszeit="nacht"] .rg-grau{fill:#0D1733;fill-opacity:.26}.stage[data-tageszeit="nacht"] .rg-tropfen{opacity:.72}'+
    '#z-himmel{transition:opacity 1.8s ease}.stage.regen[data-tageszeit="nacht"]:not(.raffer) #z-himmel{opacity:.38}'+ /* Wolken vor Mond und Sternen */
    '.rg-fall0,.rg-fall1{animation:rgFall .95s linear infinite}.rg-fall1{animation-duration:.72s}@keyframes rgFall{to{transform:translate(-15.4px,96px)}}'+
    '.rg-neu{animation:rgNeu .5s ease-out both}@keyframes rgNeu{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}'+
    '.stage:not(.regen) :is(.rg-fall0,.rg-fall1){animation:none}.stage.spar :is(.rg-fall0,.rg-fall1){display:none}@media (prefers-reduced-motion:reduce){.rg-fall0,.rg-fall1{display:none}.rg-neu{animation:none}}';
  window.JuliaRegen={
    init:function(s){
      svg=s; stage=document.getElementById('stage'); var v=svg&&svg.querySelector('#gull-f1'); if(!v||!stage) return;
      var moewen=v.parentNode.parentNode, st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
      el('<rect class="rg-grau" x="94" y="16" width="182" height="94"/>'+schnuere(20,0,.5)+schnuere(13,1,.62),moewen,'rg-draussen');
      host=el('<defs><linearGradient id="rgTropfen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6F839B" stop-opacity=".5"/><stop offset=".5" stop-color="#C6D5E4" stop-opacity=".34"/><stop offset="1" stop-color="#FFFFFF" stop-opacity=".9"/></linearGradient></defs><g></g><g></g>',moewen.nextSibling,'rg-tropfen');
      lauf=host.children[1]; fest=host.children[2]; pruefe(); setInterval(pruefe,1000);
      new MutationObserver(pruefe).observe(stage,{attributes:true,attributeFilter:['class','data-tageszeit']});
    },
    regenStunde:regenStunde,
    /* nur zum Testen: true, false oder null (von selbst) */
    test:function(e){ probe=e; pruefe(); }, an:function(){ return an; }
  };
})();
