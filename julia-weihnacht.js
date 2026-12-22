/* Weihnachtsdeko im Buero: vom 1. Advent bis zum 6. Januar (Hamburger Datum), sonst unsichtbar.
   Tannengirlande mit Lichtern am Fenster, leuchtender Stern, laengliches Adventsgesteck (jede Woche eine Kerze mehr), Muetze fuer den Kaktus, Tannenbaum auf der Hafenfaehre.
   Alles gezeichnet, keine Bilder. Tippflaechen bleiben frei. */
(function(){
  var NS='http://www.w3.org/2000/svg', svg=null, stage=null, teile=[], probe=null;
  function heute(){ var o={}; new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).forEach(function(p){ o[p.type]=+p.value; }); return Date.UTC(o.year,o.month-1,o.day); }
  var TAG=864e5;
  function advent1(j){ var w=new Date(Date.UTC(j,11,24)); return Date.UTC(j,11,24)-w.getUTCDay()*TAG-21*TAG; } /* 4. Advent ist der letzte Sonntag bis zum 24.12. */
  /* 0 = keine Weihnachtszeit, sonst Zahl der brennenden Kerzen */
  function kerzen(t){
    var j=new Date(t).getUTCFullYear(), a=advent1(j);
    if(t<=Date.UTC(j,0,6)) return 4;
    return t<a?0:Math.min(4,1+Math.floor((t-a)/(7*TAG)));
  }
  function el(html,vor,eltern){ var g=document.createElementNS(NS,'g'); g.setAttribute('class','wn'); g.setAttribute('pointer-events','none'); g.innerHTML=html; (eltern||vor.parentNode).insertBefore(g,vor||null); teile.push(g); return g; }
  /* gleichmaessiger Zufall, damit die Girlande immer gleich aussieht */
  var saat=7; function zufall(){ saat=(saat*16807)%2147483647; return saat/2147483647; }

  function girlande(){
    var P=[], i, u;
    for(i=0;i<=14;i++){ u=i/14; P.push([91.5-1.6*Math.sin(u*3),40-24.5*u]); }
    [[91.5,185],[185,278.5]].forEach(function(s){ for(i=1;i<=46;i++){ u=i/46; P.push([s[0]+(s[1]-s[0])*u,15.5+7.4*4*u*(1-u)]); } });
    for(i=1;i<=14;i++){ u=i/14; P.push([278.5+1.6*Math.sin((1-u)*3),15.5+24.5*u]); }
    var dunkel='', mittel='', hell='', kerne=['','',''], hof=['','',''], kugeln='', n=0;
    P.forEach(function(p,k){
      var q=P[Math.min(P.length-1,k+1)], o=P[Math.max(0,k-1)], a=Math.atan2(q[1]-o[1],q[0]-o[0]), duenn=Math.min(1,(Math.min(k,P.length-1-k)+3)/9);
      for(var m=0;m<9;m++){
        var b=a+(m%2?1:-1)*(.5+zufall()*.95), l=(2.1+zufall()*1.7)*duenn, x=p[0]+(zufall()-.5)*1.8, y=p[1]+(zufall()-.5)*1.5, z='M'+x.toFixed(1)+' '+y.toFixed(1)+'l'+(Math.cos(b)*l).toFixed(1)+' '+(Math.sin(b)*l).toFixed(1);
        if(m<3) dunkel+=z; else if(m<7) mittel+=z; else hell+=z;
      }
    });
    /* Schmuck wie von Hand gehaengt: feste Abstaende entlang der Girlande, links und rechts gespiegelt, um jede Schleife bleibt Platz */
    var weg=[0]; for(i=1;i<P.length;i++) weg.push(weg[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
    function bei(s){ for(var j=1;j<weg.length-1&&weg[j]<s;j++); var t=(s-weg[j-1])/(weg[j]-weg[j-1]); return [P[j-1][0]+(P[j][0]-P[j-1][0])*t,P[j-1][1]+(P[j][1]-P[j-1][1])*t]; }
    var ecke=weg[14], ganz=weg[weg.length-1], mitte=ganz/2, schmuck=[[ecke-9.6,'l'],[ecke-14.2,'k'],[ecke-22.6,'l']], von=ecke+10, bis=mitte-10;
    for(i=0;i<11;i++) schmuck.push([von+(bis-von)*i/10,i%4===1?'k':'l']);
    schmuck.forEach(function(q,k){ [q[0],ganz-q[0]].forEach(function(s,m){
      var p=bei(s), x=p[0].toFixed(1), y=p[1];
      if(q[1]==='l'){ var c=n++%3; kerne[c]+='<circle cx="'+x+'" cy="'+y.toFixed(1)+'" r="1"/>'; hof[c]+='<circle cx="'+x+'" cy="'+y.toFixed(1)+'" r="5.2"/>'; }
      else kugeln+='<g transform="translate('+x+' '+(y+2.8).toFixed(1)+')"><circle r="1.75" fill="'+(k===8?'#D9A441':'#C8322F')+'"/><circle cx="-.55" cy="-.6" r=".5" fill="#FFFFFF" opacity=".75"/><rect x="-.4" y="-2.3" width=".8" height=".7" fill="#E7C878"/></g>';
    }); });
    function schleife(x,y){ return '<g transform="translate('+x+' '+y+')"><path d="M-.4 .6 L-2.6 6 L-1.2 5.4 L-.6 6.6 L.4 1 Z M.4 .6 L2.6 6 L1.2 5.4 L.6 6.6 L-.4 1 Z" fill="#A82724"/><path d="M0 0 C-2 -2.8 -5 -2.6 -4.8 -.2 C-4.7 1.9 -2 1.8 0 0 Z M0 0 C2 -2.8 5 -2.6 4.8 -.2 C4.7 1.9 2 1.8 0 0 Z" fill="#D03A36"/><path d="M-1 -.2 C-2.2 -1.2 -3.6 -1.4 -4 -.4 M1 -.2 C2.2 -1.2 3.6 -1.4 4 -.4" fill="none" stroke="#F0827C" stroke-width=".35"/><circle r="1" fill="#B92D2A"/></g>'; }
    return '<path d="'+dunkel+'" stroke="#1B4A33" stroke-width="1.15" stroke-linecap="round" fill="none"/><path d="'+mittel+'" stroke="#2F6E4B" stroke-width=".8" stroke-linecap="round" fill="none"/><path d="'+hell+'" stroke="#5E9C72" stroke-width=".5" stroke-linecap="round" fill="none"/>'+
      kugeln+schleife(91.5,15.6)+schleife(185,15.4)+schleife(278.5,15.6)+
      kerne.map(function(k,i){ return '<g class="wn-l wn-l'+i+'"><g class="wn-hof" fill="url(#wnHof)">'+hof[i]+'</g><g fill="#FFF1BF">'+k+'</g></g>'; }).join('');
  }
  /* Stern im Fenster: acht lange und acht kurze Zacken, jede mit heller und dunkler Seite */
  function stern(x,y){
    var h='';
    for(var i=0;i<16;i++){ var lang=i%2===0, R=lang?(i%4===0?8.6:7):4.6, a=i*Math.PI/8, b=.2, p=function(w,r){ return (Math.sin(w)*r).toFixed(2)+' '+(-Math.cos(w)*r).toFixed(2); };
      h=(lang?h:'')+'<path d="M0 0 L'+p(a-b,3)+' L'+p(a,R)+' Z" fill="#FFE9AE"/><path d="M0 0 L'+p(a+b,3)+' L'+p(a,R)+' Z" fill="#F2B84B"/>'+(lang?'':h); }
    return '<path d="M'+x+' 18 V'+(y-4.6)+'" stroke="#7C889A" stroke-width=".3"/><circle class="wn-hof" cx="'+x+'" cy="'+y+'" r="9.5" fill="url(#wnStern)"/><g transform="translate('+x+' '+y+') scale(.55)">'+h+'<circle r="1.5" fill="#FFF8E0"/></g>';
  }
  /* Laengliches Adventsgesteck: Holzschale, Tannengruen und vier Kerzen in einer Reihe. Die Kerzen stehen auf Tellern im Gruen, vorn liegen Zweige darueber */
  function kranz(n){
    function gruen(anzahl,y,hoch,flach){ var d='', m='', e=''; for(var i=0;i<anzahl;i++){ var u=(i+.5)/anzahl*2-1, x=u*18.6+(zufall()-.5)*1.2, yy=y+(zufall()-.5)*1.1-hoch*.25*(1-u*u), l=1.5+zufall()*1.6, w=-Math.PI/2+u*1.25+(zufall()-.5)*(flach?2.6:1.5), z='M'+x.toFixed(1)+' '+yy.toFixed(1)+'l'+(Math.cos(w)*l*1.15).toFixed(1)+' '+(Math.sin(w)*l*hoch).toFixed(1); if(i%5<2) d+=z; else if(i%5<4) m+=z; else e+=z; }
      return '<path d="'+d+'" stroke="#1B4A33" stroke-width="1" stroke-linecap="round" fill="none"/><path d="'+m+'" stroke="#2F6E4B" stroke-width=".75" stroke-linecap="round" fill="none"/><path d="'+e+'" stroke="#5E9C72" stroke-width=".5" stroke-linecap="round" fill="none"/>'; }
    var h='<ellipse cx=".5" cy="4.2" rx="20.5" ry="1.3" fill="#1B2A4A" opacity=".24"/><path d="M-19 .4 H19 L17.4 4.2 H-17.4 Z" fill="#9A6A3C"/><path d="M-19 .4 H19 L18.6 1.4 H-18.6 Z" fill="#BE8C58"/><path d="M-16 2.7 H-4 M1 3.2 H14" stroke="#7E5230" stroke-width=".25" opacity=".7"/><path d="M-19.4 .8 Q-17 -2.2 0 -2.3 Q17 -2.2 19.4 .8 Z" fill="#1E5238"/>'+gruen(90,-.8,.95,false);
    for(var j=0;j<4;j++){ var H=8.6-(j<n?(n-j)*.75:0), an=j<n, x=-12.6+j*8.4; /* laenger brennende Kerzen sind kuerzer */
      h+='<g transform="translate('+x.toFixed(1)+' -1.1)"><ellipse cy=".1" rx="2.7" ry=".75" fill="#B98A3A"/><ellipse cy="-.15" rx="2.7" ry=".7" fill="#EBC670"/><path d="M-1.6 '+(-H).toFixed(2)+' V-.3 Q0 .25 1.6 -.3 V'+(-H).toFixed(2)+' Z" fill="#C8322F"/><path d="M-1.6 '+(-H).toFixed(2)+' V-.3 Q-1.1 -.1 -.7 -.05 V'+(-H).toFixed(2)+' Z" fill="#E9645F" opacity=".75"/><ellipse cy="'+(-H).toFixed(2)+'" rx="1.6" ry=".5" fill="'+(an?'#FFC9A0':'#DE5A54')+'"/><path d="M0 '+(-H).toFixed(2)+'v-1" stroke="#3A2A22" stroke-width=".3"/>'+
        (an?'<circle class="wn-hof" cy="'+(-H-2.2).toFixed(2)+'" r="7.5" fill="url(#wnHof)"/><g class="wn-fl wn-f'+j+'" transform="translate(0 '+(-H-.7).toFixed(2)+')"><path d="M0 0 C-1.3 -.7 -.9 -2.1 0 -3.6 C.9 -2.1 1.3 -.7 0 0 Z" fill="#FFB43A"/><path d="M0 -.1 C-.6 -.5 -.4 -1.3 0 -2.1 C.4 -1.3 .6 -.5 0 -.1 Z" fill="#FFF6D2"/></g>':'')+'</g>'; }
    return '<g transform="translate(116 111.4)">'+h+gruen(80,1.1,.5,true)+'</g>';
  }
  var MUETZE='<path d="M-3.9 -19.6 C-3.6 -23 -1.6 -25 1.4 -24.9 C5 -24.8 7.6 -22 8.6 -18.4 C6.8 -20.2 5.2 -20.8 3.7 -20.4 L3.9 -19.2 Z" fill="#C8322F"/><path d="M-2.6 -20.6 C-2 -23 -.2 -24 1.6 -23.9" fill="none" stroke="#EE7A74" stroke-width=".5" stroke-linecap="round"/><rect x="-4.6" y="-20.6" width="9.2" height="2.6" rx="1.3" fill="#FFFFFF"/><rect x="-4.6" y="-19.1" width="9.2" height="1.1" rx=".55" fill="#D5DDE6"/><circle cx="8.7" cy="-17.7" r="1.6" fill="#FFFFFF"/><circle cx="9" cy="-17.3" r="1" fill="#DDE4EC"/>';
  var BAUM='<path d="M23.4 -7.4 H24.6 V-8.6 H23.4 Z" fill="#6B4A2E"/><path d="M24 -16 L26.2 -12.6 H25.3 L27.4 -10.4 H26.2 L28.2 -8.2 H19.8 L21.8 -10.4 H20.6 L22.7 -12.6 H21.8 Z" fill="#2F6E4B"/><g fill="#FFE2A0"><circle cx="24" cy="-16.1" r=".8"/><circle cx="23" cy="-12.9" r=".5"/><circle cx="25.4" cy="-11.3" r=".5"/><circle cx="22.4" cy="-9.4" r=".5"/><circle cx="25.8" cy="-9.1" r=".5"/></g>';
  var CSS='.wn{display:none}.stage.weihnacht .wn{display:inline}.stage.weihnacht #regal-kaktus>circle{display:none}'+
    '.wn-hof{opacity:.3;transition:opacity .8s}.stage[data-tageszeit="morgen"] .wn-hof,.stage[data-tageszeit="abend"] .wn-hof{opacity:.7}.stage[data-tageszeit="nacht"] .wn-hof{opacity:1}'+
    '.wn-l{animation:wnLicht 5.4s ease-in-out infinite}.wn-l1{animation-delay:-1.8s}.wn-l2{animation-delay:-3.6s}@keyframes wnLicht{0%,100%{opacity:1}50%{opacity:.62}}'+
    '.stage.spar .wn-l{animation:none}@media (prefers-reduced-motion:reduce){.wn-l{animation:none}}';

  function zeige(){ var n=probe===null?kerzen(heute()):probe?kerzen(heute())||4:0; stage.classList.toggle('weihnacht',n>0); return n; }
  window.JuliaWeihnacht={
    /* vor JuliaZeit.init aufrufen, damit das Licht der Tageszeit auch auf dem Tannenbaum liegt */
    init:function(s){
      svg=s; stage=document.getElementById('stage'); if(!svg||!stage||!svg.querySelector('#logo-rahmen')) return;
      var st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
      var vor=svg.querySelector('#logo-rahmen'), n=zeige()||4;
      el('<defs><radialGradient id="wnHof"><stop offset="0" stop-color="#FFD98A" stop-opacity=".75"/><stop offset=".4" stop-color="#FFC766" stop-opacity=".26"/><stop offset="1" stop-color="#FFC766" stop-opacity="0"/></radialGradient><radialGradient id="wnStern"><stop offset="0" stop-color="#FFE0A0" stop-opacity=".6"/><stop offset="1" stop-color="#FFC766" stop-opacity="0"/></radialGradient></defs>'+stern(119.8,28.5)+girlande(),vor);
      /* Deko auf der Fensterbank steht vor dem Raumschatten, sonst laeuft nachts eine harte Kante quer durch die Kerzen */
      var terr=svg.querySelector('#terrarium'), bank=document.createElementNS(NS,'g'); bank.setAttribute('id','bank-deko'); bank.setAttribute('pointer-events','none'); terr.parentNode.insertBefore(bank,terr); el(kranz(n),null,bank);
      var k=svg.querySelector('#regal-kaktus'), f=svg.querySelector('#elbe-ship'); if(k) el(MUETZE,null,k); if(f) el(BAUM,null,f);
    },
    kerzen:kerzen, advent1:advent1,
    /* nur zum Testen: true, false oder null (nach Datum) */
    test:function(an){ probe=an; return zeige()>0; }, an:function(){ return stage.classList.contains('weihnacht'); }
  };
})();
