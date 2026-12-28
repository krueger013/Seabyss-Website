/* SB KARDS — Le Masque du Jaguar.
   Nouvelle machine à sous du casino : 5 rouleaux de 3 symboles, paiement sur
   les rouleaux consécutifs sans tenir compte des rangées, Frimé sur les
   rouleaux 2-4 et 13 tours gratuits avec rouleaux frimés verrouillés. */
(() => {
  'use strict';

  const KEY = 'jungle13';
  const VERSION = 1;
  const WILD = 90;
  const IDOL = 91;
  const ROWS = 3;
  const REELS = 5;
  const FREE_SPINS = 13;
  const FRIME_REEL_CHANCE = 0.035;
  const IDOL_CHANCE = 0.022;

  // Les poids sont dans l'ordre de la liste et totalisent 100. Les gains sont
  // en or pour une mise de 1 or, pour 3, 4 puis 5 rouleaux consécutifs.
  const SYMBOLS = Object.freeze([
    { name: 'Serpent', art: 342, weight: 15, pay: [1, 1, 3], tone: '#8ee9a4' },
    { name: 'Rainette', art: 366, weight: 14, pay: [1, 1, 3], tone: '#67d9eb' },
    { name: 'Ara', art: 364, weight: 13, pay: [1, 2, 3], tone: '#ff9b73' },
    { name: 'Mante', art: 457, weight: 12, pay: [1, 2, 3], tone: '#c6e970' },
    { name: 'Jaguar', art: 363, weight: 11, pay: [1, 2, 4], tone: '#ffd16e' },
    { name: 'Morpho', art: 268, weight: 10, pay: [1, 3, 5], tone: '#78b9ff' },
    { name: 'Lotus', art: 356, weight: 9, pay: [1, 3, 8], tone: '#ff9bd2' },
    { name: 'Caïman', art: 370, weight: 8, pay: [1, 4, 12], tone: '#85e0bd' },
    { name: 'Gecko', art: 317, weight: 5, pay: [1, 7, 20], tone: '#ffbd68' },
    { name: 'Tortue', art: 165, weight: 3, pay: [1, 12, 50], tone: '#b7c8ff' },
  ]);
  const SYMBOL_WEIGHT = SYMBOLS.reduce((sum, symbol) => sum + symbol.weight, 0);
  const WILD_ART = 376;   // Roi des jaguars
  const IDOL_ART = 116;   // Idole maudite
  const SAMPLE_GRID = Object.freeze([0, 2, 4, 3, 6, 8, 90, 90, 90, 5, 9, 1, 2, 7, 0]);

  let busy13 = false;
  const escape13 = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  function freshState13() {
    return { v: VERSION, stake: 1, mode: 'base', freeLeft: 0, sticky: [false, false, false], last: [], lastKind: 'none', bonusWin: 0 };
  }

  function validGrid13(grid) {
    return Array.isArray(grid) && grid.length === REELS * ROWS && grid.every((value) => Number.isInteger(value) && value >= 0 && value <= IDOL);
  }

  function validFinalGrid13(grid) {
    if (!validGrid13(grid)) return false;
    for (let reel = 0; reel < REELS; reel++) {
      const row = grid.slice(reel * ROWS, reel * ROWS + ROWS);
      const wilds = row.filter((value) => value === WILD).length;
      if (wilds && (reel === 0 || reel === 4 || wilds !== ROWS)) return false;
    }
    return true;
  }

  function validState13(d) {
    if (!d || d.v !== VERSION || !Number.isInteger(d.stake) || d.stake < 1 || d.stake > 10) return false;
    if (!['base', 'bonus'].includes(d.mode) || !Number.isInteger(d.freeLeft) || d.freeLeft < 0 || d.freeLeft > FREE_SPINS) return false;
    if (d.mode === 'bonus' ? d.freeLeft < 1 : d.freeLeft !== 0) return false;
    if (!Array.isArray(d.sticky) || d.sticky.length !== 3 || !d.sticky.every((value) => typeof value === 'boolean')) return false;
    if (d.mode === 'base' && d.sticky.some(Boolean)) return false;
    if (!Number.isSafeInteger(d.bonusWin) || d.bonusWin < 0 || d.bonusWin > 1e12) return false;
    if (!['none', 'base', 'free'].includes(d.lastKind)) return false;
    if (!Array.isArray(d.last) || ![0, 15].includes(d.last.length)) return false;
    if (d.last.length && !d.last.every((value) => Number.isInteger(value) && value >= 0 && value <= IDOL)) return false;
    if ((d.last.length === 0) !== (d.lastKind === 'none')) return false;
    if (d.mode === 'base' && d.lastKind === 'free' && d.freeLeft !== 0) return false;
    if (d.mode === 'bonus' && d.lastKind === 'free' && d.freeLeft >= FREE_SPINS) return false;
    return true;
  }

  function stateJungle13() {
    if (!validState13(wheel16[KEY])) wheel16[KEY] = freshState13();
    return wheel16[KEY];
  }

  function weightedSymbol13(rng = Math.random) {
    let roll = rng() * SYMBOL_WEIGHT;
    for (let i = 0; i < SYMBOLS.length; i++) {
      roll -= SYMBOLS[i].weight;
      if (roll < 0) return i;
    }
    return SYMBOLS.length - 1;
  }

  function rollJungleGrid13(sticky = [false, false, false], rng = Math.random) {
    const grid = Array(REELS * ROWS).fill(0);
    for (let reel = 0; reel < REELS; reel++) {
      const middle = reel >= 1 && reel <= 3;
      const frime = middle && (!!sticky[reel - 1] || rng() < FRIME_REEL_CHANCE);
      for (let row = 0; row < ROWS; row++) {
        grid[reel * ROWS + row] = frime ? WILD : rng() < IDOL_CHANCE ? IDOL : weightedSymbol13(rng);
      }
    }
    return grid;
  }

  function isWildReel13(grid, reel) {
    return [0, 1, 2].every((row) => grid[reel * ROWS + row] === WILD);
  }

  // Évalue une grille finale. Un symbole paye une seule fois, pour sa plus
  // longue suite de rouleaux consécutifs (3, 4 ou 5), quel que soit le point
  // de départ parmi les 5 rouleaux. Les rangées ne comptent pas.
  function evaluateJungle13(grid) {
    if (!validGrid13(grid)) throw new Error('Grille jungle invalide');
    const wins = [];
    const lit = new Set();
    let units = 0;
    for (let symbol = 0; symbol < SYMBOLS.length; symbol++) {
      const present = [];
      for (let reel = 0; reel < REELS; reel++) {
        let count = 0;
        for (let row = 0; row < ROWS; row++) {
          const value = grid[reel * ROWS + row];
          if (value === symbol || value === WILD) count++;
        }
        present.push(count > 0);
      }
      let start = -1;
      for (let reel = 0; reel <= REELS; reel++) {
        if (reel < REELS && present[reel]) {
          if (start < 0) start = reel;
        } else if (start >= 0) {
          const length = reel - start;
          if (length >= 3) {
            const pay = SYMBOLS[symbol].pay[length - 3];
            units += pay;
            wins.push({ symbol, start, length, pay });
            for (let column = start; column < start + length; column++) {
              for (let row = 0; row < ROWS; row++) {
                const index = column * ROWS + row;
                if (grid[index] === WILD || grid[index] === symbol) lit.add(index);
              }
            }
          }
          start = -1;
        }
      }
    }
    return { units, wins, idols: grid.filter((value) => value === IDOL).length, lit: [...lit].sort((a, b) => a - b) };
  }

  function tile13(value, options = {}) {
    const classes = 'j13Tile' + (options.locked ? ' j13Lock' : '') + (options.lit ? ' j13Lit' : '');
    if (value === WILD) {
      return `<span class="${classes} j13TileWild" role="img" aria-label="Frimé, joker du rouleau${options.locked ? ', verrouillé' : ''}"><span class="j13Art">${mini22(WILD_ART)}</span><b>FRIMÉ</b>${options.locked ? '<i aria-hidden="true">🔒</i>' : ''}</span>`;
    }
    if (value === IDOL) {
      return `<span class="${classes} j13TileIdol" role="img" aria-label="Idole dorée, symbole de bonus"><span class="j13Art">${mini22(IDOL_ART)}</span><b>IDOLE</b></span>`;
    }
    const symbol = SYMBOLS[value];
    return `<span class="${classes}" style="--j13tone:${symbol.tone}" role="img" aria-label="${escape13(symbol.name)}"><span class="j13Art">${mini22(symbol.art)}</span><small>${escape13(symbol.name)}</small></span>`;
  }

  const CSS13 = `
#tabJungle13{color:#ffe4a1!important;font-weight:700}
#tabJungle13[aria-pressed=true]{color:#1b281a!important;background:linear-gradient(135deg,#ffe19a,#8bd683)!important;border-color:#fff0b3!important}
#jungleMachine13{width:min(1080px,97vw);max-height:96vh;overflow:auto;padding:0;color:#fff2d2;border:1px solid #e2b96b;border-radius:25px;background:radial-gradient(ellipse at 8% 0,#1a6448 0,transparent 41%),radial-gradient(ellipse at 95% 15%,#54351d 0,transparent 37%),linear-gradient(145deg,#061914,#102a20 46%,#07161a);box-shadow:0 30px 120px #000e,inset 0 0 0 4px #07130f,inset 0 0 0 5px #8f773f;text-align:left;font-family:"Segoe UI",sans-serif;scrollbar-color:#9b854f #0a2018}
#jungleMachine13::backdrop{background:#02080be0;backdrop-filter:blur(8px)}
#jungleMachine13 .j13Shell{padding:0 24px 17px}
.j13Head{display:flex;align-items:center;gap:18px;padding:17px 27px 14px;border-bottom:1px solid #79632e88;background:linear-gradient(90deg,#0b1c18cc,#153423aa 50%,#181d12cc);border-radius:25px 25px 0 0}
.j13Brand{display:flex;align-items:center;gap:13px;flex:1;min-width:0}
.j13Emblem{display:grid;place-items:center;flex:none;width:60px;height:60px;border-radius:50%;border:2px solid #ffdb87;background:radial-gradient(circle,#ca8d2d55,#11261b 68%);box-shadow:0 0 20px #ffbd4938,inset 0 0 0 3px #302214;font-size:34px}
.j13Emblem .mini18{width:52px;height:52px;border-radius:50%;border:1px solid #ffe6a0;filter:saturate(1.1) brightness(1.05)}
.j13Brand small{display:block;color:#d1c185;font-size:10px;font-weight:700;letter-spacing:2.2px}
.j13Brand h2{margin:2px 0 0;color:#ffe4a0;font:700 clamp(27px,3.4vw,38px) Georgia,serif;letter-spacing:.4px;text-shadow:0 2px 0 #4f391b,0 0 24px #ffc65244}
.j13Stake{display:flex;align-items:center;gap:7px;flex:none;color:#f5d78b;font:600 13px "Segoe UI",sans-serif}
.j13Stake select{background:#0b1e18;color:#ffe39a;border:1px solid #bd9a58;border-radius:8px;padding:8px 9px;font:700 14px "Segoe UI",sans-serif}
.j13Stake select:disabled{opacity:.55}
.j13Vault{flex:none;min-width:125px;padding:7px 13px;text-align:right;border:1px solid #8b7540;border-radius:12px;background:#07140fcc}
.j13Vault small{display:block;color:#9cc6a9;font-size:9px;font-weight:700;letter-spacing:1.5px}
.j13Vault b{display:block;color:#ffe19a;font:700 22px Georgia,serif;white-space:nowrap}
#j13Close{flex:none;padding:9px 14px;border:1px solid #a89467;border-radius:10px;background:#192a20;color:#ffe6b1;font:600 13px "Segoe UI",sans-serif;cursor:pointer}
#j13Close:hover,#j13Close:focus-visible{border-color:#ffe19a;background:#30412a}
#j13Close:disabled,#j13Info:disabled{opacity:.5;cursor:wait}
.j13Topbar{display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;margin:11px auto 9px}
.j13Mode,.j13Remaining,.j13Locks{display:inline-flex;align-items:center;min-height:25px;padding:3px 11px;border:1px solid #5d7650;border-radius:20px;background:#071c16a8;color:#c4d6b2;font:700 11px "Segoe UI",sans-serif;letter-spacing:.65px}
.j13Mode{color:#f5d88b;border-color:#93824c}
.j13Mode.isBonus{color:#281707;background:linear-gradient(105deg,#ffe393,#e0a54e);border-color:#fffbd4;box-shadow:0 0 18px #ffc95755}
.j13Remaining.isBonus{color:#fff0b2;border-color:#d9b059}
.j13Locks.isLocked{color:#c2ffda;border-color:#58c692;box-shadow:inset 0 0 10px #57d79930}
.j13Cab{position:relative;padding:13px 18px 14px;border-radius:21px;border:2px solid #d1aa61;background:radial-gradient(ellipse at 50% 0,#1d543788,transparent 60%),linear-gradient(160deg,#0b281e,#12372a 48%,#081a18);box-shadow:inset 0 0 0 4px #07140f,inset 0 0 0 5px #71602e,0 8px 26px #010705aa}
.j13Cab:before,.j13Cab:after{content:"🌿";position:absolute;top:4px;z-index:2;color:#8fd983;font-size:23px;opacity:.6;pointer-events:none;filter:drop-shadow(0 2px 3px #000)}
.j13Cab:before{left:-5px;transform:rotate(-34deg)}
.j13Cab:after{right:-5px;transform:rotate(34deg) scaleX(-1)}
.j13Reels{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;padding:7px;border-radius:16px;border:2px solid #c59a55;background:radial-gradient(ellipse at 50% 20%,#2d5a38,#0a1f18 70%);box-shadow:inset 0 2px 14px #000c,0 0 0 1px #06110c,0 6px 18px #0008;position:relative}
.j13Reel{height:calc(var(--j13cell) * 3);overflow:hidden;border-radius:10px;border:1px solid #608961;display:grid;grid-template-rows:repeat(3,1fr);background:radial-gradient(ellipse at 50% 44%,#1e543d,#071b16 72%);box-shadow:inset 0 0 16px #0008;position:relative;transition:border-color .18s,box-shadow .18s}
.j13Reel.j13WildReel{border-color:#ffe59a;background:radial-gradient(ellipse at 50% 40%,#96631e,#2b220e 48%,#16160d 88%);box-shadow:inset 0 0 22px #ffd2649c,0 0 15px #ffca5a66}
.j13Reel.j13LockedReel{border-color:#fffdd5;box-shadow:inset 0 0 25px #ffe79b,0 0 0 1px #ffe9a7,0 0 21px #ffd66e88}
.j13Reel.j13Rolling .j13Tile{filter:brightness(1.18) blur(.4px);opacity:.86}
.j13Cell{position:relative;display:grid;place-items:center;min-height:0;padding:3px;border-bottom:1px solid #b1d79424}
.j13Cell:last-child{border-bottom:0}
.j13Tile{position:relative;display:grid;place-items:center;width:calc(var(--j13cell) * .84);height:calc(var(--j13cell) * .84);isolation:isolate;filter:drop-shadow(0 3px 4px #0009);transition:filter .16s,transform .16s}
#jungleMachine13 .j13Tile .j13Art{display:block;width:100%;height:100%}
#jungleMachine13 .j13Tile .mini18{width:100%;height:100%;border-radius:16px;border:1px solid #dfbc7780;background-size:400% 400%;filter:saturate(1.12) contrast(1.04) brightness(1.04);box-shadow:inset 0 0 0 1px #08150c,0 2px 8px #000a}
#jungleMachine13 .j13TileWild .mini18{border-color:#fff0ac;filter:saturate(1.24) brightness(1.13) sepia(.12);box-shadow:inset 0 0 0 1px #3f260a,0 0 13px #ffc850bb}
#jungleMachine13 .j13TileIdol .mini18{border-color:#ffe58a;filter:saturate(1.2) brightness(1.1) sepia(.1);box-shadow:inset 0 0 0 1px #3c2b08,0 0 12px #ffd86a99}
#jungleMachine13 .j13Tile small,#jungleMachine13 .j13Tile b{position:absolute;z-index:2;left:50%;bottom:-1px;transform:translateX(-50%);display:block;max-width:100%;padding:1px 5px;border-radius:5px;background:#06150fe0;color:#f4ebd1;font:700 9px "Segoe UI",sans-serif;letter-spacing:.35px;white-space:nowrap;text-transform:uppercase;line-height:1.3;text-shadow:0 1px 2px #000}
#jungleMachine13 .j13Tile b{bottom:5px;padding:2px 6px;border:1px solid #ffe297;background:#2a1806e8;color:#fff0b0;font:700 10px Georgia,serif;letter-spacing:1px;box-shadow:0 0 9px #ffc34c77}
#jungleMachine13 .j13TileWild small{display:none}
.j13Tile.j13Lit{filter:drop-shadow(0 0 9px #ffe181) brightness(1.14);transform:scale(1.035);z-index:2}
.j13Tile.j13Lit .mini18{border-color:#fff8c0;box-shadow:inset 0 0 0 2px #ffe083,0 0 17px #ffd967}
.j13Tile.j13Lit:after{content:"";position:absolute;inset:-4px;border:1px solid #ffe58b;border-radius:19px;pointer-events:none;box-shadow:inset 0 0 15px #ffd66b77}
.j13Tile.j13Lock i{position:absolute;z-index:3;right:1px;top:0;font-style:normal;font-size:13px;line-height:1;filter:drop-shadow(0 1px 2px #000);text-shadow:0 0 5px #ffe17d}
.j13Wins{display:flex;justify-content:center;align-items:center;gap:7px;flex-wrap:wrap;min-height:34px;margin-top:9px}
.j13Way{display:inline-flex;align-items:center;gap:6px;padding:3px 10px 3px 4px;border:1px solid #5d916d;border-radius:22px;background:#071b16cc;color:#edf5da;font-size:12px;box-shadow:inset 0 0 8px #5baa6922}
.j13Way .mini18{width:26px;height:26px;border-radius:50%;border-color:#e2bb71}
.j13Way b{font-weight:600}
.j13Way em{color:#ffe08a;font-style:normal;font-weight:700}
.j13Way.j13BonusWay{border-color:#e1b357;background:#2a2410cc;color:#fff1be}
.j13Hint,.j13NoWin{color:#b4cbb3;font-size:12px;letter-spacing:.15px}
.j13Status{display:block;text-align:center;min-height:30px;padding:5px 8px 3px;color:#fff0ca;font:600 15px "Segoe UI",sans-serif;line-height:1.35;text-shadow:0 1px 3px #000a}
.j13Status .j13Gold{color:#ffe083}
.j13Status .j13Leaf{color:#91f3b0}
.j13Controls{display:grid;grid-template-columns:1fr 1.45fr 1fr;gap:11px;align-items:center;margin-top:4px}
.j13Controls button{margin:0;border-radius:12px;cursor:pointer;font-family:"Segoe UI",sans-serif}
#j13Info{width:100%;padding:10px 6px;border:1px solid #7b9e72;background:linear-gradient(#1a3c2b,#0e281d);color:#d0f2c2;font-size:13px;font-weight:600}
#j13Info:hover,#j13Info:focus-visible{border-color:#f6d77e;color:#fff1bd;background:#29462e}
#j13Spin{width:100%;padding:11px 8px;border:1px solid #fff4b9;border-radius:26px;background:linear-gradient(160deg,#fff0a7,#e9b44f 57%,#cc8b35);color:#2d1906;box-shadow:0 4px 0 #7b531f,0 0 22px #ffc95b55;font:700 21px Georgia,serif;text-shadow:0 1px #fff6c6}
#j13Spin:hover:enabled,#j13Spin:focus-visible:enabled{filter:brightness(1.12);transform:translateY(-1px)}
#j13Spin:active:enabled{transform:translateY(2px);box-shadow:0 2px 0 #7b531f}
#j13Spin:disabled{opacity:.57;cursor:default;filter:saturate(.72)}
.j13PayHint{text-align:center;color:#c9d9ae;font:600 12px/1.35 "Segoe UI",sans-serif}
.j13PayHint b{display:block;color:#ffe090;font:700 13px Georgia,serif;letter-spacing:.4px}
.j13Ledger{display:flex;justify-content:center;gap:7px;margin-top:12px}
.j13Ledger span{display:flex;flex-direction:column;align-items:center;min-width:125px;padding:5px 12px;border:1px solid #7c7549;border-radius:9px;background:#07170fcc;color:#b9cfb3;font-size:10px;font-weight:600;letter-spacing:.5px}
.j13Ledger b{margin-top:1px;color:#ffe298;font:700 18px Consolas,monospace;letter-spacing:0}
.j13Ledger span.j13Net b.pos{color:#8ff5b3}.j13Ledger span.j13Net b.neg{color:#ffc0a4}
.j13Foot{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:7px 20px;margin:11px auto 0;color:#c9d7b0;font-size:12px}
.j13Foot b{color:#ffe396}
.j13Foot .mini18{width:25px;height:25px;border-radius:7px;border-color:#d5af65;display:inline-block;vertical-align:middle;margin-right:4px}
#j13Rules{width:min(760px,95vw);max-height:92vh;overflow:auto;padding:22px 26px;border:1px solid #d8b16b;border-radius:19px;background:radial-gradient(ellipse at 100% 0,#2c5538,#091b16 50%,#071116);color:#e8eed5;text-align:left;box-shadow:0 24px 100px #000d,inset 0 0 0 3px #0a1711;scrollbar-color:#8a824b #0a2018}
#j13Rules::backdrop{background:#02080bd0;backdrop-filter:blur(5px)}
#j13Rules h2{margin:0 0 5px;color:#ffe4a0;font:700 31px Georgia,serif}
#j13Rules h3{margin:15px 0 4px;color:#ffe297;font:700 18px Georgia,serif}
#j13Rules p{margin:5px 0;color:#d7e1c8;font-size:14px;line-height:1.5}
#j13Rules b{color:#ffe39a}
#j13Rules .j13CloseRules{float:right;padding:6px 11px;border:1px solid #9b9864;border-radius:8px;background:#1a3224;color:#ffe7b2;cursor:pointer}
.j13PayTable{display:grid;gap:3px;margin:9px 0 5px}
.j13PayRow{display:grid;grid-template-columns:minmax(150px,1fr) repeat(3,88px);align-items:center;gap:5px;padding:3px 7px;border:1px solid #304a32;border-radius:8px;background:#07171299;font-size:12px}
.j13PayRow.j13PayHead{padding-top:4px;padding-bottom:4px;border-color:#8e824b;background:#222614cc;color:#d8cd9e;font-weight:700;text-align:center}
.j13PayRow.j13PayHead span:first-child{text-align:left}
.j13PayWho{display:flex;align-items:center;gap:7px;color:#f0f2db;font-weight:600}
.j13PayWho .mini18{flex:none;width:31px;height:31px;border-radius:8px;border-color:#d3b066}
.j13PayAmount{text-align:center;color:#ffe195;font:700 14px Consolas,monospace}
.j13RuleSpecial{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.j13RuleBox{padding:10px 12px;border:1px solid #6e7847;border-radius:11px;background:#0d2419a8}
.j13RuleBox h3{margin:0 0 3px}
.j13RuleBox .j13ArtWho{display:flex;align-items:center;gap:8px}
.j13RuleBox .mini18{width:42px;height:42px;border-radius:10px;border-color:#e0b764}
.j13RuleNote{color:#aac2ab!important;font-size:12px!important}
@media(max-width:760px){#jungleMachine13 .j13Shell{padding:0 12px 12px}.j13Head{gap:8px;padding:13px 15px;flex-wrap:wrap}.j13Emblem{width:48px;height:48px;font-size:27px}.j13Vault{min-width:100px}.j13Cab{padding:10px 8px 12px}.j13Topbar{margin:8px auto}.j13Foot{gap:4px 10px;font-size:11px}.j13RuleSpecial{grid-template-columns:1fr}.j13PayRow{grid-template-columns:minmax(120px,1fr) repeat(3,58px)}}
@media(max-width:520px){.j13Controls{grid-template-columns:1fr 1.35fr}.j13PayHint{display:none}.j13Ledger span{min-width:92px;padding:5px 6px}.j13Ledger b{font-size:15px}.j13Stake{order:2}.j13Vault{order:3}.j13Brand{flex-basis:100%}.j13Tile{width:calc(var(--j13cell) * .9);height:calc(var(--j13cell) * .9)}}
@media(prefers-reduced-motion:no-preference){.j13Tile.j13Lit{animation:j13Pulse .9s ease-in-out 2 alternate}@keyframes j13Pulse{to{filter:drop-shadow(0 0 16px #ffe486) brightness(1.23)}}#tabJungle13{transition:color .18s,background .18s,border-color .18s}}
@media(prefers-reduced-motion:reduce){#jungleMachine13,#j13Rules{scroll-behavior:auto!important}}
`;

  function rulesHtml13() {
    const rows = SYMBOLS.map((symbol, index) => `<div class="j13PayRow"><span class="j13PayWho">${mini22(symbol.art)}${escape13(symbol.name)}</span>${symbol.pay.map((pay) => `<span class="j13PayAmount">${pay} or</span>`).join('')}</div>`).join('');
    return `<button type="button" class="j13CloseRules" id="j13CloseRules">Fermer ×</button><h2>Le Masque du Jaguar</h2><p>Machine à sous jungle · 5 rouleaux de 3 symboles · 243 positions possibles à chaque tour.</p>
<h3>Paiement sans ligne</h3><p>Les rangées n’ont aucune importance : un symbole paye dès qu’il occupe au moins <b>3 rouleaux consécutifs</b>, où qu’ils se trouvent parmi les 5. Un symbole paye une seule fois, selon sa plus longue suite de 3, 4 ou 5 rouleaux. Les symboles identiques en double ou en triple sur un même rouleau ne multiplient pas le gain. Le montant indiqué est en or pour une mise de 1 or ; il est multiplié par la mise.</p>
<div class="j13PayTable"><div class="j13PayRow j13PayHead"><span>Symbole</span><span>3 rouleaux</span><span>4 rouleaux</span><span>5 rouleaux</span></div>${rows}</div>
<div class="j13RuleSpecial"><div class="j13RuleBox"><h3>Frimé</h3><div class="j13ArtWho">${mini22(WILD_ART)}<b>FRIMÉ · joker de rouleau</b></div><p>Quand un Frimé apparaît sur le <b>rouleau 2, 3 ou 4</b>, ce rouleau devient entièrement Frimé pour le tour. Il remplace alors tout symbole payant, sur les trois rangées. Un rouleau Frimé compte aussi bien sur 3, 4 ou 5 rouleaux consécutifs. Les rouleaux 1 et 5 ne deviennent jamais Frimé.</p><p>Pendant les tours gratuits, un rouleau Frimé reste <b>verrouillé jusqu’à la fin des 13 tours</b>. Chaque nouveau Frimé sur un rouleau central libre le verrouille à son tour.</p></div><div class="j13RuleBox"><h3>Bonus des Idoles</h3><div class="j13ArtWho">${mini22(IDOL_ART)}<b>IDOLE · symbole de bonus</b></div><p><b>3 Idoles dorées ou plus</b>, n’importe où sur les 5 rouleaux, déclenchent <b>13 tours gratuits</b> à la mise du tour déclencheur. Les Idoles ne payent pas directement et ne comptent pas sur un rouleau Frimé. Le tour déclencheur est payé normalement ; les 13 tours gratuits suivants ne coûtent rien. Un nouveau trio d’Idoles pendant le bonus ne le prolonge pas.</p><p>À la fin du bonus, les rouleaux se libèrent et la partie de base reprend. Fermer la machine ou recharger la page met le bonus en pause sans perdre les tours restants.</p></div></div>
<h3>Chances indicatives par tour</h3><p>Frimé : 3,5 % pour chaque rouleau central libre (2, 3 et 4). Idole : 2,2 % par case disponible. Les tours gratuits sont exactement au nombre de 13. Simulation interne de développement : environ <b>95,3 % de retour théorique estimé</b> sur 1 000 000 de tours, hors arrondi d’affichage. C’est une estimation, pas une garantie de gain.</p><p class="j13RuleNote">Le casino utilise uniquement l’or du jeu, sans argent réel. Les résultats de chaque tour sont aléatoires. Seule la mise des tours payés est débitée.</p>`;
  }

  function ensureJungleUi13() {
    if ($('jungleMachine13')) return;
    const style = document.createElement('style');
    style.id = 'j13Style';
    style.textContent = CSS13;
    document.head.append(style);
    const nav = $('nav37');
    if (nav) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.id = 'tabJungle13';
      tab.textContent = '🌿 Masque du Jaguar';
      tab.setAttribute('aria-pressed', 'false');
      tab.addEventListener('click', openJungle13);
      const before = $('tabWheel37');
      if (before && before.parentElement === nav) nav.insertBefore(tab, before);
      else nav.append(tab);
    }
    const bets = Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}">${i + 1} or</option>`).join('');
    document.body.insertAdjacentHTML('beforeend', `
<dialog id="jungleMachine13" aria-labelledby="j13Title">
  <header class="j13Head">
    <div class="j13Brand"><span class="j13Emblem" aria-hidden="true">${mini22(WILD_ART)}</span><div><small>MACHINE 05 · EXPÉDITION JUNGLE</small><h2 id="j13Title">Le Masque du Jaguar</h2></div></div>
    <label class="j13Stake">MISE <select id="j13Bet" aria-label="Mise de la machine jungle">${bets}</select></label>
    <div class="j13Vault"><small>SOLDE</small><b id="j13Bank">0 or</b></div>
    <button type="button" id="j13Close">Quitter</button>
  </header>
  <div class="j13Shell">
    <div class="j13Topbar"><span id="j13Mode" class="j13Mode">PARTIE DE BASE</span><span id="j13Remaining" class="j13Remaining"></span><span id="j13Locks" class="j13Locks"></span></div>
    <section class="j13Cab" aria-label="Machine à sous Le Masque du Jaguar">
      <div id="j13Reels" class="j13Reels" role="group" aria-label="Cinq rouleaux de trois symboles"></div>
      <div id="j13Wins" class="j13Wins" aria-live="polite"></div>
      <div id="j13Status" class="j13Status" role="status" aria-live="polite"></div>
      <div class="j13Controls"><button type="button" id="j13Info">📜 Gains & règles</button><button type="button" id="j13Spin">🌿 Lancer · 1 or</button><div class="j13PayHint"><b>Sans ligne</b>3 à 5 rouleaux consécutifs</div></div>
      <div class="j13Ledger" aria-label="Dernier tour"><span>DERNIÈRE MISE<b id="j13Paid">—</b></span><span>GAIN BRUT<b id="j13Gross">—</b></span><span class="j13Net">NET DU TOUR<b id="j13Net">—</b></span></div>
    </section>
    <div class="j13Foot"><span>${mini22(WILD_ART)}<b>FRIMÉ</b> sur 2·3·4 = rouleau entier</span><span>${mini22(IDOL_ART)}<b>3 IDOLES</b> = 13 tours gratuits</span><span><b>FRIMÉ</b> verrouillé pendant le bonus</span></div>
  </div>
</dialog>
<dialog id="j13Rules" aria-label="Gains et règles du Masque du Jaguar">${rulesHtml13()}</dialog>`);
    $('j13Spin').addEventListener('click', () => spinJungle13());
    $('j13Info').addEventListener('click', () => { if (!busy13) $('j13Rules').showModal(); });
    $('j13Close').addEventListener('click', () => { if (!busy13) $('jungleMachine13').close(); });
    $('j13Bet').addEventListener('change', () => changeJungleBet13());
    $('j13CloseRules').addEventListener('click', () => $('j13Rules').close());
    $('jungleMachine13').addEventListener('cancel', (event) => { if (busy13) event.preventDefault(); });
    $('jungleMachine13').addEventListener('close', onJungleClose13);
  }

  function openJungle13() {
    if (busy13 || !exploring || !current29 || !$('casinoHall')?.open || $('jungleMachine13')?.open) return;
    if (rolling37 || spinning16 || run43 || auto38 || state37().hunt || lock51 || auto51 || scene81) return;
    if (document.querySelectorAll('dialog[open]').length !== 1) return;
    busy13 = false;
    $('jungleMachine13').showModal();
    $('tabJungle13').setAttribute('aria-pressed', 'true');
    paintJungle13();
  }

  function onJungleClose13() {
    busy13 = false;
    $('tabJungle13')?.setAttribute('aria-pressed', 'false');
    if ($('j13Rules')?.open) $('j13Rules').close();
    $('bank16').textContent = gold + ' or';
    if ($('casinoHall')?.open && $('casinoHall').classList.contains('slots37') && !egypt43) paint37();
  }

  function changeJungleBet13() {
    const select = $('j13Bet'), d = stateJungle13(), value = Number(select.value);
    if (busy13 || d.mode === 'bonus' || !Number.isInteger(value) || value < 1 || value > 10) { select.value = String(d.stake); return; }
    if (value === d.stake) return;
    d.stake = value;
    persist();
    paintJungle13();
  }

  function signed13(value) {
    return (value > 0 ? '+' : value < 0 ? '−' : '') + Math.abs(value);
  }

  function statusJungle13(d, info) {
    const win = info.units * d.stake;
    if (!d.last.length) return 'La jungle sommeille… Lance les cinq rouleaux.';
    if (d.mode === 'bonus' && d.lastKind === 'base') {
      return `✦ <span class="j13Gold">${info.idols} Idoles dorées !</span> ${FREE_SPINS} tours gratuits débloqués.${win ? ' +' + win + ' or sur ce tour.' : ''}`;
    }
    if (d.mode === 'bonus') {
      const played = FREE_SPINS - d.freeLeft;
      return `Tour gratuit <span class="j13Gold">${played} / ${FREE_SPINS}</span> terminé · ${win ? '<span class="j13Gold">+' + win + ' or</span>' : 'aucun gain'} · ${d.freeLeft} restant${d.freeLeft > 1 ? 's' : ''}.`;
    }
    if (d.lastKind === 'free') {
      return `✦ Bonus terminé · <span class="j13Gold">+${d.bonusWin} or</span> pendant les ${FREE_SPINS} tours gratuits. Les rouleaux sont libérés.`;
    }
    const frimes = [1, 2, 3].filter((reel) => isWildReel13(d.last, reel)).length;
    if (info.wins.length) {
      return `${frimes ? '✨ ' + frimes + ' rouleau' + (frimes > 1 ? 'x' : '') + ' frimé' + (frimes > 1 ? 's' : '') + ' · ' : ''}${info.wins.length} suite${info.wins.length > 1 ? 's' : ''} gagnante${info.wins.length > 1 ? 's' : ''} · <span class="j13Gold">+${win} or</span>.`;
    }
    return `Aucune suite gagnante.${frimes ? ' Frimé ×' + frimes + ' pour ce tour.' : ''} Trois Idoles dorées ouvrent les tours gratuits.`;
  }

  function paintJungle13() {
    const d = stateJungle13(), active = d.last.length > 0, grid = active ? d.last : SAMPLE_GRID;
    const info = evaluateJungle13(grid);
    const win = active ? info.units * d.stake : 0;
    const locked = d.mode === 'bonus' ? d.sticky.filter(Boolean).length : 0;
    $('j13Bank').textContent = gold + ' or';
    const bet = $('j13Bet');
    bet.value = String(d.stake);
    bet.disabled = busy13 || d.mode === 'bonus';
    const reels = $('j13Reels');
    reels.style.setProperty('--j13cell', 'clamp(76px,13.3vh,121px)');
    reels.innerHTML = Array.from({ length: REELS }, (_, reel) => {
      const wild = isWildReel13(grid, reel);
      const frozen = wild && reel >= 1 && reel <= 3 && d.mode === 'bonus' && d.sticky[reel - 1];
      const cells = Array.from({ length: ROWS }, (_, row) => {
        const index = reel * ROWS + row;
        const value = grid[index];
        return `<div class="j13Cell">${tile13(value, { lit: active && info.lit.includes(index), locked: frozen })}</div>`;
      }).join('');
      const label = wild ? `Rouleau ${reel + 1} : frimé${frozen ? ' et verrouillé' : ''}` : `Rouleau ${reel + 1} : ${grid.slice(reel * ROWS, reel * ROWS + ROWS).map((v) => v === IDOL ? 'Idole' : SYMBOLS[v].name).join(', ')}`;
      return `<div class="j13Reel${wild ? ' j13WildReel' : ''}${frozen ? ' j13LockedReel' : ''}" role="group" aria-label="${escape13(label)}">${cells}</div>`;
    }).join('');
    const mode = $('j13Mode'), remaining = $('j13Remaining'), locks = $('j13Locks');
    mode.textContent = d.mode === 'bonus' ? 'TOURS GRATUITS' : 'PARTIE DE BASE';
    mode.classList.toggle('isBonus', d.mode === 'bonus');
    remaining.textContent = d.mode === 'bonus' ? d.freeLeft + ' tour' + (d.freeLeft > 1 ? 's' : '') + ' gratuit' + (d.freeLeft > 1 ? 's' : '') + ' restant' + (d.freeLeft > 1 ? 's' : '') : (d.lastKind === 'free' ? 'Bonus terminé' : 'Bonus : 3 Idoles');
    remaining.classList.toggle('isBonus', d.mode === 'bonus');
    locks.textContent = d.mode === 'bonus' ? '🔒 ' + locked + ' / 3 rouleaux frimés verrouillés' : '✨ Frimé : rouleau entier pour ce tour';
    locks.classList.toggle('isLocked', locked > 0);
    let status = statusJungle13(d, info);
    if (d.mode === 'base' && gold < d.stake && !busy13) status += ' <span class="j13NoWin">Gagne de l’or en duel pour relancer.</span>';
    $('j13Status').innerHTML = status;
    const chips = [];
    if (active && d.lastKind === 'base' && info.idols >= 3) chips.push(`<span class="j13Way j13BonusWay">${mini22(IDOL_ART)}<b>${info.idols} Idoles</b><em>+${FREE_SPINS} tours gratuits</em></span>`);
    if (active) for (const w of info.wins) chips.push(`<span class="j13Way">${mini22(SYMBOLS[w.symbol].art)}<b>${escape13(SYMBOLS[w.symbol].name)} · ${w.length} rouleaux</b><em>+${w.pay * d.stake} or</em></span>`);
    $('j13Wins').innerHTML = chips.length ? chips.join('') : `<span class="${active ? 'j13NoWin' : 'j13Hint'}">${active ? 'Aucune suite gagnante sur ce tour.' : 'Table 3 · 4 · 5 rouleaux — les rangées ne comptent pas.'}</span>`;
    $('j13Paid').textContent = active ? (d.lastKind === 'base' ? d.stake + ' or' : 'Gratuit') : '—';
    $('j13Gross').textContent = active ? (win ? '+' + win + ' or' : '0 or') : '—';
    const net = active ? win - (d.lastKind === 'base' ? d.stake : 0) : 0;
    const netEl = $('j13Net');
    netEl.textContent = active ? signed13(net) + ' or' : '—';
    netEl.className = active && net > 0 ? 'pos' : active && net < 0 ? 'neg' : '';
    const spin = $('j13Spin');
    spin.disabled = busy13 || (d.mode === 'base' && gold < d.stake);
    spin.textContent = busy13 ? 'La jungle tourne…' : d.mode === 'bonus' ? `🌿 Tour gratuit ${FREE_SPINS - d.freeLeft + 1} / ${FREE_SPINS}` : `🌿 Lancer · ${d.stake} or`;
    $('j13Info').disabled = busy13;
    $('j13Close').disabled = busy13;
    $('tabJungle13').disabled = busy13;
  }

  function markBusy13() {
    $('j13Spin').disabled = true;
    $('j13Spin').textContent = 'La jungle tourne…';
    $('j13Bet').disabled = true;
    $('j13Info').disabled = true;
    $('j13Close').disabled = true;
    $('j13Bank').textContent = gold + ' or';
  }

  function flickerValue13() {
    const r = Math.random();
    if (r < 0.055) return WILD;
    if (r < 0.16) return IDOL;
    return Math.floor(Math.random() * SYMBOLS.length);
  }

  function flickerReel13(reel, index, duration) {
    return new Promise((resolve) => {
      reel.classList.add('j13Rolling');
      const tick = () => {
        reel.innerHTML = Array.from({ length: ROWS }, () => `<div class="j13Cell">${tile13(flickerValue13())}</div>`).join('');
      };
      tick();
      const timer = setInterval(tick, 68);
      setTimeout(() => { clearInterval(timer); reel.classList.remove('j13Rolling'); resolve(); }, duration);
    });
  }

  async function spinJungle13(forcedGrid = null) {
    if (busy13 || !$('jungleMachine13')?.open) return null;
    const d = stateJungle13();
    if (d.mode === 'base' && gold < d.stake) return null;
    const onlineMode = typeof window.SBK_CASINO_JUNGLE_ONLINE === 'function' ? window.SBK_CASINO_JUNGLE_ONLINE() : 'local';
    if (onlineMode !== 'local') {
      if (onlineMode === 'blocked' || typeof window.SBK_CASINO_JUNGLE_SPIN !== 'function') {
        try { popup('Casino en ligne indisponible', '<p>La session du compte officiel est indisponible. Reconnecte le compte puis réessaie.</p><p>Aucun tour local n’a été joué : la progression officielle n’est pas mélangée.</p>', 'Fermer', ''); } catch {}
        return null;
      }
      busy13 = true;
      try { markBusy13(); } catch {}
      try {
        const remote = await window.SBK_CASINO_JUNGLE_SPIN(d.stake);
        if (!remote || !remote.wallet || !remote.state || !remote.result) throw new Error('REPONSE_INVALIDE');
        wheel16 = remote.wallet.wheel;
        gold = remote.wallet.gold;
        try { db29.setItem(purseKey, JSON.stringify(remote.wallet)); } catch {}
        persist(); hud12();
        busy13 = false; paintJungle13();
        try { sfx15('spin'); if (remote.result.trigger) sfx15('loot'); else if (remote.result.win) sfx15('win'); } catch {}
        return remote.result;
      } catch (error) {
        busy13 = false;
        try { paintJungle13(); } catch {}
        try { popup('Casino en ligne indisponible', '<p>La session du compte officiel est indisponible. Reconnecte le compte puis réessaie.</p><p>Aucun tour local n’a été joué : la progression officielle n’est pas mélangée.</p><small>' + String(error && error.message || error).replace(/[<>&]/g, '') + '</small>', 'Fermer', ''); } catch {}
        return null;
      }
    }
    if (forcedGrid !== null && forcedGrid !== undefined && !validFinalGrid13(forcedGrid)) throw new Error('Grille jungle invalide');
    busy13 = true;
    const wasBonus = d.mode === 'bonus';
    const oldSticky = d.sticky.slice();
    if (forcedGrid && wasBonus && oldSticky.some((locked, middle) => locked && !isWildReel13(forcedGrid, middle + 1))) {
      busy13 = false;
      throw new Error('Un rouleau frimé verrouillé doit rester frimé');
    }
    const prevReels = [...$('j13Reels').children];
    const grid = forcedGrid ? forcedGrid.slice() : rollJungleGrid13(wasBonus ? oldSticky : [false, false, false]);
    const info = evaluateJungle13(grid);
    const paid = !wasBonus;
    const trigger = paid && info.idols >= 3;
    const win = info.units * d.stake;
    if (paid) gold -= d.stake;
    gold += win;
    d.last = grid;
    d.lastKind = paid ? 'base' : 'free';
    let newLocks = 0;
    if (paid) {
      d.bonusWin = 0;
      d.sticky = [false, false, false];
      if (trigger) { d.mode = 'bonus'; d.freeLeft = FREE_SPINS; }
    } else {
      const stickyNow = oldSticky.slice();
      for (let middle = 0; middle < 3; middle++) if (isWildReel13(grid, middle + 1)) stickyNow[middle] = true;
      newLocks = stickyNow.filter((value, j) => value && !oldSticky[j]).length;
      d.bonusWin += win;
      d.freeLeft--;
      if (d.freeLeft <= 0) { d.mode = 'base'; d.freeLeft = 0; d.sticky = [false, false, false]; }
      else d.sticky = stickyNow;
    }
    persist();
    hud12();
    $('bank16').textContent = gold + ' or';
    markBusy13();
    try { sfx15('spin'); } catch {}
    const reduced = quiet38();
    if (reduced) await new Promise((resolve) => setTimeout(resolve, 80));
    else {
      await Promise.all(prevReels.map((reel, reelIndex) => {
        if (wasBonus && reelIndex >= 1 && reelIndex <= 3 && oldSticky[reelIndex - 1]) return Promise.resolve();
        return flickerReel13(reel, reelIndex, (paid ? 400 : 320) + reelIndex * 82);
      }));
    }
    busy13 = false;
    paintJungle13();
    try {
      if (trigger) sfx15('loot');
      else if (wasBonus && newLocks) sfx15('magic');
      else if (win) sfx15('win');
      else if (!paid) sfx15('turn');
      if (!reduced && typeof burst38 === 'function' && (win || trigger)) burst38($('j13Reels'), trigger ? '#ffe798' : '#9ff4b6', trigger ? 24 : Math.min(26, 8 + info.wins.length * 3));
    } catch {}
    return { grid, win, units: info.units, wins: info.wins, idols: info.idols, trigger, locked: newLocks, freeLeft: d.freeLeft, mode: d.mode };
  }

  ensureJungleUi13();
  window.JungleSlot13 = Object.freeze({
    title: 'Le Masque du Jaguar',
    symbols: SYMBOLS.map((symbol) => ({ ...symbol, pay: symbol.pay.slice() })),
    freeSpins: FREE_SPINS,
    wild: WILD,
    idol: IDOL,
    sample: SAMPLE_GRID.slice(),
    open: () => openJungle13(),
    spin: (grid = null) => spinJungle13(grid),
    state: () => JSON.parse(JSON.stringify(stateJungle13())),
    evaluate: (grid) => evaluateJungle13(grid && grid.slice ? grid.slice() : grid),
    roll: (sticky = [false, false, false]) => rollJungleGrid13(sticky),
    validGrid: (grid) => validGrid13(grid),
    validFinalGrid: (grid) => validFinalGrid13(grid),
    validState: (state) => validState13(state),
    rtp: { spins: 1000000, baseHitRate: 0.523655, bonusFrequency: 0.003682, estimated: 0.953333, note: 'Simulation de développement, pas une garantie.' },
  });
})();
