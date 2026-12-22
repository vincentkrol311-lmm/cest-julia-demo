/* Feste im Buero, automatisch nach Hamburger Datum.
   Silvester (28.12. bis 1.1.): bei Dunkelheit kommen kurz nach dem Oeffnen Countdown, Feuerwerk und Jahreszahl von allein, genau um Mitternacht noch einmal. Dazu Sektglaeser und Gluecksklee.
   Partyhut (11.3.): Julia traegt einen Hut, im Terrarium steht ein kleiner Kuchen.
   Ostern (Karfreitag bis Ostermontag): buntes Ei im Terrarium, das Nashorn bleibt in seiner Naehe und bewacht es.
   Rote Laternen (Chinesisches Neujahr): Vorabend, Neujahrstag und Tag danach. Nur Deko, keine Schrift. Drache und Tier des Jahres: julia-neujahr.js.
   Alles gezeichnet, keine Bilder, kein Ton. */
(function(){
  var NS='http://www.w3.org/2000/svg', svg=null, stage=null, himmel=null, schrift=null, probe=false, STD=36e5, reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function el(html,vor,eltern){ var g=document.createElementNS(NS,'g'); g.setAttribute('pointer-events','none'); g.innerHTML=html; (eltern||vor.parentNode).insertBefore(g,vor||null); return g; }
  function nacht(){ return stage.getAttribute('data-tageszeit')==='nacht'; }
  function offen(){ return document.body.classList.contains('chat-open')&&!document.hidden; }
  function rafft(){ return !!(window.JuliaZeit&&window.JuliaZeit.laeuft()); }
  /* Jahreswechsel in Hamburg: im Winter immer eine Stunde vor UTC. Liefert den naechstgelegenen */
  function wechsel(t){ var j=new Date(t+STD).getUTCFullYear(), a=Date.UTC(j,0,1)-STD, b=Date.UTC(j+1,0,1)-STD; return t-a<b-t?{t:a,jahr:j}:{t:b,jahr:j+1}; }
  function silvester(t){ var d=t-wechsel(t).t; return d>=-96*STD&&d<24*STD; } /* 28.12. 0 Uhr bis 1.1. 24 Uhr */
  function party(t){ var d=new Date(t+STD); return d.getUTCMonth()===2&&d.getUTCDate()===11; }

  /* Chinesisches Neujahr 2027 bis 2041 (Neumond nach Pekinger Zeit, nachgerechnet; die Kalender der Browser liegen 2027 und 2030 einen Tag daneben) */
  var NEUJAHR=['2027-02-06','2028-01-26','2029-02-13','2030-02-03','2031-01-23','2032-02-11','2033-01-31','2034-02-19','2035-02-08','2036-01-28','2037-02-15','2038-02-04','2039-01-24','2040-02-12','2041-02-01'].map(function(d){ return Date.parse(d+'T00:00:00Z')-STD; });
  function neujahr(t){ return NEUJAHR.some(function(n){ return t>=n-24*STD&&t<n+2*24*STD; }); }
  function neujahrJahr(){ var t=Date.now(); return new Date((NEUJAHR.filter(function(n){ return n+2*24*STD>t; })[0]||t)+STD).getUTCFullYear(); } /* laufendes oder naechstes Fest */

  /* Ostersonntag nach der gregorianischen Osterformel; gerechnet wird mit dem Hamburger Kalendertag, weil Ostern mal in der Winter- und mal in der Sommerzeit liegt */
  function ostersonntag(j){ var a=j%19, b=Math.floor(j/100), c=j%100, h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30, l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7, m=Math.floor((a+11*h+22*l)/451), n=h+l-7*m+114; return Date.UTC(j,Math.floor(n/31)-1,n%31+1); }
  function ostern(t){ var o={}; new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(t)).forEach(function(p){ o[p.type]=+p.value; }); var d=(Date.UTC(o.year,o.month-1,o.day)-ostersonntag(o.year))/864e5; return d>=-2&&d<=1; }

  /* ----- Feuerwerk: eine Rakete = Schweif, Aufblitzen, Funkenkranz und ein Schimmer auf der Elbe. Pro Rakete nur vier Formen ----- */
  var FARBEN=[['#FFD77A','#FFF4CF'],['#FF6B6B','#FFD0B8'],['#7FB6FF','#E3F0FF'],['#7FE3A1','#E9FFE9'],['#D79BFF','#FFE3FF'],['#FFFFFF','#FFE9A8']], aktiv=[], laeuft=false, nr=0;
  function rakete(x,y,gross,art){
    if(!himmel||reduce.matches||aktiv.length>(window.__spar?2:7)) return;
    var f=(nr*5+(nr>>2))%FARBEN.length, i=nr++, c;
    art=art===undefined?i%4:art; if(art===2) f=0; c=FARBEN[f];
    var g=el('<circle cx="'+x+'" cy="'+y+'" r="'+(gross*1.9)+'" fill="url(#fwHof'+f+')" opacity="0"/><ellipse cx="'+x+'" cy="90" rx="'+(gross*.9)+'" ry="8" fill="url(#fwHof'+f+')" opacity="0"/><path fill="none" stroke="'+c[1]+'" stroke-linecap="round"/><path fill="none" stroke="'+c[0]+'" stroke-linecap="round"/>',null,himmel), k=g.children;
    aktiv.push({g:g,k:k,x:x,y:y,R:gross,art:art,n:window.__spar?14:art===2?26:art===1?40:32,dreh:i*.7,t0:performance.now(),steig:620,dauer:art===2?2600:2000});
    if(!laeuft){ laeuft=true; requestAnimationFrame(bild); }
  }
  function bild(){
    var jetzt=performance.now();
    aktiv=aktiv.filter(function(r){
      var t=jetzt-r.t0, k=r.k;
      if(t<r.steig){ /* Aufstieg: wird nach oben langsamer */
        var a=function(u){ return 86-(86-r.y)*(1-Math.pow(1-u,2.2)); }, u=t/r.steig, w=Math.sin(u*9)*.5;
        k[2].setAttribute('d','M'+(r.x+w)+' '+a(Math.max(0,u-.16)).toFixed(1)+' L'+(r.x+w)+' '+a(u).toFixed(1)); k[2].setAttribute('stroke-width','.7'); k[2].setAttribute('opacity',(.9*(1-u*.4)).toFixed(2)); return true;
      }
      var v=(t-r.steig)/r.dauer; if(v>=1){ r.g.remove(); return false; }
      var weit=1-Math.pow(1-v,3.2), hinten=1-Math.pow(1-Math.max(0,v-(r.art===2?.2:.1)),3.2), fall=(r.art===2?15:7)*v*v, fallH=(r.art===2?15:7)*Math.pow(Math.max(0,v-.1),2), A='', B='', op=Math.pow(1-v,r.art===2?.8:1.15);
      for(var i=0;i<r.n;i++){
        var w2=i/r.n*2*Math.PI+r.dreh, f=r.art===3?1:.72+.28*(((i*7)%5)/4), innen=r.art===1&&i%2?.52:1, c=Math.cos(w2)*r.R*f*innen, s=Math.sin(w2)*r.R*f*innen;
        var z='M'+(r.x+c*hinten).toFixed(1)+' '+(r.y+s*hinten+fallH).toFixed(1)+'L'+(r.x+c*weit).toFixed(1)+' '+(r.y+s*weit+fall).toFixed(1), p='M'+(r.x+c*weit).toFixed(1)+' '+(r.y+s*weit+fall).toFixed(1)+'h.01';
        if(r.art!==3) A+=z; if(v<.55||(i+Math.floor(t/70))%3) B+=p; /* zum Schluss knistern die Funken */
      }
      k[2].setAttribute('d',A); k[2].setAttribute('stroke-width',(.95*(1-v*.5)).toFixed(2)); k[2].setAttribute('opacity',(op*.85).toFixed(2));
      k[3].setAttribute('d',B); k[3].setAttribute('stroke-width',(1.7*(1-v*.45)).toFixed(2)); k[3].setAttribute('opacity',op.toFixed(2));
      var blitz=v<.06?v/.06:Math.pow(1-v,2.2); k[0].setAttribute('opacity',(.95*blitz).toFixed(2)); k[1].setAttribute('opacity',(.8*blitz).toFixed(2));
      return true;
    });
    if(aktiv.length) requestAnimationFrame(bild); else laeuft=false;
  }
  function zufall(a,b){ return a+Math.random()*(b-a); }
  function irgendwo(rechts){ rakete(Math.round(rechts?zufall(200,262):zufall(108,262)),Math.round(zufall(36,50)),Math.round(zufall(19,27))); }

  /* ----- Ziffern aus Funken: die Punkte fliegen von der Mitte an ihren Platz ----- */
  var Z=['0e11131519110e','040c040404040e','0e11010204081f','1f02040201110e','02060a121f0202','1f101e0101110e','0608101e11110e','1f010204080808','0e11110e11110e','0e11110f01020c'].map(function(h){ var p=[]; for(var r=0;r<7;r++){ var b=parseInt(h.substr(r*2,2),16); for(var c=0;c<5;c++) if(b>>(4-c)&1) p.push([c-2,r-3]); } return p; });
  var textNr=0;
  function funkenText(txt,x,y,mass,ms,bleibt){
    if(!schrift) return; var ich=++textNr, P=[], n=txt.length; txt.split('').forEach(function(q,i){ Z[+q].forEach(function(p){ P.push([(p[0]+(i-(n-1)/2)*6.2)*mass,p[1]*mass]); }); });
    schrift.innerHTML='<circle cx="'+x+'" cy="'+y+'" r="'+(mass*(n>1?14:9))+'" fill="url(#fwHof)" opacity="0"/><path fill="none" stroke="#FFC24A" stroke-linecap="round" stroke-width="'+(mass*1.25).toFixed(2)+'" opacity="0"/><path fill="none" stroke="#FFF6D8" stroke-linecap="round" stroke-width="'+(mass*.72).toFixed(2)+'" opacity="0"/>';
    var k=schrift.children, t0=performance.now();
    (function f(){
      if(ich!==textNr) return; var t=performance.now()-t0; if(t>=ms||!nacht()||rafft()){ schrift.innerHTML=''; return; }
      var rein=1-Math.pow(1-Math.min(1,t/(bleibt?700:260)),3), raus=Math.max(0,(t-(ms-(bleibt?1500:280)))/(bleibt?1500:280)), d='', e=rein+(bleibt?0:raus*.35), fall=bleibt?raus*raus*16:0;
      P.forEach(function(p,i){ if(raus>0&&bleibt&&(i*13%17)/17<raus*.8) return; var w=bleibt?Math.sin(t/210+i*1.7)*.12:0; d+='M'+(x+p[0]*e).toFixed(1)+' '+(y+p[1]*e+w+fall*(1+(i%4)*.3)).toFixed(1)+'h.01'; });
      var o=Math.min(1,t/160)*(1-raus); k[0].setAttribute('opacity',(.55*o).toFixed(2)); k[1].setAttribute('d',d); k[1].setAttribute('opacity',(.75*o).toFixed(2)); k[2].setAttribute('d',d); k[2].setAttribute('opacity',o.toFixed(2));
      requestAnimationFrame(f);
    })();
  }

  /* ----- Vorstellung: Julia dreht sich zum Fenster, die Kamera geht leicht heran ----- */
  var show=null;
  function vorstellung(countdown){
    if(show||rafft()||reduce.matches) return false;
    var s=show={t0:performance.now()}, VOR=countdown?countdown*1000:900, ENDE=VOR+(countdown?17000:8500), letzte=-1, neu=0, nah=false, gedreht=false, mond=svg.querySelector('#z-himmel .z-mond');
    if(mond){ mond.style.transition='opacity .8s'; if(countdown) mond.style.opacity='.12'; } /* der Mond steht genau hinter den Ziffern */
    if(window.__evtMark) window.__evtMark(ENDE);
    (function f(){
      var t=performance.now()-s.t0;
      if(t>=ENDE||!offen()||!nacht()||rafft()||show!==s){ if(mond) mond.style.opacity=''; if(!gedreht){ gedreht=true; if(window.__schauEnde) window.__schauEnde(); if(window.__nah) window.__nah(false); } if(show===s) show=null; return; }
      if(!nah&&t>250){ nah=true; if(window.__nah) window.__nah(true); }
      if(countdown&&t<VOR){ var z=Math.ceil((VOR-t)/1000); if(z!==letzte){ letzte=z; funkenText(String(z),231,44,3.5,1000,false); } }
      else if(letzte!==0){ letzte=0; if(countdown) funkenText(String(s.jahr||wechsel(Date.now()).jahr),231,37,1.75,9500,true); rakete(150,42,26,1); rakete(countdown?212:226,countdown?58:44,25,0); if(countdown) setTimeout(function(){ rakete(254,56,24,2); },260); }
      if(t>=VOR&&t>neu&&t<ENDE-2600){ neu=t+(countdown?zufall(340,620):zufall(420,800)); if(countdown&&t<VOR+8500) rakete(Math.round(Math.random()<.3?zufall(108,172):zufall(200,262)),Math.round(Math.random()<.35?zufall(34,44):zufall(52,62)),Math.round(zufall(18,26))); else irgendwo(Math.random()<.6); }
      if(t<ENDE-1500){ if(window.__schau) window.__schau(231*(stage.clientWidth/390),t>=VOR); }
      else if(!gedreht){ gedreht=true; if(window.__schauEnde) window.__schauEnde(); if(window.__nah) window.__nah(false); }
      requestAnimationFrame(f);
    })();
    return true;
  }

  /* ----- Ablauf: bei Dunkelheit laeuft die Vorstellung einmal nach jedem Oeffnen, sobald Julia frei ist. Danach ab und zu eine Rakete, um Mitternacht mehr ----- */
  var naechste=0, gezaehlt=false, offenSeit=0, gezeigt=false;
  function frei(){ var j=document.querySelector('#walker svg.jl'), e=document.querySelector('.inrow textarea'); return !!j&&j.dataset.pose==='idle'&&!j.dataset.gesture&&!stage.classList.contains('away')&&!(e&&e.value.trim())&&!document.getElementById('e-schiff'); }
  function takt(){
    if(!offen()){ offenSeit=0; gezeigt=false; } else if(!offenSeit||show||rafft()) offenSeit=Date.now(); /* nach Zeitraffer oder Feuerwerk erst wieder etwas Ruhe */
    if(!an()||!offen()||!nacht()||rafft()||reduce.matches){ naechste=0; return; }
    var t=Date.now(), w=wechsel(t), d=(t-w.t)/1000;
    if(!probe&&d>-10.4&&d<-1.5&&!gezaehlt){ if(vorstellung(-d)) { gezaehlt=true; show.jahr=w.jahr; } return; }
    if(show) return;
    if(!probe&&!gezeigt&&(d<-45||d>30)&&t-offenSeit>8000&&frei()&&vorstellung(10)){ gezeigt=true; return; }
    var alle=probe?[5,9]:d<-3600?[14,30]:d<0?[6,13]:d<1800?[1.2,2.8]:d<7200?[7,16]:[14,30];
    if(!naechste){ naechste=t+1500; return; }
    if(t>=naechste){ naechste=t+zufall(alle[0],alle[1])*1000; irgendwo(); if(alle[0]<2&&Math.random()<.5) setTimeout(irgendwo,350); }
  }

  /* ----- Deko auf der Fensterbank: zwei Sektglaeser mit Perlen und ein Toepfchen Gluecksklee ----- */
  function glas(x,v){
    return '<g transform="translate('+x+' 113.4)"><ellipse cy="0" rx="2.6" ry=".7" fill="#DCE6EF" stroke="#9FB0C2" stroke-width=".25"/><path d="M0 0 V-5.4" stroke="#B7C5D4" stroke-width=".6"/><path d="M-1.9 -14 L-1.6 -8 Q-1.3 -5.4 0 -5.3 Q1.3 -5.4 1.6 -8 L1.9 -14 Z" fill="#FFFFFF" opacity=".5"/><path d="M-1.75 -12 L-1.55 -8 Q-1.25 -5.6 0 -5.5 Q1.25 -5.6 1.55 -8 L1.75 -12 Z" fill="#F4CE6A" opacity=".92"/><ellipse cy="-12" rx="1.75" ry=".4" fill="#FFF0BE"/>'+
      '<g class="fs-perl" style="animation-delay:'+v+'s" fill="#FFFFFF"><circle cx="-.5" cy="-6.4" r=".24"/><circle cx=".4" cy="-7.6" r=".2"/><circle cx="-.1" cy="-9.2" r=".24"/><circle cx=".6" cy="-10.2" r=".18"/></g><path d="M-1.9 -14 L-1.6 -8 Q-1.3 -5.4 0 -5.3 Q1.3 -5.4 1.6 -8 L1.9 -14" fill="none" stroke="#93A6BA" stroke-width=".28"/><path d="M-1.3 -13.2 L-1.1 -8.4" stroke="#FFFFFF" stroke-width=".4" stroke-linecap="round"/></g>';
  }
  function klee(){
    function blatt(x,y,s,f){ var h=''; for(var i=0;i<4;i++) h+='<path transform="rotate('+(45+i*90)+')" d="M0 0 C-2.2 -1 -2 -3.2 -.7 -3 Q-.1 -2.9 0 -2.4 Q.1 -2.9 .7 -3 C2 -3.2 2.2 -1 0 0 Z" fill="'+f+'"/>'; return '<path d="M'+x+' '+y+' Q'+x*.6+' -6 0 -5" fill="none" stroke="#3F7F4E" stroke-width=".45"/><g transform="translate('+x+' '+y+') scale('+s+')">'+h+'</g>'; }
    return '<g transform="translate(250 113.6)"><ellipse cy="0" rx="4.2" ry=".8" fill="#1B2A4A" opacity=".2"/>'+blatt(-3.4,-9.4,.95,'#4E9A5C')+blatt(3.3,-9.8,.9,'#3E8A50')+blatt(0,-11.6,1.05,'#62B06E')+'<path d="M-3.2 -5.4 H3.2 L2.5 0 H-2.5 Z" fill="#C8322F"/><rect x="-3.6" y="-6.2" width="7.2" height="1.6" rx=".5" fill="#DB4A44"/><path d="M-2.4 -4 L-2 -.6" stroke="#EE7A74" stroke-width=".5" stroke-linecap="round"/></g>';
  }
  /* ----- 11. Maerz ----- */
  var HUT='<g transform="translate(131 63) rotate(9)"><path d="M-25 3 L0 -56 L25 3 Q0 12 -25 3 Z" fill="#2F6FC4"/><path d="M0 -56 L25 3 Q13 8 3 7.4 Z" fill="#1B2A4A" opacity=".18"/><path d="M-19.5 -10 Q-4 -3 11.4 -29 L15.6 -19 Q2 6 -23.6 -.4 Z" fill="#FFC93C"/><path d="M-10.6 -31 Q-3 -29 4.6 -45 L8.4 -36 Q0 -18 -14.8 -21 Z" fill="#E85D04"/><g fill="#FFFFFF"><circle cx="-6" cy="-14" r="2.1"/><circle cx="12" cy="-6" r="2.1"/><circle cx="1" cy="-33" r="1.6"/><circle cx="-14" cy="1.6" r="1.7"/></g><path d="M-26 2 Q0 12.4 26 2 L26.4 5.6 Q0 16.4 -26.4 5.6 Z" fill="#FFF3D2"/><g stroke-width="2.4" stroke-linecap="round"><path d="M0 -56 L-7 -63 M0 -56 L7 -64 M0 -56 L0 -66" stroke="#FFC93C"/><path d="M0 -56 L-9 -57 M0 -56 L9 -58 M0 -56 L-3.6 -65.4 M0 -56 L4 -65.4" stroke="#E85D04"/></g></g>';
  function hut(kopf,hinten){ if(!kopf||kopf.querySelector('.fs-party')) return; var g=el(HUT,null,kopf); g.setAttribute('class','fs-party'); if(hinten) g.setAttribute('transform','translate(240 0) scale(-1 1)'); }
  /* Kuchen auf dem flachen Stein im Terrarium */
  var KUCHEN='<g transform="translate(363.4 99.4)"><ellipse cy=".3" rx="6.2" ry="1" fill="#FFFFFF"/><ellipse cy=".6" rx="6.2" ry=".9" fill="#1B2A4A" opacity=".16"/><path d="M-4.8 -5 V-.2 Q0 1.3 4.8 -.2 V-5 Z" fill="#C98B54"/><path d="M-4.8 -2.9 Q0 -1.4 4.8 -2.9 V-1.9 Q0 -.4 -4.8 -1.9 Z" fill="#FFF3E0"/><path d="M-4.8 -5.2 Q0 -6.8 4.8 -5.2 V-4 Q4 -2.6 3.2 -3.8 Q2.2 -2 1.2 -3.4 Q0 -1.8 -1.2 -3.4 Q-2.4 -2.2 -3.2 -3.8 Q-4.2 -2.8 -4.8 -4 Z" fill="#F4A6B4"/><ellipse cy="-5.2" rx="4.8" ry="1.1" fill="#FBC3CD"/><g fill="#D6453C"><circle cx="-2.9" cy="-5.7" r=".75"/><circle cx="2.9" cy="-5.7" r=".75"/><circle cx="-.9" cy="-4.9" r=".7"/></g><rect x=".1" y="-10" width="1.1" height="4.7" rx=".3" fill="#5F9BE0"/><path d="M.1 -8.8 L1.2 -9.5 M.1 -7.2 L1.2 -7.9" stroke="#FFFFFF" stroke-width=".4"/><circle class="fs-hof" cx=".65" cy="-11.6" r="6.5" fill="url(#fwHof0)"/><path class="fs-flamme" d="M.65 -10.1 C-.5 -10.9 0 -12.2 .65 -13.2 C1.3 -12.2 1.8 -10.9 .65 -10.1 Z" fill="#FFB43A"/><path d="M.65 -10.2 C.2 -10.7 .3 -11.3 .65 -11.8 C1 -11.3 1.1 -10.7 .65 -10.2 Z" fill="#FFF6D2"/></g>';
  var CSS='.fs-ostern{display:none}.stage[data-tageszeit="nacht"] .fs-ostern{opacity:.8}.stage.ostern .z-schimmer{translate:16.5px 0}.stage.ostern .fs-ostern{display:inline}.fs-ei{transform-box:fill-box;transform-origin:50% 100%}.stage.ostern .fs-ei{animation:fsEi 17s ease-in-out infinite}@keyframes fsEi{0%,93%,100%{transform:none}94.5%{transform:rotate(-6deg)}96%{transform:rotate(5deg)}97.5%{transform:rotate(-3deg)}98.8%{transform:rotate(1.5deg)}}.stage.spar .fs-ei{animation:none!important}@media (prefers-reduced-motion:reduce){.stage.ostern .fs-ei{animation:none}}.fs-later{display:none}.stage.laternen .fs-later{display:inline}.fs-lhof,.fs-lglut{opacity:.14;transition:opacity .8s}.stage[data-tageszeit="morgen"] :is(.fs-lhof,.fs-lglut),.stage[data-tageszeit="abend"] :is(.fs-lhof,.fs-lglut){opacity:.7}.stage[data-tageszeit="nacht"] :is(.fs-lhof,.fs-lglut){opacity:1}'+
    '.stage.laternen .fs-schaukel{animation:fsSchaukel 5.2s ease-in-out infinite}@keyframes fsSchaukel{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}.stage.spar .fs-schaukel{animation:none!important}@media (prefers-reduced-motion:reduce){.stage.laternen .fs-schaukel{animation:none}}'+
    '.fs-party{display:none}.party .fs-party{display:inline}.fs-hof{opacity:.45}.stage[data-tageszeit="nacht"] .fs-hof{opacity:1}'+
    '.fs-silv{display:none}.stage.silvester .fs-silv{display:inline}.fs-perl{animation:fsPerl 1.6s linear infinite}@keyframes fsPerl{0%{transform:translateY(1px);opacity:0}25%{opacity:.95}80%{opacity:.9}100%{transform:translateY(-1.8px);opacity:0}}.stage:not(.silvester) .fs-perl,.stage.spar .fs-perl{animation:none}@media (prefers-reduced-motion:reduce){.fs-perl{animation:none}}';

  /* ----- Rote Laternen: haengen vorn am Fensterrahmen, schaukeln kaum merklich und leuchten, sobald es dunkel wird ----- */
  function laterne(x,y,s,v){ /* x = Mitte, y = Oberkante, s = Groesse, v = Versatz der Bewegung */
    var r='';
    [-.72,-.38,0,.38,.72].forEach(function(k){ r+='M0 1.1 C'+(k*11.6).toFixed(1)+' 1.6 '+(k*11.6).toFixed(1)+' 12.2 0 12.7'; });
    return '<g transform="translate('+x+' 15.4)"><g class="fs-schaukel" style="animation-delay:'+v+'s"><path d="M0 0 V'+(y-15.4).toFixed(1)+'" stroke="#9C7A35" stroke-width=".35"/><g transform="translate(0 '+(y-15.4).toFixed(1)+') scale('+s+')">'+
      '<circle class="fs-lhof" cy="7" r="21" fill="url(#fsLaterne)"/>'+
      '<path d="M0 14 V16.2" stroke="#C99A3C" stroke-width=".5"/><path d="M-1.1 16.6 L-1.5 23.4 M-.55 16.8 L-.75 24 M0 16.8 V24.3 M.55 16.8 L.75 24 M1.1 16.6 L1.5 23.4" stroke="#C5302C" stroke-width=".55" stroke-linecap="round"/><path d="M-1.3 15.9 H1.3 L1.1 17.3 H-1.1 Z" fill="#E2B34C"/>'+
      '<ellipse cy="6.9" rx="8.7" ry="6.3" fill="url(#fsPapier)"/><ellipse class="fs-lglut" cy="7.5" rx="7.4" ry="5.2" fill="url(#fsGlut)"/>'+
      '<path d="'+r+'" fill="none" stroke="#8E1B1D" stroke-width=".32" opacity=".55"/><path d="M-6.3 4.2 C-5.4 2.9 -4.3 2.3 -3.1 2" fill="none" stroke="#FFC4B4" stroke-width=".7" stroke-linecap="round" opacity=".75"/>'+
      '<path d="M-3.4 -.3 H3.4 L3.8 1.5 H-3.8 Z M-3.8 12.3 H3.8 L3.4 14.1 H-3.4 Z" fill="#E2B34C"/><path d="M-3.4 -.3 H3.4 L3.5 .3 H-3.5 Z M-3.8 12.3 H3.8 L3.7 12.9 H-3.7 Z" fill="#F7DC92"/></g></g></g>';
  }
  var LATERNEN='<defs><radialGradient id="fsLaterne"><stop offset="0" stop-color="#FFB05A" stop-opacity=".62"/><stop offset=".42" stop-color="#FF9A4E" stop-opacity=".2"/><stop offset="1" stop-color="#FFA050" stop-opacity="0"/></radialGradient><radialGradient id="fsPapier" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="#EE4B3E"/><stop offset=".55" stop-color="#D42F2C"/><stop offset="1" stop-color="#A31D22"/></radialGradient><radialGradient id="fsGlut" cy=".6"><stop offset="0" stop-color="#FFE9A6"/><stop offset=".35" stop-color="#FFB255" stop-opacity=".85"/><stop offset="1" stop-color="#FF6A3A" stop-opacity="0"/></radialGradient></defs>'+
    laterne(134.5,20,.66,-2.1)+laterne(104.5,27,1,0)+laterne(235.5,20,.66,-3.4)+laterne(265.5,27,1,-1.3); /* rechts bleibt in der Mitte Platz fuer den Mond */

  /* Osterei in einem Nest aus Heu, vorn im Sand */
  var EI='<g transform="translate(355.6 106.6)"><ellipse cy=".2" rx="7.4" ry="1.3" fill="#8C7A5C" opacity=".28"/><path d="M-6.6 -1.6 Q0 -4.2 6.6 -1.6 L5.4 .4 Q0 1.6 -5.4 .4 Z" fill="#B98F4A"/><g class="fs-ei"><clipPath id="fsEi"><path d="M0 -11.8 C2.6 -11.8 4.3 -7.6 4.3 -4.6 C4.3 -1.8 2.4 -.2 0 -.2 C-2.4 -.2 -4.3 -1.8 -4.3 -4.6 C-4.3 -7.6 -2.6 -11.8 0 -11.8 Z"/></clipPath><g clip-path="url(#fsEi)"><rect x="-5" y="-12" width="10" height="12" fill="#3F86D8"/><path d="M-5 -9.2 Q0 -7.8 5 -9.2 V-7.4 Q0 -6 -5 -7.4 Z" fill="#FFD25A"/><path d="M-5 -5.4 L-3.6 -6.4 L-2.2 -4.9 L-.7 -6 L.7 -4.7 L2.2 -6 L3.6 -4.9 L5 -6.4 V-3.6 L3.6 -2.7 L2.2 -3.8 L.7 -2.5 L-.7 -3.8 L-2.2 -2.7 L-3.6 -4.2 L-5 -3.2 Z" fill="#F47A2A"/><g fill="#FFFFFF"><circle cx="-1.7" cy="-10" r=".45"/><circle cx="0" cy="-9.8" r=".45"/><circle cx="1.7" cy="-10" r=".45"/><circle cx="-3" cy="-7" r=".4"/><circle cx="3" cy="-7" r=".4"/></g><path d="M4.4 -9.5 C4.6 -3 2 -.6 -3 -.6 L4.6 1 Z" fill="#1B2A4A" opacity=".17"/><ellipse cx="-1.6" cy="-8.6" rx=".75" ry="1.9" transform="rotate(18 -1.6 -8.6)" fill="#FFFFFF" opacity=".6"/></g></g>'+
    '<path d="M-6.4 -1.4 L-3.4 -.2 M-7 -.4 L-2.6 .5 M-4.6 -2 L-1 .3 M-2.4 -1.2 L2 .6 M.4 -1 L4.6 .2 M2.4 -1.7 L-1.6 .7 M6.8 -1.5 L2.8 .4 M7 -.3 L3.4 .7 M4.8 -2.1 L6 .3" stroke="#E3C076" stroke-width=".5" stroke-linecap="round"/><path d="M-5.6 -.6 L-1.6 -1 M-.8 -.4 L3.4 -.9 M4 -.6 L6.2 -1" stroke="#9A7434" stroke-width=".4" stroke-linecap="round"/></g>';

  var probeOstern=false, probeLaternen=false, probeParty=false;
  function an(){ return probe||silvester(Date.now()); }
  function osternAn(){ return probeOstern||ostern(Date.now()); }
  function zeige(){ stage.classList.toggle('ostern',osternAn()); stage.classList.toggle('silvester',an()); stage.classList.toggle('laternen',probeLaternen||neujahr(Date.now())); document.documentElement.classList.toggle('party',probeParty||party(Date.now())); }
  window.JuliaFeste={
    /* nach JuliaZeit.init aufrufen, das Feuerwerk steht zwischen Himmel und Elbphilharmonie */
    init:function(s){
      svg=s; stage=document.getElementById('stage'); if(!svg||!stage||!svg.querySelector('#elphi')||!svg.querySelector('#logo-rahmen')) return;
      var st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
      himmel=el('<defs>'+FARBEN.map(function(c,i){ return '<radialGradient id="fwHof'+i+'"><stop offset="0" stop-color="'+c[1]+'" stop-opacity=".8"/><stop offset=".3" stop-color="'+c[0]+'" stop-opacity=".34"/><stop offset="1" stop-color="'+c[0]+'" stop-opacity="0"/></radialGradient>'; }).join('')+'<radialGradient id="fwHof"><stop offset="0" stop-color="#FFE7B0" stop-opacity=".75"/><stop offset=".45" stop-color="#FFD08A" stop-opacity=".22"/><stop offset="1" stop-color="#FFD08A" stop-opacity="0"/></radialGradient></defs>',svg.querySelector('#elphi').parentNode); himmel.setAttribute('id','fs-feuerwerk'); himmel.setAttribute('clip-path','url(#panes)');
      schrift=el('',svg.querySelector('#gull-f1').parentNode.parentNode); schrift.setAttribute('clip-path','url(#panes)');
      el(klee()+glas(261.4,-.7)+glas(267,0),null,svg.querySelector('#bank-deko')).setAttribute('class','fs-silv');
      el(LATERNEN,svg.querySelector('#logo-rahmen')).setAttribute('class','fs-later');
      var tr=svg.querySelector('#terr-rhino'); if(tr) el(EI,null,tr).setAttribute('class','fs-ostern');
      var st2=svg.querySelector('#rh-g'); if(st2) el(KUCHEN,st2).setAttribute('class','fs-party');
      [].forEach.call(document.querySelectorAll('#walker svg.jl,.peeker svg.jl'),function(j){ var k=j.querySelectorAll('.hdsw'); hut(k[k.length-1]); });
      zeige(); setInterval(function(){ zeige(); takt(); },500);
    },
    /* Tipp aufs Fenster in der Silvesternacht: ein kleines Feuerwerk statt der Sternschnuppe */
    fenster:function(){ return !!(svg&&an()&&nacht()&&!reduce.matches&&(show||vorstellung(0))); },
    /* der Zeitraffer laeuft durch Mitternacht */
    raffer:function(){ if(!an()) return; [[150,42,23],[214,46,22],[250,40,24],[128,44,20],[232,50,25]].forEach(function(r,i){ setTimeout(function(){ if(rafft()) rakete(r[0],r[1],r[2]); },i*190); }); },
    hut:hut, silvester:silvester, wechsel:wechsel, party:party, rakete:irgendwo, ostern:ostern, ostersonntag:ostersonntag, osternAn:osternAn,
    testOstern:function(ein){ probeOstern=ein; zeige(); },
    neujahr:neujahr, neujahrJahr:neujahrJahr, frei:frei,
    testLaternen:function(ein){ probeLaternen=ein; zeige(); },
    /* das Nashorn stampft: das Ei wackelt mit */
    eiWackelt:function(){ var e=svg&&svg.querySelector('.fs-ei'); if(e&&osternAn()&&e.animate&&!reduce.matches) e.animate([{transform:'none'},{transform:'translateY(-1.1px) rotate(-7deg)',offset:.18},{transform:'rotate(6deg)',offset:.42},{transform:'rotate(-3.5deg)',offset:.66},{transform:'rotate(1.5deg)',offset:.84},{transform:'none'}],{duration:900,easing:'ease-out'}); },
    testParty:function(ein){ probeParty=ein; zeige(); },
    /* nur zum Testen: Silvester kurz vor Mitternacht */
    test:function(ein){ probe=ein; if(window.JuliaZeit){ var los0=Date.now(), w=wechsel(los0).t; if(w<los0) w=Date.UTC(new Date(los0+STD).getUTCFullYear()+1,0,1)-STD; window.JuliaZeit.stelle(ein?function(){ return new Date(w-16500+Date.now()-los0); }:null); } show=null; textNr++; if(schrift) schrift.innerHTML=''; zeige(); if(ein) setTimeout(function los(n){ if(!probe) return; if(!vorstellung(10)&&(n||0)<8) setTimeout(function(){ los((n||0)+1); },500); },6500); }
  };
})();
