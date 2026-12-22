/* Julia – Figur als SVG-Markup mit getrennten Teilen (ohne IDs, beliebig oft klonbar). */
(function(){
  /* v52: Licht und Schatten fuer mehr Tiefe. Die Verlaeufe liegen einmal im Dokument und werden von allen Julias genutzt, keine Bilder, keine Filter. */
  function lin(id,x1,y1,x2,y2,st){ return '<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'">'+stops(st)+'</linearGradient>'; }
  function rad(id,cx,cy,r,st){ return '<radialGradient id="'+id+'" gradientUnits="userSpaceOnUse" cx="'+cx+'" cy="'+cy+'" r="'+r+'">'+stops(st)+'</radialGradient>'; }
  function stops(st){ return st.map(function(q){ return '<stop offset="'+q[0]+'" stop-color="'+q[1]+'" stop-opacity="'+q[2]+'"/>'; }).join(''); }
  function verlaeufe(){
    if(document.getElementById('jl-verlaeufe')) return;
    var d=document.createElement('div'); d.id='jl-verlaeufe'; d.setAttribute('aria-hidden','true'); d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML='<svg width="0" height="0"><defs>'+
      lin('jgHaar',90,40,150,215,[[0,'#B9794A',.42],[.3,'#8A5433',.12],[.62,'#4A2716',.16],[1,'#36190C',.5]])+
      lin('jgHaarV',84,60,166,96,[[0,'#B9794A',.3],[.5,'#93592F',.1],[1,'#4A2716',.06]])+
      lin('jgGlanz',92,0,154,0,[[0,'#E2AE7C',0],[.35,'#E8B989',.6],[.7,'#E2AE7C',.42],[1,'#E2AE7C',0]])+
      rad('jgGesicht',112,102,58,[[0,'#FFE6CF',.6],[.5,'#FBDCC0',.12],[.8,'#D8976E',.12],[1,'#C17C55',.42]])+
      lin('jgHals',0,166,0,204,[[0,'#A9623E',.62],[.5,'#C07C55',.26],[1,'#C98B64',0]])+
      rad('jgWange1',95.5,129,10,[[0,'#EC7F70',.62],[.55,'#EE9080',.3],[1,'#EE9C8A',0]])+
      rad('jgWange2',144.5,129,10,[[0,'#EC7F70',.62],[.55,'#EE9080',.3],[1,'#EE9C8A',0]])+
      lin('jgIris',0,104,0,117,[[0,'#3C210C',.62],[.5,'#8A5A22',0],[1,'#EDB95F',.75]])+
      lin('jgBluse',48,0,192,0,[[0,'#0B1430',.5],[.2,'#4A66A8',.2],[.42,'#3C5590',.16],[.62,'#101B3C',.06],[1,'#0A122B',.5]])+
      lin('jgBluseU',0,185,0,330,[[0,'#5C78BA',.24],[.4,'#22335F',0],[1,'#080F24',.42]])+
      lin('jgAermel',165,0,191,0,[[0,'#0E1834',.42],[.35,'#5E7DC4',.3],[.65,'#3C5796',.06],[1,'#0A122B',.46]])+
      lin('jgKragen',90,180,120,234,[[0,'#6F8DCF',.42],[1,'#16224A',.3]])+
      rad('jgHand',175,308,15,[[0,'#FFE3CA',.6],[.6,'#F2C9A8',0],[1,'#BE7A54',.42]])+
      '</defs></svg>';
    (document.body||document.documentElement).appendChild(d);
  }
  if(typeof document!=='undefined') verlaeufe();

  /* v53: Haare aus vielen einzelnen Straehnen in mehreren Ebenen. Einmal berechnet, immer gleich, als wenige Pfade zusammengefasst. */
  var HAAR=(function(){
    var z=11; function r(){ z=(z*16807)%2147483647; return z/2147483647; }
    function f(n){ return n.toFixed(1); }
    function sx(x,links){ return links?x:240-x; }
    /* Mittellinie einer Straehne: q=0 aussen, q=1 am Gesicht */
    function linie(q,ende,dreh){ return [[66+10*q,70],[61.5+17*q,104],[60+24*q,138],[57.5+32*q,170],[60+29*q+dreh*.3,(170+ende)/2+3],[63+25*q+dreh,ende]]; }
    function glatt(p){ var d='M'+f(p[0][0])+' '+f(p[0][1]); for(var i=0;i<p.length-1;i++){ var a=p[Math.max(0,i-1)], b=p[i], c=p[i+1], e=p[Math.min(p.length-1,i+2)]; d+=' C'+f(b[0]+(c[0]-a[0])/6)+' '+f(b[1]+(c[1]-a[1])/6)+' '+f(c[0]-(e[0]-b[0])/6)+' '+f(c[1]-(e[1]-b[1])/6)+' '+f(c[0])+' '+f(c[1]); } return d; }
    function spiegeln(p,links){ return p.map(function(k){ return [sx(k[0],links),k[1]]; }); }
    var hinten='', form='', T=['#64381F','#7B4A2D','#6E4127','#885333','#744529','#8F5A38','#69391F','#80502F','#74442A'];
    [true,false].forEach(function(links){
      /* breite Straehnen, unten spitz und verschieden lang */
      [.02,.9,.3,.62,.14,.78,.46,1,.22,.54,.7,.38].forEach(function(q,i){
        var ende=(links?214:216)-15*Math.pow(Math.abs(q-.4),1.4)-r()*5, m=linie(q,ende,2+(r()-.5)*5), w=[.6,3,4.6,5.4,4.4,.9], A=[], B=[];
        m.forEach(function(k,j){ A.push([k[0]-w[j],k[1]]); B.unshift([k[0]+w[j],k[1]]); });
        hinten+='<path d="'+glatt(spiegeln(A,links))+' L'+glatt(spiegeln(B,links)).slice(1)+' Z" fill="'+T[i%T.length]+'"/>'; form+=glatt(spiegeln(A,links))+' L'+glatt(spiegeln(B,links)).slice(1)+' Z';
      });
      /* feine Haare darueber */
      var hell='', dunkel='', fein='';
      for(var i=0;i<24;i++){ var q=Math.min(1,(i+r()*.8)/23), p=spiegeln(linie(q,188+r()*17,2+(r()-.5)*5),links), d=glatt(p); if(i%3===0) hell+=d; else if(i%3===1) dunkel+=d; else fein+=d; }
      hinten+='<g fill="none" stroke-linecap="round"><path d="'+dunkel+'" stroke="#40210F" stroke-width=".8" opacity=".34"/><path d="'+hell+'" stroke="#C08A5C" stroke-width=".8" opacity=".38"/><path d="'+fein+'" stroke="#A06A42" stroke-width=".7" opacity=".45"/></g>';
    });
    hinten+='<path d="'+form+'" fill="url(#jgHaar)" opacity=".7"/>';
    /* Oberkopf: Haare fallen vom Scheitel nach beiden Seiten */
    function bogen(k,links,a,b){ /* k=0 am Gesicht, k=1 aussen; Teilstueck a..b der Kurve */
      var P=links?[[127-4*k,63-25*k],[92-31*k,69-31*k],[77-18.5*k,113]]:[[129-5*k,64-26*k],[159+19*k,73-35*k],[163.6+17.6*k,113]];
      function at(t){ var u=1-t; return [u*u*P[0][0]+2*u*t*P[1][0]+t*t*P[2][0],u*u*P[0][1]+2*u*t*P[1][1]+t*t*P[2][1]]; }
      var A=at(a), E=at(b), g=[2*(1-a)*(P[1][0]-P[0][0])+2*a*(P[2][0]-P[1][0]),2*(1-a)*(P[1][1]-P[0][1])+2*a*(P[2][1]-P[1][1])], h=(b-a)/2;
      return 'M'+f(A[0])+' '+f(A[1])+'Q'+f(A[0]+g[0]*h)+' '+f(A[1]+g[1]*h)+' '+f(E[0])+' '+f(E[1]);
    }
    var L=['','','',''];
    [true,false].forEach(function(links){
      var n=links?23:19; for(var i=0;i<n;i++){ var k=Math.min(1,(i+r()*.7)/n), e=.86+r()*.14, s=r()*.06; L[i%3]+=bogen(k,links,s,e); if(k>.1){ var m=(links?.38:.33)+(r()-.5)*.05, h=(.05+.11*r())*(1-Math.abs(k-.55)*.7); L[3]+=bogen(k,links,m-h,m+h); } }
    });
    var vorn='<g fill="none" stroke-linecap="round"><path d="'+L[0]+'" stroke="#40210F" stroke-width=".85" opacity=".34"/><path d="'+L[1]+'" stroke="#BC8455" stroke-width=".9" opacity=".36"/><path d="'+L[2]+'" stroke="#935E39" stroke-width="1.1" opacity=".5"/><path d="'+L[3]+'" stroke="#EBC092" stroke-width="1.5" opacity=".26"/>'+
      '<path d="M128,64 Q125.6,51 123.6,38.6" stroke="#4A2614" stroke-width="1.1" opacity=".45"/>'+
      /* ein paar feine Haare ueber der Stirnkante, damit sie nicht wie ausgeschnitten wirkt */
      '<path d="M112,70.5 Q92,83 80.5,105 M104,76 Q89,88 81.4,108 M144,72.5 Q156,83 160.6,103 M150,79 Q157.6,89 160.4,106" stroke="#7B4A2D" stroke-width=".9" opacity=".85"/></g>';
    return {hinten:hinten,vorn:vorn};
  })();
  /* v18j3: Kopf-Tiefe (kuerzerer Hals). Standard 25; zum Vergleich per ?hd=15|25|35 umschaltbar */
  var HD=(function(){ var m=/[?&]hd=(\d+)/.exec((typeof location!=='undefined'&&location.search)||''); return m? +m[1] : 25; })();
  function arm(cls, mirror){
    var a = '<g class="arm '+cls+'"><g class="sw">'+
      '<path class="sleeve" d="M164,202 C164,190 192,190 192,202 L190,256 L166,256 Z"/><path fill="url(#jgAermel)" d="M164,202 C164,190 192,190 192,202 L190,256 L166,256 Z"/>'+
      '<circle class="sleeve elbow" cx="178" cy="253" r="12"/><circle fill="url(#jgAermel)" cx="178" cy="253" r="12"/>'+ /* v15b: runde Ellenbogen-Kappe, kein Knick beim Beugen */
      '<g class="fore">'+
        '<path class="sleeve" d="M166,250 L190,250 L188,302 L168,302 Z"/><path fill="url(#jgAermel)" d="M166,250 L190,250 L188,302 L168,302 Z"/>'+
        '<path d="M168,258 Q176,263 185,258.5 M169.5,265 Q175,268 181,266" fill="none" stroke="#121D40" stroke-width="1.1" stroke-linecap="round" opacity=".5"/>'+
        '<rect x="167" y="296" width="22" height="6" rx="2.5" fill="#33508F"/><path d="M168.6,297.4 H187.4" stroke="#7C9ADA" stroke-width=".8" stroke-linecap="round" opacity=".8"/><rect x="167.6" y="302" width="20.8" height="1.8" rx=".9" fill="#7A4A30" opacity=".28"/>'+
        '<g class="hand"><ellipse class="skin" cx="178" cy="313" rx="10.5" ry="12.5"/><ellipse fill="url(#jgHand)" cx="178" cy="313" rx="10.5" ry="12.5"/><path d="M176.4,316 L175.8,323.6 M180.6,316.4 L180.8,324 M184.4,315.6 L185,321.4" stroke="#C98B64" stroke-width=".9" stroke-linecap="round" opacity=".7"/>'+
        '<ellipse class="skin thumb" cx="167.8" cy="309" rx="3.6" ry="7" transform="rotate(12 167.8 309)"/>'+
        '<ellipse class="skin finger" cx="178.5" cy="329" rx="2.9" ry="11"/></g>'+
      '</g></g></g>';
    return mirror ? '<g transform="translate(240 0) scale(-1 1)">'+a+'</g>' : a;
  }
  function markup(o){
    o = o || {};
    var vb = o.viewBox || '0 -45 240 375';
    var title = o.title ? '<title>'+o.title+'</title>' : '';
    return '<svg class="jl" xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'" data-pose="idle" role="img" aria-label="Julia, deine digitale Assistentin (Illustration)" focusable="false">'+title+
    '<g class="root"><g class="vorn"><g class="core">'+
      /* Oberkörper */
      '<g class="torso">'+
        '<path class="blouse" d="M64,190 C78,182 100,180 104,182 L136,182 C140,180 162,182 176,190 C190,196 192,214 192,240 L192,520 L48,520 L48,240 C48,214 50,196 64,190 Z"/>'+
        '<path class="blouse-s" d="M168,190 C188,198 192,216 192,240 L192,520 L166,520 Z"/>'+
        [['jgBluse'],['jgBluseU']].map(function(q){ return '<path fill="url(#'+q[0]+')" d="M64,190 C78,182 100,180 104,182 L136,182 C140,180 162,182 176,190 C190,196 192,214 192,240 L192,520 L48,520 L48,240 C48,214 50,196 64,190 Z"/>'; }).join('')+
        '<path d="M88,226 Q94,262 90,300 M100,246 Q104,268 102,288 M153,276 Q149,296 151,318" fill="none" stroke="#0C1531" stroke-width="1.5" stroke-linecap="round" opacity=".42"/><path d="M91,228 Q97,262 93,298" fill="none" stroke="#5874B4" stroke-width=".9" stroke-linecap="round" opacity=".32"/>'+
      '</g>'+
      /* Namensschild auf der Weste (hinter den Armen) */
      '<g class="nbadge" data-x="123.9" data-y="254" data-s="0.6" transform="translate(123.9 254) scale(0.6)">'+
        '<rect x="1" y="2.2" width="64.3" height="28" rx="3.2" fill="#060C1E" opacity=".45"/><g class="nbadge-read">'+
        '<rect class="nb-plate" x="0" y="0" width="64.3" height="28" rx="3.2"/>'+
        '<g transform="translate(3.2 6.2) scale(0.1806) translate(0 -13.25)"><path class="nb-rhino" d="m135.26,82.24l1.12,1.34c.22.26.29.66-.05.66h-14.55c-.31,0-.19-.33-.04-.6l.99-1.73-.59-2.2,2.92-5.22-2.88-5.03s3.7-2.87,4.36-6.2l6.58,8.59,2.14,10.4Zm-61.27-8.73c-3.82,1.87-9.05.5-9.05.5,2,2.39,1.67,7.29.68,9.26h13.39c.33,0,.27-.39.04-.62l-1.21-1.21c1.57-3.34-3.86-7.93-3.86-7.93Zm53.88-22.77c-.33-3.67-4-10.01-5.67-12.34-1.67-2.34-10.87-1.33-16.21,1.33-5.34,2.67-6.34,15.35-6.34,15.35-1.62-7.41,2.9-14.45,2.9-14.45-10.01,2-29.75-17.93-29.75-17.93,9.67,17.01,3.83,28.38,3.83,28.38,5.67-18.68-12.01-40.7-20.68-37.7-8.67,3-25.16,13.36-25.57,16.61-.96,7.57,3.24,18.77,3.24,18.77-5.29-7.68-4.68-18.15-4.68-18.15,0,0-1.25.94-1.72,1.19-.15-1.63-.39-2.97-.78-2.54-.29.33-2.08,3.01-2.77,4.57-.18.4-.21.81-.16,1.18-.09.12-.18.25-.26.38-1.33,2-2.09,5.18-3.46,8.59-1.37,3.41-5.63,7.51-5.63,7.51-2.56-.51-5.29-5.12-5.29-3.24s1.02,4.27,1.02,4.27C3.76,51.32-.21,39.3,0,45.18c0,0,.57,11.9,11.05,19.56l.98,2.26s.43-.63,1.03-1.53c.68.59,2,.88,2.95.04,1.54-1.37,7.54.66,9.08-3.26l14.68-4.04c0-2-3.17-6.47-3.17-6.47,0,0,6.71,5.09,5.91,15.09-.58,7.29,8.34,11.76,10.59,12.77.24.11.29.42.09.6l-3.37,3.04-1.28,1.43c-.26.3-.54.76-.14.76h17.47c.23,0,.29-.13.12-.3l-1.57-1.57c-.08-.08-.11-.2-.08-.31.32-1.09,1.88-6.89-1.05-8.89-3.34-2.28-6.67-4.61-18.01-7.95,0,0,5.93.26,18.01,5.61,10.68,4.73,16.35-4.75,20.68-4.95,4.34-.2,19.9,4.46,19.9,4.46-3-4.67-3.47-9.43-3.47-9.43,2.67,8.67,8.26,12.97,8.26,12.97l-3.67,7.67-1.98,1.76c-.36.32-.13.91.35.91h15.58c.14,0,.21-.11.16-.24l-.53-1.31c-.03-.07-.02-.16.01-.23l4.8-8.96c.09-.17.09-.37,0-.53l-2.85-5.07c5.67-2.67,7.34-14.68,7.34-14.68,4,6.67,9.34,6.01,9.34,6.01-6.67-2.67-9.34-9.67-9.34-9.67Zm-102.34.72c-.03.61-.42,1.22-1.3,1.6-.4.17-.77.11-1.33.25-.34.09-1.38.73-1.38.73,0,0,.53-2.62,1.9-3.87s3.19-1.08,3.19-1.08c0,0-1.17.73-1.46.98.26.51.41,1.04.39,1.39Z"/></g>'+
        '<path class="nb-name" shape-rendering="geometricPrecision" d="M32.988 13.721Q31.497 13.721 30.663 12.973Q29.829 12.224 29.829 10.837V10.292H31.965V10.873Q31.965 11.448 32.236 11.741Q32.508 12.034 32.988 12.034Q33.467 12.034 33.734 11.741Q34.002 11.448 34.002 10.864V4.579H36.109V10.827Q36.109 12.22 35.288 12.97Q34.467 13.721 32.988 13.721ZM40.381 13.685Q39.674 13.685 39.144 13.369Q38.615 13.053 38.325 12.479Q38.035 11.905 38.035 11.139V6.831H40.147V10.731Q40.147 11.3 40.439 11.625Q40.731 11.949 41.251 11.949Q41.597 11.949 41.855 11.799Q42.113 11.65 42.259 11.368Q42.404 11.085 42.404 10.694V6.831H44.517V13.6H42.53L42.493 11.89H42.583Q42.333 12.703 41.8 13.194Q41.268 13.685 40.381 13.685ZM48.546 4.579V13.6H46.435V4.579ZM50.469 13.6V6.831H52.58V13.6ZM51.522 6.04Q51.07 6.04 50.749 5.741Q50.429 5.441 50.429 5.022Q50.429 4.594 50.749 4.297Q51.07 4.001 51.522 4.001Q51.973 4.001 52.294 4.297Q52.616 4.593 52.616 5.022Q52.616 5.442 52.294 5.741Q51.973 6.04 51.522 6.04ZM56.394 13.721Q55.747 13.721 55.242 13.499Q54.737 13.278 54.451 12.834Q54.165 12.391 54.165 11.721Q54.165 11.158 54.363 10.771Q54.561 10.385 54.911 10.144Q55.261 9.903 55.715 9.775Q56.17 9.647 56.684 9.604Q57.262 9.553 57.613 9.497Q57.965 9.441 58.126 9.326Q58.288 9.212 58.288 9.005V8.978Q58.288 8.743 58.179 8.58Q58.07 8.418 57.865 8.332Q57.661 8.246 57.368 8.246Q57.077 8.246 56.852 8.333Q56.626 8.42 56.48 8.575Q56.334 8.731 56.276 8.944L54.359 8.696Q54.495 8.115 54.886 7.677Q55.278 7.239 55.909 6.993Q56.541 6.746 57.388 6.746Q58.017 6.746 58.565 6.895Q59.113 7.043 59.525 7.331Q59.937 7.619 60.168 8.039Q60.399 8.46 60.399 9.004V13.6H58.412V12.652H58.358Q58.174 12.999 57.894 13.236Q57.614 13.474 57.241 13.597Q56.868 13.721 56.394 13.721ZM57.037 12.321Q57.394 12.321 57.68 12.177Q57.967 12.033 58.137 11.778Q58.306 11.524 58.306 11.191V10.542Q58.217 10.589 58.08 10.632Q57.944 10.674 57.78 10.709Q57.617 10.744 57.453 10.77Q57.29 10.796 57.141 10.819Q56.831 10.863 56.613 10.967Q56.395 11.072 56.281 11.234Q56.167 11.397 56.167 11.623Q56.167 11.85 56.28 12.006Q56.393 12.161 56.588 12.241Q56.783 12.321 57.037 12.321Z"/><line class="nb-rule" x1="35.82" y1="16.55" x2="54.78" y2="16.55"/>'+
        '<path class="nb-org" shape-rendering="geometricPrecision" d="M31.265 22.945Q30.82 22.945 30.468 22.743Q30.117 22.54 29.914 22.156Q29.711 21.772 29.711 21.229Q29.711 20.682 29.916 20.297Q30.121 19.913 30.473 19.711Q30.825 19.508 31.265 19.508Q31.55 19.508 31.796 19.588Q32.043 19.668 32.233 19.82Q32.424 19.973 32.546 20.194Q32.668 20.415 32.706 20.698H32.012Q31.988 20.56 31.925 20.453Q31.861 20.345 31.765 20.27Q31.669 20.195 31.546 20.156Q31.423 20.117 31.279 20.117Q31.018 20.117 30.821 20.247Q30.624 20.378 30.515 20.626Q30.407 20.874 30.407 21.229Q30.407 21.59 30.517 21.838Q30.628 22.085 30.824 22.211Q31.019 22.336 31.277 22.336Q31.42 22.336 31.543 22.297Q31.665 22.257 31.763 22.183Q31.86 22.108 31.925 22Q31.989 21.892 32.014 21.756H32.708Q32.68 21.989 32.569 22.202Q32.459 22.415 32.274 22.583Q32.089 22.751 31.835 22.848Q31.581 22.945 31.265 22.945ZM33.786 22.9V19.553H36.027V20.122H34.472V20.93H35.908V21.489H34.472V22.331H36.031V22.9ZM38.389 22.949Q37.987 22.949 37.69 22.825Q37.392 22.702 37.226 22.46Q37.059 22.217 37.049 21.862H37.716Q37.729 22.031 37.817 22.144Q37.904 22.257 38.051 22.314Q38.197 22.37 38.382 22.37Q38.565 22.37 38.701 22.317Q38.838 22.263 38.914 22.167Q38.99 22.07 38.99 21.944Q38.99 21.828 38.922 21.751Q38.854 21.673 38.725 21.618Q38.596 21.562 38.413 21.519L38.045 21.428Q37.62 21.324 37.379 21.103Q37.138 20.881 37.138 20.516Q37.138 20.214 37.302 19.987Q37.466 19.76 37.75 19.634Q38.034 19.508 38.398 19.508Q38.769 19.508 39.045 19.636Q39.321 19.763 39.476 19.988Q39.63 20.213 39.636 20.507H38.973Q38.953 20.306 38.8 20.195Q38.648 20.085 38.391 20.085Q38.217 20.085 38.094 20.135Q37.97 20.185 37.906 20.273Q37.841 20.361 37.841 20.473Q37.841 20.596 37.916 20.677Q37.991 20.758 38.114 20.809Q38.237 20.861 38.377 20.894L38.679 20.968Q38.89 21.016 39.073 21.097Q39.255 21.178 39.392 21.296Q39.528 21.414 39.604 21.575Q39.68 21.736 39.68 21.947Q39.68 22.251 39.527 22.477Q39.373 22.702 39.085 22.826Q38.796 22.949 38.389 22.949ZM40.621 20.122V19.553H43.354V20.122H42.331V22.9H41.645V20.122ZM45.942 20.122V19.553H48.675V20.122H47.653V22.9H46.967V20.122ZM49.727 22.9V19.553H51.968V20.122H50.413V20.93H51.849V21.489H50.413V22.331H51.972V22.9ZM52.909 22.9 54.054 19.553H54.95L56.124 22.9H55.362L54.826 21.286Q54.728 20.973 54.629 20.601Q54.53 20.228 54.419 19.79H54.568Q54.461 20.231 54.368 20.605Q54.275 20.979 54.183 21.286L53.666 22.9ZM53.624 22.123V21.585H55.409V22.123ZM57.117 22.9V19.553H58.17L58.711 21.09Q58.745 21.197 58.789 21.368Q58.833 21.539 58.878 21.737Q58.923 21.934 58.963 22.12Q59.002 22.307 59.028 22.444H58.893Q58.92 22.31 58.959 22.125Q58.997 21.939 59.043 21.741Q59.088 21.543 59.131 21.37Q59.175 21.198 59.209 21.09L59.743 19.553H60.798V22.9H60.11V21.322Q60.11 21.213 60.114 21.049Q60.117 20.886 60.123 20.696Q60.128 20.507 60.132 20.314Q60.137 20.121 60.138 19.951H60.182Q60.139 20.138 60.087 20.336Q60.034 20.534 59.982 20.721Q59.93 20.908 59.882 21.064Q59.835 21.219 59.801 21.322L59.247 22.9H58.669L58.107 21.322Q58.073 21.22 58.026 21.066Q57.979 20.912 57.925 20.726Q57.872 20.54 57.818 20.341Q57.765 20.142 57.716 19.951H57.77Q57.772 20.113 57.777 20.304Q57.781 20.495 57.786 20.686Q57.791 20.878 57.795 21.044Q57.799 21.21 57.799 21.322V22.9Z"/>'+
        '</g>'+
      '</g>'+
      /* Arme (links gespiegelt) */
      arm('arm-l', true) + arm('arm-r', false) +
      /* Haar hinten + Kopfrückseite */
      '<g transform="translate(0 '+HD+')"><g class="hd"><g class="hdsw">'+
        '<path class="hair" d="M120,36 C78,36 58,70 58,108 C58,134 52,152 54,172 C55,182 53,188 59,194 C66,200 82,198 88,192 C89,'+(201-HD)+' 96,'+(189-HD)+' 100,'+(181-HD)+' L140,'+(181-HD)+' C144,'+(189-HD)+' 151,'+(201-HD)+' 152,'+(213-HD)+' C158,200 174,202 181,194 C187,188 185,182 186,172 C188,152 182,134 182,108 C182,70 162,36 120,36 Z"/>'+
        '<path fill="url(#jgHaar)" d="M120,36 C78,36 58,70 58,108 C58,134 52,152 54,172 C55,182 53,188 59,194 C66,200 82,198 88,192 C89,'+(201-HD)+' 96,'+(189-HD)+' 100,'+(181-HD)+' L140,'+(181-HD)+' C144,'+(189-HD)+' 151,'+(201-HD)+' 152,'+(213-HD)+' C158,200 174,202 181,194 C187,188 185,182 186,172 C188,152 182,134 182,108 C182,70 162,36 120,36 Z"/>'+
        HAAR.hinten+
      '</g></g></g>'+
      /* Hals, Ausschnitt, Kragen */
      '<path class="skin-d" d="M104,140 L104,186 Q120,200 136,186 L136,140 Z"/>'+
      '<path class="skin-d" d="M104,182 L120,226 L136,182 Z"/>'+
      '<path fill="url(#jgHals)" d="M104,150 L104,186 L120,226 L136,186 L136,150 Z"/><path d="M110,198 Q115,200.5 118,203 M130,198 Q125,200.5 122,203" fill="none" stroke="#BB7B56" stroke-width="1.1" stroke-linecap="round" opacity=".6"/>'+
      '<path d="M105.4,184 Q111,196 120,199.4 Q129,196 134.6,184" fill="none" stroke="#D9AE57" stroke-width=".9"/><circle cx="120" cy="201.6" r="2.1" fill="#E8C16C" stroke="#B0853A" stroke-width=".5"/><circle cx="119.4" cy="201" r=".6" fill="#FFF6DC"/>'+
      '<path d="M90,202 L120,236.5 L150,202 L146,212 L120,241 L94,212 Z" fill="#080F24" opacity=".32"/>'+
      '<path class="collar" d="M102,178 L90,201 L120,234 L120,214 Z"/><g >'+'<path fill="url(#jgKragen)" d="M102,178 L90,201 L120,234 L120,214 Z"/><path d="M93.4,200.6 L118,227.6" stroke="#8FA9E0" stroke-width=".7" stroke-dasharray="2 1.5" opacity=".7"/></g>'+
      '<path class="collar" d="M138,178 L150,201 L120,234 L120,214 Z"/><g transform="translate(240 0) scale(-1 1)" >'+'<path fill="url(#jgKragen)" d="M102,178 L90,201 L120,234 L120,214 Z"/><path d="M93.4,200.6 L118,227.6" stroke="#8FA9E0" stroke-width=".7" stroke-dasharray="2 1.5" opacity=".7"/></g>'+
      '<path class="line" d="M120,234 L120,520"/>'+
      '<path d="M123.4,238 V520" stroke="#6F8CCB" stroke-width=".6" stroke-dasharray="2 1.6" opacity=".5" fill="none"/>'+
      [266,296].map(function(y){ return '<circle cx="120.5" cy="'+(y+.9)+'" r="2.8" fill="#060C1E" opacity=".45"/><circle class="btn" cx="120" cy="'+y+'" r="2.6"/><circle cx="119.3" cy="'+(y-.8)+'" r="1" fill="#D9E3FA" opacity=".85"/><circle cx="120" cy="'+(y+.3)+'" r=".45" fill="#2B3B66"/>'; }).join('')+
      /* v15c: Namensschild sitzt jetzt vor den Armen im Markup (=hinter dem Arm) */
      /* Kopf vorn */

      '<g transform="translate(0 '+HD+')"><g class="hd"><g class="hdsw">'+
        '<ellipse class="skin" cx="79" cy="114" rx="5.5" ry="8.5"/><ellipse class="skin" cx="161" cy="114" rx="5.5" ry="8.5"/>'+
        '<path d="M76.6,110 Q74.6,114.4 77.4,118.6 M163.4,110 Q165.4,114.4 162.6,118.6" fill="none" stroke="#C98B64" stroke-width="1.1" stroke-linecap="round" opacity=".75"/>'+
        '<circle class="pearl" cx="79" cy="125" r="3"/><circle class="pearl" cx="161" cy="125" r="3"/><circle cx="78" cy="124" r="1" fill="#fff"/><circle cx="160" cy="124" r="1" fill="#fff"/>'+
        '<path class="skin" d="M80,98 C80,64 100,52 120,52 C140,52 160,64 160,98 C160,128 148,152 120,155 C92,152 80,128 80,98 Z"/><path fill="url(#jgGesicht)" d="M80,98 C80,64 100,52 120,52 C140,52 160,64 160,98 C160,128 148,152 120,155 C92,152 80,128 80,98 Z"/>'+
        '<path d="M80,104 C93,86 113,73 129,67.6 C147,75 156.6,88 159.6,112 C160.6,104 160,92 157,82 C150,66 136,54 120,52 C100,52 80,64 80,98 Z" fill="#A9623E" opacity=".26"/>'+
        '<circle class="blush" style="fill:url(#jgWange1);opacity:.8" cx="95.5" cy="129" r="10"/><circle class="blush" style="fill:url(#jgWange2);opacity:.8" cx="144.5" cy="129" r="10"/>'+
        /* Brauen */
        '<path class="brow brow-l" d="M91,97 Q102,90 113,95"/><path class="brow brow-r" d="M127,95 Q138,90 149,97"/>'+
        /* Augen */
        '<g class="eyes">'+
          '<g class="eye eye-l"><ellipse class="white" cx="102" cy="110" rx="8.6" ry="9.2"/><path d="M94.8,115.4 Q102,122 109.2,115.4" fill="none" stroke="#C48A66" stroke-width=".9" stroke-linecap="round" opacity=".55"/>'+
          '<g class="pupils"><circle class="iris" cx="102" cy="110.5" r="6.4"/><circle fill="url(#jgIris)" cx="102" cy="110.5" r="6.4"/><circle class="iris-r" cx="102" cy="110.5" r="6.4"/><circle class="pupil" cx="102" cy="110.5" r="3.1"/><circle class="white" cx="99.9" cy="108" r="1.9"/><circle class="white" cx="104.6" cy="113" r="1"/></g>'+
          '<path class="lash" d="M92.5,107 Q102,98.5 111.5,107 M92.5,107 l-3,-2.4"/><path d="M94.0,106.2 Q102,100.6 110.0,106.2 Q102,105.4 94.0,106.2 Z" fill="#3A2C2A" opacity=".2"/><path d="M94,101 Q102,95.6 110,101" fill="none" stroke="#B9774F" stroke-width="1" stroke-linecap="round" opacity=".6"/></g>'+
          '<g class="eye eye-r"><ellipse class="white" cx="138" cy="110" rx="8.6" ry="9.2"/><path d="M130.8,115.4 Q138,122 145.2,115.4" fill="none" stroke="#C48A66" stroke-width=".9" stroke-linecap="round" opacity=".55"/>'+
          '<g class="pupils"><circle class="iris" cx="138" cy="110.5" r="6.4"/><circle fill="url(#jgIris)" cx="138" cy="110.5" r="6.4"/><circle class="iris-r" cx="138" cy="110.5" r="6.4"/><circle class="pupil" cx="138" cy="110.5" r="3.1"/><circle class="white" cx="135.9" cy="108" r="1.9"/><circle class="white" cx="140.6" cy="113" r="1"/></g>'+
          '<path class="lash" d="M128.5,107 Q138,98.5 147.5,107 M147.5,107 l3,-2.4"/><path d="M130.0,106.2 Q138,100.6 146.0,106.2 Q138,105.4 130.0,106.2 Z" fill="#3A2C2A" opacity=".2"/><path d="M130,101 Q138,95.6 146,101" fill="none" stroke="#B9774F" stroke-width="1" stroke-linecap="round" opacity=".6"/></g>'+
        '</g>'+
        '<g class="happy-eyes"><path class="happy" d="M93,114 Q102,102 111,114"/><path class="happy" d="M129,114 Q138,102 147,114"/></g>'+
        '<g class="lids" aria-hidden="true"><path class="lid" d="M93,111 Q102,120 111,111"/><path class="lid" d="M129,111 Q138,120 147,111"/></g>'+
        '<path d="M121.6,112 Q127.4,126 122.6,132.6 Q119.6,134.6 117,132.8 Q123.4,128 121.6,112 Z" fill="#B9724B" opacity=".24"/><path class="nose" d="M120,118 Q124,128 118,132"/><path d="M117.6,115 Q118.8,122 117.6,126.6" fill="none" stroke="#FFF1E2" stroke-width="1.8" stroke-linecap="round" opacity=".42"/>'+
        /* Mundvarianten */
        '<path class="m-smile" style="fill:#DA877E;stroke:none" d="M111,141.6 Q120,144.8 129,141.6 Q126,149.8 120,149.8 Q114,149.8 111,141.6 Z"/><path class="m-smile" d="M109,140 Q120,149 131,140"/><path class="m-smile" style="stroke:#F7C1B8;stroke-width:1.1;opacity:.85" d="M117,147.9 Q120,148.7 123,147.9"/>'+
        '<g class="m-open"><path d="M107,137 Q120,140 133,137 Q132,155 120,155 Q108,155 107,137 Z" fill="#8E2F3A"/><path d="M109,138 Q120,141 131,138 L130.5,142 Q120,145 109.5,142 Z" fill="#fff"/><ellipse cx="120" cy="150" rx="6.5" ry="3.6" fill="#E8837E"/></g>'+
        '<ellipse class="m-think" cx="124" cy="143" rx="4" ry="3.3" fill="#B5524D"/>'+
        '<path class="m-peek" d="M111,140 Q120,148 129,141" fill="none" stroke="#B5524D" stroke-width="2.8" stroke-linecap="round"/>'+
        /* Haar vorn: Seitenscheitel */
        '<path class="hair" d="M76,114 C70,66 92,38 122,38 C152,38 170,66 164,114 C162,88 150,72 128,64 C112,70 92,84 76,114 Z"/><path fill="url(#jgHaarV)" d="M76,114 C70,66 92,38 122,38 C152,38 170,66 164,114 C162,88 150,72 128,64 C112,70 92,84 76,114 Z"/>'+
        HAAR.vorn+
      '</g></g></g>'+
      /* Denkpose: Hand leicht an die Wange/Kinn, nicht der erhobene Finger */
      '<g class="think-arm">'+
        '<path class="sleeve" d="M72,198 C54,204 40,220 36,240 C34,252 48,258 58,248 L80,214 C82,204 82,198 72,198 Z"/>'+
        '<path class="sleeve" d="M40,236 C32,252 46,266 64,252 L106,182 C114,172 108,164 96,172 L48,238 Z"/>'+
        '<g fill="none" stroke-linecap="round"><path d="M50,238 L98,180" stroke="#6F8DCF" stroke-width="5" opacity=".26"/><path d="M50,254 Q60,254 68,244 L104,192" stroke="#0E1834" stroke-width="3" opacity=".4"/><path d="M50,226 Q58,232 60,242 M56,220 Q64,226 67,234" stroke="#121D40" stroke-width="1.2" opacity=".5"/></g>'+
        '<path fill="#33508F" d="M92,178 C86,186 96,196 106,188 C112,182 108,174 98,176 Z"/>'+
        '<g transform="translate(0 '+HD+')">'+
        '<ellipse class="skin" cx="114" cy="162" rx="11" ry="9.5" transform="rotate(-32 114 162)"/>'+
        '<ellipse class="skin" cx="124" cy="154" rx="4.2" ry="6.2" transform="rotate(-48 124 154)"/>'+
        '<ellipse class="skin" cx="118" cy="150" rx="3.4" ry="5.2" transform="rotate(-30 118 150)"/>'+
        '<ellipse class="skin" cx="104" cy="152" rx="3.3" ry="5.6" transform="rotate(18 104 152)"/>'+
      '</g>'+'</g>'+
      /* Gedankenblase + Funken (nur in passenden Posen sichtbar) */

      '<g class="thought" shape-rendering="geometricPrecision"><circle class="bub" cx="170" cy="56" r="3.2"/><circle class="bub" cx="178" cy="44" r="4.4"/><rect class="bub" x="181" y="10" width="44" height="26" rx="13"/><circle class="bdot" cx="193" cy="23" r="3.2"/><circle class="bdot" cx="203" cy="23" r="3.2"/><circle class="bdot" cx="213" cy="23" r="3.2"/></g>'+
      '<path class="spark" d="M26,40 l3,8 8,3 -8,3 -3,8 -3,-8 -8,-3 8,-3 Z"/><path class="spark" d="M214,18 l2.6,7 7,2.6 -7,2.6 -2.6,7 -2.6,-7 -7,-2.6 7,-2.6 Z"/><path class="spark" d="M40,-6 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z"/>'+
    '</g></g></g></svg>';
  }
  /* v56: Rueckansicht - Julia hat sich umgedreht und schaut aus dem Fenster. Nur fuer die grosse Julia auf der Buehne. */
  function rueck(){
    var z=29; function r(){ z=(z*16807)%2147483647; return z/2147483647; }
    function f(n){ return n.toFixed(1); }
    /* Eine Haarlinie vom Wirbel nach unten: q=-1 links aussen, 0 Mitte, 1 rechts aussen */
    function linie(q,ende,dreh){ var a=Math.abs(q), g=q<0?-1:1;
      return [[121+q*20,38.5+a*a*5],[120+g*49.5*Math.pow(a,.8),57+a*14],[120+q*61.5,108],[120+q*64,146],[120+q*65.5,176],[120+q*61+dreh,ende]]; }
    function glatt(p){ var d='M'+f(p[0][0])+' '+f(p[0][1]); for(var i=0;i<p.length-1;i++){ var a=p[Math.max(0,i-1)], b=p[i], c=p[i+1], e=p[Math.min(p.length-1,i+2)]; d+=' C'+f(b[0]+(c[0]-a[0])/6)+' '+f(b[1]+(c[1]-a[1])/6)+' '+f(c[0]-(e[0]-b[0])/6)+' '+f(c[1]-(e[1]-b[1])/6)+' '+f(c[0])+' '+f(c[1]); } return d; }
    function saum(q){ return 217-13*Math.pow(Math.abs(q),2.2); }
    var T=['#6E4127','#7B4A2D','#64381F','#885333','#744529','#80502F','#69391F'], haar='', i, n=25;
    var folge=[]; for(i=0;i<n;i++) folge.push(i); folge.sort(function(a,b){ return (a*7%n)-(b*7%n); });
    folge.forEach(function(k){ var q=-1+2*k/(n-1), m=linie(q*.97,saum(q)-r()*7,(r()-.5)*5), w=[1.6,3.8,4.6,5,4.6,.9], A=[], B=[];
      m.forEach(function(c,h){ A.push([c[0]-w[h],c[1]]); B.unshift([c[0]+w[h],c[1]]); });
      haar+='<path d="'+glatt(A)+' L'+glatt(B).slice(1)+' Z" fill="'+T[(k*3+(k>12?1:0))%T.length]+'"/>'; });
    var L=['','',''], glanz='';
    for(i=0;i<66;i++){ var q=-1+2*(i+r()*.8)/66, m=linie(q*.98,saum(q)-6-r()*12,(r()-.5)*5); L[i%3]+=glatt(m); }
    for(i=0;i<34;i++){ var g=-.86+1.72*(i+r()*.7)/34, h=linie(g,200,0), y=(r()-.5)*9-5*Math.abs(g), p1=h[1], p2=h[2]; glanz+='M'+f(p1[0]+(p2[0]-p1[0])*.12)+' '+f(p1[1]+12+y)+' Q'+f(p1[0]+(p2[0]-p1[0])*.62)+' '+f(p1[1]+20+y)+' '+f(p2[0]-(p2[0]-120)*.015)+' '+f(p1[1]+32+y); }
    var form='M120,36 C78,36 58,70 58,108 C58,134 52,152 54,176 C55,190 58,198 64,203 C80,206 102,209 120,209 C138,209 160,206 176,203 C182,198 185,190 186,176 C188,152 182,134 182,108 C182,70 162,36 120,36 Z';
    function arm(links){ /* Oberarm zur Seite, Unterarm hoch, Hand flach an der Scheibe */
      var a='<g class="rk-arm"><path d="M174,214 L204,254 L198,196" fill="none" stroke="#263C70" stroke-width="25" stroke-linejoin="round" stroke-linecap="round"/>'+
        '<path d="M181,214 L210,253 L205,196" fill="none" stroke="#0E1834" stroke-width="7" stroke-linejoin="round" opacity=".3"/><path d="M168,218 L196,256 L192,198" fill="none" stroke="#5E7DC4" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".26"/>'+
        '<path d="M191,240 Q199,243 206,239 M192,233 Q199,236 208,231" fill="none" stroke="#121D40" stroke-width="1.1" stroke-linecap="round" opacity=".5"/>'+
        '<g class="rk-hand"><g fill="#F2C9A8" stroke="#C98B64" stroke-width=".8"><rect x="188.6" y="143" width="5.4" height="22" rx="2.7" transform="rotate(-9 191 164)"/><rect x="194" y="139.4" width="5.6" height="25" rx="2.8" transform="rotate(-2 197 164)"/><rect x="199.6" y="141" width="5.4" height="24" rx="2.7" transform="rotate(5 202 164)"/><rect x="204.6" y="146" width="4.8" height="20" rx="2.4" transform="rotate(13 206 165)"/><rect x="182.6" y="160" width="5.6" height="17" rx="2.8" transform="rotate(-42 186 175)"/></g>'+
        '<path d="M187,165 C187,160 208,160 209.4,166 C210.4,174 207,184 205,188 L191,188 C189,182 186.6,174 187,165 Z" fill="#F2C9A8"/><path d="M192,167 L193.4,174 M198.4,166 L198.6,173.6 M204.4,167 L203.4,174" stroke="#D9A07A" stroke-width=".9" stroke-linecap="round" opacity=".7"/></g>'+
        '<rect x="185.6" y="184" width="24.6" height="7" rx="2.6" fill="#33508F"/><path d="M187.4,185.6 H208.4" stroke="#7C9ADA" stroke-width=".8" stroke-linecap="round" opacity=".8"/></g>';
      return links?'<g transform="translate(240 0) scale(-1 1)">'+a+'</g>':a;
    }
    var bluse='M64,190 C78,182 100,180 104,182 L136,182 C140,180 162,182 176,190 C190,196 192,214 192,240 L192,520 L48,520 L48,240 C48,214 50,196 64,190 Z';
    return '<g class="rueck" style="display:none"><g class="rk-koerper">'+arm(true)+arm(false)+
      '<path class="blouse" d="'+bluse+'"/><path fill="url(#jgBluse)" d="'+bluse+'"/><path fill="url(#jgBluseU)" d="'+bluse+'"/>'+
      /* Passe und Kellerfalte im Ruecken */
      '<path d="M50,226 Q120,243 190,226" fill="none" stroke="#0C1531" stroke-width="1.6" opacity=".55"/><path d="M50,228.4 Q120,245.4 190,228.4" fill="none" stroke="#6F8CCB" stroke-width=".7" stroke-dasharray="2 1.6" opacity=".55"/>'+
      '<path d="M114,241 V520 M126,241 V520" stroke="#0C1531" stroke-width="1.3" opacity=".5"/><path d="M115.6,242 V520 M127.6,242 V520" stroke="#5874B4" stroke-width=".7" opacity=".4"/>'+
      '<path d="M70,262 Q78,286 74,318 M170,258 Q161,284 166,320" fill="none" stroke="#0C1531" stroke-width="1.4" stroke-linecap="round" opacity=".4"/>'+
      '<path d="M58,206 C74,236 166,236 182,206 L184,226 C160,250 80,250 56,226 Z" fill="#080F24" opacity=".26"/>'+
      '<g transform="translate(0 '+HD+')"><g class="rk-kopf"><path fill="#6A3D22" d="'+form+'"/>'+haar+
        '<g fill="none" stroke-linecap="round"><path d="'+L[0]+'" stroke="#40210F" stroke-width=".8" opacity=".36"/><path d="'+L[1]+'" stroke="#C08A5C" stroke-width=".8" opacity=".36"/><path d="'+L[2]+'" stroke="#A06A42" stroke-width=".7" opacity=".42"/><path d="'+glanz+'" stroke="#EBC092" stroke-width="1.5" opacity=".24"/></g>'+
        '<path fill="url(#jgHaar)" opacity=".6" d="'+form+'"/>'+
      '</g></g></g></g>';
  }
  var RHINO = 'm135.26,82.24l1.12,1.34c.22.26.29.66-.05.66h-14.55c-.31,0-.19-.33-.04-.6l.99-1.73-.59-2.2,2.92-5.22-2.88-5.03s3.7-2.87,4.36-6.2l6.58,8.59,2.14,10.4Zm-61.27-8.73c-3.82,1.87-9.05.5-9.05.5,2,2.39,1.67,7.29.68,9.26h13.39c.33,0,.27-.39.04-.62l-1.21-1.21c1.57-3.34-3.86-7.93-3.86-7.93Zm53.88-22.77c-.33-3.67-4-10.01-5.67-12.34-1.67-2.34-10.87-1.33-16.21,1.33-5.34,2.67-6.34,15.35-6.34,15.35-1.62-7.41,2.9-14.45,2.9-14.45-10.01,2-29.75-17.93-29.75-17.93,9.67,17.01,3.83,28.38,3.83,28.38,5.67-18.68-12.01-40.7-20.68-37.7-8.67,3-25.16,13.36-25.57,16.61-.96,7.57,3.24,18.77,3.24,18.77-5.29-7.68-4.68-18.15-4.68-18.15,0,0-1.25.94-1.72,1.19-.15-1.63-.39-2.97-.78-2.54-.29.33-2.08,3.01-2.77,4.57-.18.4-.21.81-.16,1.18-.09.12-.18.25-.26.38-1.33,2-2.09,5.18-3.46,8.59-1.37,3.41-5.63,7.51-5.63,7.51-2.56-.51-5.29-5.12-5.29-3.24s1.02,4.27,1.02,4.27C3.76,51.32-.21,39.3,0,45.18c0,0,.57,11.9,11.05,19.56l.98,2.26s.43-.63,1.03-1.53c.68.59,2,.88,2.95.04,1.54-1.37,7.54.66,9.08-3.26l14.68-4.04c0-2-3.17-6.47-3.17-6.47,0,0,6.71,5.09,5.91,15.09-.58,7.29,8.34,11.76,10.59,12.77.24.11.29.42.09.6l-3.37,3.04-1.28,1.43c-.26.3-.54.76-.14.76h17.47c.23,0,.29-.13.12-.3l-1.57-1.57c-.08-.08-.11-.2-.08-.31.32-1.09,1.88-6.89-1.05-8.89-3.34-2.28-6.67-4.61-18.01-7.95,0,0,5.93.26,18.01,5.61,10.68,4.73,16.35-4.75,20.68-4.95,4.34-.2,19.9,4.46,19.9,4.46-3-4.67-3.47-9.43-3.47-9.43,2.67,8.67,8.26,12.97,8.26,12.97l-3.67,7.67-1.98,1.76c-.36.32-.13.91.35.91h15.58c.14,0,.21-.11.16-.24l-.53-1.31c-.03-.07-.02-.16.01-.23l4.8-8.96c.09-.17.09-.37,0-.53l-2.85-5.07c5.67-2.67,7.34-14.68,7.34-14.68,4,6.67,9.34,6.01,9.34,6.01-6.67-2.67-9.34-9.67-9.34-9.67Zm-102.34.72c-.03.61-.42,1.22-1.3,1.6-.4.17-.77.11-1.33.25-.34.09-1.38.73-1.38.73,0,0,.53-2.62,1.9-3.87s3.19-1.08,3.19-1.08c0,0-1.17.73-1.46.98.26.51.41,1.04.39,1.39Z';
  function rhinoPin(title){
    return '<svg xmlns="http://www.w3.org/2000/svg" class="rhino-pin" viewBox="0 13.25 127.75 72" focusable="false" aria-hidden="true">'+(title||'')+'<path fill="#E85D04" d="'+RHINO+'"/></svg>';
  }
  window.Julia = { markup: markup, rueck: rueck, rhinoPin: rhinoPin, rhinoPath: RHINO, headBox: '42 54 156 156', stageBox: '0 -45 240 375' };

})();
