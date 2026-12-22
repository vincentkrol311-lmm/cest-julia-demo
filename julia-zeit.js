/* Julia - Hamburger Uhrzeit: Wanduhr und Licht im Fenster (Nacht, Sonnenaufgang, Tag, Sonnenuntergang).
   Gerechnet wird immer fuer Hamburg, egal wo der Besucher sitzt. Kein Internet-Dienst noetig.
   Die Stimmung wird beim Oeffnen des Chats gesetzt und bleibt dann stehen (keine Ueberblendung). */
(function(){
  var LAT=53.55, LON=9.99, RAD=Math.PI/180, NS='http://www.w3.org/2000/svg';
  var svg=null, forced=null, tickT=null;

  /* ----- Zeit und Himmel ----- */
  function clock(d){
    var o={};
    new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
      .formatToParts(d).forEach(function(p){ o[p.type]=+p.value; });
    return {h:o.hour, m:o.minute};
  }
  /* Sonnenhoehe in Grad und Stundenwinkel (negativ = Vormittag) */
  function sun(d){
    var n=d.getTime()/864e5+2440587.5-2451545;
    var g=(357.528+0.9856003*n)*RAD, L=280.46+0.9856474*n;
    var lam=(L+1.915*Math.sin(g)+0.02*Math.sin(2*g))*RAD, eps=23.439*RAD;
    var dec=Math.asin(Math.sin(eps)*Math.sin(lam));
    var ra=Math.atan2(Math.cos(eps)*Math.sin(lam),Math.cos(lam))/RAD;
    var ha=((280.46062+360.98564737*n+LON-ra)%360+540)%360-180;
    var alt=Math.asin(Math.sin(LAT*RAD)*Math.sin(dec)+Math.cos(LAT*RAD)*Math.cos(dec)*Math.cos(ha*RAD))/RAD;
    return {alt:alt, ha:ha};
  }
  function moodAt(d){
    var s=sun(d);
    if(s.alt<-6) return 'nacht';
    if(s.alt>4) return 'tag';
    return s.ha<0?'morgen':'abend';
  }
  /* Mondphase 0..1 (0 = Neumond, 0.5 = Vollmond) */
  function moonPhase(d){ var p=((d.getTime()/864e5-10962.76)/29.530588)%1; return p<0?p+1:p; }
  /* Zum Testen: heutiger Zeitpunkt, der zur gewuenschten Stimmung passt */
  function sample(mood){
    var now=Date.now(), best=new Date(now), bd=1e9, want={nacht:-35,morgen:2,tag:90,abend:2}[mood];
    for(var i=-144;i<144;i++){
      var d=new Date(now+i*3e5), s=sun(d);
      if(moodAt(d)!==mood) continue;
      var q=Math.abs(s.alt-want); if(q<bd){ bd=q; best=d; }
    }
    return best;
  }

  /* ----- Farben ----- */
  var MOODS={
    nacht:{mul:[.27,.33,.50], add:[5,9,24], lit:1,
      sky:[[0,'#0B1630'],[.4,'#1A2B52'],[.68,'#41557F'],[1,'#41557F']], glass:['#243A5E','#2C466E','#35527C'],
      room:'#14203F', roomMid:.16, roomEnd:.36},
    morgen:{mul:[1,.87,.86], add:[4,2,8], lit:.45,
      sky:[[0,'#A9C3E4'],[.3,'#D9CBE0'],[.5,'#FBCDBB'],[.68,'#FFE3AE'],[1,'#FFE3AE']], glass:['#F0C3B4','#C9B4C8','#9FB0CF'],
      sun:{x:170,r:7,c:'#FFF3CF',h:'#FFD08A'}, room:'#FFB08A', roomMid:.05, roomEnd:.10},
    abend:{mul:[.74,.56,.60], add:[10,4,20], lit:.8,
      sky:[[0,'#4A5690'],[.28,'#9A6A9E'],[.5,'#EE8A6A'],[.68,'#FFC26B'],[1,'#FFC26B']], glass:['#F09A6C','#B97A92','#6E74A8'],
      sun:{x:252,r:8,c:'#FFE7A6',h:'#FF9A4A'}, room:'#5A3350', roomMid:.07, roomEnd:.17}
  };
  var WINDOWS={'#2E3A4C':1,'#25344A':1};
  function hex(c){ return [1,3,5].map(function(i){ return parseInt(c.substr(i,2),16); }); }
  function shade(c,M){ var a=hex(c); return 'rgb('+a.map(function(v,i){ return Math.round(Math.min(255,v*M.mul[i]+M.add[i])); }).join(',')+')'; }
  /* Faerbt alle festen Farben einer Gruppe um; das Original bleibt gemerkt und kommt am Tag exakt zurueck */
  function tint(root,M,ship){
    if(!root) return;
    [root].concat([].slice.call(root.querySelectorAll('*'))).forEach(function(e){
      ['fill','stroke'].forEach(function(k){
        var key='data-tag-'+k, c=e.getAttribute(key)||e.getAttribute(k);
        if(!/^#[0-9a-f]{6}$/i.test(c||'')) return;
        e.setAttribute(key,c);
        e.setAttribute(k, !M?c : ship&&M.lit>.5&&WINDOWS[c.toUpperCase()]?'#FFDD8E' : shade(c,M));
      });
    });
  }
  function group(id,before){
    var g=svg.querySelector('#'+id);
    if(!g){ g=document.createElementNS(NS,'g'); g.setAttribute('id',id); g.setAttribute('clip-path','url(#panes)'); before.parentNode.insertBefore(g,before); }
    return g;
  }

  /* ----- Gemaltes ----- */
  function moon(d){
    var p=moonPhase(d), r=6, k=Math.cos(2*Math.PI*p), wax=p<.5, rx=Math.max(.01,Math.abs(k)*r).toFixed(2);
    /* beleuchteter Rand rechts (zunehmend) oder links (abnehmend) */
    var limb=wax?1:0, term=(k>0)===wax?0:1;
    return '<g class="z-mond"><circle cx="250" cy="35" r="19" fill="url(#zMoon)"/><circle cx="250" cy="35" r="6" fill="#33446E"/>'+
      '<path d="M250 29 A6 6 0 0 '+limb+' 250 41 A'+rx+' 6 0 0 '+term+' 250 29 Z" fill="#FFF6DA"/></g>';
  }
  /* Sterne: x, y, Groesse, Helligkeit - bewusst unregelmaessig, mit Haeufungen und Luecken */
  var STARS=[[98,21,.28,.5],[103,33,.4,.8],[105,35.5,.25,.5],[110,23,.25,.45],[113,51,.25,.4],[133,40,.25,.4],[148,46,.25,.45],[166,20.5,.3,.6],[169,37,.45,.9],[171.5,39,.22,.5],[173,35,.22,.45],[181,27,.3,.55],[176,55,.22,.4],
    [193,43,.25,.45],[204,21,.22,.4],[215,47,.25,.45],[225,20.5,.28,.5],[190.5,33,.22,.4],[229,37,.45,.85],[232,51,.22,.4],[271,23,.35,.7],[268,52,.25,.45]];
  /* Zwei echte Sternbilder, gerechnet aus den wahren Sternpositionen im gleichen Massstab. Bewusst ohne Linien: wer sie kennt, findet sie.
     Links ueber der Elbphilharmonie der Grosse Wagen, rechts neben dem Mond Kassiopeia (das "W") */
  var BILDER=[[160.2,19.8,.72],[160.6,29.4,.66],[147.6,34.2,.66],[142.2,28.4,.48],[132.4,30.2,.72],[125,32.1,.7],[119,42,.72],
    [194.8,24.3,.5],[201.1,30.6,.62],[207.7,29.7,.7],[211.4,37.3,.7],[218.5,32.5,.68]];
  /* dazu viele winzige Sterne: immer dieselben, unregelmaessig verteilt, nach unten weniger, nicht auf dem Mond */
  function sternstaub(){
    var s='', z=7, n=0;
    function r(){ z=(z*16807)%2147483647; return z/2147483647; }
    for(var i=0;i<400&&n<58;i++){
      var x=97+r()*176, y=19+Math.pow(r(),1.5)*38, g=r(), o=r();
      if(Math.pow(x-250,2)+Math.pow(y-35,2)<130||(x>183&&x<189)) continue;
      n++; s+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(.12+g*.1).toFixed(2)+'" fill="#E4ECFF" opacity="'+(.3+o*.4).toFixed(2)+'"/>';
    }
    return s;
  }
  function sternbilder(){
    return BILDER.map(function(s){ return '<circle cx="'+s[0]+'" cy="'+s[1]+'" r="'+(s[2]*1.1).toFixed(2)+'" fill="#BFD2FF" opacity=".16"/><circle cx="'+s[0]+'" cy="'+s[1]+'" r="'+(s[2]*.55).toFixed(2)+'" fill="#FFFFFF" opacity=".92"/>'; }).join('');
  }
  /* Lichter der Stadt: x, y, Farbe (w warm, k kuehl, r rot) */
  var CITY=[[102,73,'w'],[106,76,'w'],[111,72,'k'],[152,76,'w'],[157,77.4,'w'],[163,75.6,'k'],[169,77.2,'w'],[176,76,'w'],[182,77.4,'w'],[192,77,'w'],[199,76.4,'k'],
    [209,71,'w'],[209,75.4,'w'],[214,73,'w'],[219,70.4,'w'],[219,76,'k'],[225,73,'w'],[230,75.6,'w'],[230,69.6,'w'],[236,72,'w'],[241,75,'w'],[245,71.4,'k'],
    [254,75.4,'w'],[258,58.6,'r'],[262,76.4,'w'],[268,64.4,'r'],[270,75,'w']];
  /* Nachts schlaeft die Stadt: neben der Elbphilharmonie ist alles aus, rechts nur wenige Lichter und die roten Kranlampen */
  var CITY_NACHT=[[209,75.4,'w'],[225,73,'w'],[241,75,'w'],[254,75.4,'w'],[258,58.6,'r'],[268,64.4,'r'],[270,75,'w']];
  var COL={w:'#FFD57E',k:'#DDEBFF',r:'#FF6A5C'};
  /* Wasser: Spiegelungen aus kurzen Strichen, verteilt auf vier Gruppen, die versetzt ein wenig hin und her gleiten */
  var wave=['','','',''];
  function dash(x,y,w,h,f,o,k){ wave[k%4]+='<rect x="'+(x-w/2).toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h+'" rx="'+h/2+'" fill="'+f+'" opacity="'+Math.max(0,o).toFixed(2)+'"/>'; }
  function mirror(x,n,f,o,w,k){ for(var j=0;j<n;j++) dash(x,82.4+j*2.5,w*(1-.12*j)+(j%2?.6:0),.9,f,o*(1-j/(n+1)),j+k); }
  var GLANZ=[[101,86,9],[119,93,14],[143,88,8],[160,98,16],[176,91,7],[196,96,11],[214,87,9],[228,99,15],[246,92,8],[262,88,11],[268,97,9]];
  var CSSW='.z-welle{animation:zWelle 4.6s ease-in-out infinite alternate}.z-w1{animation-duration:5.4s;animation-delay:-2.1s}.z-w2{animation-duration:6.1s;animation-delay:-3.7s}.z-w3{animation-duration:5s;animation-delay:-1.2s}'+
    '@keyframes zWelle{0%{transform:translate(-1.1px,0);opacity:.72}50%{opacity:1}100%{transform:translate(1.1px,.35px);opacity:.8}}'+
    '.z-schimmer{animation:zAtmen 5.2s ease-in-out infinite alternate}@keyframes zAtmen{0%{opacity:.5}100%{opacity:1}}'+
    '.z-gluh{animation:zGluh 9s ease-in-out infinite}.z-g1{animation-duration:11s;animation-delay:-4s}.z-g2{animation-duration:10s;animation-delay:-7s}@keyframes zGluh{0%,100%{transform:translate(0,0);opacity:.15}20%{opacity:1}35%{transform:translate(5px,-4px);opacity:.3}55%{opacity:1}70%{transform:translate(-4px,-2px);opacity:.1}85%{opacity:.8}}'+
    '@media (prefers-reduced-motion:reduce){.z-welle,.z-schimmer,.z-gluh{animation:none}}';
  function city(l,list){
    var s='';
    list.forEach(function(c,i){
      if(l<.6&&i%3) return;
      var f=COL[c[2]];
      s+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="2" fill="'+f+'" opacity="'+(.22*l).toFixed(2)+'"/><rect x="'+(c[0]-.6)+'" y="'+(c[1]-.6)+'" width="1.2" height="1.2" rx=".3" fill="'+f+'" opacity="'+l+'"/>';
      if(c[2]!=='r') mirror(c[0],3+i%3,f,.42*l,2.4,i);
    });
    return s;
  }
  function elphiNacht(){
    return [[115.5,57.4],[122,59.2],[129.5,56.4],[137,58.8],[126,70]].map(function(p,i){
      mirror(p[0]+1,3,'#FFCB78',.3,2.6,i);
      return '<rect x="'+p[0]+'" y="'+p[1]+'" width="2.2" height="1.4" rx=".3" fill="#FFE2A0" opacity=".95"/>'; }).join('');
  }
  /* Elbphilharmonie: Fenster in Glaswelle und Backsteinsockel, plus Spiegelung im Wasser */
  function elphi(l){
    var s='';
    [[112,60],[116,57],[116,62],[120,55.5],[120,60],[124,61],[128,56.5],[128,61.5],[132,59.5],[136,61.5],[140,60],[144,62]].forEach(function(p,i){
      if(l<.6&&i%2) return;
      s+='<rect x="'+p[0]+'" y="'+p[1]+'" width="2.2" height="1.3" rx=".3" fill="#FFE2A0" opacity="'+(.95*l).toFixed(2)+'"/>'; });
    [[113,68],[118,72],[124,68],[129,72],[134,68]].forEach(function(p){ s+='<rect x="'+p[0]+'" y="'+p[1]+'" width="1.3" height="1.3" fill="#FFC979" opacity="'+(.8*l).toFixed(2)+'"/>'; });
    s+='<rect x="110" y="64.3" width="40" height="1" fill="#FFE9B8" opacity="'+(.75*l).toFixed(2)+'"/>';
    return s;
  }
  var SHIPLIGHT={ 'elbe-ship2':[[4,-3,'k'],[60,-1,'w'],[110,-1,'w'],[176,-2,'w']], 'elbe-cs1':[[4,-2,'w'],[70,-1,'w'],[120,-1,'w'],[174,-3,'k']], 'elbe-ship':[[40.5,-12.5,'k'],[50,1,'w']], 'elbe-bk':[[2,-3,'w']] };

  function paint(d){
    var mood=moodAt(d), M=MOODS[mood]||null, stage=document.getElementById('stage');
    stage.setAttribute('data-tageszeit',mood);
    var grad=svg.querySelector('#sky');
    if(!grad.__day) grad.__day=grad.innerHTML;
    grad.innerHTML=M?M.sky.map(function(s){ return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"/>'; }).join(''):grad.__day;
    [].forEach.call(svg.querySelectorAll('#elphiGlass stop'),function(s,i){ if(!s.__day) s.__day=s.getAttribute('stop-color'); s.setAttribute('stop-color',M?M.glass[i]:s.__day); });

    var skyG=svg.querySelector('rect[fill="url(#sky)"]').parentNode, elG=svg.querySelector('#elphi').parentNode;
    tint(skyG,M); tint(svg.querySelector('#elphi'),M);
    Object.keys(SHIPLIGHT).forEach(function(id){
      var g=svg.querySelector('#'+id); if(!g) return;
      var old=g.querySelector('.z-licht'); if(old) old.remove();
      tint(g,M,true);
      if(M&&M.lit>.5){ var z=document.createElementNS(NS,'g'); z.setAttribute('class','z-licht');
        z.innerHTML=SHIPLIGHT[id].map(function(p){ return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="1.5" fill="'+COL[p[2]]+'"/>'; }).join(''); g.appendChild(z); }
    });

    /* Himmel: hinter der Stadt (Sonne, Mond, Sterne); danach die Stadtlichter hinter den Schiffen */
    var h='', alt=sun(d).alt, sy=74-Math.max(-4,alt)*2.6; /* Sonne steht so hoch wie in Hamburg; unter dem Horizont bleibt nur das Leuchten */
    if(M&&M.sun) h='<defs><radialGradient id="zSun"><stop offset="0" stop-color="'+M.sun.h+'" stop-opacity=".9"/><stop offset="1" stop-color="'+M.sun.h+'" stop-opacity="0"/></radialGradient></defs>'+
      '<circle cx="'+M.sun.x+'" cy="'+sy+'" r="34" fill="url(#zSun)"/>'+(alt>-1.5?'<circle cx="'+M.sun.x+'" cy="'+sy+'" r="'+M.sun.r+'" fill="'+M.sun.c+'"/>':'');
    if(mood==='nacht') h='<defs><radialGradient id="zMoon"><stop offset="0" stop-color="#DCE6FF" stop-opacity=".5"/><stop offset="1" stop-color="#DCE6FF" stop-opacity="0"/></radialGradient></defs>'+
      STARS.map(function(s){ return '<circle cx="'+s[0]+'" cy="'+s[1]+'" r="'+(s[2]*.72).toFixed(2)+'" fill="#FFFFFF" opacity="'+s[3]+'"/>'; }).join('')+sternstaub()+sternbilder()+moon(d);
    var skyRect=skyG.firstElementChild, hz=svg.querySelector('#z-himmel');
    if(!hz){ hz=document.createElementNS(NS,'g'); hz.setAttribute('id','z-himmel'); hz.setAttribute('clip-path','url(#panes)'); elG.parentNode.insertBefore(hz,elG); }
    hz.innerHTML=h;
    var hide=svg.querySelector('#z-himmel-stadt'); /* Stadtsilhouette und Wasser liegen vor der tiefen Sonne */
    if(!hide){ hide=document.createElementNS(NS,'g'); hide.setAttribute('id','z-himmel-stadt'); hide.setAttribute('clip-path','url(#panes)'); elG.parentNode.insertBefore(hide,elG); }
    hide.innerHTML='';
    if(M&&M.sun){
      var c=skyG.cloneNode(true); [].slice.call(c.children).forEach(function(e){ if(e.getAttribute('fill')==='url(#sky)') e.remove(); });
      hide.appendChild(c);
    }
    var li=group('z-lichter',elG.nextElementSibling);
    wave=['','','',''];
    var schein=mood==='nacht'?'#7F95CC':mood==='tag'?'#FFFFFF':M.sun.c;
    GLANZ.forEach(function(q,i){ dash(q[0],q[1],q[2],.8,schein,mood==='nacht'?.2:mood==='tag'?.5:.28,i); });
    if(M&&M.sun) for(var w=0;w<6;w++) dash(M.sun.x,82+w*3.4,13-w*1.5+(w%2)*3.5,1.4,M.sun.c,.75-w*.1,w);
    if(mood==='nacht') for(var v=0;v<5;v++) dash(250,85+v*4.2,7-v+(v%2)*2,1,'#FFF6DA',.36-v*.05,v+1); /* Mondschein */
    var lichter=!M?'':mood==='nacht'?city(1,CITY_NACHT)+elphiNacht():city(M.lit,CITY)+elphi(M.lit);
    li.innerHTML='<style>'+CSSW+'</style>'+wave.map(function(t,i){ return '<g class="z-welle z-w'+i+'">'+t+'</g>'; }).join('')+lichter;

    /* Der Lampenschein soll nicht auf der dunklen Scheibe liegen */
    var glow=svg.querySelector('#tube-glow');
    if(glow){ if(M) glow.setAttribute('clip-path','url(#zLampe)'); else glow.removeAttribute('clip-path'); }

    /* Heller Spalt am Fensterrahmen: nachts in Rahmenfarbe, sonst blitzt er neben Eule und Flugzeug */
    var spalt=svg.querySelector('rect[x="92"][y="14"]'); if(spalt) spalt.setAttribute('fill',mood==='nacht'?'#C3CDDB':'#F3F6FA');

    /* Terrarium: nachts ist die Lampe aus, das schlafende Nashorn schimmert, drei Gluehwuermchen schweben */
    var rh=svg.querySelector('#terr-rhino'), tz=svg.querySelector('#z-terrarium');
    if(!tz){ tz=document.createElementNS(NS,'g'); tz.setAttribute('id','z-terrarium'); tz.setAttribute('clip-path','url(#terrClip)'); tz.setAttribute('pointer-events','none'); rh.parentNode.insertBefore(tz,rh); }
    tz.innerHTML=mood!=='nacht'?'':'<defs><radialGradient id="zSchimmer"><stop offset="0" stop-color="#FFC27A" stop-opacity=".85"/><stop offset=".5" stop-color="#FFA95A" stop-opacity=".32"/><stop offset="1" stop-color="#FFA95A" stop-opacity="0"/></radialGradient></defs>'+
      '<rect x="281" y="60" width="104" height="51" fill="#1A2450" opacity=".62"/><ellipse class="z-schimmer" cx="316.5" cy="97" rx="27" ry="17" fill="url(#zSchimmer)"/>'+
      [[352,78],[366,90],[296,80]].map(function(p,i){ return '<g transform="translate('+p[0]+' '+p[1]+')"><g class="z-gluh z-g'+i+'"><circle r="2.6" fill="#E9FF9A" opacity=".28"/><circle r=".7" fill="#F4FFC0"/></g></g>'; }).join('');

    /* Buero: nur ein leichter Schleier, unter der Deckenlampe bleibt es hell; das Terrarium leuchtet davor */
    var r=svg.querySelector('#z-raum'), terr=svg.querySelector('#terrarium');
    if(!r){ r=document.createElementNS(NS,'g'); r.setAttribute('id','z-raum'); r.setAttribute('pointer-events','none'); terr.parentNode.insertBefore(r,svg.querySelector('#bank-deko')||terr); }
    r.innerHTML=M?'<defs><clipPath id="zLampe"><rect x="90" y="-10" width="190" height="26"/></clipPath><radialGradient id="zRaum" cx="185" cy="8" r="235" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="'+M.room+'" stop-opacity="0"/><stop offset=".45" stop-color="'+M.room+'" stop-opacity="'+M.roomMid+'"/><stop offset="1" stop-color="'+M.room+'" stop-opacity="'+M.roomEnd+'"/></radialGradient></defs>'+
      '<path fill-rule="evenodd" fill="url(#zRaum)" class="z-loch" d="'+RAUM+(mood==='nacht'?loch(0,0):'')+'"/>'+(mood==='nacht'?nachtlicht():''):'';
    bilder(mood==='nacht'); neonRein(r);
  }
  /* Das Neon-Logo gibt es nur einmal und wird weitergereicht, statt es bei jedem Malen neu zu laden */
  var neon=null;
  function neonRein(e){
    var p=e.querySelector('.z-neon'); if(!p) return;
    if(!neon){ neon=document.createElementNS(NS,'image'); neon.setAttribute('x','7.95'); neon.setAttribute('y','10.49'); neon.setAttribute('width','70.1'); neon.setAttribute('height','20.42'); window.__bildAn(neon,'cest_logo_neon.webp?v=66'); }
    p.appendChild(neon);
  }

  /* ----- Nachtlicht: links indirektes Licht hinter dem Logo, rechts eine Museumslampe ueber der Urkunde ----- */
  var LED='M5.4 7.4 H81.2 M81.2 7.4 V34.4 M81.2 34.4 H5.4 M5.4 34.4 V7.4'; /* vier gerade LED-Streifen hinter dem Schild */
  /* Aussparungen fuer Urkunde und Logo; l und r verschieben sie bei der Kamerafahrt mit */
  function loch(l,r){ return ' M'+(332+r)+' 9 V49 H'+(372+r)+' V9 Z M'+(6+l)+' 8 V33 H'+(80+l)+' V8 Z'; }
  var RAUM='M0 0 H390 V168 H0 Z M96 18 V108 H184 V18 Z M188 18 V108 H274 V18 Z', HINTEN='M-60 -20 H450 V70 H-60 Z';
  function nachtlicht(){
    return '<defs><filter id="zLed1" filterUnits="userSpaceOnUse" x="-20" y="-20" width="130" height="90"><feGaussianBlur stdDeviation=".35"/></filter><filter id="zLed2" filterUnits="userSpaceOnUse" x="-20" y="-20" width="130" height="90"><feGaussianBlur stdDeviation="1.1"/></filter><filter id="zLed3" filterUnits="userSpaceOnUse" x="-20" y="-20" width="130" height="90"><feGaussianBlur stdDeviation="3"/></filter><filter id="zNah" x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="2.2"/></filter>'+
      '<linearGradient id="zTafel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141C33"/><stop offset="1" stop-color="#1E2947"/></linearGradient><clipPath id="zHinten"><path class="z-hinten-l" clip-rule="evenodd" d="'+HINTEN+loch(0,0)+'"/></clipPath>'+
      '<linearGradient id="zKegel" x1="0" y1="6" x2="0" y2="58" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFE0A0" stop-opacity=".75"/><stop offset=".5" stop-color="#FFD48A" stop-opacity=".34"/><stop offset="1" stop-color="#FFD48A" stop-opacity="0"/></linearGradient>'+
      '<linearGradient id="zBild" x1="0" y1="9" x2="0" y2="49" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFE2A8" stop-opacity=".34"/><stop offset=".45" stop-color="#FFD998" stop-opacity=".16"/><stop offset="1" stop-color="#2A3764" stop-opacity=".2"/></linearGradient>'+
      '<radialGradient id="zSpot" cx="352" cy="9" r="13" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFF6DC" stop-opacity=".5"/><stop offset="1" stop-color="#FFF6DC" stop-opacity="0"/></radialGradient></defs>'+
      '<g clip-path="url(#zHinten)"><g class="z-li"><rect filter="url(#zNah)" x="9" y="35" width="72" height="5.5" fill="#1B2A4A" opacity=".3"/>'+
      '<g fill="none" stroke-linecap="round"><path filter="url(#zLed3)" d="'+LED+'" stroke="#FFC878" stroke-width="6" opacity=".42"/><path filter="url(#zLed2)" d="'+LED+'" stroke="#FFD898" stroke-width="2.4" opacity=".8"/><path filter="url(#zLed1)" d="'+LED+'" stroke="#FFF6DF" stroke-width="1.1"/></g></g>'+
      '<g class="z-re"><path filter="url(#zNah)" d="M344 5 H360 L379 56 H325 Z" fill="url(#zKegel)"/><rect filter="url(#zNah)" x="333" y="46" width="38" height="7" fill="#1B2A4A" opacity=".34"/></g></g>'+
      '<g class="z-li"><rect x="6" y="8" width="74" height="25" fill="#2A3764" opacity=".13"/><rect x="7.8" y="9.8" width="70.4" height="21.4" fill="url(#zTafel)"/><g class="z-neon"></g></g><g class="z-re"><rect x="332" y="9" width="40" height="40" fill="url(#zBild)"/><rect x="332" y="9" width="40" height="24" fill="url(#zSpot)"/></g>';
  }
  /* Rahmen mit Tiefe: Licht von oben, Schatten unten und innen; dazu die Lampe ueber der Urkunde (tags aus) */
  function rahmen(x,y,w,h,b){
    var X=x+w, Y=y+h, x1=x+b, y1=y+b, X1=X-b, Y1=Y-b;
    return '<path d="M'+x+' '+y+' H'+X+' L'+X1+' '+y1+' H'+x1+' Z" fill="#FFFFFF" opacity=".55"/><path d="M'+x+' '+y+' L'+x1+' '+y1+' V'+Y1+' L'+x+' '+Y+' Z" fill="#FFFFFF" opacity=".22"/><path d="M'+X+' '+y+' L'+X1+' '+y1+' V'+Y1+' L'+X+' '+Y+' Z" fill="#1B2A4A" opacity=".12"/><path d="M'+x+' '+Y+' L'+x1+' '+Y1+' H'+X1+' L'+X+' '+Y+' Z" fill="#1B2A4A" opacity=".24"/>'+
      '<rect x="'+x1+'" y="'+y1+'" width="'+(X1-x1)+'" height=".9" fill="#1B2A4A" opacity=".13"/><rect x="'+x1+'" y="'+y1+'" width=".6" height="'+(Y1-y1)+'" fill="#1B2A4A" opacity=".08"/>';
  }
  function bilder(nacht){
    var g=svg.querySelector('#z-rahmen'); if(!g){ g=document.createElementNS(NS,'g'); g.setAttribute('id','z-rahmen'); g.setAttribute('pointer-events','none'); var t=svg.querySelector('#terrarium'); t.parentNode.insertBefore(g,t); }
    g.innerHTML='<defs><linearGradient id="zMessing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0D9A0"/><stop offset=".45" stop-color="#C9A25A"/><stop offset="1" stop-color="#8F6E35"/></linearGradient></defs>'+
      '<g class="z-li"><path d="M6 33 H80 L80.9 34 H6.9 Z" fill="#6B788C"/><path d="M80 8 L80.9 9 V34 L80 33 Z" fill="#8D99AB"/>'+(nacht?'<path fill-rule="evenodd" d="M6 8 H80 V33 H6 Z M7.8 9.8 V31.2 H78.2 V9.8 Z" fill="#141C33"/><path d="M6 33 H80 L80.9 34 H6.9 Z M80 8 L80.9 9 V34 L80 33 Z" fill="#0B1122"/><path d="M6 8 H80 L78.2 9.8 H7.8 Z" fill="#7F93C4" opacity=".5"/><path d="M6 8 L7.8 9.8 V31.2 L6 33 Z" fill="#7F93C4" opacity=".24"/><path d="M6 33 L7.8 31.2 H78.2 L80 33 Z" fill="#000000" opacity=".35"/><rect x="7.8" y="9.8" width="70.4" height=".8" fill="#000000" opacity=".4"/>':rahmen(6,8,74,25,1.8))+'</g><g class="z-re"><g id="z-rahmen-u">'+rahmen(332,9,40,40,1.4)+'</g>'+
      '<path d="M352 9.6 V6.4" stroke="#A98444" stroke-width="1.1" stroke-linecap="round"/><rect x="349.6" y="8.7" width="4.8" height="1.3" rx=".5" fill="url(#zMessing)"/><rect x="341.5" y="3.6" width="21" height="3" rx="1.5" fill="url(#zMessing)"/>'+
      (nacht?'<rect x="343" y="6" width="18" height=".9" rx=".45" fill="#FFF7DF"/>':'<rect x="343" y="6" width="18" height=".7" rx=".35" fill="#7D6233" opacity=".6"/>')+'</g>';
  }

  /* ----- Wanduhr: mit der Urkunde zusammen mittig ueber dem Terrarium ----- */
  function buildClock(){
    var g=document.createElementNS(NS,'g'); g.setAttribute('id','wanduhr'); g.setAttribute('transform','translate(308 25)');
    var t=''; for(var i=0;i<12;i++){ var q=i%3===0; t+='<line x1="0" y1="-9.6" x2="0" y2="'+(q?-7.4:-8.5)+'" stroke="#3B4E66" stroke-width="'+(q?1:.6)+'" transform="rotate('+i*30+')"/>'; }
    g.innerHTML='<defs><linearGradient id="uRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6E8FCB"/><stop offset=".35" stop-color="#27488A"/><stop offset="1" stop-color="#0F1F42"/></linearGradient><linearGradient id="uInnen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0D1B3A"/><stop offset="1" stop-color="#5F80BD"/></linearGradient><radialGradient id="uBlatt" cx=".45" cy=".4" r=".65"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".75" stop-color="#F5F7FA"/><stop offset="1" stop-color="#D3DBE6"/></radialGradient><radialGradient id="uLicht"><stop offset="0" stop-color="#FFF3D2" stop-opacity=".25"/><stop offset=".7" stop-color="#FFE2A0" stop-opacity=".38"/><stop offset="1" stop-color="#FFC868" stop-opacity=".85"/></radialGradient><radialGradient id="uHof"><stop offset=".74" stop-color="#FFD38A" stop-opacity=".5"/><stop offset="1" stop-color="#FFD38A" stop-opacity="0"/></radialGradient><linearGradient id="uGlas" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".6"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient><filter id="uSchatten" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.3"/></filter></defs>'+
      '<circle cx="1.2" cy="2.8" r="12.4" fill="#1B2A4A" opacity=".38" filter="url(#uSchatten)"/><circle r="12.6" fill="url(#uRing)"/><circle r="11.3" fill="url(#uInnen)"/><circle r="10.5" fill="url(#uBlatt)"/><path d="M-10.2 -2.4 A10.5 10.5 0 0 1 10.2 -2.4 A11.6 11.6 0 0 0 -10.2 -2.4 Z" fill="#1B2A4A" opacity=".16"/><g id="uhr-schein"><circle r="16.5" fill="url(#uHof)"/><circle r="10.5" fill="url(#uLicht)"/></g>'+t+
      '<line id="uhr-h" x1="0" y1="1.4" x2="0" y2="-5.4" stroke="#1B2A4A" stroke-width="1.7" stroke-linecap="round"/>'+
      '<line id="uhr-m" x1="0" y1="1.8" x2="0" y2="-8.2" stroke="#1B2A4A" stroke-width="1.1" stroke-linecap="round"/><circle cy=".3" r="1.6" fill="#1B2A4A" opacity=".25"/><circle r="1.4" fill="#E85D04"/><circle cx="-.35" cy="-.4" r=".45" fill="#FFB98A"/><path d="M-8.9 -2.6 A9.3 9.3 0 0 1 3.4 -8.6 Q-3.6 -5.6 -5.6 1.6 Q-7.8 .6 -8.9 -2.6 Z" fill="url(#uGlas)"/>'+
      '<rect x="-13.6" y="16.4" width="28" height="7" rx="1" fill="#1B2A4A" opacity=".2"/><rect x="-14" y="15.4" width="28" height="7" rx="1" fill="#FBFCFD" stroke="#B9C5D4" stroke-width=".6"/><path d="M-13 16 H13" stroke="#FFFFFF" stroke-width=".5"/>'+
      '<text x="0" y="20.5" font-family="Arial,Helvetica,sans-serif" font-size="4.4" font-weight="800" text-anchor="middle" fill="#3B4E66" textLength="23" lengthAdjust="spacingAndGlyphs">HAMBURG</text>';
    var u=svg.querySelector('#urkunde'); u.parentNode.insertBefore(g,u);
  }
  function hands(d){
    var c=clock(d);
    svg.querySelector('#uhr-h').setAttribute('transform','rotate('+((c.h%12)*30+c.m/2)+')');
    svg.querySelector('#uhr-m').setAttribute('transform','rotate('+c.m*6+')');
  }

  /* ----- Nachtleben: Flugzeug mit Blinklichtern und selten eine Eule ----- */
  var PLANE='<path d="M-5 0 Q-4.4 -.9 -3 -.9 L3.6 -.8 L5.4 -2.8 L6.2 -2.8 L5.4 0 Q4 .7 0 .7 L-3.6 .7 Q-4.8 .6 -5 0 Z" fill="#7486B5"/><path d="M-.8 .1 L2.6 2.1 L3.5 2.1 L1.6 .1 Z" fill="#5A6B99"/>'+
    '<g fill="#FFE6AE"><rect x="-3" y="-.5" width=".5" height=".5"/><rect x="-1.9" y="-.5" width=".5" height=".5"/><rect x="-.8" y="-.5" width=".5" height=".5"/><rect x=".3" y="-.5" width=".5" height=".5"/><rect x="1.4" y="-.5" width=".5" height=".5"/></g>'+
    '<g class="z-rot"><circle cx="0" cy="1" r="2.3" fill="#FF5A4E" opacity=".35"/><circle cx="0" cy="1" r=".8" fill="#FF6A5C"/></g><g class="z-blitz"><circle cx="5.9" cy="-2.6" r="2.6" fill="#FFFFFF" opacity=".35"/><circle cx="5.9" cy="-2.6" r=".8" fill="#FFFFFF"/></g>';
  var OWL='<path class="z-hinten" fill="#665A50"/><path d="M3 -.9 L7.4 -.5 L7.2 1.1 L2.8 1.3 Z" fill="#7D6E60"/><ellipse cx="0" cy="0" rx="4.4" ry="2.2" fill="#A08D78"/><ellipse cx="-.6" cy=".7" rx="3.2" ry="1.3" fill="#CBB99E"/>'+
    '<path d="M-5.9 -2.6 L-5.3 -4 L-4.3 -3 Z M-2.1 -2.6 L-2.7 -4 L-3.7 -3 Z" fill="#8A7864"/><circle cx="-4" cy="-1" r="2.4" fill="#A08D78"/><ellipse cx="-4.9" cy="-1" rx="1.15" ry="1.35" fill="#E9DBC0"/><ellipse cx="-3.1" cy="-1" rx="1.15" ry="1.35" fill="#E9DBC0"/>'+
    '<g class="z-augen"><circle cx="-4.8" cy="-1.1" r=".68" fill="#FFC93C"/><circle cx="-3.2" cy="-1.1" r=".68" fill="#FFC93C"/><circle cx="-4.8" cy="-1.1" r=".32" fill="#1E2228"/><circle cx="-3.2" cy="-1.1" r=".32" fill="#1E2228"/></g><path d="M-4.25 -.5 L-3.75 -.5 L-4 .2 Z" fill="#D9973A"/>'+
    '<path class="z-vorn" fill="#8F7D6A"/><path class="z-saum" fill="#6F6258"/>';
  /* Eulenfluegel: breite, runde Schwinge. Der Schlag beginnt an der Schulter und laeuft verzoegert zur Spitze,
     dadurch biegt sich der Fluegel wie ein S. a = Winkel an jeder Stelle der Schwinge. */
  function wingPts(phi,k,side){
    var N=10, L=13.5*(1-.16*k*Math.max(0,-Math.sin(phi))), x=side*.3-.2, y=-.9, front=[], back=[], seam=[]; /* beim Hochziehen etwas eingezogen */
    for(var i=0;i<=N;i++){
      var u=i/N, a=(12*(1-k)+k*(8+(44+24*u)*Math.cos(phi-1.65*u)))*Math.PI/180;
      if(i){ x+=L/N*Math.cos(a)*(side>0?.5:.1); y-=L/N*(Math.sin(a)-side*.27*Math.cos(a)); /* schraeg gesehen: der nahe Fluegel kommt auf uns zu, der ferne geht weg */ }
      var c=u<.62?4.7+.5*Math.sin(u*4):5*Math.sqrt(Math.max(0,1-Math.pow((u-.62)/.385,2)));
      front.push([x-c*.45,y]); back.push([x+c*.55,y+c*.2]); seam.push([x+c*.2,y+c*.1]);
    }
    return {front:front,back:back,seam:seam};
  }
  function curve(A,B){ /* glatte, geschlossene Form aus zwei Kanten */
    var p=A.concat(B.slice().reverse()), d='M'+p[0][0].toFixed(2)+' '+p[0][1].toFixed(2);
    for(var i=1;i<p.length-1;i++) d+=' Q'+p[i][0].toFixed(2)+' '+p[i][1].toFixed(2)+' '+((p[i][0]+p[i+1][0])/2).toFixed(2)+' '+((p[i][1]+p[i+1][1])/2).toFixed(2);
    return d+' L'+p[p.length-1][0].toFixed(2)+' '+p[p.length-1][1].toFixed(2)+' Z';
  }
  /* vier ruhige Schlaege, dann gleiten */
  function owlPose(g,ms){
    var P=1050, C=P*4+1900, t=ms%C, k=t<P*4?Math.min(1,t/350,(P*4-t)/450):0; k=k*k*(3-2*k);
    var phi=t/P*2*Math.PI, v=wingPts(phi,k,1), h=wingPts(phi-.12,k,-1);
    g.querySelector('.z-vorn').setAttribute('d',curve(v.front,v.back)); g.querySelector('.z-saum').setAttribute('d',curve(v.seam,v.back)); g.querySelector('.z-hinten').setAttribute('d',curve(h.front,h.back));
    g.querySelector('.z-koerper').setAttribute('transform','translate(0 '+(-.8*k*Math.sin(phi)).toFixed(2)+')'); /* Abschlag hebt den Koerper */
  }
  var CSS='.z-rot{animation:zRot 1.3s linear infinite}.z-blitz{animation:zBlitz 1.3s linear infinite}'+
    '@keyframes zRot{0%,14%{opacity:1}18%,100%{opacity:0}}@keyframes zBlitz{0%,48%{opacity:0}50%,54%{opacity:1}56%,60%{opacity:0}62%,66%{opacity:1}68%,100%{opacity:0}}'+
    '.z-augen{transform-box:fill-box;transform-origin:center;animation:zAugen 4.1s linear infinite}@keyframes zAugen{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}';
  var nightT=[], flying={};
  function still(){ return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function isNight(){ return document.getElementById('stage').getAttribute('data-tageszeit')==='nacht'; }
  /* fliegt einmal durchs Fenster und raeumt sich danach selbst weg */
  function flyer(id,before,art,frames,ms,blur,pose,under){
    if(!svg||flying[id]||!isNight()) return;
    var host=group(id,before), g=document.createElementNS(NS,'g');
    g.innerHTML='<style>'+CSS+'</style><filter id="'+id+'-f" x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="'+blur+'"/></filter>'+(under||'')+'<g filter="url(#'+id+'-f)"><g class="z-koerper">'+art+'</g></g>'; host.appendChild(g);
    var a=g.animate(frames,{duration:ms,easing:'linear',fill:'both'});
    if(pose) (function f(){ if(!g.parentNode&&flying[id]!==a) return; pose(g,+a.currentTime||0); requestAnimationFrame(f); })(); /* haengt an der Uhr der Animation, pausiert also mit ihr */
    flying[id]=a; a.onfinish=a.oncancel=function(){ g.remove(); delete flying[id]; };
  }
  function plane(){ /* weit weg, waagerecht nach links, am Mond vorbei */
    flyer('z-flugzeug',svg.querySelector('#elphi').parentNode,PLANE,[{transform:'translate(280px,32.5px) scale(.62)'},{transform:'translate(90px,32.5px) scale(.62)'}],32000,.55,null,'<path d="M-5 0 Q-4.4 -.9 -3 -.9 L3.6 -.8 L5.4 -2.8 L6.2 -2.8 L5.4 0 Q4 .7 0 .7 L-3.6 .7 Q-4.8 .6 -5 0 Z" fill="#22315C"/>'); /* scharfer Rumpf darunter deckt die Sterne ab */
  }
  function owl(){ if(document.getElementById('stage').classList.contains('silvester')) return; /* bei Feuerwerk bleibt sie weg */ /* weit hinten, aber vor der Stadt, damit nichts durchscheint */
    var f=[]; for(var i=0;i<=24;i++){ var u=i/24; f.push({transform:'translate('+(286-206*u).toFixed(1)+'px,'+(44+2.5*Math.sin(u*8)-2*u).toFixed(1)+'px) scale(.72)'}); }
    flyer('z-eule',svg.querySelector('#z-lichter').nextElementSibling,OWL,f,21000,.42,owlPose);
  }
  function nightLife(){
    nightStop(); if(!svg||!isNight()||still()) return;
    function loop(fn,first,min,span){ nightT.push(setTimeout(function(){ if(!document.hidden) fn(); loop(fn,min+Math.random()*span,min,span); },first)); }
    loop(plane, forced?6000:9000, 45000,25000);
    loop(owl, forced?20000:50000, 150000,90000); /* selten: soll eine kleine Ueberraschung bleiben */
  }
  function nightStop(){ nightT.forEach(clearTimeout); nightT=[]; Object.keys(flying).forEach(function(k){ flying[k].cancel(); }); }

  /* ----- Zeitraffer: ein ganzer Hamburger Tag in wenigen Sekunden, mit echtem Sonnenstand -----
     Die vier Stimmungen werden einmal gemalt, uebereinander gelegt und dann stufenlos gemischt. Am Ende malt paint() wieder den echten Zustand. */
  var raffer=null, basis=null;
  function weich(u){ return u<=0?0:u>=1?1:u*u*(3-2*u); }
  function anteile(d){
    var s=sun(d), n=weich((-3-s.alt)/8), t=weich((s.alt-1)/6), rest=1-n-t;
    return {nacht:n, tag:t, morgen:s.ha<0?rest:0, abend:s.ha<0?0:rest, alt:s.alt, ha:s.ha};
  }
  /* Moewe von hinten: landet auf der Fensterbank und schaut zusammen mit dem Besucher dem Zeitraffer zu. Fusspunkt ist 0/0 */
  var MOEWE='<ellipse class="m-boden" cx=".6" cy=".9" rx="5.4" ry=".9" fill="#1B2A4A" opacity=".28"/><g class="m-fluegel"><path class="m-fl" fill="#B4BFCB"/><path class="m-sl" fill="#23272E"/><path class="m-fr" fill="#A9B5C2"/><path class="m-sr" fill="#23272E"/></g>'+
    '<path d="M-1.9 -1.6 V.1 M1.9 -1.6 V.1 M-3 .2 H-.9 M.9 .2 H3" stroke="#E9A530" stroke-width=".75" stroke-linecap="round" fill="none"/>'+
    '<path d="M0 -14.2 C4.6 -13.6 6.3 -9.4 5.6 -5.4 C5 -2.4 2.4 -1 0 -1 C-2.4 -1 -5 -2.4 -5.6 -5.4 C-6.3 -9.4 -4.6 -13.6 0 -14.2 Z" fill="#FFFFFF"/>'+
    '<g class="m-zu"><path d="M-3.3 -13 C-6.4 -11 -6.6 -6.4 -4.6 -3.4 C-3 -1.9 -.8 -.9 1.5 .9 C1 -2.6 .6 -8 -.3 -12.2 C-1.2 -13.4 -2.4 -13.5 -3.3 -13 Z" fill="#B4BFCB"/><path d="M3.3 -13 C6.4 -11 6.6 -6.4 4.6 -3.4 C3 -1.9 .8 -.9 -1.5 .9 C-1 -2.6 -.6 -8 .3 -12.2 C1.2 -13.4 2.4 -13.5 3.3 -13 Z" fill="#A6B2C0"/>'+
      '<path d="M-1.9 -1.9 C-.8 -1.1 .6 0 1.6 1.7 C.7 1.3 -.9 .4 -2.4 -1.2 Z M1.9 -1.9 C.8 -1.1 -.6 0 -1.6 1.7 C-.7 1.3 .9 .4 2.4 -1.2 Z" fill="#23272E"/><path d="M-4.9 -9.4 Q-3.6 -6 -1.2 -4 M-5.1 -6.8 Q-3.8 -4.4 -1.4 -2.9 M4.9 -9.4 Q3.6 -6 1.2 -4 M5.1 -6.8 Q3.8 -4.4 1.4 -2.9" stroke="#8794A3" stroke-width=".35" stroke-linecap="round" fill="none"/><path d="M-3 -12.6 Q0 -10.9 3 -12.6 Q1.6 -13.9 0 -14 Q-1.6 -13.9 -3 -12.6 Z" fill="#FFFFFF"/></g>'+
    '<g class="m-kopf"><g class="m-schnabel"><path d="M2.6 -17.2 L7 -16.7 Q7.7 -16.3 7 -15.7 L2.8 -15.3 Z" fill="#F2BE2C"/><path d="M5.6 -16 L6.8 -15.9 L6.4 -15.5 L5.5 -15.5 Z" fill="#D6453C"/></g><path d="M0 -20.2 C2.6 -20.2 3.9 -18.4 3.8 -16.3 C3.8 -14.4 3.3 -13.2 2.9 -12.2 H-2.9 C-3.3 -13.2 -3.8 -14.4 -3.8 -16.3 C-3.9 -18.4 -2.6 -20.2 0 -20.2 Z" fill="#FFFFFF"/><path d="M-3.7 -15.4 C-3.4 -13.9 -3.2 -13 -2.9 -12.2 H2.9 C1 -12.9 -2.4 -13.4 -3.7 -15.4 Z" fill="#D5DDE6"/><g class="m-auge"><circle cx="2.7" cy="-17.3" r=".62" fill="#23272E"/><circle cx="2.86" cy="-17.5" r=".18" fill="#FFFFFF"/></g></g>';
  function moeweBauen(){
    var vor=svg.querySelector('#gull-f1').parentNode.parentNode, host=document.createElementNS(NS,'g'); host.setAttribute('id','z-moewe'); host.setAttribute('clip-path','url(#panes)');
    host.innerHTML='<g class="m">'+MOEWE+'</g>'; vor.parentNode.insertBefore(host,vor.nextSibling); tint(host,null);
    var g=host.firstChild, q=function(c){ return g.querySelector(c); }, kopf=q('.m-kopf'), sn=q('.m-schnabel'), au=q('.m-auge'), zu=q('.m-zu'), fl=q('.m-fluegel'), bo=q('.m-boden'), P=['.m-fl','.m-fr','.m-sl','.m-sr'].map(q), blick=0, tV=0, xV=284, yV=71, wx=0, wy=0;
    host.style.display='none';
    function fluegel(a){ /* a -1 unten .. 1 oben */ [-1,1].forEach(function(k,i){ var x=k*15, y=-10-9*a, mx=k*8.5, my=-12.5-6*a;
      P[i].setAttribute('d','M'+k*2+' -13 Q'+mx+' '+(my-1.4).toFixed(2)+' '+x+' '+y.toFixed(2)+' Q'+k*9.5+' '+(my+4.6).toFixed(2)+' '+k*2.4+' -6 Z');
      P[i+2].setAttribute('d','M'+x+' '+y.toFixed(2)+' Q'+k*13+' '+(y+.2*(my-y)-.7).toFixed(2)+' '+k*11.6+' '+(y+.42*(my-y)-.3).toFixed(2)+' L'+k*11.4+' '+(y+.42*(my-y)+2.6).toFixed(2)+' Z'); }); }
    return {host:host, weg:function(){ host.remove(); [fl,g].forEach(function(e){ if(e.__wG) e.__wG.parentNode.parentNode.remove(); }); }, stell:function(t,ms,ziel){
      /* ankommen 250-1050 ms, zuschauen, abfliegen in der letzten Sekunde */
      var an=weich((t-250)/800), ab=Math.max(0,(t-(ms-1150))/950), fliegt=an<1||ab>0; host.style.display=t<250||ab>=1?'none':'';
      var x=222+(1-an)*62-ab*ab*150, y=103-(1-an)*34-ab*(2-ab)*58+Math.sin(Math.PI*an)*-3, huepf=an>=1&&ab<=0?Math.max(0,1-(t-1050)/260)*-.9*Math.sin((t-1050)/42):0;
      zu.style.display=fliegt?'none':''; bo.style.display=fliegt?'none':''; fl.style.display=fliegt?'':'none'; if(fliegt) fluegel(Math.sin(t/58));
      g.setAttribute('transform','translate('+x.toFixed(2)+' '+(y+huepf).toFixed(2)+') rotate('+(fliegt?(ab>0?-14*Math.min(1,ab*3):-10*(1-an)):0).toFixed(1)+') scale(1.12)');
      blick+=((fliegt?-.9:ziel)-blick)*.14; var h=blick, b=Math.abs(h), k=h<0?-1:1;
      kopf.setAttribute('transform','translate('+(h*.9).toFixed(2)+' 0) rotate('+(h*5).toFixed(1)+' 0 -13) translate(0 0) scale('+k+' 1)'); sn.setAttribute('transform','translate('+(-4.4*(1-b)).toFixed(2)+' 0)'); sn.style.display=b<.12?'none':''; au.setAttribute('transform','translate('+(1.6*(1-Math.min(1,b*1.25))).toFixed(2)+' 0)'); au.style.display=b<.42||t%2300>2210?'none':'';
      var dt=Math.max(8,t-tV), vx=Math.abs(x-xV)/dt*16.7, vy=Math.abs(y-yV)/dt*16.7; tV=t; xV=x; yV=y; wx+=((fliegt?Math.min(ab>0?2:1.3,vx*.6):0)-wx)*.35; wy+=((fliegt?Math.min(ab>0?1:.7,vy*.6):0)-wy)*.35;
      if(window.__wisch){ window.__wisch(fl,0,fliegt?.6:0,[-22,-34,44,40]); window.__wisch(g,wx,wy,[-30,-42,60,56]); }
    }};
  }
  /* Der Zeitraffer zeigt einen typischen Tag (20. Maerz: hell etwa von 6:30 bis 18:30), damit Uhrzeit und Licht fuer jeden zusammenpassen */
  function typisch(min){ return new Date(Date.UTC(2027,2,20,0,Math.round(min)-60)); }
  function zeitraffer(ms,fertig){
    if(!svg||raffer) return false;
    basis=null;
    var stage=document.getElementById('stage'), START=now(), art0=moodAt(START), A=['tag','morgen','abend','nacht'], EB=['z-himmel','z-lichter','z-terrarium','z-raum','z-rahmen'], bild={}, ebenen=[], q=function(x){ return svg.querySelector(x); };
    var glow=q('#tube-glow'), spalt=q('rect[x="92"][y="14"]'), him=q('#sky'), tagSky, i;
    A.forEach(function(m){ paint(sample(m)); bild[m]=EB.map(function(id){ return q('#'+id).innerHTML.replace(/(<g class="z-neon">).*?<\/g>/,'$1</g>'); }); });
    tagSky=[].map.call((function(){ var e=document.createElementNS(NS,'g'); e.innerHTML=him.__day; return e.querySelectorAll('stop'); })(),function(e){ return [+e.getAttribute('offset'),e.getAttribute('stop-color')]; });
    /* gleiche Namen in den vier Bildern auseinanderhalten */
    function eigen(h,m){ var ids={}; h.replace(/ id="([\w-]+)"/g,function(a,b){ if(b!=='zLampe') ids[b]=1; }); Object.keys(ids).forEach(function(b){ h=h.split('id="'+b+'"').join('id="'+b+'-'+m+'"').split('url(#'+b+')').join('url(#'+b+'-'+m+')'); }); return h; }
    EB.forEach(function(id,k){
      var g=q('#'+id); g.innerHTML='';
      A.forEach(function(m){
        var h=bild[m][k]; if(!h||(k===0&&m!=='nacht')||(k===4&&(m==='morgen'||m==='abend'))) return;
        var e=document.createElementNS(NS,'g'); e.innerHTML=eigen(h,m); neonRein(e); g.appendChild(e); if(k===2&&art0!=='nacht'){ var sch=e.querySelector('.z-schimmer'); if(sch) sch.remove(); } /* das Nashorn legt sich in der kurzen Nacht nicht hin */ ebenen.push([e,m,k===4&&m==='tag',-1]);
      });
    });
    /* Sonne: zieht einmal durchs Fenster, hinter der Stadt */
    var so=document.createElementNS(NS,'g'); so.innerHTML='<defs><radialGradient id="zSonneR"><stop offset="0" stop-color="#FFD08A" stop-opacity=".9"/><stop offset="1" stop-color="#FFD08A" stop-opacity="0"/></radialGradient></defs><circle r="34" fill="url(#zSonneR)"/><circle r="7.4" fill="#FFF3CF"/>'; q('#z-himmel').appendChild(so);
    var skyG=q('rect[fill="url(#sky)"]').parentNode, stadt=q('#z-himmel-stadt'), c=skyG.cloneNode(true);
    [].slice.call(c.children).forEach(function(e){ if(e.getAttribute('fill')==='url(#sky)') e.remove(); }); stadt.innerHTML=''; stadt.appendChild(c);
    var moewe=moeweBauen(), scharf=['viewBlur','elphiBlur','bkBlur'].map(function(id){ var b=svg.querySelector('#'+id+' feGaussianBlur'); if(!b.__std) b.__std=+b.getAttribute('stdDeviation'); return b; }), schaerfe=-1;
    /* alle Farben, die sich mit dem Licht aendern, einmal ausrechnen */
    var F=[], mond=q('#z-himmel .z-mond'), sterne=mond.parentNode, dunkel=mond.querySelector('circle[r="6"]'), blickX=0, hinten=q('#stageBg')||document.getElementById('stageBg'), SCHIFFE=['elbe-ship','elbe-ship2','elbe-cs1','elbe-bk'].map(function(id){ return q('#'+id); }), schein=q('#uhr-schein'), schiffT=0;
    var min0=clock(START).h*60+clock(START).m;
    function sammeln(root,ship,nah){ if(!root) return; [root].concat([].slice.call(root.querySelectorAll('*'))).forEach(function(e){ ['fill','stroke'].forEach(function(k){ var o=e.getAttribute('data-tag-'+k); if(!o) return;
      F.push([e,k,A.map(function(m){ var M=MOODS[m], v=!M?o:ship&&M.lit>.5&&WINDOWS[o.toUpperCase()]?'#FFDD8E':null; if(v) return hex(v); var a=hex(o); return a.map(function(x,j){ var y=Math.min(255,x*M.mul[j]+M.add[j]); return nah?y+(x-y)*nah:y; }); }),'']); }); }); }
    sammeln(skyG); sammeln(q('#elphi')); sammeln(stadt);
    Object.keys(SHIPLIGHT).forEach(function(id){ sammeln(q('#'+id),true); }); sammeln(q('#e-schiff'),true); sammeln(moewe.host,false,.42); /* sie sitzt im Licht des Zimmers */
    var licht=[].slice.call(svg.querySelectorAll('.z-licht')), glas=[].slice.call(svg.querySelectorAll('#elphiGlass stop'));
    function stop(L,o){ for(var j=1;j<L.length;j++) if(o<=L[j][0]){ var a=L[j-1], b=L[j], u=b[0]===a[0]?1:Math.max(0,(o-a[0])/(b[0]-a[0])), x=hex(a[1]), y=hex(b[1]); return x.map(function(v,n){ return v+(y[n]-v)*u; }); } return hex(L[L.length-1][1]); }
    var OFF=[0,.15,.3,.4,.5,.6,.68,1], himmel=OFF.map(function(o){ return A.map(function(m){ return stop(MOODS[m]?MOODS[m].sky:tagSky,o); }); });
    him.innerHTML=OFF.map(function(o){ return '<stop offset="'+o+'"/>'; }).join(''); var hs=[].slice.call(him.children);
    var glasF=glas.map(function(e,j){ return A.map(function(m){ return hex(MOODS[m]?MOODS[m].glass[j]:e.__day); }); });
    function misch(L,w){ var o=[0,0,0]; for(var a=0;a<4;a++) if(w[a]) for(var b=0;b<3;b++) o[b]+=L[a][b]*w[a]; return 'rgb('+Math.round(o[0])+','+Math.round(o[1])+','+Math.round(o[2])+')'; }

    /* Tempo: Morgen und Abend bekommen mehr Zeit, als sie wirklich dauern, sonst waeren sie sofort vorbei */
    var N=480, WANN=[0], teil=[], zahl={}, SOLL={nacht:.27,tag:.27,morgen:.23,abend:.23};
    for(i=0;i<N;i++){ var w0=anteile(typisch(min0+(i+.5)*1440/N)), t0=w0.nacht>.9?'nacht':w0.tag>.9?'tag':w0.ha<0?'morgen':'abend'; teil.push(t0); zahl[t0]=(zahl[t0]||0)+1; }
    var roh=teil.map(function(t){ return SOLL[t]/zahl[t]; });
    for(i=0;i<N;i++){ var su=0; for(var k2=-9;k2<=9;k2++) su+=roh[(i+k2+N)%N]; WANN.push(WANN[i]+su/19); }
    function simZeit(u){ var z=u*WANN[N], a=0, b=N; while(b-a>1){ var mi=(a+b)>>1; if(WANN[mi]<=z) a=mi; else b=mi; } return (a+(z-WANN[a])/(WANN[a+1]-WANN[a]))/N; }

    var uhrG=q('#wanduhr'), urkG=q('#urkunde'), terrG=q('#terrarium'), schrG=q('#sideboard'), regG=q('#regal'), logoG=q('#logo-rahmen'), mitL=[].slice.call(svg.querySelectorAll('.z-li')), mitR=[].slice.call(svg.querySelectorAll('.z-re')), lochH=q('.z-hinten-l'), lochN=lochH&&lochH.closest('#z-raum > g').querySelector('.z-loch'), hU=q('#uhr-h'), mU=q('#uhr-m'), tA=performance.now(), bildNr=0, letzte=min0;
    basis=art0;
    raffer={ende:function(){ raffer=null; stage.classList.remove('raffer'); kamera(0,0,true); moewe.weg(); scharf.forEach(function(b){ b.setAttribute('stdDeviation',b.__std); }); SCHIFFE.forEach(function(e){ e.getAnimations&&e.getAnimations().forEach(function(a){ a.playbackRate=1; }); }); if(schein) schein.style.opacity=''; ebenen.forEach(function(e){ e[0].remove(); }); ['z-flugzeug','z-eule'].forEach(function(id){ var e=q('#'+id); if(e) e.style.opacity=''; });
      if(glow) glow.style.opacity=''; so.remove(); if(window.__wisch) window.__wisch(mU,0,0); refresh(); licht.forEach(function(e){ e.style.opacity=''; }); if(fertig) fertig(); }};
    stage.classList.add('raffer');
    /* Kamera: faehrt auf Fenster und Uhr zu, Julia gleitet dabei aus dem Bild */
    function kamera(e,v,schluss){
      if(schluss&&hinten.style.transform){ hinten.style.transition='transform .3s ease-out'; setTimeout(function(){ hinten.style.transition=''; },340); }
      var S=1+.45*e; hinten.style.transformOrigin='0 0'; hinten.style.transform=schluss?'':'translate('+(-50.5*1.45*e).toFixed(2)+'px,'+(-9.4*1.45*e).toFixed(2)+'px) scale('+S.toFixed(4)+')';
      /* Was naeher steht, zieht schneller vorbei: rechts gleiten Uhr, Urkunde, Terrarium und Schrank gemeinsam hinaus, links Logo und Regal. Am Ende ist nur das ganze Fenster da */
      var r=54*e, l=-42*e, tr=function(x,y){ return 'translate('+x.toFixed(2)+' '+(y||0)+')'; };
      uhrG.setAttribute('transform',tr(308+r,25)); urkG.setAttribute('transform',tr(16+r));
      [terrG,schrG,regG,logoG].forEach(function(g,i){ if(schluss) g.removeAttribute('transform'); else g.setAttribute('transform',tr(i<2?r:l)); });
      if(!schluss){ mitR.forEach(function(g){ g.setAttribute('transform',tr(r)); }); mitL.forEach(function(g){ g.setAttribute('transform',tr(l)); }); if(lochN){ lochN.setAttribute('d',RAUM+loch(l,r)); lochH.setAttribute('d',HINTEN+loch(l,r)); } }
      if(window.__juliaKamera) window.__juliaKamera(schluss?null:e,v);
    }
    function malen(u,ganz){
      var sim=simZeit(u), w=anteile(typisch(min0+sim*1440)), rand=Math.min(weich(u/.12),weich((1-u)/.12));
      var W=A.map(function(m){ return w[m]*rand+(m===art0?1-rand:0); }), n=W[3], art=A[W.indexOf(Math.max.apply(0,W))];
      if(stage.getAttribute('data-tageszeit')!==art) stage.setAttribute('data-tageszeit',art);
      ebenen.forEach(function(e){ var o=e[2]?1:e[0]===sterne?1:W[A.indexOf(e[1])]; if(Math.abs(o-e[3])<.004) return; e[3]=o; e[0].style.display=o<.004?'none':''; e[0].setAttribute('opacity',o.toFixed(3)); });
      licht.forEach(function(e){ e.style.opacity=(W[2]+n).toFixed(2); });
      so.setAttribute('transform','translate('+(185+Math.max(-1.25,Math.min(1.25,w.ha/92))*76).toFixed(1)+' '+(75-w.alt*1.28).toFixed(1)+')'); so.setAttribute('opacity',(weich((w.alt+7)/6)*(1-.35*W[0])*rand).toFixed(3));
      /* Der Mond steht der Sonne gegenueber: geht sie unter, geht er auf. Die Sterne ziehen langsam mit */
      var hm=w.ha>0?w.ha-180:w.ha+180, mx=185+Math.max(-1.25,Math.min(1.25,hm/92))*76, my=75+w.alt*1.28, r1=art0==='nacht'?rand:1;
      mond.setAttribute('transform','translate('+((mx-250)*r1).toFixed(2)+' '+((my-35)*r1).toFixed(2)+')'); dunkel.setAttribute('opacity',n.toFixed(2)); blickX=Math.max(-1,Math.min(1,((n>.5?mx:185+w.ha/92*76)-222)/48)); mond.setAttribute('opacity',(1-(1-weich((-w.alt+6)/9))*r1).toFixed(3));
      sternDreh(hm/92*4*r1);
      ['z-flugzeug','z-eule'].forEach(function(id){ var e=q('#'+id); if(e) e.style.opacity=n.toFixed(2); });
      if(glow){ var auf=W[0]>.5; if(auf) glow.removeAttribute('clip-path'); else glow.setAttribute('clip-path','url(#zLampe)'); glow.style.opacity=Math.min(1,Math.abs(2*W[0]-1)*1.4).toFixed(2); }
      if(bildNr++%(window.__spar?4:2)===0||u>=1){ /* Farben reichen mit halber Bildrate */
        hs.forEach(function(e,j){ e.setAttribute('stop-color',misch(himmel[j],W)); }); glas.forEach(function(e,j){ e.setAttribute('stop-color',misch(glasF[j],W)); });
        F.forEach(function(f){ var v=misch(f[2],W); if(v!==f[3]){ f[3]=v; f[0].setAttribute(f[1],v); } });
        if(spalt) spalt.setAttribute('fill',misch([[243,246,250],[243,246,250],[243,246,250],[195,205,219]],W));
      }
      var min=min0+sim*1440; if(window.JuliaFeste&&letzte<1425&&min>=1425&&u<.95) window.JuliaFeste.raffer(); hU.setAttribute('transform','rotate('+(min/2%360).toFixed(2)+')'); mU.setAttribute('transform','rotate('+(min*6%360).toFixed(2)+')');
      if(window.__wisch){ var b=Math.min(.6,Math.abs(min-letzte)*.02); window.__wisch(mU,b,b,[-16,-16,32,32]); } letzte=min;
    }
    /* Sterne in eine eigene Gruppe, damit der Mond schon aufgehen kann, bevor es ganz dunkel ist */
    var stG=document.createElementNS(NS,'g'); [].slice.call(sterne.children).forEach(function(e){ if(e!==mond&&e.tagName!=='defs') stG.appendChild(e); }); sterne.insertBefore(stG,mond); ebenen.push([stG,'nacht',false,-1]);
    function sternDreh(g){ stG.setAttribute('transform','rotate('+g.toFixed(2)+' 185 150)'); }
    if(window.__schiffeRaffer) window.__schiffeRaffer();
    malen(0);
    (function f(){ if(!raffer) return; var t=performance.now()-tA; if(t>=ms){ raffer.ende(); return; }
      var rein=weich(t/950), raus=weich((t-(ms-950))/950), e=rein-raus, v=Math.sin(Math.PI*(t<950?t/950:t>ms-950?(t-ms+950)/950:0));
      kamera(e,v); malen(Math.max(0,Math.min(1,(t-250)/(ms-600))));
      /* Scharfstellen: je naeher die Kamera, desto klarer der Hafen */
      if(!window.__spar&&(Math.abs(e-schaerfe)>.03||e===1&&schaerfe!==1)){ schaerfe=e; scharf.forEach(function(b){ b.setAttribute('stdDeviation',(b.__std*(1-.72*e)).toFixed(2)); }); }
      moewe.stell(t,ms,blickX);
      if(schein) schein.style.opacity=Math.max(e,W0()).toFixed(2);
      if(t-schiffT>90){ schiffT=t; var tempo=1+8*Math.min(1,e*1.2); SCHIFFE.forEach(function(x){ x.getAnimations&&x.getAnimations().forEach(function(a){ a.playbackRate=tempo; }); }); }
      requestAnimationFrame(f); })();
    function W0(){ return stage.getAttribute('data-tageszeit')==='nacht'?1:0; }
    return true;
  }

  var gestellt=null; /* nur zum Testen: eine andere Uhrzeit */
  function now(){ return gestellt?gestellt():forced?sample(forced):new Date(); }
  function refresh(){ if(!svg) return; if(raffer){ raffer.ende(); return; } var d=now(); paint(d); hands(d); }

  window.JuliaZeit={
    /* nach dem Laden des Buero-Hintergrunds */
    init:function(el){ svg=el; if(!svg||!svg.querySelector('#elphi')){ svg=null; return; } buildClock(); refresh(); },
    /* bei jedem Oeffnen des Chats */
    open:function(){ refresh(); nightLife(); clearInterval(tickT); tickT=setInterval(function(){ if(svg&&!raffer&&!document.hidden) hands(now()); },5000); },
    close:function(){ if(raffer) raffer.ende(); clearInterval(tickT); nightStop(); },
    /* nur zum Testen: 'nacht' | 'morgen' | 'tag' | 'abend' | null (Echtzeit) */
    test:function(m){ gestellt=null; forced=MOODS[m]||m==='tag'?m:null; refresh(); },
    stelle:function(f){ gestellt=f; refresh(); },
    faerben:function(e){ tint(e,MOODS[moodAt(now())]||null,true); }, zeiger:function(){ hands(now()); }, zeitraffer:zeitraffer, stopp:function(){ if(raffer) raffer.ende(); }, laeuft:function(){ return !!raffer; }, basis:function(){ return basis; },
    moodAt:moodAt, clock:clock, sun:sun, moonPhase:moonPhase
  };
})();
