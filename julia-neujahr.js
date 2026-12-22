/* Chinesisches Neujahr, drei Tage (Vorabend, Neujahrstag, Tag danach). Laternen und Datum stehen in julia-feste.js.
   Hier: ein Papierdrache tanzt auf einem Schiff vorbei (einmal nach jedem Oeffnen und bei Tipp aufs Fenster),
   und das Tier des Jahres steht als kleine Papierfigur auf der Fensterbank. Alles gezeichnet, keine Bilder, kein Ton, keine Schrift. */
(function(){
  var NS='http://www.w3.org/2000/svg', svg=null, stage=null, tanzt=null, reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function el(html,vor,eltern){ var g=document.createElementNS(NS,'g'); g.setAttribute('pointer-events','none'); g.innerHTML=html; eltern.insertBefore(g,vor||null); return g; }
  function an(){ return stage.classList.contains('laternen'); }
  function offen(){ return document.body.classList.contains('chat-open')&&!document.hidden; }
  function rafft(){ return !!(window.JuliaZeit&&window.JuliaZeit.laeuft()); }

  /* ----- Tier des Jahres als gefaltete Papierfigur: H = hell, M = mittel, D = dunkel, G = Gold ----- */
  var FARBE={H:'#EA5548',M:'#CF3530',D:'#A51F24',G:'#E9BC55'};
  function falt(t){ return t.trim().split(/\s*;\s*/).map(function(z){ return z.charAt(0)==='o'?'<circle cx="'+z.split(' ')[1]+'" cy="'+z.split(' ')[2]+'" r="'+(z.split(' ')[3]||.45)+'" fill="'+(z.charAt(1)==='D'?'#6E1418':'#FFE7A8')+'"/>':z.charAt(0)==='~'?'<path d="M'+z.slice(2)+'" fill="none" stroke="'+FARBE[z.charAt(1)]+'" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M'+z.slice(1)+'Z" fill="'+FARBE[z.charAt(0)]+'"/>'; }).join(''); }
  /* Rumpf mit vier Beinen, gemeinsam fuer Bueffel, Tiger, Pferd, Ziege, Hund und Schwein */
  function rumpf(o,b){ return 'D-3 -5 L-1.2 -5 L-2 0 L-3.2 0;D1 -5 L2.8 -5 L2 0 L.8 0;H-6 '+o+' L3.4 '+(o-.4)+' L-1 -'+b+' L-6.2 -'+b+';M3.4 '+(o-.4)+' L4.6 -'+b+' L-1 -'+b+';D-6.2 -'+b+' L4.6 -'+b+' L3 -3.6 L-4.6 -3.6;M-6.2 -5 L-4 -5 L-4.8 0 L-6 0;M2.8 -5 L4.6 -5 L4.4 0 L3.2 0;'; }
  var TIERE=[
    /* Ratte */ '~M-5.4 -1.2 C-9 -.6 -9.4 -4 -7.6 -5.4;H-6 0 L-5.4 -5.4 L-1 -8 L1 -3;M-1 -8 L4.4 -6.4 L1 -3;D-6 0 L1 -3 L4.4 -6.4 L5 0;M3 -7 L5.6 -7.4 L9 -3.8 L4 -3;D4 -3 L9 -3.8 L5 -1.8;H1.8 -7 L2.4 -10.2 L5 -9.2 L4.6 -6.6;G2.7 -7.4 L3 -9.4 L4.3 -8.8 L4 -7.2;o 6.2 -5.4;M5 -1.8 L6.4 0 L3.6 0',
    /* Bueffel */ rumpf(-10,6)+'~D-6 -9.6 C-8 -8.6 -7.6 -6 -7.8 -4.6;M2.6 -10.6 L6 -11 L6.6 -6.4 L4 -6;H5 -11.6 L8.6 -11 L9.4 -6.4 L6.4 -6;D6.4 -6 L9.4 -6.4 L9 -4.8 L7 -4.6;G5.2 -11.4 C3 -12 2.4 -14.2 3.6 -15.4 C3.8 -13.6 5 -12.8 6.4 -12;G8 -11.6 C10.4 -12 11 -14 10 -15.4 C9.8 -13.6 8.6 -12.8 7.4 -12;o 7.5 -9.2',
    /* Tiger */ rumpf(-9.4,5.6)+'~M-6 -8.8 C-9.4 -8.6 -7 -13 -9.2 -13.6;M2.6 -9.6 L5 -11 L6 -5.4 L3.6 -5.4;H4 -12.4 L8.8 -12.4 L10 -8.8 L7.6 -5.8 L4.6 -6.6;D7.6 -5.8 L10 -8.8 L8 -8 L6.4 -6.2;M4 -12.4 L3.8 -14.4 L6 -12.4;M7 -12.4 L9 -14.4 L8.8 -12.2;G-4.4 -9.5 L-3.4 -9.5 L-3.6 -6.4;G-2 -9.6 L-1 -9.6 L-1.3 -6.4;G.6 -9.7 L1.6 -9.7 L1.1 -6.6;G6 -12.4 L6.9 -12.4 L6.4 -10.6;o 7.6 -9.8',
    /* Hase */ 'H-6 0 L-6 -4.6 L-2 -8 L1.6 -5;M1.6 -5 L2.6 0 L-6 0;D-2 0 L1.6 -5 L4.4 0;H-6 -4.4 L-8 -4.8 L-7.4 -2.8 L-6 -2.6;M.4 -6 L2 -10 L5.4 -9.6 L7 -6.8 L3.4 -4.4;D3.4 -4.4 L7 -6.8 L4.4 -4;H2 -9.8 L-.6 -15.6 L1.4 -15.8 L3.8 -10;M3.6 -9.8 L3 -15.8 L4.8 -15.4 L5.2 -9.8;G2.4 -10.8 L.6 -14.8 L1.3 -14.8 L3 -11;o 4.9 -7.8',
    /* Drache */ '~M-6 -2 C-10 -2 -9.6 -6.6 -7 -6;H-6 -.6 L-6.6 -4 L-3.4 -7 L-1.6 -3.4;M-1.6 -3.4 L-3.4 -7 L.6 -5.6 L1.6 -2;D-6 -.6 L-1.6 -3.4 L1.6 -2 L.6 0 L-5 0;H1.6 -2 L.6 -5.6 L3 -9.6 L5 -6.4;M1.6 -2 L5 -6.4 L4 -1.6;H2.4 -9.6 L5.4 -11.6 L10 -8.8 L9.4 -7.4 L5 -6.6;D5 -6.6 L9.4 -7.4 L8 -5.4 L5.4 -5.4;G3.4 -10.4 L1.4 -14.4 L5 -11.4;G5 -11.2 L4.6 -14.8 L6.6 -11;G-3.6 -7.2 L-3 -9.4 L-1.4 -6.6;G-6.6 -4.4 L-7.4 -7.2 L-4.8 -5.8;G.4 -6 L0 -8.4 L1.8 -7.6;~G8.8 -7 C10.6 -6 10 -4.6 11 -4;o 6.6 -9.2;M-4.6 -.4 L-3 -.4 L-3.4 .2 L-5 .2',
    /* Schlange */ 'D-7 0 L-5.6 -2.6 L5 -2.6 L6.4 0;M-6 -2.4 L-4.4 -5 L3.6 -5 L5 -2.4;H-4.6 -4.8 L-3 -7 L2.2 -7 L3.6 -4.8;M-1.2 -6.8 L1.4 -6.8 L3 -11 L.4 -11.4;H.2 -11 L2 -14 L5.6 -13.6 L8.2 -11.6 L4.6 -10.2;D4.6 -10.2 L8.2 -11.6 L5 -9.6;~G8 -11.4 L10 -11 M9.2 -11.2 L10 -12;G-5 -1.8 L-3.6 -1.8 L-4.3 -.7;G-1 -1.8 L.4 -1.8 L-.3 -.7;G3 -1.8 L4.4 -1.8 L3.7 -.7;G-2.6 -4.3 L-1.2 -4.3 L-1.9 -3.2;G1 -4.3 L2.4 -4.3 L1.7 -3.2;o 4.4 -12.2',
    /* Pferd */ rumpf(-9.6,6)+'G-6 -9.6 L-9 -8 L-8.6 -3 L-6.4 -6;M1.4 -9.8 L4.6 -6 L7 -12 L4.6 -14.4;H4.4 -14.6 L7.4 -14 L10.6 -10 L9 -8.8 L5.6 -11;D9 -8.8 L10.6 -10 L9.8 -8.4;G4.8 -15 L3 -14.4 L.4 -9.8 L2 -9.8;M5.4 -14.4 L5.8 -16.4 L7 -14;o 7.2 -12.4',
    /* Ziege */ rumpf(-9.4,5.8)+'M-6 -9.4 L-8 -10.8 L-6.2 -7.4;M1.4 -9.8 L4.6 -5.8 L6.8 -11 L4.2 -13;H4 -13.2 L7 -13 L10 -9.8 L8.4 -8.6 L5.4 -10;D8.4 -8.6 L10 -9.8 L9.2 -8.2;G4.6 -13 C4.4 -16.8 .6 -17 .2 -14 C1.6 -15 2.6 -14.6 3 -12.6;G7.4 -8.8 L9 -8.4 L7.8 -5.8;M4.6 -11.8 L2 -11 L4.4 -10.4;o 6.8 -11.4',
    /* Affe */ '~M-4.6 -1.6 C-10 -1 -9.6 -8 -7 -7.6 C-5.4 -7.2 -6.4 -5.4 -7.4 -5.8;H-5 0 L-4 -6 L0 -8.4 L1 -2;M0 -8.4 L3.4 -5 L3.6 0 L1 -2;D-5 0 L1 -2 L3.6 0;M2.4 -6.6 L6.4 -4.4 L5.6 -1 L4.6 -1 L4.8 -3.6 L2.4 -4.4;H-2.4 -9 L-1.2 -13.6 L3.4 -13.8 L5 -10.4 L2.6 -7.4;G.2 -11.8 L3.6 -12 L4.6 -10 L2.6 -8 L.4 -9;M-2.2 -11.8 L-4 -12 L-3.8 -9.8 L-2 -9.8;D-1.2 -13.6 L1 -15 L3.4 -13.8;D1.6 0 L4.6 -1.4 L5.6 0;~D1.8 -9 L3.4 -9.2;oD 2.6 -10.8',
    /* Hahn */ 'G-4 -6 C-9 -7 -10 -11 -8 -14 C-7 -11 -5.6 -10 -3 -9;M-4 -5.6 C-8.4 -5 -10.4 -7.6 -10 -10.4 C-8 -8 -6 -8 -3.4 -8;H-5 -7 L1 -8 L0 -3;M1 -8 L4.6 -7 L3 -3.4 L0 -3;D-5 -7 L0 -3 L-2.6 -3.4;H1 -8 L2.6 -13.4 L5.6 -13 L4.8 -6.8;G5.4 -12.2 L8 -11 L5.4 -10.6;M2.4 -13.2 L2 -15.4 L3.4 -14.4 L4.2 -16 L5 -14.2 L6.2 -14.6 L5.4 -12.8;D5 -10.6 L6.4 -10.2 L5.6 -8;D-3.4 -6.8 L1 -6.6 L-1 -4;~G-.4 -3 L-.4 -.2 L.8 -.2 M1.6 -3 L1.6 -.2 L2.8 -.2;o 4.3 -11.9',
    /* Hund */ rumpf(-9,5.6)+'~H-6 -8.4 C-8.6 -9 -9 -12 -7 -12.6;M1.6 -9.2 L4.6 -5.6 L6.4 -10 L4 -12.4;H3.6 -13.6 L7.4 -13.6 L8.2 -11.6 L11 -10.6 L10.4 -8.8 L5.4 -8.8;D5.4 -8.8 L10.4 -8.8 L8 -7.6;D3.6 -13.8 L2 -13 L2.4 -8.8 L4.8 -10.6;G2.6 -8.6 L5.4 -6.6 L5 -5.4 L2 -7.4;G10.2 -10.9 L11.2 -10.6 L10.8 -9.7;o 7 -11.8',
    /* Schwein */ '~M-6.6 -6.4 C-8.4 -6.8 -8 -9 -9 -8.6;D-3 -4 L-1 -4 L-1.6 0 L-2.8 0;D1 -4 L3 -4 L2.4 0 L1.2 0;H-6.8 -5 L-4.8 -9.4 L1 -10.2 L-1 -4.6;M1 -10.2 L5 -8.4 L5 -4 L-1 -4.6;D-6.8 -5 L-1 -4.6 L5 -4 L3 -2.4 L-5 -2.4;M-6 -4 L-3.8 -4 L-4.6 0 L-5.8 0;M3 -4 L5 -4 L4.8 0 L3.6 0;H3.4 -9.6 L7 -9.2 L9 -6.6 L7.6 -3.6 L4 -4.2;G8 -7.4 L9.8 -7.2 L9.6 -4.8 L7.8 -4.8;M3.6 -9.4 L3.6 -12 L6.4 -9.4;o 6.4 -7.4'
  ];
  function tier(jahr){ return TIERE[((jahr-4)%12+12)%12]; } /* 2024 Drache, 2027 Ziege, 2028 Affe ... alle zwoelf Jahre von vorn */

  /* ----- Schiff mit Drachentanz. Nullpunkt = Deck vorn, das Schiff faehrt nach links ----- */
  var TAENZER=[6,16.5,27,37.5,48], N=26, VON=3, BIS=52;
  var BOOT='<path d="M-12.5 -1.4 L59 -1.4 L57.4 6.4 H-6.6 Z" fill="#8E2226"/><path d="M-12.5 -1.4 L59 -1.4 L58.7 .3 H-11.2 Z" fill="#E2B34C"/><path d="M-7.6 5 H57.7 L57.4 6.4 H-6.6 Z" fill="#5E1518"/>';
  var LICHTER='<g fill="#FFE3A0"><circle cx="-4" cy="2.5" r=".7"/><circle cx="6" cy="2.5" r=".7"/><circle cx="16" cy="2.5" r=".7"/><circle cx="26" cy="2.5" r=".7"/><circle cx="36" cy="2.5" r=".7"/><circle cx="46" cy="2.5" r=".7"/></g>'; /* Lampen am Rumpf, bleiben nachts hell */
  function mensch(x,i){ return '<g transform="translate('+x+' -1.4)"><path d="M-1.3 -3.6 L-1.6 0 H-.4 L0 -2.6 L.4 0 H1.6 L1.3 -3.6 Z" fill="#E2A93A"/><path d="M-1.7 -7 Q0 -8 1.7 -7 L1.5 -3.4 H-1.5 Z" fill="'+(i%2?'#F4F0E6':'#C8322F')+'"/><path d="M-1.55 -4.4 H1.55 V-3.6 H-1.55 Z" fill="'+(i%2?'#C8322F':'#F3D489')+'"/><circle cy="-8.6" r="1.35" fill="'+['#EBBE98','#D9A47C','#F0C8A6'][i%3]+'"/><path d="M-1.4 -8.8 C-1.4 -10.5 1.4 -10.5 1.4 -8.8 Z" fill="#3A2A26"/></g>'; }
  var KOPF='<path d="M1.6 -5 L6.4 -6.8 L4.8 -3.8 L8.6 -2.8 L5.2 -1 L8 1.4 L4.4 1.8 L5.4 4.8 L1.4 3.4 Z" fill="#F09A2E"/><path d="M1 -4.4 C1.6 -7.6 4.6 -9.6 7.2 -9.6 C5 -8.2 4.2 -6.4 3.4 -4 Z" fill="#F3D489"/>'+
    '<g class="maul"><path d="M2.8 .8 L-3 .8 L-7 1.8 C-7.8 3.4 -5.6 4.2 -3 3.7 L2.4 3.4 Z" fill="#B3262A"/><path d="M1 .9 L-3 1 L-6 1.9 C-4.6 2.6 -1 2.4 1 1.9 Z" fill="#FF9C8C"/><path d="M-5.6 3.7 L-5 6.4 L-3.8 3.9 L-2.8 6 L-2 3.6 Z" fill="#2F9E8F"/></g>'+
    '<path d="M3.8 -3.8 C1.4 -5.8 -1.8 -5 -3 -2.6 L-7 -3 C-9.2 -2.8 -9.4 -.4 -7.6 .2 L-3 .8 L3.8 1.2 Z" fill="#DE3A34"/><path d="M-7.4 .2 l.5 1.5 .7 -1.4 .6 1.4 .7 -1.3 .6 1.2 .6 -1.1 Z" fill="#FFFFFF"/><circle cx="-7.8" cy="-2.7" r="1.15" fill="#F3D489"/><circle cx="-7.9" cy="-2.6" r=".4" fill="#8E2226"/><path d="M-3.4 -3 Q-1.6 -6.6 1.4 -4.6 L.6 -3 Z" fill="#2F9E8F"/><circle cx="-1.3" cy="-2.6" r="1.5" fill="#FFFFFF"/><circle cx="-1.7" cy="-2.5" r=".75" fill="#1D1A22"/><path d="M-.4 .1 C.8 -1.4 2.4 -1.2 3 0" fill="none" stroke="#F3D489" stroke-width=".6" stroke-linecap="round"/>'+
    '<path class="bart" d="M-7.6 -.6 C-10 .4 -9.6 2.6 -11.4 3.2" fill="none" stroke="#F3D489" stroke-width=".55" stroke-linecap="round"/>';
  function welle(x,t){ return -17.4+3.5*Math.sin(x*.235+t*.0052)*(.72+.28*Math.min(1,(x+4)/16)); }
  function drache(g,t){
    var oben='', unten='', bauch='', zack='', schuppe='', P=[], i;
    for(i=0;i<=N;i++){ var x=VON+(BIS-VON)*i/N, y=welle(x,t), a=Math.atan((welle(x+.5,t)-welle(x-.5,t))), b=2.75*(1-.8*Math.pow(i/N,2.6)); P.push([x,y,-Math.sin(a),Math.cos(a),b]); }
    function p(q,s){ return (q[0]+q[2]*q[4]*s).toFixed(1)+' '+(q[1]+q[3]*q[4]*s).toFixed(1); }
    P.forEach(function(q,k){ oben+=(k?'L':'M')+p(q,-1); unten='L'+p(q,1)+unten; bauch+=(k?'L':'M')+p(q,.38);
      if(k<N) zack+='M'+p(q,-.9)+'L'+(q[0]+1.7+q[2]*(-q[4]-2)).toFixed(1)+' '+(q[1]+q[3]*(-q[4]-2)).toFixed(1)+'L'+p(P[k+1],-.9)+'Z';
      if(k%2&&k<N-2) schuppe+='M'+p(q,-.72)+'Q'+(q[0]+1.5).toFixed(1)+' '+(q[1]-.35*q[4]).toFixed(1)+' '+p(q,.12); });
    var k=g.k; k[0].setAttribute('d',zack); k[1].setAttribute('d',oben+unten+'Z'); k[2].setAttribute('d',bauch+unten+'Z'); k[3].setAttribute('d',schuppe);
    var e=P[N], w=Math.sin(t*.009)*1.6; k[4].setAttribute('d','M'+e[0]+' '+(e[1]-.7).toFixed(1)+'L'+(e[0]+6)+' '+(e[1]-3.4+w).toFixed(1)+'L'+(e[0]+3.6)+' '+(e[1]-.4+w*.5).toFixed(1)+'L'+(e[0]+6.6)+' '+(e[1]+1.8+w).toFixed(1)+'L'+e[0]+' '+(e[1]+.7).toFixed(1)+'Z');
    var st=''; TAENZER.forEach(function(x){ st+='M'+x+' -6.4L'+x+' '+(welle(x,t)+1).toFixed(1); });
    var hy=welle(VON,t)+.4, py=-19+3*Math.sin(t*.0043), px=-9.6+1.6*Math.cos(t*.0043); st+='M-7.6 -6.4L'+px.toFixed(1)+' '+py.toFixed(1); g.stab.setAttribute('d',st);
    g.perle.setAttribute('transform','translate('+(px-1).toFixed(2)+' '+(py-1).toFixed(2)+')');
    g.kopf.setAttribute('transform','translate('+(VON+.6)+' '+hy.toFixed(2)+') rotate('+(9*Math.sin(t*.0052-.5)).toFixed(1)+')');
    g.maul.setAttribute('transform','rotate('+(-9-9*Math.sin(t*.0105)).toFixed(1)+' 2.4 1)');
    g.leute.forEach(function(m,i){ m.setAttribute('transform','translate('+m.__x+' '+(-1.4-Math.max(0,Math.sin(t*.0104+i*1.3))*.7).toFixed(2)+')'); });
  }
  /* sofort = nach einem Tipp; sonst wartet der Auftritt, bis kein anderes Schiff mehr stoert */
  function tanz(sofort){
    if(tanzt||rafft()||reduce.matches||document.getElementById('e-schiff')) return false;
    var lotse=window.__lotse; if(lotse){ if(sofort) lotse.raeume(); else if(!lotse.darf()) return false; lotse.sperre(true); }
    var vor=svg.querySelector('#gull-f1').parentNode.parentNode, host=el('<g><ellipse cx="23" cy="6.3" rx="38" ry="1.1" fill="#FFFFFF" opacity=".45"/><ellipse class="fs-lhof" cx="26" cy="-15" rx="40" ry="17" fill="url(#fsLaterne)"/><g class="f">'+mensch(-7.6,1)+TAENZER.map(mensch).join('')+BOOT+'</g>'+LICHTER+'<path class="stab" fill="none" stroke="#B98A3A" stroke-width=".6" stroke-linecap="round"/><g class="d"><path fill="#2F9E8F"/><path fill="#DE3A34"/><path fill="#F5BE4B"/><path fill="none" stroke="#FFD98A" stroke-width=".55" stroke-linecap="round"/><path fill="#F09A2E"/></g><g class="kopf">'+KOPF+'</g><g class="perle"><circle r="2.3" fill="#FFE7A8" opacity=".5"/><circle r="1.45" fill="#FFF3CF" stroke="#E2B34C" stroke-width=".4"/></g></g>',vor,vor.parentNode);
    host.setAttribute('id','e-drache'); host.setAttribute('clip-path','url(#panes)');
    var k=host.firstChild, q=function(x){ return host.querySelector(x); }, g={k:q('.d').children,stab:q('.stab'),kopf:q('.kopf'),maul:q('.maul'),perle:q('.perle'),leute:[].slice.call(q('.f').children,0,TAENZER.length+1)};
    g.leute.forEach(function(m,i){ m.__x=i?TAENZER[i-1]:-7.6; });
    if(window.JuliaZeit) window.JuliaZeit.faerben(q('.f'));
    var ich=tanzt={}, t0=performance.now(), AN=4200, HALT=8200, AB=5200, letzt=0, nah=false, zurueck=false, START=292, ZIEL=204, WEG=20, GROSS=1.17;
    function ende(){ if(!zurueck){ zurueck=true; if(window.__nah) window.__nah(false); if(window.__schauEnde) window.__schauEnde(); } }
    if(window.__evtMark) window.__evtMark(AN+HALT+AB);
    (function f(){
      var t=performance.now()-t0;
      if(t>=AN+HALT+AB||!offen()||rafft()||!an()){ ende(); host.remove(); if(tanzt===ich) tanzt=null; if(lotse) lotse.sperre(false); return; }
      requestAnimationFrame(f); if(t-letzt<(window.__spar?45:15)&&letzt) return; letzt=t;
      var x=t<AN?ZIEL+(START-ZIEL)*Math.pow(1-t/AN,2):t<AN+HALT?ZIEL:ZIEL-(ZIEL-WEG)*Math.pow((t-AN-HALT)/AB,1.7);
      k.setAttribute('transform','translate('+x.toFixed(2)+' '+(92.4+Math.sin(t/520)*.4).toFixed(2)+') rotate('+(Math.sin(t/760)*.5).toFixed(2)+' 24 4) scale('+GROSS+')');
      drache(g,t);
      if(!nah&&t>450){ nah=true; if(window.__nah) window.__nah(true); }
      if(t>AN+HALT+500) ende(); else if(window.__schau) window.__schau((x+26)*(stage.clientWidth/390),t>AN&&t<AN+HALT-900);
    })();
    return true;
  }

  /* einmal nach jedem Oeffnen, sobald Julia frei ist */
  var offenSeit=0, gezeigt=false;
  function takt(){
    if(!an()||!offen()){ offenSeit=0; gezeigt=false; return; }
    var t=Date.now(); if(!offenSeit||rafft()) offenSeit=t; if(tanzt) gezeigt=true; /* schon per Tipp gesehen */
    if(!gezeigt&&!tanzt&&window.__lotse&&t-offenSeit<25000) window.__lotse.darf(); /* bis dahin faehrt kein neues Schiff los */
    if(!gezeigt&&!tanzt&&t-offenSeit>7000&&window.JuliaFeste.frei()&&tanz()) gezeigt=true;
  }
  window.JuliaNeujahr={
    /* nach JuliaFeste.init aufrufen */
    init:function(s){
      svg=s; stage=document.getElementById('stage'); var bank=svg&&svg.querySelector('#bank-deko'); if(!bank||!stage||!window.JuliaFeste) return;
      el('<g transform="translate(257 114.4)"><ellipse cx=".4" cy=".1" rx="8.4" ry="1" fill="#1B2A4A" opacity=".22"/>'+falt(tier(window.JuliaFeste.neujahrJahr()))+'</g>',null,bank).setAttribute('class','fs-later');
      setInterval(takt,500);
    },
    /* Tipp aufs Fenster an diesen Tagen: der Drache kommt noch einmal */
    fenster:function(){ return !!svg&&an()&&(!!tanzt||tanz(true)); },
    tier:tier, zeichne:falt, tanz:tanz
  };
})();
