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
      lore: 'Elle veille sur la première flamme du tournoi. Chaque tour passé à ses côtés attise un peu plus l’incendie.',
      deckName: 'Brasier des rois',
      deck: d13({ 31: 2, 95: 3, 149: 2, 152: 2, 158: 1, 159: 3, 193: 1, 196: 1, 197: 1, 211: 1, 213: 2, 309: 1, 325: 2, 330: 3, 332: 1, 335: 2, 339: 1, 357: 1, 374: 1, 465: 1, 471: 1, 524: 2, 550: 1, 584: 2 }),
      wall: 3, actions: 5, opening: 1,
      aura: { kind: 'ember', n: 2, label: 'Brasier éternel', text: 'Au début de chaque tour du champion, la brûlure du capitaine passe à 2.' },
    },
    {
      id: 'mareor', name: 'Maréor', title: 'Tyran des abysses', style: 'Lame de fond', family: 'Eau · Abysses',
      avatar: 386, color: '#5fd4ff',
      lore: 'Ses légions remontent des fosses avec les marées. Briser ses remparts ne fait que retarder le prochain ressac.',
      deckName: 'Lames de l’abîme',
      deck: d13({ 3: 1, 37: 1, 62: 1, 94: 2, 166: 2, 170: 2, 172: 1, 173: 2, 174: 2, 175: 2, 200: 1, 201: 1, 202: 1, 203: 1, 216: 1, 217: 2, 218: 1, 219: 2, 223: 1, 253: 1, 307: 2, 370: 2, 386: 2, 394: 2, 399: 1, 461: 1, 493: 1, 542: 1 }),
      wall: 6, actions: 5, opening: 1,
      aura: { kind: 'tide', n: 2, label: 'Marée implacable', text: 'Au début de chaque tour du champion, il gagne 2 remparts, jusqu’à un maximum de 6.' },
    },
    {
      id: 'sylvea', name: 'Sylvéa', title: 'Reine des mille dards', style: 'Ruche vorace', family: 'Insecte · Ruche',
      avatar: 277, color: '#b6f36d',
      lore: 'Une reine, mille soldats, et une patience d’airain. Déborde ses lignes avant que la ruche ne se referme sur toi.',
      deckName: 'Ruche d’émeraude',
      deck: d13({ 156: 2, 180: 2, 268: 1, 269: 2, 273: 2, 274: 2, 275: 2, 276: 2, 277: 2, 282: 1, 283: 2, 284: 2, 285: 2, 289: 1, 290: 1, 293: 1, 328: 2, 347: 2, 395: 2, 457: 2, 469: 1, 515: 2, 554: 1, 568: 1 }),
      wall: 4, actions: 5, opening: 1,
      aura: { kind: 'hive', n: 1, token: 395, every: 1, label: 'Ruche sans fin', text: 'Au début de chaque tour du champion, un Scarabée sidéral 4/3 rejoint sa défense visible s’il reste une place.' },
    },
    {
      id: 'nyxar', name: 'Nyxar', title: 'Empereur du crépuscule', style: 'Dîme des âmes', family: 'Ténèbres · Sacrifices',
      avatar: 492, color: '#d59cff',
      lore: 'Le crépuscule lui appartient. Chaque blessure qu’il inflige devient sa propre force, et ses ombres ne restent jamais au cimetière.',
      deckName: 'Cour des ombres',
      deck: d13({ 29: 2, 46: 2, 67: 1, 69: 2, 76: 1, 77: 1, 107: 2, 126: 1, 140: 1, 207: 1, 253: 1, 306: 2, 367: 2, 390: 2, 418: 1, 429: 2, 432: 2, 435: 1, 439: 1, 442: 1, 448: 1, 454: 2, 466: 1, 492: 1, 522: 2, 562: 1, 581: 1, 582: 2 }),
      wall: 5, actions: 6, opening: 1,
      aura: { kind: 'drain', n: 2, label: 'Dîme des ombres', text: 'Au début de chaque tour du champion, il vole 2 PV au capitaine et se soigne d’autant, sans dépasser 30 PV.' },
    },
    {
      id: 'aureline', name: 'Auréline', title: 'Archonte de l’aube', style: 'Jugement céleste', family: 'Lumière · Rédemption',
      avatar: 387, color: '#ffe889',
      lore: 'Ses armées avancent sous une lumière qui ne connaît pas la défaite. Chaque miracle referme ses blessures et durcit son jugement.',
      deckName: 'Jugement céleste',
      deck: d13({ 44: 1, 62: 1, 101: 1, 102: 1, 108: 2, 116: 1, 122: 1, 124: 1, 127: 1, 130: 1, 131: 1, 139: 1, 141: 2, 142: 1, 143: 2, 188: 1, 322: 2, 373: 2, 376: 2, 387: 2, 396: 2, 430: 1, 431: 2, 460: 2, 463: 2, 496: 2, 566: 1, 586: 1 }),
      wall: 6, actions: 5, opening: 1,
      aura: { kind: 'mend', n: 3, label: 'Grâce solaire', text: 'Au début de chaque tour du champion, il récupère 3 PV, sans dépasser 30 PV.' },
    },
    {
      id: 'khepri', name: 'Khepri', title: 'Pharaon d’obsidienne', style: 'Tombeau éternel', family: 'Terre · Tombeaux',
      avatar: 353, color: '#efc86f',
      lore: 'Son tombeau est une forteresse et ses morts n’ont pas dit leur dernier mot. Le temps travaille pour lui.',
      deckName: 'Tombeau des rois',
      deck: d13({ 71: 1, 109: 2, 126: 1, 238: 1, 253: 1, 327: 1, 329: 1, 340: 2, 341: 2, 342: 2, 344: 2, 347: 2, 351: 2, 353: 2, 355: 2, 357: 2, 358: 2, 360: 1, 361: 1, 362: 1, 372: 2, 381: 1, 436: 1, 462: 2, 494: 1, 546: 1, 583: 1 }),
      wall: 5, actions: 5, opening: 1,
      aura: { kind: 'hex', n: 1, label: 'Malédiction des pharaons', text: 'Au début de chaque tour du champion, le capitaine perd 1 PV, sans que le rempart puisse l’absorber.' },
    },
    {
      id: 'taranor', name: 'Taranor', title: 'Dragon des tempêtes', style: 'Cataclysme astral', family: 'Univers · Astres',
      avatar: 400, color: '#8bd8ff',
      lore: 'Il ne combat pas : il déclenche des cataclysmes. Chaque sort qu’il lance fait tomber la foudre sur son adversaire.',
      deckName: 'Orage sidéral',
      deck: d13({ 110: 2, 111: 1, 184: 2, 186: 2, 191: 2, 205: 1, 206: 1, 207: 1, 221: 2, 222: 2, 223: 2, 232: 2, 238: 1, 239: 2, 240: 1, 247: 1, 252: 2, 253: 1, 303: 2, 400: 1, 435: 1, 464: 1, 470: 1, 491: 1, 521: 3, 523: 1, 558: 1 }),
      wall: 5, actions: 6, opening: 2,
      aura: { kind: 'storm', n: 2, label: 'Foudre stellaire', text: 'La première magie lancée par le champion à chaque tour inflige 2 dégâts au capitaine.' },
    },
    {
      id: 'zahir', name: 'Zahïr', title: 'Sultan des mirages', style: 'Sables et sortilèges', family: 'Feu & Terre · Pièges',
      avatar: 330, color: '#ffd166',
      lore: 'Sous ses dunes, chaque pas est un piège. Il possède plus de tours dans sa manche que son adversaire n’a de certitudes.',
      deckName: 'Sables et sortilèges',
      deck: d13({ 31: 2, 90: 2, 159: 2, 196: 1, 197: 1, 213: 2, 253: 2, 325: 2, 329: 2, 330: 2, 332: 2, 335: 1, 351: 2, 353: 2, 358: 1, 362: 1, 363: 2, 376: 2, 418: 1, 494: 2, 524: 2, 546: 1, 550: 1, 584: 2 }),
      wall: 4, actions: 6, opening: 1,
      aura: { kind: 'insight', n: 1, label: 'Rêves prémonitoires', text: 'Au début de chaque tour du champion, il pioche 1 carte supplémentaire si sa main le permet.' },
    },
    {
      id: 'forgrim', name: 'Forgrim', title: 'Maître des automates', style: 'Forge de guerre', family: 'Terre · Machines',
      avatar: 462, color: '#e3aa6a',
      lore: 'Ses forges ne s’arrêtent jamais. Chaque colosse qui se relève ajoute une pièce blindée à un mur qui paraît sans fin.',
      deckName: 'Légion mécanique',
      deck: d13({ 71: 2, 73: 2, 75: 1, 90: 2, 109: 2, 114: 1, 126: 1, 127: 1, 143: 1, 196: 1, 238: 1, 253: 1, 327: 2, 329: 2, 340: 1, 351: 2, 358: 1, 362: 1, 363: 2, 369: 2, 372: 1, 392: 2, 409: 1, 436: 1, 462: 2, 494: 2, 546: 1, 583: 1 }),
      wall: 6, actions: 5, opening: 1,
      aura: { kind: 'bastion', n: 1, label: 'Forge de guerre', text: 'Chaque monstre invoqué par le champion lui donne 1 rempart, jusqu’à un maximum de 6.' },
    },
    {
      id: 'xenya', name: 'Xénya', title: 'Reine des essaims cosmiques', style: 'Nid orbital', family: 'Insecte & Univers · Kepler',
      avatar: 522, color: '#9cffbf',
      lore: 'Entre deux étoiles, son essaim tisse des nids de silence. Elle laisse ses reines et ses prédateurs surgir à un rythme cosmique.',
      deckName: 'Ruche de Kepler',
      deck: d13({ 71: 1, 127: 1, 229: 2, 247: 1, 274: 1, 276: 1, 277: 2, 283: 2, 285: 1, 290: 1, 293: 1, 395: 1, 452: 2, 457: 1, 470: 1, 511: 2, 513: 2, 515: 2, 521: 3, 522: 1, 523: 1, 524: 2, 525: 2, 527: 2, 528: 2, 554: 1, 558: 1 }),
      wall: 5, actions: 6, opening: 2,
      aura: { kind: 'hive', n: 1, token: 515, every: 2, label: 'Essaim orbital', text: 'Un tour sur deux (aux tours pairs), un Faucheur de Vénus 4/3 rejoint sa défense visible s’il reste une place.' },
    },
    {
      id: 'vesper', name: 'Vesper', title: 'Spectre des heures brisées', style: 'Horloge des disparus', family: 'Ténèbres & Univers · Échos',
      avatar: 435, color: '#b8a8ff',
      lore: 'Le passé est son arme. Chaque fantôme tombé nourrit ses échos, et chaque écho annonce un prochain malheur.',
      deckName: 'Horloge des disparus',
      deck: d13({ 402: 1, 419: 2, 422: 2, 424: 2, 426: 2, 427: 2, 429: 2, 430: 2, 431: 2, 432: 2, 433: 2, 434: 2, 435: 3, 437: 1, 438: 1, 439: 2, 440: 1, 441: 1, 442: 2, 443: 1, 444: 1, 445: 1, 446: 1, 447: 1, 448: 1 }),
      wall: 4, actions: 6, opening: 1,
      aura: { kind: 'insight', n: 2, label: 'Lecture des présages', text: 'Au début de chaque tour du champion, il pioche 2 cartes supplémentaires si sa main le permet.' },
    },
    {
      id: 'solmyr', name: 'Solmyr', title: 'Fléau du zénith', style: 'Cour des dragons', family: 'Feu & Univers · Dragons',
      avatar: 95, color: '#ffb347',
      lore: 'Tout ce que son souffle touche se consume. Les dragons du zénith répondent à son appel avant même que le ciel ne rougisse.',
      deckName: 'Cours des dragons',
      deck: d13({ 31: 2, 95: 4, 143: 1, 159: 1, 184: 2, 191: 1, 193: 1, 196: 1, 197: 1, 211: 1, 222: 1, 223: 1, 236: 1, 238: 2, 239: 1, 243: 1, 253: 1, 325: 2, 330: 1, 332: 1, 335: 2, 352: 2, 357: 1, 374: 1, 452: 2, 464: 1, 477: 1, 491: 1, 550: 1, 558: 1 }),
      wall: 6, actions: 6, opening: 2,
      aura: { kind: 'breath', n: 1, label: 'Souffle du zénith', text: 'Au début de chaque tour du champion, la brûlure du capitaine passe à 1 et il gagne 1 rempart, jusqu’à un maximum de 6.' },
    },
    {
      id: 'orakhos', name: 'Orakhos', title: 'Dévoreur de couronnes', style: 'Panthéon du néant', family: 'Univers & Ténèbres · Apocalypse',
      avatar: 388, color: '#f39bff',
      lore: 'Le dernier trône n’a jamais eu besoin d’un roi : seulement d’un monstre pour garder les cendres des autres. Voici Orakhos, la fin de toutes les couronnes.',
      deckName: 'Panthéon du néant',
      deck: d13({ 31: 2, 46: 2, 71: 1, 109: 2, 111: 2, 127: 1, 143: 2, 184: 2, 191: 1, 197: 1, 207: 1, 213: 2, 223: 2, 239: 1, 253: 2, 307: 2, 353: 2, 386: 1, 387: 1, 388: 2, 400: 1, 435: 1, 452: 2, 464: 1, 521: 1, 550: 1, 558: 1 }),
      wall: 6, actions: 7, opening: 2,
      aura: { kind: 'hex', n: 2, label: 'Fin des mondes', text: 'Au début de chaque tour du champion, le capitaine perd 2 PV, sans que le rempart puisse les absorber.' },
    },
  ].map((definition) => Object.freeze({ ...definition, deck: Object.freeze(definition.deck), aura: Object.freeze(definition.aura) }));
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

  const CSS13 = `
#champBtn13{color:#ffe1a0!important;border-color:#aa7a48!important;background:linear-gradient(110deg,#332037,#1c1429)!important}
#champBtn13:hover{border-color:#ffe1a0!important;color:#fff2c7!important}
#champions13{box-sizing:border-box;width:min(1240px,96vw);height:min(830px,94vh);max-height:94vh;padding:0;overflow:hidden;border:1px solid #c7985c;border-radius:22px;color:#f8edde;background:radial-gradient(ellipse at 82% -5%,#5b263f 0,transparent 50%),radial-gradient(ellipse at 0 110%,#142742,transparent 54%),#0d0b18;box-shadow:0 30px 110px #000e,inset 0 0 0 3px #1d142b;text-align:left;font:15px "Segoe UI",sans-serif}
#champions13::backdrop{background:#04030bdc;backdrop-filter:blur(8px)}
#champions13[open]{display:flex;flex-direction:column}
#champions13 *{box-sizing:border-box}
.champHead13{display:flex;align-items:center;gap:20px;padding:20px 28px 17px;border-bottom:1px solid #60445c;background:linear-gradient(90deg,#22132bee,#170f26cc);flex:none}
.champHead13>div:first-child{flex:1;min-width:0}
.champHead13 small{display:block;color:#f3bd77;font-size:11px;font-weight:700;letter-spacing:2.1px}
.champHead13 h2{margin:3px 0 2px;color:#ffe3a6;font:700 34px Georgia,serif;letter-spacing:.3px}
.champHead13 p{margin:0;color:#d2c1d8;font-size:13px}
.champTally13{flex:none;display:flex;align-items:baseline;gap:6px;padding:8px 14px;border:1px solid #80607f;border-radius:13px;background:#0e0a1ecc;color:#d4bfd9}
.champTally13 b{font:700 27px Georgia,serif;color:#ffd685}
.champTally13 span{font-size:12px;letter-spacing:.5px}
#champClose13{flex:none;padding:10px 15px;border:1px solid #80658c;border-radius:10px;background:#2a1d38;color:#f7e2c0;font-size:14px;font-weight:600;cursor:pointer}
#champClose13:hover,#champClose13:focus-visible{border-color:#ffda92;color:#ffe4a3;background:#422648}
.champBody13{display:grid;grid-template-columns:minmax(250px,31%) minmax(0,1fr);flex:1;min-height:0}
.champRoster13{display:flex;flex-direction:column;gap:6px;padding:14px;overflow:auto;border-right:1px solid #513b59;background:#0b0916aa;scrollbar-color:#8d627f transparent}
#champRoster13 button{display:grid;grid-template-columns:24px 38px minmax(0,1fr) 16px;align-items:center;gap:8px;width:100%;min-height:0;padding:4px 9px;margin:0;border:1px solid #45354f;border-radius:11px;background:linear-gradient(110deg,#1d172c,#171222);color:#f7e9d2;text-align:left;cursor:pointer;transition:border-color .14s,background .14s,transform .14s}
#champRoster13 button:hover{border-color:#d8b06e;background:#2f2039;transform:translateX(2px)}
#champRoster13 button[aria-pressed=true]{border-color:var(--hue);background:linear-gradient(115deg,color-mix(in srgb,var(--hue) 19%,#1d1428),#24162f);box-shadow:inset 3px 0 0 var(--hue)}
.champRoster13 .champRank13{font:700 13px Consolas,monospace;color:#bc9bb7}
.champRoster13 .mini18{width:38px;height:38px;border-radius:9px;filter:saturate(.92) brightness(.94);border-color:#94765e}
.champName13{min-width:0}
.champName13 b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff0d3;font:700 15px Georgia,serif}
.champName13 small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#bcaec9;font-size:10.5px;margin-top:1px}
#champRoster13 button.won13 .champName13 b{color:#ffd485}
.champMark13{font:700 19px Georgia,serif;text-align:right;color:#a88aaf}
#champRoster13 button.won13 .champMark13{color:#74f0cd}
.champDetail13{display:flex;flex-direction:column;min-height:0;min-width:0;background:radial-gradient(ellipse at 88% 10%,color-mix(in srgb,var(--hue) 14%,transparent),transparent 52%)}
.champScroll13{flex:1;min-height:0;overflow:auto;padding:21px 26px 5px;scrollbar-color:#9b6e8c transparent}
.champHero13{display:flex;gap:20px;align-items:center}
.champArt13{flex:none;width:clamp(118px,13vw,166px);height:clamp(144px,16.5vw,188px);border:1px solid color-mix(in srgb,var(--hue) 70%,#c7985c);border-radius:16px;padding:4px;background:linear-gradient(145deg,color-mix(in srgb,var(--hue) 25%,#1c1228),#100c1c);box-shadow:0 12px 28px #0007,0 0 34px color-mix(in srgb,var(--hue) 20%,transparent)}
.champArt13 .mini18{width:100%;height:100%;border-radius:11px;border:none;filter:saturate(1.05) brightness(1.04)}
.champIntro13{flex:1;min-width:0}
.champIntro13 .champEyebrow13{display:block;margin-bottom:3px;color:var(--hue);font:700 11px "Segoe UI",sans-serif;letter-spacing:1.6px}
.champIntro13 h2{margin:0;color:#fff0cb;font:700 clamp(32px,3.3vw,45px) Georgia,serif;line-height:1.05;text-shadow:0 2px 18px color-mix(in srgb,var(--hue) 30%,transparent)}
.champIntro13 h3{margin:3px 0 9px;color:var(--hue);font:italic 600 18px Georgia,serif}
.champTags13{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.champTags13 span{padding:3px 8px;border:1px solid color-mix(in srgb,var(--hue) 42%,#574561);border-radius:20px;background:#09081499;color:#eadcea;font-size:11px;font-weight:600;letter-spacing:.25px}
.champLore13{margin:0;color:#dcd0e2;font-size:14px;line-height:1.48}
.champOath13{margin:14px 0 11px;padding:11px 14px;border:1px solid color-mix(in srgb,var(--hue) 50%,#5b455f);border-left:4px solid var(--hue);border-radius:12px;background:linear-gradient(105deg,color-mix(in srgb,var(--hue) 10%,#171223),#100d1b)}
.champOath13 small{display:block;margin-bottom:2px;color:var(--hue);font-size:10px;font-weight:700;letter-spacing:1.4px}
.champOath13 b{display:block;color:#fff1d2;font:700 18px Georgia,serif}
.champOath13 p{margin:3px 0 0;color:#e0d5e9;font-size:13.5px;line-height:1.45}
.champStats13{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin-bottom:13px}
.champStats13>span{padding:8px 11px;border:1px solid #44354f;border-radius:11px;background:#0d0b1b99}
.champStats13 small{display:block;color:#bba9c8;font-size:10px;font-weight:600;letter-spacing:.7px;text-transform:uppercase}
.champStats13 b{display:block;margin-top:1px;color:#ffe0a2;font:700 21px Georgia,serif}
.champDeckHead13{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin-bottom:7px}
.champDeckHead13 small{display:block;color:var(--hue);font-size:10px;font-weight:700;letter-spacing:1.4px}
.champDeckHead13 h3{margin:1px 0 0;color:#fff0d4;font:700 21px Georgia,serif}
.champDeckHead13>span{color:#cbbbd5;font-size:11.5px;text-align:right;white-space:nowrap}
.champCards13{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:5px;padding-bottom:4px}
.champCard13{display:grid;grid-template-columns:28px minmax(0,1fr) auto;align-items:center;gap:7px;padding:4px 7px;border:1px solid #392d44;border-radius:9px;background:#0b0a1699}
.champCard13 .mini18{width:28px;height:28px;border-radius:6px;border-color:#8e7460;filter:saturate(.94) brightness(.95)}
.champCard13 b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#eaddd0;font:600 12px "Segoe UI",sans-serif}
.champCard13 small{display:block;color:#9f90ad;font-size:9.5px}
.champCard13 em{color:var(--hue);font:700 12px Consolas,monospace;font-style:normal}
.champFoot13{display:flex;align-items:center;justify-content:space-between;gap:16px;flex:none;padding:13px 26px 16px;border-top:1px solid #4e3856;background:linear-gradient(#0b0916dd,#0d0a19)}
.champFoot13>span{color:#d8c6d9;font-size:13px;line-height:1.4}
.champFoot13>span b{color:#ffe092;font:700 17px Georgia,serif}
.champFoot13>span small{display:block;color:#baa9c4;font-size:11px}
#champFight13{flex:none;padding:12px 21px;border:1px solid #ffe1a3;border-radius:11px;background:linear-gradient(155deg,#ffe8b0,#d69a50);color:#261528;box-shadow:0 5px 18px #0009;font:700 16px "Segoe UI",sans-serif;cursor:pointer}
#champFight13:hover,#champFight13:focus-visible{background:linear-gradient(155deg,#fff3d1,#e4ac65);box-shadow:0 0 20px color-mix(in srgb,var(--hue) 35%,transparent)}
.champPortrait13{display:block;flex:none;width:50px;height:50px;padding:3px;border:1px solid #d9aa6d;border-radius:12px;background:#201428;box-shadow:0 0 18px color-mix(in srgb,var(--champHue,#f3bd77) 35%,transparent)}
.champPortrait13 .mini18{width:42px;height:42px;border-radius:9px;border:none;filter:saturate(1.1) brightness(1.05)}
.champAura13{display:flex;flex-direction:column;gap:2px;margin:8px 0 5px;padding:7px 9px;border:1px solid color-mix(in srgb,var(--champHue,#f3bd77) 45%,#51405e);border-radius:9px;background:#0d0b1d99;color:#ffe1a3;font:12px/1.35 "Segoe UI",sans-serif}
.champAura13 b{color:#ffd27d;font-size:12px}
.champAura13 span{color:#d3c6df;font-size:11px}
@media(max-width:900px){.champBody13{grid-template-columns:minmax(205px,36%) minmax(0,1fr)}.champStats13{grid-template-columns:repeat(2,minmax(0,1fr))}.champHead13{padding:16px 20px}.champScroll13{padding:17px 20px 4px}.champFoot13{padding:12px 20px}}
@media(max-width:680px){.champBody13{grid-template-columns:1fr;grid-template-rows:minmax(150px,31%) minmax(0,1fr)}.champRoster13{border-right:0;border-bottom:1px solid #513b59;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:start}.champHead13 p{display:none}.champTally13{display:none}.champHero13{gap:13px}.champArt13{width:96px;height:120px}.champFoot13>span{display:none}}
@media(prefers-reduced-motion:reduce){#champRoster13 button{transition:none!important}}
`;

  function ensureUi13() {
    if ($('champions13')) return;
    const style = document.createElement('style');
    style.id = 'champStyle13';
    style.textContent = CSS13;
    document.head.append(style);
    document.body.insertAdjacentHTML('beforeend', `
<dialog id="champions13" aria-labelledby="champTitle13">
  <header class="champHead13">
    <div><small>SB KARDS · LES TREIZE COURONNES</small><h2 id="champTitle13">Champions</h2><p>Treize maîtres. Treize decks d’exception. Aucune pitié.</p></div>
    <div class="champTally13"><b id="champTally13">0</b><span>/ 13 vaincus</span></div>
    <button type="button" id="champClose13">Retour aux tours</button>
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
    if (button) button.textContent = '♛ Champions · ' + cleared13() + '/13';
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
    roster.innerHTML = CHAMPIONS.map((d, i) => `<button type="button" data-champ="${i}" aria-pressed="${i === pick13}" class="${wins13[i] > 0 ? 'won13' : ''}" style="--hue:${d.color}" onclick="pickChampion13(${i})"><span class="champRank13">${String(i + 1).padStart(2, '0')}</span>${mini22(d.avatar)}<span class="champName13"><b>${esc13(d.name)}</b><small>${esc13(d.title)}</small></span><span class="champMark13" aria-label="${wins13[i] > 0 ? 'Vaincu ' + wins13[i] + ' fois' : 'Jamais vaincu'}">${wins13[i] > 0 ? '✓' : '›'}</span></button>`).join('');
    const d = CHAMPIONS[pick13];
    detail.style.setProperty('--hue', d.color);
    const powerful = d.deck.filter((id) => tier(id) >= 3).length;
    const list = uniqueCards13(d).map(([id, count]) => `<div class="champCard13">${mini22(id)}<span><b>${esc13(cards[id][0])}</b><small>${esc13(kind(id))}${d.aura.token === id ? ' · signature' : ''}</small></span><em>×${count}</em></div>`).join('');
    detail.innerHTML = `<div class="champScroll13">
      <div class="champHero13">
        <div class="champArt13">${mini22(d.avatar)}</div>
        <div class="champIntro13">
          <small class="champEyebrow13">CHAMPION ${ROMAN[pick13]} · TRÈS REDOUTABLE</small>
          <h2>${esc13(d.name)}</h2><h3>${esc13(d.title)}</h3>
          <div class="champTags13"><span>${esc13(d.family)}</span><span>${esc13(d.style)}</span></div>
          <p class="champLore13">${esc13(d.lore)}</p>
        </div>
      </div>
      <div class="champOath13"><small>COURROUX DU CHAMPION</small><b>${esc13(d.aura.label)}</b><p>${esc13(d.aura.text)}</p></div>
      <div class="champStats13">
        <span><small>Points de vie</small><b>30</b></span><span><small>Rempart initial</small><b>${d.wall}</b></span>
        <span><small>Actions par tour</small><b>${d.actions}</b></span><span><small>Cartes bonus au départ</small><b>+${d.opening}</b></span>
      </div>
      <div class="champDeckHead13"><div><small>DECK DE CHAMPION · ${d.deck.length} CARTES</small><h3>${esc13(d.deckName)}</h3></div><span>${powerful} cartes légendaires ou mythiques</span></div>
      <div class="champCards13">${list}</div>
    </div>
    <div class="champFoot13"><span>Victoires sur ce champion : <b>${wins13[pick13]}</b><br><small>Première couronne · +${bounty13(pick13)} or et une carte bonus</small></span><button type="button" id="champFight13">⚔ Défier ${esc13(d.name)} →</button></div>`;
    $('champFight13').onclick = () => startChampion13(pick13);
  }

  function pickChampion13(i) {
    if (!Number.isInteger(i) || !CHAMPIONS[i] || !$('champions13')?.open) return;
    pick13 = i;
    renderChampions13();
  }

  function openChampions13() {
    if (!exploring || !current29) return;
    const dialog = $('champions13');
    if (!dialog || dialog.open) return;
    renderChampions13();
    dialog.showModal();
  }

  function startChampion13(i) {
    if (!exploring || busy || !CHAMPIONS[i]) return;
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

  function prepareChampion13(definition) {
    A.wall = definition.wall;
    optionalDraw(A, definition.opening);
    champ13.stormUsed = false;
    say('Courroux · ' + definition.aura.label + ' — ' + definition.aura.text);
    say(definition.name + ' commence avec ' + definition.wall + ' rempart' + (definition.wall > 1 ? 's' : '') + '.');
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
    prepareChampion13(definition);
    hp15 = [P.hp, A.hp];
    for (const id of ['deltaA', 'deltaP']) { $(id).getAnimations().forEach((a) => a.cancel()); $(id).textContent = ''; }
    render(); $('rival78').textContent = A.n; roll78();
  }

  function applyTurnAura13(p) {
    if (!champ13 || over || p !== A || P.hp <= 0 || A.hp <= 0) return;
    const definition = CHAMPIONS[champ13.i], aura = definition.aura;
    if (aura.kind === 'ember') {
      if (P.fire < aura.n) { P.fire = aura.n; say('Courroux · ' + aura.label + ' · brûlure du capitaine portée à ' + aura.n + '.'); }
    } else if (aura.kind === 'breath') {
      const burned = P.fire < aura.n, guarded = A.wall < 6;
      if (burned) P.fire = aura.n;
      if (guarded) A.wall = Math.min(6, A.wall + aura.n);
      if (burned || guarded) say('Courroux · ' + aura.label + ' · l’air sent le soufre.');
    } else if (aura.kind === 'tide') {
      if (A.wall < 6) { A.wall = Math.min(6, A.wall + aura.n); say('Courroux · ' + aura.label + ' · +' + aura.n + ' rempart.'); }
    } else if (aura.kind === 'mend') {
      if (A.hp < 30) { const before = A.hp; heal(A, aura.n); say('Courroux · ' + aura.label + ' · +' + (A.hp - before) + ' PV.'); }
    } else if (aura.kind === 'drain' || aura.kind === 'hex') {
      const loss = Math.min(aura.n, Math.max(0, P.hp));
      if (loss > 0) {
        P.hp -= loss;
        if (aura.kind === 'drain') A.hp = Math.min(30, A.hp + loss);
        say('Courroux · ' + aura.label + ' · le capitaine perd ' + loss + ' PV' + (aura.kind === 'drain' ? ' et ' + definition.name + ' se soigne d’autant.' : '.'));
        if (P.hp <= 0) { clean(); return; }
      }
    } else if (aura.kind === 'hive') {
      if (round % (aura.every || 1) === 0 && A.units.length < 5) {
        A.units.push({ id: aura.token, hp: cards[aura.token][3], def: true, hidden: false, spent: true, lock: true });
        say('Courroux · ' + aura.label + ' · ' + cards[aura.token][0] + ' rejoint la défense de ' + definition.name + '.');
      }
    } else if (aura.kind === 'insight') {
      const before = A.hand.length;
      optionalDraw(A, aura.n);
      if (A.hand.length > before) say('Courroux · ' + aura.label + ' · pioche ' + (A.hand.length - before) + ' carte' + (A.hand.length - before > 1 ? 's' : '') + ' de plus.');
    } else if (aura.kind === 'storm') {
      champ13.stormUsed = false;
    }
  }

  function afterPlay13(p, c, wasSummon, beforeSpells) {
    if (!champ13 || over || p !== A || !c) return;
    const definition = CHAMPIONS[champ13.i], aura = definition.aura;
    if (aura.kind === 'storm' && !champ13.stormUsed && A.spells > beforeSpells) {
      champ13.stormUsed = true;
      const loss = Math.min(aura.n, Math.max(0, P.hp));
      if (loss > 0) {
        P.hp -= loss;
        say('Courroux · ' + aura.label + ' · la magie ' + cards[c.id][0] + ' inflige ' + loss + ' dégâts au capitaine.');
        if (P.hp <= 0) { clean(); return; }
      }
    } else if (aura.kind === 'bastion' && wasSummon && A.units.includes(c) && A.wall < 6) {
      A.wall = Math.min(6, A.wall + aura.n);
      say('Courroux · ' + aura.label + ' · ' + cards[c.id][0] + ' renforce le rempart de ' + aura.n + '.');
    }
  }

  function championPanel13(html, definition) {
    let out = html.replace('<div class=panel style="--c:', '<div class=panel style="--champHue:' + definition.color + ';--c:');
    const portrait = '<span class="champPortrait13">' + mini22(definition.avatar) + '</span>';
    out = out.replace(/<i[^>]*class="pic77[^"]*"[^>]*><\/i>/, portrait);
    const aura = '<div class="champAura13" title="' + esc13(definition.aura.text) + '"><b>♛ ' + esc13(definition.aura.label) + '</b><span>' + esc13(definition.aura.text) + '</span></div>';
    out = out.replace('<div class=mana>', aura + '<div class=mana>');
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
  begin = function (p) {
    original13.begin(p);
    if (champ13 && p === A) applyTurnAura13(p);
  };
  play = function (p, q, c, def = false, offer = [], target) {
    const watched = champ13 && p === A;
    const beforeSpells = watched ? A.spells : 0;
    const wasSummon = watched && !!c && !!atk(c);
    original13.play(p, q, c, def, offer, target);
    if (watched) afterPlay13(p, c, wasSummon, beforeSpells);
  };
  panel = function (p) {
    const html = original13.panel(p);
    if (champ13 && p === A) return championPanel13(html, CHAMPIONS[champ13.i]);
    return html;
  };

  window.Champions13 = Object.freeze({
    count: CHAMPIONS.length,
    recordKey: RECORD_KEY,
    list: () => CHAMPIONS.map((d, i) => ({ index: i, id: d.id, name: d.name, title: d.title, style: d.style, family: d.family, avatar: d.avatar, color: d.color, lore: d.lore, deckName: d.deckName, deck: d.deck.slice(), wall: d.wall, actions: d.actions, opening: d.opening, aura: { ...d.aura }, bounty: bounty13(i), repeatReward: repeatReward13(i) })),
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
