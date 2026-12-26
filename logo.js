// Hand-drawn slab alphabet for the two-line title.
(()=>{
  const data={
    B:[83,'M0 0H65L79 12V41L70 49L82 59V88L69 100H0V85H7V15H0ZM32 18V41H50L54 37V22L50 18ZM32 58V82H52L56 78V62L52 58Z'],
    A:[90,'M0 100V83H6L22 16H16V0H72V16H67L84 83H90V100H49V83H57L55 73H32L30 83H38V100ZM35 55H52L44 18Z'],
    C:[80,'M13 0H67L79 12V39L52 42V23L48 19H32L28 23V77L32 81H48L52 77V59L79 61V88L67 100H13L1 88V12Z'],
    K:[88,'M0 0H40V16H33V42L54 16H48V0H87V16H81L56 45L81 84H88V100H46V84H52L37 60L33 66V84H39V100H0V84H7V16H0Z'],
    L:[74,'M0 0H44V17H34V80H50V57H73V100H0V83H7V17H0Z'],
    O:[82,'M13 0H69L81 12V88L69 100H13L1 88V12ZM32 19L28 23V77L32 81H50L54 77V23L50 19Z'],
    T:[86,'M0 0H86V34H66V18H56V83H66V100H20V83H30V18H20V34H0Z'],
    R:[87,'M0 0H67L79 12V47L68 57L81 83H87V100H55L38 62H33V83H41V100H0V83H7V17H0ZM33 18V44H50L54 40V22L50 18Z'],
    Y:[88,'M0 0H41V17H34L45 42L56 17H49V0H88V17H82L57 61V83H66V100H22V83H31V61L6 17H0Z'],
    E:[78,'M0 0H77V32H55V18H33V41H60V58H33V82H55V68H77V100H0V83H7V17H0Z']
  };
  let out='<defs>';
  for(const [id,a,b] of [['cream','#fffeed','#ffe6b2'],['gold','#ffea62','#ffaf14']]){
    out+='<linearGradient id="'+id+'" x2="0%" y2="100%"><stop stop-color="'+a+'"/><stop offset="100%" stop-color="'+b+'"/></linearGradient>';
  }
  out+='<path id="star" d="M0 -27L7 -9L27 -8L11 5L16 24L0 13L-16 24L-11 5L-27 -8L-7 -9Z"/>';
  for(let [id,str,y,w,h] of [['cream','BACKLOT',57,588,123],['gold','ROYALE',185,554,140]]){
    let x=0,g='';
    for(const ch of str){
      const [len,d]=data[ch];
      g+='<path transform="translate('+x+' 0)" d="'+d+'"/>';x+=len+5;
    }
    out+='<g id="word'+id+'" transform="translate('+(320-w/2)+' '+y+') scale('+(w/(x-5))+' '+h/100+')" fill-rule="evenodd">'+g+'</g>';
  }
  const ink='#301728';
  out+='</defs><g stroke-linejoin="round" stroke="'+ink+'">';
  for(let k of [-1,1]){
    out+='<g transform="translate(320,32) scale('+k+',1)" stroke-width="5" fill="#ffcd36"><path d="M38 2L173 7L49 11ZM39 -11L134 -7L46 -3Z"/><use href="#star" transform="translate(77,-23) scale(.43)" stroke-width="8"/></g>';
  }
  out+='<use href="#star" transform="translate(320,27)" fill="#ffcc2a" stroke-width="6"/>';
  for(const id of ['cream','gold']){
    const u='<use href="#word'+id+'" ';
    out+=u+'y="14" stroke-width="16" fill="'+ink+'"/>'+u+'stroke-width="15" fill="'+ink+'"/>'+u+'y="8" stroke="#a84120" stroke-width="2" fill="#a84120"/>'+u+'stroke-width="6" fill="'+ink+'"/>'+u+'fill="url(#'+id+')" stroke="none"/>';
  }
  out+='<g fill="#371e29" stroke-width="3"><path d="M65 345L575 345L558 389H82Z"/></g></g>';
  out+='<g fill="#ffd33d"><use href="#star" transform="translate(103 367) scale(.42)"/><use href="#star" transform="translate(537 367) scale(.42)"/></g><text x="320" y="376" text-anchor="middle" font-size="25" letter-spacing="1.5" textLength="380" lengthAdjust="spacingAndGlyphs" font-family="sans-serif" font-weight="900" fill="#fff3ce">ひとり用バトルロワイヤル FPS</text>';
  $('logo').innerHTML=out;
})();
