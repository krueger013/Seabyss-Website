// SB KARDS â€” enregistreur de journal de duel cÃ´tÃ© navigateur (version 1).
// Il ne rÃ©Ã©crit aucune rÃ¨gle : il observe les fonctions rÃ©elles du moteur via le pont de lecture
// SBK_DUEL_BRIDGE, injecte la graine de duel et enregistre les dÃ©cisions du joueur.
// Aucun gain, aucune rÃ©compense, aucun envoi rÃ©seau : le journal est local et vÃ©rifiable ensuite.
(function () {
  'use strict';
  const VERSION = 1;
  const ENGINE_SHA256 = "e0804dc27308ab39922ab4558422ff2c880bc7b728f37b9d6158aafe2bbc59ce";
  const bridge = window.SBK_DUEL_BRIDGE;
  const originals = {
    start: window.start, play: window.play, fight: window.fight, place23: window.place23,
    swap11: window.swap11, stance21: window.stance21, setGuard: window.setGuard,
    usePower: window.usePower, pass: window.pass, result: window.result,
  };
  if (!bridge || Object.values(originals).some((f) => typeof f !== 'function')) {
    window.DuelReplay13 = Object.freeze({ VERSION, available: false, reason: 'pont ou fonctions de duel absents' });
    return;
  }

  function createRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function randomSeed() {
    try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] >>> 0; }
    catch { return (Math.floor(Math.random() * 0x100000000)) >>> 0; }
  }

  let armedSeed = null;
  let activePass = null;
  let aborted = 0;
  let onlineConfig = null;
  let onlineStarting = false;
  let onlinePromise = null;
  let onlineChain = Promise.resolve();
  let state = freshState();
  function freshState() { return { recording: false, finished: false, seed: null, startConfig: null, actions: [], log: null, error: null, finalSnapshot: null, online: null }; }
  function showFallbackNotice(message) {
    try {
      let n = document.getElementById('sbkDuelLocalNotice');
      if (!n) {
        n = document.createElement('div'); n.id = 'sbkDuelLocalNotice'; n.setAttribute('role', 'status');
        n.style.cssText = 'position:fixed;z-index:2147482000;left:50%;top:68px;transform:translateX(-50%);max-width:min(780px,92vw);padding:10px 44px 10px 16px;border:1px solid #e9b96e;border-radius:12px;background:#2a1b12f4;color:#fff0cf;font:600 13px/1.45 "Segoe UI",sans-serif;box-shadow:0 8px 35px #000b;text-align:left';
        const text = document.createElement('span'); text.className = 'sbkDuelLocalNoticeText'; n.appendChild(text);
        const close = document.createElement('button'); close.type = 'button'; close.textContent = '×'; close.setAttribute('aria-label', 'Fermer le bandeau'); close.style.cssText = 'position:absolute;right:8px;top:5px;border:0;background:transparent;color:#ffe0a8;font:700 20px/1 sans-serif;cursor:pointer;padding:2px 6px'; close.onclick = () => n.remove(); n.appendChild(close);
        document.body.appendChild(n);
      }
      let linked = false; try { linked = !!window.CloudAccount13UI?.getState?.().linked; } catch {}
      const reason = /MODE_NON_INTEGRE/.test(message) ? 'Mode « ' + message.split(':')[1] + ' » pas encore intégré au règlement en ligne' : /PROFIL_NON_CANONIQUE/.test(message) ? 'Profil local existant' : /QUOTA_|TROP_DE_SESSIONS/.test(message) ? 'Quota en ligne atteint' : /DUEL_SESSIONS_DISABLED|RESEAU_INDISPONIBLE/.test(message) ? 'Serveur en ligne indisponible' : 'Mode en ligne indisponible';
      n.querySelector('.sbkDuelLocalNoticeText').textContent = reason + ' — duel local, récompenses locales uniquement.' + (linked ? ' Économie en ligne inchangée ; synchronisation suspendue jusqu’au rechargement.' : ' Aucune récompense en ligne.');
    } catch {}
  }
  function hideFallbackNotice() { try { document.getElementById('sbkDuelLocalNotice')?.remove(); } catch {} }
  function unsupportedOnlineMode() {
    return null;
  }
  function snapshot() { try { return bridge.snapshot(); } catch { return null; } }
  async function sha256Hex(text) {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  async function postOnline(operation, payload) {
    if (!onlineConfig || !onlineConfig.url) throw new Error('SESSION_NON_CONFIGUREE');
    const token = typeof onlineConfig.getToken === 'function' ? await onlineConfig.getToken() : onlineConfig.token;
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    if (onlineConfig.apikey) headers.apikey = onlineConfig.apikey;
    let res;
    try { res = await fetch(onlineConfig.url, { method: 'POST', headers, body: JSON.stringify({ operation, payload }) }); }
    catch (e) { throw new Error('SESSION_RESEAU_INDISPONIBLE'); }
    let data = null; try { data = await res.json(); } catch {}
    if (!res.ok) throw new Error('SESSION_HTTP_' + res.status + (data?.error ? ':' + data.error : ''));
    return data;
  }
  function modeConfig() {
    try { if (typeof cup19 !== 'undefined' && cup19) return { mode: 'tournament', tournament: { step: cup19.step, choices: cup19.choices.slice(), opponents: cup19.opponents.slice(), pending: !!cup19.pending, blade: false } }; } catch {}
    try { const ch = window.Champions13 && typeof window.Champions13.active === 'function' ? window.Champions13.active() : null; if (ch && Number.isInteger(ch.i)) return { mode: 'champion', champion: { i: ch.i, wins: Array.isArray(window.Champions13.wins()) ? window.Champions13.wins().slice() : [] } }; } catch {}
    try { if (typeof exp22 !== 'undefined' && exp22) return { mode: 'expedition', expedition: { zone: exp22.zone, node: exp22.node, kit: exp22.kit ?? 0, marks: Array.isArray(marks22) ? marks22.slice() : [0, 0, 0] } }; } catch {}
    try { if (typeof boss14 !== 'undefined' && boss14) return { mode: 'guardian' }; } catch {}
    try { if (typeof arena12 !== 'undefined' && arena12) return { mode: 'arena', arena: { rank: Number.isInteger(rank41) ? rank41 : 0 } }; } catch {}
    try { if (typeof path41 !== 'undefined' && path41) return { mode: 'route', path: { z: path41.z, j: path41.j } }; } catch {}
    return {};
  }
  function localConfig() { return { styleDeck: bridge.styleDeck, saved: bridge.saved, owned: bridge.owned, stage: bridge.stage, region: bridge.region, record: bridge.record, ...modeConfig() }; }
  async function onlineStart() {
    const data = await postOnline('start', { stage: bridge.stage, region: bridge.region, ...modeConfig() });
    if (data.engineSha256 !== ENGINE_SHA256) throw new Error('SESSION_MOTEUR_DIVERGENT');
    if (JSON.stringify(data.startConfig) !== JSON.stringify(localConfig())) throw new Error('SESSION_CONFIGURATION_DIVERGENTE');
    return data;
  }
  function isPlayer(p) { return !!p && p === bridge.P; }
  function locatingTarget(p, q, target) {
    if (target === false) return false;
    if (target == null) return null;
    for (const [side, owner] of [['P', p], ['A', q]]) {
      if (owner.units.includes(target)) return { zone: 'unit', side, index: owner.units.indexOf(target) };
    }
    for (const [side, owner] of [['P', p], ['A', q]]) {
      if (owner.grave.includes(target)) return { zone: 'grave', side, index: owner.grave.indexOf(target) };
    }
    return undefined;
  }
  function encodePlay(p, q, c, def, offer, target) {
    const hi = p.hand.indexOf(c);
    let handIndex = hi;
    if (hi < 0) {
      const slot = p.traps.indexOf(c);
      if (slot < 0) { state.error = 'PLAY_CARTE_INTROUVABLE'; return null; }
      handIndex = -1 - slot;
    }
    const offerIndices = (offer || []).map((u) => p.units.indexOf(u));
    if (offerIndices.some((i) => i < 0)) { state.error = 'PLAY_SACRIFICE_INCONNU'; return null; }
    const t = locatingTarget(p, q, target);
    if (t === undefined) { state.error = 'PLAY_CIBLE_INCONNUE'; return null; }
    const action = { type: 'play', handIndex, defensive: !!def, offerIndices };
    if (t !== null) action.target = t;
    return action;
  }
  function dropIfNoEffect(action, before) {
    if (!action) return;
    if (snapshot() !== before) {
      if (!state.finished && onlineConfig && state.online && state.online.status === 'open') enqueueOnlineAction(action);
      return;
    }
    const i = state.actions.indexOf(action);
    if (i >= 0) state.actions.splice(i, 1);
  }
  function enqueueOnlineAction(action) {
    const online = state.online;
    if (!onlineConfig || !online || online.status !== 'open') return;
    onlineChain = onlineChain.then(async () => {
      if (online.status !== 'open') return;
      try {
        const res = await postOnline('action', { sessionId: online.sessionId, action });
        online.flushed = (online.flushed || 0) + 1;
        online.commitment = res.commitment;
      } catch (e) { online.status = 'error'; online.error = String(e && e.message || e); }
    });
  }
  function finalizeLog() {
    if (!state.recording || state.finished) return state.log;
    state.finished = true; state.recording = false;
    state.finalSnapshot = snapshot();
    state.log = { version: VERSION, engineSha256: ENGINE_SHA256, seed: state.seed, start: state.startConfig, actions: state.actions.slice() };
    try { localStorage.setItem('sbk.duel.lastLog', JSON.stringify(state.log)); } catch {}
    return state.log;
  }
  function beginDuel(seedOverride = null, offlineFallback = false) {
    if (state.recording && !state.finished) {
      if (bridge.over) finalizeLog();
      else { aborted++; state.recording = false; state.finished = true; state.log = null; }
    }
    if (state.online && state.online.status === 'open' && state.online.sessionId && onlineConfig) {
      postOnline('abandon', { sessionId: state.online.sessionId, reason: 'new_duel' }).catch(() => {});
    }
    const seed = seedOverride != null ? (seedOverride >>> 0) : armedSeed != null ? armedSeed : randomSeed();
    window.SBK_DUEL_NO_LOCAL_REWARDS = !!onlineConfig && !offlineFallback;
    if (onlineConfig && !offlineFallback) { try { window.CloudAccount13UI?.pauseDuelSync?.(); } catch {} }
    armedSeed = null;
    state = freshState(); state.recording = true; state.seed = seed;
    onlineChain = Promise.resolve();
    state.startConfig = {
      styleDeck: bridge.styleDeck, saved: bridge.saved, owned: bridge.owned,
      stage: bridge.stage, region: bridge.region, record: bridge.record, ...modeConfig(),
    };
    activePass = null;
    bridge.setRng(createRng(seed));
  }
  function flushOnline() {
    if (!onlineConfig || !state.online || state.online.status !== 'open' || !state.log) return;
    const log = state.log, online = state.online, finalSnap = state.finalSnapshot;
    onlinePromise = (async () => {
      await onlineChain;
      try {
        if (online.status !== 'open') return online;
        for (let i = online.flushed; i < log.actions.length; i++) {
          const res = await postOnline('action', { sessionId: online.sessionId, action: log.actions[i] });
          online.flushed = i + 1; online.commitment = res.commitment;
        }
        const fin = await postOnline('finish', { sessionId: online.sessionId });
        online.outcome = fin.outcome || null;
        online.localDigest = await sha256Hex(finalSnap ?? '');
        if (!fin.outcome || fin.outcome.finalDigest !== online.localDigest) { online.status = 'divergent'; online.error = 'DIGEST_DIVERGENT'; }
        else { online.status = 'verified'; await settleVerifiedOnline(); }
      } catch (e) { online.status = 'error'; online.error = String(e && e.message || e); }
      return online;
    })();
  }
  function applySettlementLocally(settled) {
    if (!settled || !settled.writes) return false;
    try {
      if (window.CloudAccount13UI && typeof window.CloudAccount13UI.applyDuelSettlement === 'function') {
        const res = window.CloudAccount13UI.applyDuelSettlement(settled);
        if (res && res.applied) return true;
      }
      if (!onlineConfig || !onlineConfig.profileId) return false;
      const id = onlineConfig.profileId;
      localStorage.setItem('sb29.' + id + '.sb.comptoir.v6', JSON.stringify(settled.writes.wallet));
      localStorage.setItem('sb29.' + id + '.sb.regions13', JSON.stringify(settled.writes.regions));
      if (settled.writes.voyage != null) localStorage.setItem('sb29.' + id + '.sb.voyage', JSON.stringify(settled.writes.voyage));
      if (settled.writes.world12 != null) localStorage.setItem('sb29.' + id + '.sb.world12', JSON.stringify(settled.writes.world12));
      if (settled.writes.guard14 != null) localStorage.setItem('sb29.' + id + '.sb.guard14', JSON.stringify(settled.writes.guard14));
      if (settled.writes.expeditions22 != null) localStorage.setItem('sb29.' + id + '.sb.expeditions22', JSON.stringify(settled.writes.expeditions22));
      if (settled.writes.champions13 != null) localStorage.setItem('sb29.' + id + '.sb.champions13.v1', JSON.stringify(settled.writes.champions13));
      if (settled.writes.cups19 != null) localStorage.setItem('sb29.' + id + '.sb.cups19', JSON.stringify(settled.writes.cups19));
      if (settled.writes.tournoi19 != null) localStorage.setItem('sb29.' + id + '.sb.tournoi19', JSON.stringify(settled.writes.tournoi19));
      if (onlineConfig.cloudUserId) localStorage.setItem('sbk.cloud.base.' + onlineConfig.cloudUserId, String(settled.revision));
      return true;
    } catch { return false; }
  }
  async function settleVerifiedOnline() {
    const online = state.online;
    if (!onlineConfig || !online || online.status !== 'verified') return online ? online.settlement || null : null;
    if (online.settlement && ['applied', 'duplicate'].includes(online.settlement.status)) return online.settlement;
    if (online.settling) return online.settling;
    online.settling = (async () => {
      try {
        const settled = await postOnline('settle', { sessionId: online.sessionId });
        const info = { status: settled.status, reward: settled.reward || null, progress: settled.progress || null, revision: settled.revision ?? null, economy: settled.economy || null, writes: settled.writes || null, needsReload: !!settled.needsReload };
        online.settlement = info;
        if (settled.writes) {
          info.localApplied = applySettlementLocally(settled);
          try { window.CloudAccount13UI?.resumeDuelSync?.(); } catch {}
          if (info.localApplied && onlineConfig.reloadOnSettlement !== false) {
            info.reloadScheduled = true;
            setTimeout(() => { try { location.reload(); } catch {} }, 80);
          }
        } else {
          try { window.CloudAccount13UI?.resumeDuelSync?.(); } catch {}
        }
      } catch (e) {
        const message = String(e && e.message || e);
        if (/DUEL_REWARDS_DISABLED/.test(message)) online.settlement = { status: 'disabled' };
        else online.settlement = { status: 'error', error: message };
        try { window.CloudAccount13UI?.resumeDuelSync?.(); } catch {}
      } finally { delete online.settling; }
      return online.settlement;
    })();
    return online.settling;
  }
  function finalizeAfter(result) {
    let log = state.log;
    if (state.recording && !state.finished && bridge.over) log = finalizeLog();
    if (log && state.online && state.online.status === 'open') flushOnline();
    return result;
  }

  window.start = function () {
    const self = this, args = arguments;
    if (onlineConfig) {
      const unsupported = unsupportedOnlineMode();
      if (unsupported) {
        // Ces modes ne sont pas encore intégrés au règlement serveur : ne jamais ouvrir
        // une session de campagne de base qui diverge et laisserait croire à une récompense en ligne.
        try { window.CloudAccount13UI?.pauseDuelSync?.(); } catch {}
        beginDuel(null, true);
        state.online = { sessionId: null, status: 'disabled', error: 'MODE_NON_INTEGRE:' + unsupported, fallback: 'local' };
        showFallbackNotice(state.online.error);
        return originals.start.apply(self, args);
      }
      if (onlineStarting) return Promise.resolve();
      onlineStarting = true;
      const p = (async () => {
        try {
          const data = await onlineStart();
          beginDuel(data.seed);
          state.online = { sessionId: data.sessionId, commitment: data.commitment, status: 'open', flushed: 0, outcome: null, error: null };
          hideFallbackNotice();
          onlinePromise = null;
          const out = originals.start.apply(self, args);
          return out && typeof out.then === 'function' ? await out : out;
        } catch (e) {
          const message = String(e && e.message || e);
          if (/SESSION_HTTP_503:DUEL_SESSIONS_DISABLED/.test(message) || /SESSION_HTTP_409:PROFIL_NON_CANONIQUE/.test(message) || /SESSION_HTTP_429:(QUOTA_SESSIONS_ATTEINT|QUOTA_GLOBAL_ATTEINT|TROP_DE_SESSIONS_OUVERTES)/.test(message) || /SESSION_RESEAU_INDISPONIBLE/.test(message)) {
            state.recording = false; state.finished = true; state.log = null;
            // Aucun mélange local/officiel : on suspend toute synchronisation (même manuelle)
            // jusqu'au rechargement ; le duel se termine avec les seules récompenses locales.
            try { window.CloudAccount13UI?.pauseDuelSync?.(); } catch {}
            beginDuel(null, true);
            state.online = { sessionId: null, status: 'disabled', error: message, fallback: 'local' };
            showFallbackNotice(message);
            const out = originals.start.apply(self, args);
            return out && typeof out.then === 'function' ? await out : out;
          }
          state.online = { status: 'error', error: String(e && e.message || e), sessionId: null };
          state.recording = false; state.finished = true; state.log = null;
          throw e;
        } finally { onlineStarting = false; }
      })();
      onlinePromise = p;
      return p;
    }
    beginDuel();
    return originals.start.apply(self, args);
  };
  window.play = function (p, q, c, def = false, offer = [], target) {
    if (!state.recording || state.finished || !isPlayer(p)) return originals.play.apply(this, arguments);
    const action = encodePlay(p, q, c, def, offer, target);
    const before = snapshot();
    if (action) state.actions.push(action);
    const out = originals.play.apply(this, arguments);
    dropIfNoEffect(action, before);
    return out;
  };
  window.fight = function (c, q, t, trigger = true) {
    if (!state.recording || state.finished) return originals.fight.apply(this, arguments);
    let action = null, before = null;
    if (q === bridge.A && bridge.P.units.includes(c)) {
      before = snapshot();
      action = { type: 'attack', attackerIndex: bridge.P.units.indexOf(c), target: t == null ? null : { side: 'A', index: q.units.indexOf(t) }, trigger: trigger === undefined ? true : trigger };
      state.actions.push(action);
    } else if (q === bridge.P && activePass && trigger !== true) {
      activePass.reacts.push(Number(trigger) || 0);
    }
    const out = originals.fight.apply(this, arguments);
    if (action) dropIfNoEffect(action, before);
    return out;
  };
  window.place23 = function (p, c) {
    if (!state.recording || state.finished || !isPlayer(p)) return originals.place23.apply(this, arguments);
    let action = null, before = null;
    const i = p.hand.indexOf(c);
    if (i >= 0) { action = { type: 'place', handIndex: i }; before = snapshot(); state.actions.push(action); }
    const out = originals.place23.apply(this, arguments);
    if (action) dropIfNoEffect(action, before);
    return out;
  };
  window.swap11 = function () {
    if (!state.recording || state.finished) return originals.swap11.apply(this, arguments);
    const before = snapshot();
    const action = { type: 'exchange', indices: (bridge.swaps || []).slice() };
    state.actions.push(action);
    const out = originals.swap11.apply(this, arguments);
    dropIfNoEffect(action, before);
    return out;
  };
  window.stance21 = function (i) {
    if (!state.recording || state.finished) return originals.stance21.apply(this, arguments);
    const before = snapshot();
    const action = bridge.P.units[i] ? { type: 'stance', unitIndex: i } : null;
    if (action) state.actions.push(action);
    const out = originals.stance21.apply(this, arguments);
    if (action) dropIfNoEffect(action, before);
    return out;
  };
  window.setGuard = function (i) {
    if (!state.recording || state.finished) return originals.setGuard.apply(this, arguments);
    const before = snapshot();
    const action = bridge.P.units[i] ? { type: 'guard', unitIndex: i } : null;
    if (action) state.actions.push(action);
    const out = originals.setGuard.apply(this, arguments);
    if (action) dropIfNoEffect(action, before);
    return out;
  };
  window.usePower = function (i, j) {
    if (!state.recording || state.finished) return originals.usePower.apply(this, arguments);
    const before = snapshot();
    const action = bridge.P.units[i] ? { type: 'power', unitIndex: i } : null;
    if (action) { if (j !== undefined) action.targetIndex = j; state.actions.push(action); }
    const out = originals.usePower.apply(this, arguments);
    if (action) dropIfNoEffect(action, before);
    return out;
  };
  window.pass = async function (first78 = false) {
    if (first78 === true || !state.recording || state.finished || bridge.over || bridge.busy) {
      return originals.pass.apply(this, arguments);
    }
    const before = snapshot();
    const action = { type: 'pass', reacts: [] };
    state.actions.push(action);
    const previous = activePass; activePass = action;
    try { return await originals.pass.apply(this, arguments); }
    finally { activePass = previous; dropIfNoEffect(action, before); }
  };
  window.result = function () {
    const out = originals.result.apply(this, arguments);
    if (onlineConfig) window.SBK_DUEL_NO_LOCAL_REWARDS = false;
    if (out && typeof out.then === 'function') return out.then((v) => finalizeAfter(v));
    return finalizeAfter(out);
  };

  window.DuelReplay13 = Object.freeze({
    VERSION, ENGINE_SHA256, available: true,
    armSeed(seed) {
      if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new TypeError('Graine de duel invalide.');
      armedSeed = seed >>> 0;
      return armedSeed;
    },
    status() {
      return { available: true, recording: state.recording, finished: state.finished, seed: state.seed, actions: state.actions.length, over: !!bridge.over, error: state.error || null, finalized: !!state.log, aborted, online: state.online ? JSON.parse(JSON.stringify(state.online)) : null };
    },
    getLog() { return state.finished && state.log ? JSON.parse(JSON.stringify(state.log)) : null; },
    pendingActions() { return JSON.parse(JSON.stringify(state.actions)); },
    getSnapshot() { return snapshot(); },
    finalizeIfOver() { if (state.recording && !state.finished && bridge.over) finalizeLog(); if (state.online && state.online.status === 'open' && state.log) flushOnline(); return this.getLog(); },
    enableOnline(config) {
      if (!config || typeof config.url !== 'string' || !config.url) throw new TypeError('Configuration de session serveur invalide.');
      onlineConfig = { url: config.url, token: config.token, getToken: config.getToken, apikey: config.apikey, profileId: config.profileId, cloudUserId: config.cloudUserId, reloadOnSettlement: config.reloadOnSettlement };
      hideFallbackNotice();
      return true;
    },
    disableOnline() { onlineConfig = null; window.SBK_DUEL_NO_LOCAL_REWARDS = false; hideFallbackNotice(); },
    getOnline() { return state.online ? JSON.parse(JSON.stringify(state.online)) : null; },
    settleOnline() { return settleVerifiedOnline(); },
    waitOnline() { return onlinePromise || Promise.resolve(null); },
    reset() { state = freshState(); armedSeed = null; activePass = null; },
  });
})();
