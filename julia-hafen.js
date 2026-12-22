/* Hamburger Hafengeburtstag, automatisch nach Datum: Wimpelkette am Fenster, Segelboote auf der Elbe
   und einmal nach jedem Oeffnen Schlepperballett vor einem grossen Dreimaster (auch bei Tipp aufs Fenster), nachts mit etwas Feuerwerk.
   Alles gezeichnet, keine Bilder, kein Ton. */
(function(){
  var NS='http://www.w3.org/2000/svg', svg=null, stage=null, probe=false, schau=null, reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function el(html,vor,eltern,cls){ var g=document.createElementNS(NS,'g'); g.setAttribute('pointer-events','none'); if(cls) g.setAttribute('class',cls); g.innerHTML=html; eltern.insertBefore(g,vor||null); return g; }
  function an(){ return stage.classList.contains('hafen'); }
  function nacht(){ return stage.getAttribute('data-tageszeit')==='nacht'; }
  function offen(){ return document.body.classList.contains('chat-open')&&!document.hidden; }
  function rafft(){ return !!(window.JuliaZeit&&window.JuliaZeit.laeuft()); }
  function weich(u){ u=Math.max(0,Math.min(1,u)); return u*u*(3-2*u); }

  /* ----- Termin. Offiziell bestaetigte Jahre hier eintragen (Monat-Tag, erster und letzter Tag), Quelle: hamburg.de.
     Fuer alle anderen Jahre nur geschaetzt: Freitag bis Sonntag rund um den 7. Mai, mit Himmelfahrt schon ab Donnerstag. Passt fuer 2023 bis 2027 ----- */
  var TERMINE={2027:['05-06','05-09']}, TAG=864e5;
  function termin(j){
    if(TERMINE[j]) return TERMINE[j].map(function(d){ return Date.parse(j+'-'+d+'T00:00:00Z'); });
    var f=Date.UTC(j,4,5); while(new Date(f).getUTCDay()!==5) f+=TAG;
    var himmelfahrt=window.JuliaFeste.ostersonntag(j)+39*TAG;
    return [himmelfahrt===f-TAG?f-TAG:f,f+2*TAG];
  }
  function hafen(t){ var o={}; new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(t)).forEach(function(p){ o[p.type]=+p.value; }); var d=Date.UTC(o.year,o.month-1,o.day), z=termin(o.year); return d>=z[0]&&d<=z[1]; }

  /* ----- Wimpelkette: zwei Boegen am Fensterrahmen, jeder fuenfte Wimpel ist eine kleine Hamburger Flagge ----- */
  function wimpel(){
    var h='', schnur='', F=['#2F6FC4','#FFFFFF','','#F5C043','#E8662A'], n=0;
    [[92,185],[185,278]].forEach(function(s){
      var P=function(u){ return [s[0]+(s[1]-s[0])*u,15.6+9.5*4*u*(1-u)]; };
      for(var i=0;i<=24;i++){ var p=P(i/24); schnur+=(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1); }
      for(i=0;i<11;i++){ var a=P((i+.62)/12), b=P((i+1.38)/12), w=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI, l=Math.hypot(b[0]-a[0],b[1]-a[1]), c=F[n++%5], f=c||'#D8342E';
        h+='<g transform="translate('+a[0].toFixed(1)+' '+a[1].toFixed(1)+') rotate('+(w*.55).toFixed(1)+')"><path d="M0 0 H'+l.toFixed(1)+' L'+(l/2).toFixed(1)+' 8.6 Z" fill="'+f+'" stroke="#1B2A4A" stroke-opacity=".16" stroke-width=".25"/><path d="M'+(l/2).toFixed(1)+' 0 H'+l.toFixed(1)+' L'+(l/2).toFixed(1)+' 8.6 Z" fill="#1B2A4A" opacity=".07"/>'+
          (c?'':'<path transform="translate('+(l/2-1.5).toFixed(2)+' 1)" d="M0 3.1 V.8 H.6 V1.3 H1.1 V0 H1.9 V1.3 H2.4 V.8 H3 V3.1 H1.9 V2.2 H1.1 V3.1 Z" fill="#FFFFFF"/>')+'</g>'; }
    });
    return '<path d="'+schnur+'" fill="none" stroke="#7C889A" stroke-width=".45"/>'+h+'<g fill="#D9A441"><circle cx="92" cy="15.6" r=".9"/><circle cx="185" cy="15.6" r=".9"/><circle cx="278" cy="15.6" r=".9"/></g>';
  }
  /* Segelboote im Hintergrund, liegen in der unscharfen Schiffsebene */
  function boot(a,b){ return '<path d="M0 0 H15 Q13.6 3.6 11 3.6 H3.4 Q1 3 0 0 Z" fill="'+a+'"/><path d="M7.6 -.6 V-19" stroke="#6E5A48" stroke-width=".6"/><path d="M7 -18.4 C3.4 -12 1.6 -6 1 -1.4 H7 Z" fill="'+b+'"/><path d="M8.3 -17.4 C11.6 -11 13.6 -6 14.2 -1.4 H8.3 Z" fill="#FFFFFF"/>'; }

  /* ----- Dreimaster, Bug links, Nullpunkt an der Wasserlinie ----- */
  function dreimaster(ohneFlaggen){
    var h='<path d="M-15 -11.5 L3 -7.4" stroke="#7A5634" stroke-width=".9" stroke-linecap="round"/>', m='', s='';
    [[15,43],[32,47],[49,41]].forEach(function(q){ var x=q[0], H=q[1]; m+='M'+x+' -6 V-'+H;
      [[7.4,12,20],[6.7,20.6,28.4],[5.6,29,35.6],[4.2,36.2,41]].forEach(function(r){ if(r[2]>H-1) return; var w=r[0], u=-r[1], o=-r[2], ob=w-.8;
        s+='<path d="M'+(x-ob)+' '+o+' H'+(x+ob)+' Q'+(x+w-.9)+' '+((u+o)/2)+' '+(x+w)+' '+u+' Q'+x+' '+(u-1.8)+' '+(x-w)+' '+u+' Q'+(x-w-1.3)+' '+((u+o)/2)+' '+(x-ob)+' '+o+' Z" fill="#FBF6EA"/><path d="M'+(x+1)+' '+o+' H'+(x+ob)+' Q'+(x+w-.9)+' '+((u+o)/2)+' '+(x+w)+' '+u+' L'+(x+2)+' '+(u-1)+' Z" fill="#D9CDB4" opacity=".55"/><path d="M'+(x-ob-.7)+' '+o+' H'+(x+ob+.7)+'" stroke="#7A5634" stroke-width=".5"/>'; }); });
    /* Vorsegel, Besan, Rumpf, Flaggen ueber die Toppen */
    h+='<path d="M'+m.slice(1)+'" stroke="#7A5634" stroke-width=".8" fill="none"/><path d="M13.4 -33 L-13.6 -11.6 L5.4 -9.6 Z" fill="#FFFDF6" opacity=".95"/><path d="M12.6 -25 L-6.6 -10.4 L7.4 -9 Z" fill="#E6DCC6"/>'+s+'<path d="M50 -11 L64.6 -13.6 L58 -25 L50 -21 Z" fill="#F3EAD6"/>'+
      '<path d="M-2 -8.6 Q2 -5.8 10 -5.8 H54 Q60 -6 66 -9 L63.4 2 H7 Q1 -1 -2 -8.6 Z" fill="#F4F6F8"/><path d="M-.9 -5.6 Q3 -3.4 10 -3.4 H56 Q61 -3.6 65.2 -5.4 L64.8 -3.6 Q60 -1.8 55 -1.8 H9 Q3.4 -1.8 0 -3.8 Z" fill="#22406F"/><path d="M4.6 0 H63.9 L63.4 2 H7 Q5.6 1.4 4.6 0 Z" fill="#A33A30"/><g fill="#F3D489"><circle cx="14" cy="-2.6" r=".5"/><circle cx="21" cy="-2.6" r=".5"/><circle cx="28" cy="-2.6" r=".5"/><circle cx="35" cy="-2.6" r=".5"/><circle cx="42" cy="-2.6" r=".5"/><circle cx="49" cy="-2.6" r=".5"/></g>';
    var K=[[-15,-11.5],[15,-43],[32,-47],[49,-41],[66,-9]], F=['#D8342E','#F5C043','#2F6FC4','#FFFFFF','#2F9E8F'], z='', n=0;
    for(var i=0;i<4;i++){ var a=K[i], b=K[i+1], N=i===1||i===2?4:9; for(var k=0;k<N;k++){ var u=(k+.5)/N, d=2.2*4*u*(1-u)*.5, x=a[0]+(b[0]-a[0])*u, y=a[1]+(b[1]-a[1])*u+d; z+='<path d="M'+(x-1.1).toFixed(1)+' '+(y-.3).toFixed(1)+' h2.2 l-1.1 2.8 Z" fill="'+F[n++%5]+'"/>'; } }
    return ohneFlaggen?h:h+z+'<path d="M66 -9 V-17" stroke="#7A5634" stroke-width=".5"/><path d="M66.2 -17 h6.4 v4 h-6.4 Z" fill="#D8342E"/><path d="M68 -13.8 v-1.9 h.5 v.4 h.6 v-1 h.6 v1 h.6 v-.4 h.5 v1.9 Z" fill="#FFFFFF"/>';
  }

  /* Lichterkette ueber die Toppen und am Rumpf, nur nachts */
  function lichter(){ var K=[[-15,-11.5],[15,-43],[32,-47],[49,-41],[66,-9]], h=''; for(var i=0;i<4;i++){ var a=K[i], b=K[i+1], N=i===1||i===2?4:9; for(var k=0;k<N;k++){ var u=k/N; h+='<circle cx="'+(a[0]+(b[0]-a[0])*u).toFixed(1)+'" cy="'+(a[1]+(b[1]-a[1])*u+2.2*2*u*(1-u)).toFixed(1)+'" r=".62"/>'; } } [14,21,28,35,42,49].forEach(function(x){ h+='<circle cx="'+x+'" cy="-2.6" r=".7"/>'; }); return h; }

  /* ----- Schau: zwei Schlepper tanzen und spritzen Wasser, dahinter zieht der Dreimaster vorbei ----- */
  var S=.84, LINKS=210, RECHTS=251, Y=93.6;
  /* sofort = nach einem Tipp; sonst wartet der Auftritt, bis kein anderes Schiff mehr stoert */
  function ballett(sofort){
    if(schau||rafft()||reduce.matches||document.getElementById('e-schiff')) return false;
    var lotse=window.__lotse; if(lotse){ if(sofort) lotse.raeume(); else if(!lotse.darf()) return false; lotse.sperre(true); }
    var vor=svg.querySelector('#gull-f1').parentNode.parentNode, tug=window.JuliaEntdecken.schlepper, N=window.__spar?14:30, tr='', i;
    for(i=0;i<N;i++) tr+='<circle r="'+(.4+(i*7%5)*.12).toFixed(2)+'" fill="'+['#FFFFFF','#DDF0FF','#BFE0FA'][i%3]+'" opacity="0"/>';
    var host=el('<g class="gr"><ellipse cx="32" cy="2" rx="36" ry="1" fill="#FFFFFF" opacity=".4"/><g class="f">'+dreimaster()+'</g><g class="hf-licht" fill="#FFE2A0">'+lichter()+'</g></g><g class="wa"><path fill="none" stroke="#EAF6FF" stroke-width="1.3" stroke-linecap="round"/><path fill="none" stroke="#EAF6FF" stroke-width="1.3" stroke-linecap="round"/>'+tr+'</g>'+[0,1].map(function(){ return '<g class="tu"><ellipse cy="6.8" rx="22" ry="1.1" fill="#FFFFFF" opacity=".45"/><g class="dr"><g class="f" transform="translate(-19.2 0)">'+tug+'</g></g></g>'; }).join(''),vor,vor.parentNode);
    host.setAttribute('id','e-ballett'); host.setAttribute('clip-path','url(#panes)');
    if(window.JuliaZeit) [].forEach.call(host.querySelectorAll('.f'),function(f){ window.JuliaZeit.faerben(f); });
    var gross=host.querySelector('.gr'), wa=host.querySelector('.wa'), boote=[].slice.call(host.querySelectorAll('.tu')), dreh=[].slice.call(host.querySelectorAll('.dr')), tropfen=[].slice.call(wa.querySelectorAll('circle'));
    var ich=schau={}, t0=performance.now(), ENDE=20500, WEG=14600, letzt=0, nah=false, zurueck=false, rakete=5200;
    function ende(){ if(!zurueck){ zurueck=true; if(window.__nah) window.__nah(false); if(window.__schauEnde) window.__schauEnde(); } }
    /* Blickrichtung in Halbdrehungen: 0 = nach links, 1 = nach rechts. Erst dreht sich der linke um, dann zwei Pirouetten, am Ende schauen beide wieder nach links */
    function richtung(b,t){ return (b?0:weich((t-4300)/900)+weich((t-13300)/900))+2*weich((t-7000)/1700)+2*weich((t-10200)/1700); }
    if(window.__evtMark) window.__evtMark(ENDE);
    (function f(){
      var t=performance.now()-t0;
      if(t>=ENDE||!offen()||rafft()||!an()){ ende(); host.remove(); if(schau===ich) schau=null; if(lotse) lotse.sperre(false); return; }
      requestAnimationFrame(f); if(letzt&&t-letzt<(window.__spar?45:15)) return; letzt=t;
      gross.setAttribute('transform','translate('+(304-(t/ENDE)*274).toFixed(2)+' '+(86.6+Math.sin(t/900)*.35).toFixed(2)+') rotate('+(Math.sin(t/1300)*.7).toFixed(2)+' 32 0)');
      var tanz=weich((t-5000)/800)*(1-weich((t-13000)/800)), P=[], ab=Math.max(0,t-WEG);
      [LINKS,RECHTS].forEach(function(ziel,b){
        var an0=b?700:0, x=ziel+(b?84:104)*Math.pow(1-Math.min(1,Math.max(0,t-an0)/4000),2)-ab*ab/(ENDE-WEG)/(ENDE-WEG)*(b?230:190);
        x+=tanz*(b?1:-1)*2.6*Math.sin(t*.0024); var y=Y+Math.sin(t/480+b*1.7)*.4, c=Math.cos(richtung(b,t)*Math.PI), k=Math.abs(c)<.16?(c<0?-.16:.16):c;
        boote[b].setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+') scale('+S+')'); dreh[b].setAttribute('transform','rotate('+(tanz*4*Math.sin(t*.0048+b*Math.PI)).toFixed(2)+' 0 5) scale('+k.toFixed(3)+' 1)'); P.push([x,y]);
      });
      /* Wasserbogen: jeder spritzt im hohen Bogen zum anderen hinueber */
      var kraft=weich((t-5600)/900)*(1-weich((t-12700)/900));
      function ort(b,u,j){ var a=P[b], z=P[1-b], w=(z[0]-a[0])*(.86+j*.1); return [a[0]+w*u,a[1]-12*S-(56+j*5)*kraft*u+(56+12*S+4+j*5)*u*u*kraft+(1-kraft)*20*u]; }
      [0,1].forEach(function(b){ var d=''; for(var m=0;m<=9;m++){ var p=ort(b,m/9*.58,0); d+=(m?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1); } wa.children[b].setAttribute('d',d); wa.children[b].setAttribute('opacity',(kraft*.6).toFixed(3)); });
      tropfen.forEach(function(c,n){ var b=n%2, u=(t/1100+n*.6180339)%1, p=ort(b,u,((n*37)%11)/5-1); c.setAttribute('cx',p[0].toFixed(2)); c.setAttribute('cy',p[1].toFixed(2)); c.setAttribute('opacity',(kraft*.95*(1-u*.35)).toFixed(2)); });
      if(nacht()&&t>rakete&&t<13800){ rakete=t+650+Math.random()*700; window.JuliaFeste.rakete(Math.random()<.65); }
      if(!nah&&t>450){ nah=true; if(window.__nah) window.__nah(true); }
      if(t>WEG+500) ende(); else if(window.__schau) window.__schau((P[0][0]+P[1][0])/2*(stage.clientWidth/390),t>5000&&t<13400);
    })();
    return true;
  }

  var offenSeit=0, gezeigt=false;
  function takt(){
    stage.classList.toggle('hafen',probe||hafen(Date.now()));
    if(!an()||!offen()){ offenSeit=0; gezeigt=false; return; }
    var t=Date.now(); if(!offenSeit||rafft()) offenSeit=t; if(schau) gezeigt=true; /* schon per Tipp gesehen */
    if(!gezeigt&&!schau&&window.__lotse&&t-offenSeit<25000) window.__lotse.darf(); /* bis dahin faehrt kein neues Schiff los */
    if(!gezeigt&&!schau&&t-offenSeit>7000&&window.JuliaFeste.frei()&&ballett()) gezeigt=true;
  }
  var CSS='.stage:not([data-tageszeit="nacht"]) .hf-licht{display:none}.hf{display:none}.stage.hafen .hf{display:inline}.stage[data-tageszeit="nacht"] .hf-segel{display:none!important}'+
    '#hf-regatta{transform:translateX(-200px)}.stage.spar .hf-segel{display:none}';
  window.JuliaHafen={
    /* nach JuliaFeste.init und JuliaEntdecken.init aufrufen */
    init:function(s){
      svg=s; stage=document.getElementById('stage'); var rahmen=svg&&svg.querySelector('#logo-rahmen'), schiffe=svg&&svg.querySelector('#elbe-ship2'); if(!stage||!rahmen||!schiffe||!window.JuliaFeste) return;
      var st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
      el(wimpel(),rahmen,rahmen.parentNode,'hf');
      el('<g transform="translate(0 85.4) scale(.82)">'+boot('#F2F5F8','#D8342E')+'</g><g transform="translate(37 84) scale(.68)">'+boot('#2F4A86','#FBF6EA')+'</g><g transform="translate(76 86.6) scale(.95)">'+boot('#7A4A2E','#F5C043')+'</g>',schiffe,schiffe.parentNode,'hf-segel').setAttribute('id','hf-regatta'); /* drei Boote hintereinander, der Lotse in index.html laesst sie fahren */
      takt(); setInterval(takt,500);
    },
    fenster:function(){ return !!svg&&an()&&(!!schau||ballett(true)); },
    hafen:hafen, termin:termin, dreimaster:dreimaster, ballett:ballett,
    /* nur zum Testen */
    test:function(ein){ probe=ein; takt(); }
  };
})();
