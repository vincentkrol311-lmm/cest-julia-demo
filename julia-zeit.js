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
    return '<circle cx="250" cy="35" r="19" fill="url(#zMoon)"/><circle cx="250" cy="35" r="6" fill="#33446E"/>'+
      '<path d="M250 29 A6 6 0 0 '+limb+' 250 41 A'+rx+' 6 0 0 '+term+' 250 29 Z" fill="#FFF6DA"/>';
  }
  var STARS=[[101,25,.5],[109,38,.35],[121,23,.4],[134,31,.55],[146,24,.35],[157,40,.45],[169,27,.5],[178,36,.35],[193,25,.45],[204,37,.35],[214,24,.55],[227,33,.4],[236,23,.35],[266,24,.5],[270,46,.35],[116,48,.3],[165,50,.3],[198,50,.35]];
  /* Lichter der Stadt: x, y, Farbe (w warm, k kuehl, r rot) */
  var CITY=[[102,73,'w'],[106,76,'w'],[111,72,'k'],[152,76,'w'],[157,77.4,'w'],[163,75.6,'k'],[169,77.2,'w'],[176,76,'w'],[182,77.4,'w'],[192,77,'w'],[199,76.4,'k'],
    [209,71,'w'],[209,75.4,'w'],[214,73,'w'],[219,70.4,'w'],[219,76,'k'],[225,73,'w'],[230,75.6,'w'],[230,69.6,'w'],[236,72,'w'],[241,75,'w'],[245,71.4,'k'],
    [254,75.4,'w'],[258,58.6,'r'],[262,76.4,'w'],[268,64.4,'r'],[270,75,'w']];
  var COL={w:'#FFD57E',k:'#DDEBFF',r:'#FF6A5C'};
  function city(l){
    var s='';
    CITY.forEach(function(c,i){
      if(l<.6&&i%3) return;
      var f=COL[c[2]];
      s+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="2" fill="'+f+'" opacity="'+(.22*l).toFixed(2)+'"/><rect x="'+(c[0]-.6)+'" y="'+(c[1]-.6)+'" width="1.2" height="1.2" rx=".3" fill="'+f+'" opacity="'+l+'"/>';
      if(c[2]!=='r') s+='<rect x="'+(c[0]-.7)+'" y="82" width="1.4" height="'+(6+i%4*3)+'" rx=".7" fill="'+f+'" opacity="'+(.2*l).toFixed(2)+'"/>';
    });
    return s;
  }
  /* Elbphilharmonie: Fenster in Glaswelle und Backsteinsockel, plus Spiegelung im Wasser */
  function elphi(l){
    var s='';
    [[112,60],[116,57],[116,62],[120,55.5],[120,60],[124,61],[128,56.5],[128,61.5],[132,59.5],[136,61.5],[140,60],[144,62]].forEach(function(p,i){
      if(l<.6&&i%2) return;
      s+='<rect x="'+p[0]+'" y="'+p[1]+'" width="2.2" height="1.3" rx=".3" fill="#FFE2A0" opacity="'+(.95*l).toFixed(2)+'"/>'; });
    [[113,68],[118,72],[124,68],[129,72],[134,68]].forEach(function(p){ s+='<rect x="'+p[0]+'" y="'+p[1]+'" width="1.3" height="1.3" fill="#FFC979" opacity="'+(.8*l).toFixed(2)+'"/>'; });
    s+='<rect x="110" y="64.3" width="40" height="1" fill="#FFE9B8" opacity="'+(.75*l).toFixed(2)+'"/>';
    s+='<rect x="112" y="82" width="36" height="12" rx="3" fill="#FFCB78" opacity="'+(.13*l).toFixed(2)+'"/>';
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
      STARS.map(function(s){ return '<circle cx="'+s[0]+'" cy="'+s[1]+'" r="'+s[2]+'" fill="#FFFFFF" opacity=".85"/>'; }).join('')+moon(d);
    var skyRect=skyG.firstElementChild, hz=svg.querySelector('#z-himmel');
    if(!hz){ hz=document.createElementNS(NS,'g'); hz.setAttribute('id','z-himmel'); hz.setAttribute('clip-path','url(#panes)'); elG.parentNode.insertBefore(hz,elG); }
    hz.innerHTML=h;
    var hide=svg.querySelector('#z-himmel-stadt'); /* Stadtsilhouette und Wasser liegen vor der tiefen Sonne */
    if(!hide){ hide=document.createElementNS(NS,'g'); hide.setAttribute('id','z-himmel-stadt'); hide.setAttribute('clip-path','url(#panes)'); elG.parentNode.insertBefore(hide,elG); }
    hide.innerHTML='';
    if(M&&M.sun){
      var c=skyG.cloneNode(true); [].slice.call(c.children).forEach(function(e){ if(e.getAttribute('fill')==='url(#sky)') e.remove(); });
      hide.appendChild(c);
      var gl=document.createElementNS(NS,'g');
      gl.innerHTML=[0,1,2,3,4].map(function(i){ var w=13-i*1.6+(i%2)*3; return '<rect x="'+(M.sun.x-w/2)+'" y="'+(82+i*4)+'" width="'+w+'" height="1.5" rx=".7" fill="'+M.sun.c+'" opacity="'+(.75-i*.12)+'"/>'; }).join('');
      hide.appendChild(gl);
    }
    var li=group('z-lichter',elG.nextElementSibling);
    li.innerHTML=M?city(M.lit)+elphi(M.lit):'';

    /* Der Lampenschein soll nicht auf der dunklen Scheibe liegen */
    var glow=svg.querySelector('#tube-glow');
    if(glow){ if(M) glow.setAttribute('clip-path','url(#zLampe)'); else glow.removeAttribute('clip-path'); }

    /* Buero: nur ein leichter Schleier, unter der Deckenlampe bleibt es hell; das Terrarium leuchtet davor */
    var r=svg.querySelector('#z-raum'), terr=svg.querySelector('#terrarium');
    if(!r){ r=document.createElementNS(NS,'g'); r.setAttribute('id','z-raum'); r.setAttribute('pointer-events','none'); terr.parentNode.insertBefore(r,terr); }
    r.innerHTML=M?'<defs><clipPath id="zLampe"><rect x="90" y="-10" width="190" height="26"/></clipPath><radialGradient id="zRaum" cx="185" cy="8" r="235" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="'+M.room+'" stop-opacity="0"/><stop offset=".45" stop-color="'+M.room+'" stop-opacity="'+M.roomMid+'"/><stop offset="1" stop-color="'+M.room+'" stop-opacity="'+M.roomEnd+'"/></radialGradient></defs>'+
      '<path fill-rule="evenodd" fill="url(#zRaum)" d="M0 0 H390 V168 H0 Z M96 18 V108 H184 V18 Z M188 18 V108 H274 V18 Z"/>':'';
  }

  /* ----- Wanduhr zwischen Fenster und Urkunde ----- */
  function buildClock(){
    var g=document.createElementNS(NS,'g'); g.setAttribute('id','wanduhr'); g.setAttribute('transform','translate(297 28)');
    var t=''; for(var i=0;i<12;i++){ var q=i%3===0; t+='<line x1="0" y1="-9.6" x2="0" y2="'+(q?-7.4:-8.5)+'" stroke="#3B4E66" stroke-width="'+(q?1:.6)+'" transform="rotate('+i*30+')"/>'; }
    g.innerHTML='<circle cx=".8" cy="1.4" r="12.6" fill="#9FB0C4" opacity=".4"/><circle r="12.6" fill="#1E3A6E"/><circle r="10.9" fill="#FDFEFF"/>'+t+
      '<line id="uhr-h" x1="0" y1="1.4" x2="0" y2="-5.4" stroke="#1B2A4A" stroke-width="1.7" stroke-linecap="round"/>'+
      '<line id="uhr-m" x1="0" y1="1.8" x2="0" y2="-8.2" stroke="#1B2A4A" stroke-width="1.1" stroke-linecap="round"/><circle r="1.3" fill="#E85D04"/>'+
      '<rect x="-14" y="15.4" width="28" height="7" rx="1" fill="#FBFCFD" stroke="#C9D3DF" stroke-width=".7"/>'+
      '<text x="0" y="20.5" font-family="Arial,Helvetica,sans-serif" font-size="4.4" font-weight="800" text-anchor="middle" fill="#3B4E66" textLength="23" lengthAdjust="spacingAndGlyphs">HAMBURG</text>';
    var u=svg.querySelector('#urkunde'); u.parentNode.insertBefore(g,u);
  }
  function hands(d){
    var c=clock(d);
    svg.querySelector('#uhr-h').setAttribute('transform','rotate('+((c.h%12)*30+c.m/2)+')');
    svg.querySelector('#uhr-m').setAttribute('transform','rotate('+c.m*6+')');
  }
  function now(){ return forced?sample(forced):new Date(); }
  function refresh(){ if(!svg) return; var d=now(); paint(d); hands(d); }

  window.JuliaZeit={
    /* nach dem Laden des Buero-Hintergrunds */
    init:function(el){ svg=el; if(!svg||!svg.querySelector('#elphi')){ svg=null; return; } buildClock(); refresh(); },
    /* bei jedem Oeffnen des Chats */
    open:function(){ refresh(); clearInterval(tickT); tickT=setInterval(function(){ if(svg&&!document.hidden) hands(now()); },5000); },
    close:function(){ clearInterval(tickT); },
    /* nur zum Testen: 'nacht' | 'morgen' | 'tag' | 'abend' | null (Echtzeit) */
    test:function(m){ forced=MOODS[m]||m==='tag'?m:null; refresh(); },
    moodAt:moodAt, clock:clock, sun:sun, moonPhase:moonPhase
  };
})();
