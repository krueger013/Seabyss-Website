/* SB KARDS — Les Treize Couronnes.
   Module optionnel chargé après le moteur : il ajoute les Champions sans modifier
   le stockage des profils ni les sauvegardes de progression existantes. */
(() => {
  'use strict';

  const RECORD_KEY = 'sb.champions13.v1';
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII'];
  const d13 = (counts) => Object.entries(counts).flatMap(([id, count]) => Array.from({ length: count }, () => Number(id)));

  // Chaque deck est un choix volontaire de cartes de haut rang du jeu existant.
  // Les clés sont les identifiants de cartes, les valeurs leur nombre d'exemplaires.
  const CHAMPIONS = [
    {
      id: 'cendrelune', name: 'Cendrelune', title: 'Veilleuse des braises', style: 'Brasier royal', family: 'Feu · Brasier',
      avatar: 159, color: '#ff9b5c',

      deckName: 'Brasier des rois',
      deck: d13({ 31: 2, 95: 3, 149: 2, 152: 2, 158: 1, 159: 3, 193: 1, 196: 1, 197: 1, 211: 1, 213: 2, 309: 1, 325: 2, 330: 3, 332: 1, 335: 2, 339: 1, 357: 1, 374: 1, 465: 1, 471: 1, 524: 2, 550: 1, 584: 2 }),


    },
    {
      id: 'mareor', name: 'Maréor', title: 'Tyran des abysses', style: 'Lame de fond', family: 'Eau · Abysses',
      avatar: 386, color: '#5fd4ff',

      deckName: 'Lames de l’abîme',
      deck: d13({ 3: 1, 37: 1, 62: 1, 94: 2, 166: 2, 170: 2, 172: 1, 173: 2, 174: 2, 175: 2, 200: 1, 201: 1, 202: 1, 203: 1, 216: 1, 217: 2, 218: 1, 219: 2, 223: 1, 253: 1, 307: 2, 370: 2, 386: 2, 394: 2, 399: 1, 461: 1, 493: 1, 542: 1 }),


    },
    {
      id: 'sylvea', name: 'Sylvéa', title: 'Reine des mille dards', style: 'Ruche vorace', family: 'Insecte · Ruche',
      avatar: 277, color: '#b6f36d',

      deckName: 'Ruche d’émeraude',
      deck: d13({ 156: 2, 180: 2, 268: 1, 269: 2, 273: 2, 274: 2, 275: 2, 276: 2, 277: 2, 282: 1, 283: 2, 284: 2, 285: 2, 289: 1, 290: 1, 293: 1, 328: 2, 347: 2, 395: 2, 457: 2, 469: 1, 515: 2, 554: 1, 568: 1 }),


    },
    {
      id: 'nyxar', name: 'Nyxar', title: 'Empereur du crépuscule', style: 'Dîme des âmes', family: 'Ténèbres · Sacrifices',
      avatar: 492, color: '#d59cff',

      deckName: 'Cour des ombres',
      deck: d13({ 29: 2, 46: 2, 67: 1, 69: 2, 76: 1, 77: 1, 107: 2, 126: 1, 140: 1, 207: 1, 253: 1, 306: 2, 367: 2, 390: 2, 418: 1, 429: 2, 432: 2, 435: 1, 439: 1, 442: 1, 448: 1, 454: 2, 466: 1, 492: 1, 522: 2, 562: 1, 581: 1, 582: 2 }),


    },
    {
      id: 'aureline', name: 'Auréline', title: 'Archonte de l’aube', style: 'Jugement céleste', family: 'Lumière · Rédemption',
      avatar: 387, color: '#ffe889',

      deckName: 'Jugement céleste',
      deck: d13({ 44: 1, 62: 1, 101: 1, 102: 1, 108: 2, 116: 1, 122: 1, 124: 1, 127: 1, 130: 1, 131: 1, 139: 1, 141: 2, 142: 1, 143: 2, 188: 1, 322: 2, 373: 2, 376: 2, 387: 2, 396: 2, 430: 1, 431: 2, 460: 2, 463: 2, 496: 2, 566: 1, 586: 1 }),


    },
    {
      id: 'khepri', name: 'Khepri', title: 'Pharaon d’obsidienne', style: 'Tombeau éternel', family: 'Terre · Tombeaux',
      avatar: 353, color: '#efc86f',

      deckName: 'Tombeau des rois',
      deck: d13({ 71: 1, 109: 2, 126: 1, 238: 1, 253: 1, 327: 1, 329: 1, 340: 2, 341: 2, 342: 2, 344: 2, 347: 2, 351: 2, 353: 2, 355: 2, 357: 2, 358: 2, 360: 1, 361: 1, 362: 1, 372: 2, 381: 1, 436: 1, 462: 2, 494: 1, 546: 1, 583: 1 }),


    },
    {
      id: 'taranor', name: 'Taranor', title: 'Dragon des tempêtes', style: 'Cataclysme astral', family: 'Univers · Astres',
      avatar: 400, color: '#8bd8ff',

      deckName: 'Orage sidéral',
      deck: d13({ 110: 2, 111: 1, 184: 2, 186: 2, 191: 2, 205: 1, 206: 1, 207: 1, 221: 2, 222: 2, 223: 2, 232: 2, 238: 1, 239: 2, 240: 1, 247: 1, 252: 2, 253: 1, 303: 2, 400: 1, 435: 1, 464: 1, 470: 1, 491: 1, 521: 3, 523: 1, 558: 1 }),


    },
    {
      id: 'zahir', name: 'Zahïr', title: 'Sultan des mirages', style: 'Sables et sortilèges', family: 'Feu & Terre · Pièges',
      avatar: 330, color: '#ffd166',

      deckName: 'Sables et sortilèges',
      deck: d13({ 31: 2, 90: 2, 159: 2, 196: 1, 197: 1, 213: 2, 253: 2, 325: 2, 329: 2, 330: 2, 332: 2, 335: 1, 351: 2, 353: 2, 358: 1, 362: 1, 363: 2, 376: 2, 418: 1, 494: 2, 524: 2, 546: 1, 550: 1, 584: 2 }),


    },
    {
      id: 'forgrim', name: 'Forgrim', title: 'Maître des automates', style: 'Forge de guerre', family: 'Terre · Machines',
      avatar: 462, color: '#e3aa6a',

      deckName: 'Légion mécanique',
      deck: d13({ 71: 2, 73: 2, 75: 1, 90: 2, 109: 2, 114: 1, 126: 1, 127: 1, 143: 1, 196: 1, 238: 1, 253: 1, 327: 2, 329: 2, 340: 1, 351: 2, 358: 1, 362: 1, 363: 2, 369: 2, 372: 1, 392: 2, 409: 1, 436: 1, 462: 2, 494: 2, 546: 1, 583: 1 }),


    },
    {
      id: 'xenya', name: 'Xénya', title: 'Reine des essaims cosmiques', style: 'Nid orbital', family: 'Insecte & Univers · Kepler',
      avatar: 522, color: '#9cffbf',

      deckName: 'Ruche de Kepler',
      deck: d13({ 71: 1, 127: 1, 229: 2, 247: 1, 274: 1, 276: 1, 277: 2, 283: 2, 285: 1, 290: 1, 293: 1, 395: 1, 452: 2, 457: 1, 470: 1, 511: 2, 513: 2, 515: 2, 521: 3, 522: 1, 523: 1, 524: 2, 525: 2, 527: 2, 528: 2, 554: 1, 558: 1 }),


    },
    {
      id: 'vesper', name: 'Vesper', title: 'Spectre des heures brisées', style: 'Horloge des disparus', family: 'Ténèbres & Univers · Échos',
      avatar: 435, color: '#b8a8ff',

      deckName: 'Horloge des disparus',
      deck: d13({ 402: 1, 419: 2, 422: 2, 424: 2, 426: 2, 427: 2, 429: 2, 430: 2, 431: 2, 432: 2, 433: 2, 434: 2, 435: 3, 437: 1, 438: 1, 439: 2, 440: 1, 441: 1, 442: 2, 443: 1, 444: 1, 445: 1, 446: 1, 447: 1, 448: 1 }),


    },
    {
      id: 'solmyr', name: 'Solmyr', title: 'Fléau du zénith', style: 'Cour des dragons', family: 'Feu & Univers · Dragons',
      avatar: 95, color: '#ffb347',

      deckName: 'Cours des dragons',
      deck: d13({ 31: 2, 95: 4, 143: 1, 159: 1, 184: 2, 191: 1, 193: 1, 196: 1, 197: 1, 211: 1, 222: 1, 223: 1, 236: 1, 238: 2, 239: 1, 243: 1, 253: 1, 325: 2, 330: 1, 332: 1, 335: 2, 352: 2, 357: 1, 374: 1, 452: 2, 464: 1, 477: 1, 491: 1, 550: 1, 558: 1 }),


    },
    {
      id: 'orakhos', name: 'Orakhos', title: 'Dévoreur de couronnes', style: 'Panthéon du néant', family: 'Univers & Ténèbres · Apocalypse',
      avatar: 388, color: '#f39bff',

      deckName: 'Panthéon du néant',
      deck: d13({ 31: 2, 46: 2, 71: 1, 109: 2, 111: 2, 127: 1, 143: 2, 184: 2, 191: 1, 197: 1, 207: 1, 213: 2, 223: 2, 239: 1, 253: 2, 307: 2, 353: 2, 386: 1, 387: 1, 388: 2, 400: 1, 435: 1, 452: 2, 464: 1, 521: 1, 550: 1, 558: 1 }),


    },
  ].map((d,i) => {
    // Each pair supports a different game plan. Keep all five trap slots legal.
    const tactics = [[65,223],[6,12],[13,71],[73,6],[71,78],[12,6],[66,13],[65,6],[78,12],[13,223],[6,71],[67,65],[6,223]][i];
    const deck = d.deck.slice();
    for (const id of tactics) {
      if (deck.filter(x=>x===id).length>=3) continue;
      const slot = deck.findIndex(x=>x!==d.avatar && !low(x) && !isTrap(x) && tier(x)<3 && !tactics.includes(x));
      if (slot>=0) deck.splice(slot,1,id);
      else if(deck.length<40) deck.push(id);
    }
    return Object.freeze({...d, deck:Object.freeze(deck),wall:0,actions:5,opening:0});
  });
  const plans13 = [
    'Enchaîne les sorts et termine au feu direct.', 'Écarte tes défenseurs avant de lancer l’assaut.',
    'Pioche pour maintenir une armée nombreuse.', 'Sacrifie les petites unités pour imposer ses monstres.',
    'Protège ses attaquants et renouvelle sa main.', 'Retourne ta ligne de défense contre toi.',
    'Prépare ses sorts avant une rafale de dégâts.', 'Élimine les bloqueurs et frappe sans attendre.',
    'Conserve ses pièges pour protéger ses machines.', 'Déploie son essaim avant de jouer ses sorts en chaîne.',
    'Épuise tes ressources et conserve les siennes.', 'Ouvre une brèche puis achève le duel à distance.',
    'Combine sacrifices et sorts pour préparer un coup fatal.'
  ];
  const unlocked13 = () => regional.length===4 && regional.every(n=>n===6) && progress41.length===5 && progress41.every(n=>n===13);
  function score13(c,offer,seen,damage) {
    if (!champ13) return 0;
    const i=champ13.i, id=c.id, army=A.units.length, pressure=seen.reduce((v,u)=>v+atk(u),0);
    const swarm=[2,9].includes(i), burn=[0,6,7,11,12].includes(i);
    let bonus=0;
    if (atk(c)) {
      const setup=A.hand.some(x=>atk(x)&&tribute(x)===army+1);
      if (!offer.length && setup && army<2) bonus+=swarm?14:9;
      if (!offer.length && (army===0 || swarm && army<3)) bonus+=6;
      if (offer.length) bonus-=offer.filter(u=>ready79(u)&&atk(u)>=atk(c)-1).length*7;
      if ([3,12].includes(i)&&offer.length&&offer.every(u=>atk(u)<=2)) bonus+=6;
    } else if (isTrap(id)) {
      if (pressure>=A.hp || !army) bonus+=12;
      if ([4,8].includes(i)&&!A.trap) bonus+=8;
    } else {
      if (id===6&&seen.length) bonus+=Math.min(14,Math.max(...seen.map(atk))*2);
      if ([13,63,70,71].includes(id)&&A.deck.length>4) bonus+=A.hand.length<4?10:A.hand.length>=7?-17:0;
      if (damage && burn) bonus+=P.hp<=9?12:3;
      if (!A.spells && A.hand.some(x=>[221,222,223].includes(x.id)) && ![221,222,223].includes(id)) bonus+=7;
      if ([1,5,7,10].includes(i)&&[6,12,79].includes(id)&&seen.length) bonus+=6;
    }
    return bonus;
  }
  Object.freeze(CHAMPIONS);

  let wins13 = Array(CHAMPIONS.length).fill(0);
  let pick13 = 0;
  let champ13 = null;
  try {
    const stored = JSON.parse(db29.getItem(RECORD_KEY) || 'null');
    if (Array.isArray(stored) && stored.length === CHAMPIONS.length && stored.every((n) => Number.isSafeInteger(n) && n >= 0 && n < 1e9)) wins13 = stored;
  } catch {}

  const esc13 = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bounty13 = (i) => 400 + i * 100;
  const repeatReward13 = (i) => 70 + i * 10;
  const cleared13 = () => wins13.filter((n) => n > 0).length;

  function saveRecord13() {
    try { db29.setItem(RECORD_KEY, JSON.stringify(wins13)); return true; } catch { return false; }
  }

  function championDeck13(i) {
    return CHAMPIONS[i] ? CHAMPIONS[i].deck.slice() : [];
  }

  const CSS13 = "\n#champions13{width:min(920px,96vw);max-width:none;height:min(660px,94dvh);max-height:none;box-sizing:border-box;padding:0;border:1px solid #375363;border-radius:22px;background:#091621;color:#f4f5ed;font:15px system-ui;overflow:hidden}\n#champions13[open]{display:flex;flex-direction:column}\n#champions13::backdrop{background:#020910db;backdrop-filter:blur(6px)}\n#champions13 *{box-sizing:border-box}\n#champions13 button{font:inherit;box-shadow:none;margin:0;min-height:0;letter-spacing:normal;text-transform:none;cursor:pointer}\n#champions13 button:focus-visible{outline:2px solid white;outline-offset:-3px}\n.champHead13{display:flex;align-items:center;gap:18px;padding:18px 24px;border-bottom:1px solid #ffffff19}\n#champTitle13{margin:0;font:700 28px Georgia;color:#fff6de}\n.champTally13{margin-left:auto;color:#ecc784}\n#champClose13{background:#152b39;border:0;border-radius:50%;color:white;width:36px;height:36px;padding:0}\n.champBody13{display:grid;grid-template-columns:260px 1fr;min-height:0;flex:1}\n#champRoster13{display:flex;flex-direction:column;gap:4px;padding:12px;overflow:auto;scrollbar-width:thin;background:#07121c}\n#champRoster13 button{flex:none;display:flex;align-items:center;gap:10px;background:transparent;border:1px solid transparent;border-radius:11px;padding:7px 10px;color:#bfd2de;text-align:left;width:100%}\n#champRoster13 button:hover{background:#132636}\n#champRoster13 button[aria-pressed=true]{background:#193341;color:white;border-color:#7097a2}\n#champRoster13 .mini18,.champCard13 .mini18{display:block;width:36px;height:36px;border-radius:9px;flex:none}\n.champRank13{font:12px monospace;color:#86a1b2}\n.champMark13{margin-left:auto;color:#ffd589}\n#champDetail13{overflow:auto;padding:clamp(16px,3vw,38px);background:radial-gradient(ellipse at 50% 0,color-mix(in srgb,var(--hue) 18%,transparent),transparent 65%);text-align:center}\n.champArt13 .mini18{display:block;width:clamp(100px,19vh,162px);aspect-ratio:1;height:auto;margin:0 auto 18px;border:2px solid var(--hue);border-radius:24%;box-shadow:0 10px 34px #0007}\n#champDetail13 h3{font:700 clamp(30px,4vw,44px) Georgia;color:#fff8ea;margin:5px 0}\n#champDetail13 small{color:var(--hue);font:700 12px system-ui;letter-spacing:1.6px;text-transform:uppercase}\n#champDetail13 p{font:16px/1.5 system-ui;color:#c2d6dd;margin:10px auto 18px;max-width:390px}\n#champFight13{background:#f4d598;color:#14202a;border:0;padding:14px 30px;border-radius:12px;font-weight:750!important;width:min(100%,360px)}\n#champFight13:hover{background:#ffeabd}\n.champReward13{color:#dec99f;font-size:14px;margin:12px auto 20px}\n#champDetail13 details{border-top:1px solid #ffffff24;padding:14px 0}\n#champDetail13 summary{cursor:pointer;color:#d0e5ed}\n.champCard13{display:flex;align-items:center;gap:10px;text-align:left;padding:6px;border-bottom:1px solid #ffffff15}\n.champCard13 em{margin-left:auto}\n.champPortrait13 .mini18{display:block;width:46px;height:46px;border-radius:12px}\n@media(max-width:700px){\n.champHead13{padding:12px;gap:8px}#champTitle13{font-size:22px}.champTally13{font-size:12px}\n.champBody13{display:flex;flex-direction:column}#champRoster13{flex:none;flex-direction:row;padding:8px;scroll-snap-type:x proximity}\n#champRoster13 button{width:auto;flex-direction:column;gap:4px;padding:6px;font-size:12px;scroll-snap-align:center;position:relative;min-width:74px}\n.champRank13{display:none}.champMark13{position:absolute;right:3px;top:0;text-shadow:0 1px 3px black}\n#champDetail13{flex:1}.champArt13 .mini18{width:108px;margin-bottom:10px}\n}";
  function ensureUi13() {
    if ($('champions13')) return;
    const style = document.createElement('style');
    style.id = 'champStyle13';
    style.textContent = CSS13;
    document.head.append(style);
    document.body.insertAdjacentHTML('beforeend', `
<dialog id="champions13" aria-labelledby="champTitle13">
  <header class="champHead13">
    <h2 id="champTitle13">Champions</h2>
    <div class="champTally13"><b id="champTally13">0</b><span>/ 13 vaincus</span></div>
    <button type="button" id="champClose13" aria-label="Fermer">×</button>
  </header>
  <div class="champBody13">
    <nav class="champRoster13" id="champRoster13" aria-label="Les treize champions"></nav>
    <section class="champDetail13" id="champDetail13" aria-label="Champion sélectionné" aria-live="polite"></section>
  </div>
</dialog>`);
    $('champClose13').addEventListener('click', () => $('champions13').close());
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'champBtn13';
    button.title = 'Les treize champions';
    button.addEventListener('click', () => openChampions13());
    const links = $('links77');
    const before = $('cupBtn19');
    if (links && before && before.parentElement === links) links.insertBefore(button, before);
    else if (links) links.append(button);
    else $('whead').append(button);
    refreshHub13();
  }

  function refreshHub13() {
    const button = $('champBtn13');
    if (!button) return;
    const ok=unlocked13();
    button.disabled=!ok;
    button.textContent=ok?'♛ Champions · '+cleared13()+'/13':'🔒 Champions · '+total41()+'/89';
    button.title=ok?'Les treize champions':'Termine les trois actes pour accéder aux Champions';

  }

  function uniqueCards13(definition) {
    const counts = new Map();
    for (const id of definition.deck) counts.set(id, (counts.get(id) || 0) + 1);
    return [...counts.entries()].sort((a, b) => tier(b[0]) - tier(a[0]) || cards[b[0]][2] - cards[a[0]][2] || a[0] - b[0]);
  }

  function renderChampions13() {
    const roster = $('champRoster13'), detail = $('champDetail13');
    if (!roster || !detail) return;
    if (!Number.isInteger(pick13) || pick13 < 0 || pick13 >= CHAMPIONS.length) pick13 = 0;
    $('champTally13').textContent = String(cleared13());
    if (!roster.children.length) roster.innerHTML=CHAMPIONS.map((d,i)=>'<button type="button" data-champ="'+i+'" onclick="pickChampion13('+i+')"><span class="champRank13">'+String(i+1).padStart(2,'0')+'</span>'+mini22(d.avatar)+esc13(d.name)+'<span class="champMark13"></span></button>').join('');
    Array.from(roster.children).forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===pick13));
      b.lastElementChild.textContent=wins13[i]?'✓':'';
    });
    const d=CHAMPIONS[pick13];
    detail.style.setProperty('--hue',d.color);
    detail.scrollTop=0;
    detail.innerHTML='<div class="champArt13">'+mini22(d.avatar)+'</div><small>'+esc13(d.title)+'</small><h3>'+esc13(d.name)+'</h3><p>'+plans13[pick13]+'</p><button id="champFight13">Défier '+esc13(d.name)+'</button><div class="champReward13">'+(wins13[pick13]?'✓ Vaincu · '+repeatReward13(pick13)+' or':'Première victoire · '+bounty13(pick13)+' or et une carte')+'</div><details><summary>'+esc13(d.deckName)+' · '+d.deck.length+' cartes</summary>'+uniqueCards13(d).map(([id,n])=>'<div class="champCard13">'+mini22(id)+esc13(cards[id][0])+'<em>×'+n+'</em></div>').join('')+'</details>';
    $('champFight13').onclick = () => startChampion13(pick13);
  }

  function pickChampion13(i) {
    if (!Number.isInteger(i) || !CHAMPIONS[i] || !$('champions13')?.open) return;
    pick13 = i;
    renderChampions13();
  }

  function openChampions13() {
    if (!exploring || !current29 || !unlocked13()) return;
    const dialog = $('champions13');
    if (!dialog || dialog.open) return;
    renderChampions13();
    dialog.showModal();
    $("champRoster13").children[pick13]?.scrollIntoView({block:"nearest",inline:"nearest"});
  }

  function startChampion13(i) {
    if (!unlocked13() || !exploring || busy || !CHAMPIONS[i]) return;
    $('champions13').close();
    pick13 = i;
    arena12 = false; boss14 = false; cup19 = null; path41 = null; exp22 = null;
    champ13 = { i, stormUsed: false };
    start();
  }

  function returnChampions13() {
    open12();
    openChampions13();
  }

  function launchChampion13Duel() {
    const definition = CHAMPIONS[champ13.i];
    J84.reset(); reset30(); refresh17(); hp15 = [30, 30]; sfx15('start'); beats14 = 0;
    exploring = false; held12.clear(); $('game').classList.remove('exploring'); $('world').hidden = true;
    opening = true; questCount = 0; earned = 0; previousHP = 30; persist(); save12();
    document.documentElement.style.setProperty('--sea', definition.color + '55');
    $('voyage').textContent = '← Champions · ' + definition.name;
    post = false; battle = false; epoch++;
    arena12 = false; boss14 = false; cup19 = null; path41 = null; exp22 = null; stage = 0;
    P = original13.player('Joueur');
    A = original13.player(definition.name);
    round = 1; contract58 = chooseContract58(); settled58 = false; busy = over = false; sel = null;
    logs = ['Champion ' + definition.name + ' · ' + definition.title + ' entre en lice.'];
    setup19(); note40(logs[0]); say(definition.name + ' règne sur le paquet « ' + definition.deckName + ' ».');
    say(plans13[champ13.i]);
    hp15 = [P.hp, A.hp];
    for (const id of ['deltaA', 'deltaP']) { $(id).getAnimations().forEach((a) => a.cancel()); $(id).textContent = ''; }
    render(); $('rival78').textContent = A.n; roll78();
  }

  function championPanel13(html, definition) {
    let out = html.replace('<div class=panel style="--c:', '<div class=panel style="--champHue:' + definition.color + ';--c:');
    const portrait = '<span class="champPortrait13">' + mini22(definition.avatar) + '</span>';
    out = out.replace(/<i[^>]*class="pic77[^"]*"[^>]*><\/i>/, portrait);
    return out;
  }

  function championResult13() {
    if (!champ13 || settled58) return;
    settled58 = over = true;
    const i = champ13.i, definition = CHAMPIONS[i];
    const won = P.hp > 0, tie = !won && A.hp <= 0;
    sfx15(won ? 'win' : 'lose');
    J84.finish(won);
    if (won) wheel16.tickets = (wheel16.tickets || 0) + 1;
    const first = won && wins13[i] === 0;
    if (won) wins13[i]++;
    const saved = won ? saveRecord13() : true;
    if (won) refreshHub13();
    const report = award17(won, tie);
    const prize = won ? drop() : '';
    const reward = won ? (first ? bounty13(i) : repeatReward13(i)) : tie ? 25 : 10;
    gain(reward);
    const title = won ? (first ? 'Première couronne conquise !' : 'Champion vaincu à nouveau !') : tie ? 'Égalité' : 'Défaite';
    const crownLine = first ? '<br><b>♛ Première victoire sur ' + esc13(definition.name) + ' · +' + reward + ' or et ' + (prize ? 'carte gagnée · ' + esc13(prize) : 'collection complète') + '</b>'
      : '<br><span class="prize">+' + reward + ' or de champion' + (won ? (prize ? '<br>Carte gagnée · ' + esc13(prize) : '<br>Collection complète') : '') + '</span>';
    const note = saved ? '' : '<br>Classement temporaire · stockage indisponible';
    const body = 'Champion ' + ROMAN[i] + ' · ' + esc13(definition.name) + ' — ' + esc13(definition.title) + '<br>Tour ' + round + ' · Toi ' + Math.max(0, P.hp) + ' PV · ' + esc13(A.n) + ' ' + Math.max(0, A.hp) + ' PV' + report + crownLine + note +
      '<br>Couronnes · ' + cleared13() + ' / 13' +
      '<br><br><button onclick="read30()">Journal du duel ↗</button> <button onclick="this.closest(&quot;dialog&quot;).close();shop()">Boutique · ' + gold + ' or</button> <button onclick="this.closest(&quot;dialog&quot;).close();start()">Rejouer</button>';
    popup(title, body, 'Retour aux champions', 'returnChampions13()');
    persist(); save12();
  }

  // Les fonctions du moteur sont remplacées après son chargement. Hors champion,
  // chaque enveloppe délègue immédiatement au comportement d’origine.
  const original13 = { start, result, open12, leave12, player, enemyDeck75, limit58, level79, begin, play, panel, beginner29 };

  start = function () {
    if (champ13) launchChampion13Duel();
    else original13.start();
  };
  result = function () {
    if (champ13) championResult13();
    else original13.result();
  };
  open12 = function () {
    champ13 = null;
    original13.open12();
    refreshHub13();
  };
  leave12 = function () {
    if (champ13 && !busy) {
      popup('Quitter ce duel ?', 'Tu retourneras aux Champions sans récompense. Les couronnes déjà conquises restent acquises.<br><button onclick="this.closest(&quot;dialog&quot;).close()">Continuer le duel</button>', 'Retour aux champions', 'returnChampions13()');
      return;
    }
    original13.leave12();
  };
  enemyDeck75 = function (...args) {
    if (champ13) return championDeck13(champ13.i);
    return original13.enemyDeck75(...args);
  };
  limit58 = function () {
    if (champ13) return CHAMPIONS[champ13.i].actions;
    return original13.limit58();
  };
  level79 = function () {
    if (champ13) return 3;
    return original13.level79();
  };
  beginner29 = function () {
    if (champ13) return false;
    return original13.beginner29();
  };
  panel = function (p) {
    const html = original13.panel(p);
    if (champ13 && p === A) return championPanel13(html, CHAMPIONS[champ13.i]);
    return html;
  };

  window.Champions13 = Object.freeze({
    count: CHAMPIONS.length, score: score13, unlocked: unlocked13,
    recordKey: RECORD_KEY,
    list: () => CHAMPIONS.map((d, i) => ({ index: i, id: d.id, name: d.name, title: d.title, style: d.style, family: d.family, avatar: d.avatar, color: d.color, lore: d.lore, deckName: d.deckName, deck: d.deck.slice(), wall: d.wall, actions: d.actions, opening: d.opening, strategy: plans13[i], bounty: bounty13(i), repeatReward: repeatReward13(i) })),
    wins: () => wins13.slice(),
    cleared: () => cleared13(),
    selected: () => pick13,
    active: () => champ13 ? { i: champ13.i, name: CHAMPIONS[champ13.i].name, stormUsed: champ13.stormUsed } : null,
    setDuel: (i) => { if (!Number.isInteger(i) || !CHAMPIONS[i]) return false; champ13 = { i, stormUsed: false }; return true; },
    setWins: (arr) => { if (!Array.isArray(arr) || arr.length !== CHAMPIONS.length || !arr.every((n) => Number.isSafeInteger(n) && n >= 0 && n < 1e9)) return false; wins13 = arr.slice(); saveRecord13(); return true; },
    open: () => openChampions13(),
    select: (i) => pickChampion13(i),
    start: (i) => startChampion13(i),
    returnToHub: () => returnChampions13(),
    deck: (i) => championDeck13(i),
  });
  window.openChampions13 = openChampions13;
  window.pickChampion13 = pickChampion13;
  window.startChampion13 = startChampion13;
  window.returnChampions13 = returnChampions13;

  ensureUi13();
})();
