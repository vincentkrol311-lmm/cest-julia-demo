/* Julia – Figur als SVG-Markup mit getrennten Teilen (ohne IDs, beliebig oft klonbar). */
(function(){
  /* v18j3: Kopf-Tiefe (kuerzerer Hals). Standard 25; zum Vergleich per ?hd=15|25|35 umschaltbar */
  var HD=(function(){ var m=/[?&]hd=(\d+)/.exec((typeof location!=='undefined'&&location.search)||''); return m? +m[1] : 25; })();
  function arm(cls, mirror){
    var a = '<g class="arm '+cls+'"><g class="sw">'+
      '<path class="sleeve" d="M164,202 C164,190 192,190 192,202 L190,256 L166,256 Z"/>'+
      '<circle class="sleeve elbow" cx="178" cy="253" r="12"/>'+ /* v15b: runde Ellenbogen-Kappe, kein Knick beim Beugen */
      '<g class="fore">'+
        '<path class="sleeve" d="M166,250 L190,250 L188,302 L168,302 Z"/>'+
        '<rect x="167" y="296" width="22" height="6" rx="2.5" fill="#33508F"/>'+
        '<g class="hand"><ellipse class="skin" cx="178" cy="313" rx="10.5" ry="12.5"/>'+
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
    '<g class="root"><g class="core">'+
      /* Oberkörper */
      '<g class="torso">'+
        '<path class="blouse" d="M64,190 C78,182 100,180 104,182 L136,182 C140,180 162,182 176,190 C190,196 192,214 192,240 L192,520 L48,520 L48,240 C48,214 50,196 64,190 Z"/>'+
        '<path class="blouse-s" d="M168,190 C188,198 192,216 192,240 L192,520 L166,520 Z"/>'+
      '</g>'+
      /* Namensschild auf der Weste (hinter den Armen) */
      '<g class="nbadge" data-x="123.9" data-y="254" data-s="0.6" transform="translate(123.9 254) scale(0.6)">'+
        '<g class="nbadge-read">'+
        '<rect class="nb-plate" x="0" y="0" width="64.3" height="28" rx="3.2"/>'+
        '<g transform="translate(3.2 6.2) scale(0.1806) translate(0 -13.25)"><path class="nb-rhino" d="m135.26,82.24l1.12,1.34c.22.26.29.66-.05.66h-14.55c-.31,0-.19-.33-.04-.6l.99-1.73-.59-2.2,2.92-5.22-2.88-5.03s3.7-2.87,4.36-6.2l6.58,8.59,2.14,10.4Zm-61.27-8.73c-3.82,1.87-9.05.5-9.05.5,2,2.39,1.67,7.29.68,9.26h13.39c.33,0,.27-.39.04-.62l-1.21-1.21c1.57-3.34-3.86-7.93-3.86-7.93Zm53.88-22.77c-.33-3.67-4-10.01-5.67-12.34-1.67-2.34-10.87-1.33-16.21,1.33-5.34,2.67-6.34,15.35-6.34,15.35-1.62-7.41,2.9-14.45,2.9-14.45-10.01,2-29.75-17.93-29.75-17.93,9.67,17.01,3.83,28.38,3.83,28.38,5.67-18.68-12.01-40.7-20.68-37.7-8.67,3-25.16,13.36-25.57,16.61-.96,7.57,3.24,18.77,3.24,18.77-5.29-7.68-4.68-18.15-4.68-18.15,0,0-1.25.94-1.72,1.19-.15-1.63-.39-2.97-.78-2.54-.29.33-2.08,3.01-2.77,4.57-.18.4-.21.81-.16,1.18-.09.12-.18.25-.26.38-1.33,2-2.09,5.18-3.46,8.59-1.37,3.41-5.63,7.51-5.63,7.51-2.56-.51-5.29-5.12-5.29-3.24s1.02,4.27,1.02,4.27C3.76,51.32-.21,39.3,0,45.18c0,0,.57,11.9,11.05,19.56l.98,2.26s.43-.63,1.03-1.53c.68.59,2,.88,2.95.04,1.54-1.37,7.54.66,9.08-3.26l14.68-4.04c0-2-3.17-6.47-3.17-6.47,0,0,6.71,5.09,5.91,15.09-.58,7.29,8.34,11.76,10.59,12.77.24.11.29.42.09.6l-3.37,3.04-1.28,1.43c-.26.3-.54.76-.14.76h17.47c.23,0,.29-.13.12-.3l-1.57-1.57c-.08-.08-.11-.2-.08-.31.32-1.09,1.88-6.89-1.05-8.89-3.34-2.28-6.67-4.61-18.01-7.95,0,0,5.93.26,18.01,5.61,10.68,4.73,16.35-4.75,20.68-4.95,4.34-.2,19.9,4.46,19.9,4.46-3-4.67-3.47-9.43-3.47-9.43,2.67,8.67,8.26,12.97,8.26,12.97l-3.67,7.67-1.98,1.76c-.36.32-.13.91.35.91h15.58c.14,0,.21-.11.16-.24l-.53-1.31c-.03-.07-.02-.16.01-.23l4.8-8.96c.09-.17.09-.37,0-.53l-2.85-5.07c5.67-2.67,7.34-14.68,7.34-14.68,4,6.67,9.34,6.01,9.34,6.01-6.67-2.67-9.34-9.67-9.34-9.67Zm-102.34.72c-.03.61-.42,1.22-1.3,1.6-.4.17-.77.11-1.33.25-.34.09-1.38.73-1.38.73,0,0,.53-2.62,1.9-3.87s3.19-1.08,3.19-1.08c0,0-1.17.73-1.46.98.26.51.41,1.04.39,1.39Z"/></g>'+
        '<text class="nb-name" x="29.5" y="13.6" textLength="31.6" lengthAdjust="spacing">Julia</text><line class="nb-rule" x1="35.82" y1="16.55" x2="54.78" y2="16.55"/>'+
        '<text class="nb-org" x="29.5" y="22.9" textLength="31.6" lengthAdjust="spacing">CEST TEAM</text>'+
        '</g>'+
      '</g>'+
      /* Arme (links gespiegelt) */
      arm('arm-l', true) + arm('arm-r', false) +
      /* Haar hinten + Kopfrückseite */
      '<g transform="translate(0 '+HD+')"><g class="hd"><g class="hdsw">'+
        '<path class="hair" d="M120,36 C78,36 58,70 58,108 C58,134 52,152 54,172 C55,186 48,196 56,208 C64,220 82,214 88,204 C89,'+(201-HD)+' 96,'+(189-HD)+' 100,'+(181-HD)+' L140,'+(181-HD)+' C144,'+(189-HD)+' 151,'+(201-HD)+' 152,'+(213-HD)+' C158,214 176,220 184,208 C192,196 185,186 186,172 C188,152 182,134 182,108 C182,70 162,36 120,36 Z"/>'+
        '<path class="hair-d" d="M60,150 C62,170 58,190 66,206 C58,196 52,184 54,170 Z M180,150 C178,170 182,190 174,206 C182,196 188,184 186,170 Z"/>'+
      '</g></g></g>'+
      /* Hals, Ausschnitt, Kragen */
      '<path class="skin-d" d="M104,140 L104,186 Q120,200 136,186 L136,140 Z"/>'+
      '<path class="skin-d" d="M104,182 L120,226 L136,182 Z"/>'+
      '<path class="collar" d="M102,178 L90,201 L120,234 L120,214 Z"/>'+
      '<path class="collar" d="M138,178 L150,201 L120,234 L120,214 Z"/>'+
      '<path class="line" d="M120,234 L120,520"/>'+
      '<circle class="btn" cx="120" cy="266" r="2.6"/><circle class="btn" cx="120" cy="296" r="2.6"/>'+
      /* v15c: Namensschild sitzt jetzt vor den Armen im Markup (=hinter dem Arm) */
      /* Kopf vorn */

      '<g transform="translate(0 '+HD+')"><g class="hd"><g class="hdsw">'+
        '<ellipse class="skin" cx="79" cy="114" rx="5.5" ry="8.5"/><ellipse class="skin" cx="161" cy="114" rx="5.5" ry="8.5"/>'+
        '<circle class="pearl" cx="79" cy="125" r="3"/><circle class="pearl" cx="161" cy="125" r="3"/>'+
        '<path class="skin" d="M80,98 C80,64 100,52 120,52 C140,52 160,64 160,98 C160,128 148,152 120,155 C92,152 80,128 80,98 Z"/>'+
        '<circle class="blush" cx="95.5" cy="129" r="6.6"/><circle class="blush" cx="144.5" cy="129" r="6.6"/>'+
        /* Brauen */
        '<path class="brow brow-l" d="M91,97 Q102,90 113,95"/><path class="brow brow-r" d="M127,95 Q138,90 149,97"/>'+
        /* Augen */
        '<g class="eyes">'+
          '<g class="eye eye-l"><ellipse class="white" cx="102" cy="110" rx="8.6" ry="9.2"/>'+
          '<g class="pupils"><circle class="iris" cx="102" cy="110.5" r="6.4"/><circle class="iris-r" cx="102" cy="110.5" r="6.4"/><circle class="pupil" cx="102" cy="110.5" r="3.1"/><circle class="white" cx="99.9" cy="108" r="1.9"/><circle class="white" cx="104.6" cy="113" r="1"/></g>'+
          '<path class="lash" d="M92.5,107 Q102,98.5 111.5,107 M92.5,107 l-3,-2.4"/></g>'+
          '<g class="eye eye-r"><ellipse class="white" cx="138" cy="110" rx="8.6" ry="9.2"/>'+
          '<g class="pupils"><circle class="iris" cx="138" cy="110.5" r="6.4"/><circle class="iris-r" cx="138" cy="110.5" r="6.4"/><circle class="pupil" cx="138" cy="110.5" r="3.1"/><circle class="white" cx="135.9" cy="108" r="1.9"/><circle class="white" cx="140.6" cy="113" r="1"/></g>'+
          '<path class="lash" d="M128.5,107 Q138,98.5 147.5,107 M147.5,107 l3,-2.4"/></g>'+
        '</g>'+
        '<g class="happy-eyes"><path class="happy" d="M93,114 Q102,102 111,114"/><path class="happy" d="M129,114 Q138,102 147,114"/></g>'+
        '<g class="lids" aria-hidden="true"><path class="lid" d="M93,111 Q102,120 111,111"/><path class="lid" d="M129,111 Q138,120 147,111"/></g>'+
        '<path class="nose" d="M120,118 Q124,128 118,132"/>'+
        /* Mundvarianten */
        '<path class="m-smile" d="M109,140 Q120,149 131,140"/>'+
        '<g class="m-open"><path d="M107,137 Q120,140 133,137 Q132,155 120,155 Q108,155 107,137 Z" fill="#8E2F3A"/><path d="M109,138 Q120,141 131,138 L130.5,142 Q120,145 109.5,142 Z" fill="#fff"/><ellipse cx="120" cy="150" rx="6.5" ry="3.6" fill="#E8837E"/></g>'+
        '<ellipse class="m-think" cx="124" cy="143" rx="4" ry="3.3" fill="#B5524D"/>'+
        '<path class="m-peek" d="M111,140 Q120,148 129,141" fill="none" stroke="#B5524D" stroke-width="2.8" stroke-linecap="round"/>'+
        /* Haar vorn: Seitenscheitel */
        '<path class="hair" d="M76,114 C70,66 92,38 122,38 C152,38 170,66 164,114 C162,88 150,72 128,64 C112,70 92,84 76,114 Z"/>'+
        '<path class="hair-l" d="M94,52 C110,43 132,43 148,53"/>'+
      '</g></g></g>'+
      /* Denkpose: Hand leicht an die Wange/Kinn, nicht der erhobene Finger */
      '<g class="think-arm">'+
        '<path class="sleeve" d="M72,198 C54,204 40,220 36,240 C34,252 48,258 58,248 L80,214 C82,204 82,198 72,198 Z"/>'+
        '<path class="sleeve" d="M40,236 C32,252 46,266 64,252 L106,182 C114,172 108,164 96,172 L48,238 Z"/>'+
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
    '</g></g></svg>';
  }
  var RHINO = 'm135.26,82.24l1.12,1.34c.22.26.29.66-.05.66h-14.55c-.31,0-.19-.33-.04-.6l.99-1.73-.59-2.2,2.92-5.22-2.88-5.03s3.7-2.87,4.36-6.2l6.58,8.59,2.14,10.4Zm-61.27-8.73c-3.82,1.87-9.05.5-9.05.5,2,2.39,1.67,7.29.68,9.26h13.39c.33,0,.27-.39.04-.62l-1.21-1.21c1.57-3.34-3.86-7.93-3.86-7.93Zm53.88-22.77c-.33-3.67-4-10.01-5.67-12.34-1.67-2.34-10.87-1.33-16.21,1.33-5.34,2.67-6.34,15.35-6.34,15.35-1.62-7.41,2.9-14.45,2.9-14.45-10.01,2-29.75-17.93-29.75-17.93,9.67,17.01,3.83,28.38,3.83,28.38,5.67-18.68-12.01-40.7-20.68-37.7-8.67,3-25.16,13.36-25.57,16.61-.96,7.57,3.24,18.77,3.24,18.77-5.29-7.68-4.68-18.15-4.68-18.15,0,0-1.25.94-1.72,1.19-.15-1.63-.39-2.97-.78-2.54-.29.33-2.08,3.01-2.77,4.57-.18.4-.21.81-.16,1.18-.09.12-.18.25-.26.38-1.33,2-2.09,5.18-3.46,8.59-1.37,3.41-5.63,7.51-5.63,7.51-2.56-.51-5.29-5.12-5.29-3.24s1.02,4.27,1.02,4.27C3.76,51.32-.21,39.3,0,45.18c0,0,.57,11.9,11.05,19.56l.98,2.26s.43-.63,1.03-1.53c.68.59,2,.88,2.95.04,1.54-1.37,7.54.66,9.08-3.26l14.68-4.04c0-2-3.17-6.47-3.17-6.47,0,0,6.71,5.09,5.91,15.09-.58,7.29,8.34,11.76,10.59,12.77.24.11.29.42.09.6l-3.37,3.04-1.28,1.43c-.26.3-.54.76-.14.76h17.47c.23,0,.29-.13.12-.3l-1.57-1.57c-.08-.08-.11-.2-.08-.31.32-1.09,1.88-6.89-1.05-8.89-3.34-2.28-6.67-4.61-18.01-7.95,0,0,5.93.26,18.01,5.61,10.68,4.73,16.35-4.75,20.68-4.95,4.34-.2,19.9,4.46,19.9,4.46-3-4.67-3.47-9.43-3.47-9.43,2.67,8.67,8.26,12.97,8.26,12.97l-3.67,7.67-1.98,1.76c-.36.32-.13.91.35.91h15.58c.14,0,.21-.11.16-.24l-.53-1.31c-.03-.07-.02-.16.01-.23l4.8-8.96c.09-.17.09-.37,0-.53l-2.85-5.07c5.67-2.67,7.34-14.68,7.34-14.68,4,6.67,9.34,6.01,9.34,6.01-6.67-2.67-9.34-9.67-9.34-9.67Zm-102.34.72c-.03.61-.42,1.22-1.3,1.6-.4.17-.77.11-1.33.25-.34.09-1.38.73-1.38.73,0,0,.53-2.62,1.9-3.87s3.19-1.08,3.19-1.08c0,0-1.17.73-1.46.98.26.51.41,1.04.39,1.39Z';
  function rhinoPin(title){
    return '<svg xmlns="http://www.w3.org/2000/svg" class="rhino-pin" viewBox="0 13.25 127.75 72" focusable="false" aria-hidden="true">'+(title||'')+'<path fill="#E85D04" d="'+RHINO+'"/></svg>';
  }
  window.Julia = { markup: markup, rhinoPin: rhinoPin, rhinoPath: RHINO, headBox: '42 54 156 156', stageBox: '0 -45 240 375' };

})();
