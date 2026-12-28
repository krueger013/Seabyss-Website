/* SB KARDS — interface locale des comptes (dormante sans configuration).
 * S'appuie exclusivement sur window.CloudAccount13 et fetch. Aucune clé ici.
 * Le mode compte est expérimental : les récompenses officielles restent désactivées, et une
 * économie locale divergente n'est jamais envoyée ni écrasée automatiquement.
 */
;(function (root) {
  'use strict';
  const Cloud = root.CloudAccount13;
  if (!Cloud || typeof document === 'undefined') return;
  const storage = root.localStorage;
  const LINK = (uid) => 'sbk.cloud.link.' + uid;
  const state = {
    client: null, started: false, busy: false, view: 'signin', error: '', message: '',
    profile: null, remote: null, linked: null, serverEconomy: null, starter: null, sync: 'idle', syncText: '', lastSynced: null,
    pendingEmail: '', timer: null, pollMs: 600, auto: true, conflict: null, duelPaused: false
  };
  const $ = (id) => document.getElementById(id);
  const val = (id) => String($(id)?.value || '');
  const activeProfile = () => { try { return typeof current29 === 'undefined' ? null : current29; } catch { return null; } };
  let toastTimer = null;
  let originalMarket = null;
  function notify(text) {
    const toast = $('sbkCloudToast'); if (!toast) return;
    toast.textContent = text; toast.style.display = 'block'; clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.style.display = 'none'; }, 5200);
  }
  function esc(value) { return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
  function errorText(error) {
    if (!error) return 'Erreur inconnue.';
    if (error.code === 'NETWORK') return 'Service injoignable. La partie locale reste intacte ; nouvel essai automatique plus tard.';
    if (error.code === 'INVALID_USERNAME' || error.code === 'INVALID_EMAIL' || error.code === 'INVALID_PASSWORD') return error.message;
    return error.message || String(error);
  }
  function setStatus(status, text = '') { state.sync = status; state.syncText = text; updateButton(); }
  function linkKey() { return LINK(state.client.session.user.id); }
  function localIndex() { try { const v = JSON.parse(storage.getItem('sb29.campaigns') || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }
  function localHas(id) { return localIndex().some((p) => p && p.id === id); }
  function modeLabel() { return state.duelPaused ? 'Duel en cours · synchronisation suspendue' : state.linked ? 'Sauvegarde automatique · ' + ({ idle: 'prêt', saving: 'enregistrement…', synced: 'à jour', conflict: 'conflit', blocked: 'économie non validée', offline: 'hors ligne', importing: 'import…' }[state.sync] || state.sync) : 'Aucun profil local relié'; }
  function updateButton() {
    const button = $('sbkCloudOpen'); if (!button) return;
    const s = state.client?.session;
    button.textContent = s ? '☁ ' + (state.profile?.username || s.user.email || 'Compte') : '☁ Compte';
    const account = $('sbkProfileAccount');
    if (account) account.textContent = s && state.profile?.username ? 'Compte : ' + state.profile.username : 'Compte en ligne';
    button.title = s ? modeLabel() : 'Se connecter ou créer un compte';
  }

  function install() {
    if ($('sbkCloudOpen')) return;
    document.body.insertAdjacentHTML('beforeend', [
      '<style>',
      '#sbkCloudOpen{position:fixed;z-index:2147483000;right:16px;top:14px;padding:8px 14px;border:1px solid #58d9c9;border-radius:999px;background:#0c1930;color:#d9fff8;font:700 14px "Segoe UI",sans-serif;cursor:pointer;box-shadow:0 4px 18px #0009}',
      '#sbkCloudOpen:hover{background:#12354a}',
      '#sbkCloudDialog{width:min(680px,94vw);max-height:92vh;overflow:auto;padding:0;border:1px solid #55cabb;border-radius:20px;background:radial-gradient(ellipse at 12% 0,#144257,transparent 55%),linear-gradient(135deg,#0d1428,#181125);color:#e8f6ff;box-shadow:0 24px 100px #000c}',
      '#sbkCloudDialog::backdrop{background:#020511cc;backdrop-filter:blur(5px)}',
      '#sbkCloudDialog .cw{padding:26px 28px}#sbkCloudDialog h2{margin:4px 0 10px;font:700 30px Georgia,serif;color:#ffe5aa}#sbkCloudDialog h3{margin:20px 0 6px;color:#a8eee3}#sbkCloudDialog p{font:14px/1.55 "Segoe UI",sans-serif;color:#d4e2ef}#sbkCloudDialog label{display:block;margin:11px 0 4px;font:700 12px "Segoe UI",sans-serif;color:#8ce8d7;letter-spacing:.05em;text-transform:uppercase}#sbkCloudDialog input{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #586f8b;border-radius:9px;background:#090f21;color:#fff;font:15px "Segoe UI",sans-serif}#sbkCloudDialog input:focus{outline:2px solid #deb37b;outline-offset:1px}#sbkCloudDialog button{border:1px solid #5c6983;border-radius:9px;background:#17223e;color:#fff;padding:9px 14px;margin:5px 5px 5px 0;font:700 14px "Segoe UI",sans-serif;cursor:pointer}#sbkCloudDialog button.main{background:linear-gradient(#ffe5ab,#dc9e56);color:#211428;border-color:#ffe8a5}#sbkCloudDialog button.danger{border-color:#e9787a;color:#ffb6b8;background:#341527}#sbkCloudDialog button:disabled{opacity:.5;cursor:wait}#sbkCloudDialog .cmsg{padding:10px 12px;border-radius:9px;background:#0b2e35;border:1px solid #3ea69a;color:#aef9e6;margin:10px 0;white-space:pre-wrap}#sbkCloudDialog .cerr{padding:10px 12px;border-radius:9px;background:#3a1825;border:1px solid #d36b7a;color:#ffd0d4;margin:10px 0;white-space:pre-wrap}#sbkCloudDialog .chint{font-size:13px;color:#a9d5df}#sbkCloudDialog .cbadge{display:inline-block;padding:3px 9px;border:1px solid #5bbdaf;border-radius:999px;color:#a8f8e9;font-size:12px;font-weight:700}#sbkCloudDialog .cwarn{color:#ffd595;font-weight:700}#sbkCloudDialog .csum{background:#071326;border:1px solid #3c6276;border-radius:12px;padding:13px 15px;margin:12px 0}#sbkCloudDialog .crow{border-top:1px solid #30455a;margin-top:18px;padding-top:9px}#sbkCloudDialog .small{font-size:12px;color:#a4bacd}',
      '#sbkCloudToast{position:fixed;z-index:2147483001;left:50%;bottom:24px;transform:translateX(-50%);max-width:min(680px,92vw);padding:11px 18px;border:1px solid #deb37b;border-radius:12px;background:#18233df2;color:#fff2d3;font:600 14px "Segoe UI",sans-serif;box-shadow:0 8px 35px #000b;display:none}',
      '</style><button id="sbkCloudOpen" type="button">☁ Compte</button>',
      '<dialog id="sbkCloudDialog"><div class="cw"><div id="sbkCloudContent"></div></div></dialog><div id="sbkCloudToast" role="status"></div>'
    ].join(''));
    $('sbkCloudOpen').onclick = () => openDialog();
    const saved = $('saved29');
    if (saved && !$('sbkProfileAccount')) {
      const account = document.createElement('button');
      account.id = 'sbkProfileAccount';
      account.type = 'button';
      account.textContent = 'Compte en ligne';
      account.style.cssText = 'display:block;margin:8px 0;padding:9px 16px;border-radius:20px;background:#102e40;color:#abffed;border:1px solid #58d9c9;cursor:pointer;font-weight:700';
      account.onclick = openDialog;
      saved.before(account);
    }
    $('sbkCloudDialog').addEventListener('click', (event) => { const b = event.target.closest('button[data-act]'); if (b && !b.disabled) { const fn = actions[b.dataset.act]; if (fn) fn(); } });
    $('sbkCloudDialog').addEventListener('cancel', (event) => { event.preventDefault(); closeDialog(); });
    updateButton();
  }

  const forms = {
    signin: () => `<span class="cbadge">☁ SB KARDS · COMPTE EN LIGNE</span><h2>Se connecter</h2><p class="chint">Retrouve ton profil sur un autre ordinateur. Le mode local reste disponible sans compte.</p><label for="sbkCloudEmail">Adresse courriel</label><input id="sbkCloudEmail" type="email" autocomplete="username" value="${esc(state.pendingEmail)}"><label for="sbkCloudPassword">Mot de passe</label><input id="sbkCloudPassword" type="password" autocomplete="current-password"><button class="main" type="button" data-act="signin">Se connecter</button><button type="button" data-act="viewSignup">Créer un compte</button><button type="button" data-act="viewRecover">Mot de passe oublié</button>${state.pendingEmail && !state.message ? '<p><button type="button" data-act="resend">Renvoyer le courriel de vérification</button></p>' : ''}`,
    signup: () => `<span class="cbadge">☁ NOUVEAU COMPTE</span><h2>Créer un compte</h2><p class="chint">Le pseudo est unique. Le mot de passe n’est jamais stocké par le jeu : Supabase Auth s’en charge. La vérification du courriel sera nécessaire.</p><label for="sbkCloudSignUpUsername">Pseudonyme</label><input id="sbkCloudSignUpUsername" type="text" maxlength="24" autocomplete="nickname"><label for="sbkCloudSignUpEmail">Adresse courriel</label><input id="sbkCloudSignUpEmail" type="email" autocomplete="email"><label for="sbkCloudSignUpPassword">Mot de passe · 10 caractères minimum</label><input id="sbkCloudSignUpPassword" type="password" autocomplete="new-password"><label for="sbkCloudSignUpConfirm">Confirmer le mot de passe</label><input id="sbkCloudSignUpConfirm" type="password" autocomplete="new-password"><button class="main" type="button" data-act="signup">Créer le compte</button><button type="button" data-act="viewSignin">J’ai déjà un compte</button>` ,
    recover: () => `<span class="cbadge">☁ MOT DE PASSE OUBLIÉ</span><h2>Récupérer le compte</h2><p class="chint">Une réponse identique est renvoyée, que le courriel existe ou non. Si un compte correspond, Supabase envoie un lien de réinitialisation.</p><label for="sbkCloudRecoverEmail">Adresse courriel</label><input id="sbkCloudRecoverEmail" type="email" autocomplete="email"><button class="main" type="button" data-act="recover">Envoyer le lien</button><button type="button" data-act="viewSignin">Retour</button>`,
    reset: () => `<span class="cbadge">☁ NOUVEAU MOT DE PASSE</span><h2>Choisir un mot de passe</h2><p class="chint">Le lien de récupération a ouvert une session temporaire. Enregistre un nouveau mot de passe, puis reconnecte-toi.</p><label for="sbkCloudNewPassword">Nouveau mot de passe</label><input id="sbkCloudNewPassword" type="password" autocomplete="new-password"><label for="sbkCloudNewConfirm">Confirmer</label><input id="sbkCloudNewConfirm" type="password" autocomplete="new-password"><button class="main" type="button" data-act="resetPassword">Enregistrer</button>`
  };

  function accountView() {
    const user = state.client.session.user;
    const verified = !!state.profile?.email_confirmed_at || !!user.email_confirmed_at;
    const profile = state.profile;
    const remote = state.remote;
    const linked = state.linked && localHas(state.linked);
    const walletInfo = state.serverEconomy ? `<p class="chint">Économie autoritaire : ${esc(state.serverEconomy.gold)} or · ${esc(state.serverEconomy.xp)} XP · ${state.serverEconomy.owned.reduce((a, b) => a + b, 0)} cartes${state.starter ? ' · dotation ' + esc(state.starter.pack) + ' attribuée' : ''}</p>` : '';
    let sync = `<p><b>Sauvegarde en ligne :</b> ${esc(modeLabel())}</p>`;
    if (state.syncText) sync += `<p class="chint">${esc(state.syncText)}</p>`;
    if (state.sync === 'conflict') sync += `<p class="cwarn">Conflit de révisions : la version distante n’a pas été remplacée et la progression locale n’a pas été écrasée.</p>`;
    if (state.sync === 'blocked') sync += `<p class="cwarn">Économie locale non validée : aucun or, XP ou carte n’a été envoyé. Les récompenses officielles restent désactivées.</p>`;
    let actions = '';
    if (state.linked && localHas(state.linked)) actions += `<button type="button" data-act="syncNow">Synchroniser maintenant</button>`;
    if (!state.linked && profile && activeProfile() && localHas(activeProfile().id)) actions += `<button type="button" class="main" data-act="linkLocal">Relier le profil local actif</button>`;
    if (remote) actions += `<button type="button" data-act="importRemote">Importer la version en ligne dans un nouveau profil local</button>`;
    return `<span class="cbadge">${verified ? '✓ COURRIEL VÉRIFIÉ' : 'COURRIEL À VÉRIFIER'}</span><h2>Mon compte SB KARDS</h2><div class="csum"><p><b>${esc(profile?.username || user.email || 'Compte')}</b><br><span class="chint">${esc(user.email || '')}</span></p><p class="chint">Profil local relié : ${state.linked && localHas(state.linked) ? esc(localIndex().find((x) => x.id === state.linked)?.name || state.linked) : 'aucun'}. Version en ligne : ${remote ? 'révision ' + esc(remote.revision) + ', ' + esc(new Date(remote.updated_at || remote.snapshot?.saved_at || Date.now()).toLocaleString('fr-FR')) : 'aucune'}</p>${walletInfo}</div>${sync}${verified ? '' : `<p class="cwarn">Ton courriel n’est pas encore vérifié. La sauvegarde en ligne reste indisponible.</p><p><button type="button" data-act="resend">Renvoyer le courriel de vérification</button></p>`}<h3>Progression locale et cloud</h3><p class="chint">La détection de changements attend qu’une action importante modifie le profil relié. Le serveur refuse toute économie non autorisée ; les récompenses officielles en ligne sont désactivées.</p><div>${actions}</div><div class="crow"><button type="button" data-act="signOut">Se déconnecter</button></div><h3>Supprimer définitivement mon compte</h3><p class="chint">Cette action efface le compte et ses données en ligne. Les profils conservés dans ce navigateur ne sont pas supprimés. Confirme avec ton mot de passe et la phrase exacte.</p><label for="sbkCloudDeletePassword">Mot de passe</label><input id="sbkCloudDeletePassword" type="password" autocomplete="current-password"><label for="sbkCloudDeleteConfirm">Écris SUPPRIMER MON COMPTE</label><input id="sbkCloudDeleteConfirm" type="text" autocomplete="off"><button type="button" class="danger" data-act="deleteAccount">Supprimer le compte</button></div>`;
  }

  function render() {
    if (!state.client || !$('sbkCloudDialog')) return;
    const dialog = $('sbkCloudDialog');
    const content = $('sbkCloudContent');
    if (state.client.session && !state.client.session.user.email_confirmed_at && state.view === 'signin' && !state.message) { /* l'état réel du compte est rechargé après connexion */ }
    let html = (state.client.session && state.view === 'account') ? accountView() : state.view === 'reset' ? forms.reset() : (forms[state.view] || forms.signin)();
    html = `<div id="sbkCloudMessage">${state.message ? `<div class="cmsg">${esc(state.message)}</div>` : ''}</div><div id="sbkCloudError">${state.error ? `<div class="cerr">${esc(state.error)}</div>` : ''}</div>` + html + '<p class="chint small">Mode local toujours disponible. Aucun mot de passe n’est enregistré dans localStorage. Fermer cette fenêtre ne déconnecte pas.</p><button type="button" data-act="close">Fermer</button>';
    content.innerHTML = html;
    if (state.busy) for (const b of content.querySelectorAll('button:not([data-act="close"])')) b.disabled = true;
    updateButton();
  }

  function openDialog() { state.error = ''; state.view = state.client.session ? 'account' : 'signin'; render(); const dialog = $('sbkCloudDialog'); if (dialog && !dialog.open) dialog.showModal(); }
  function closeDialog() { const d = $('sbkCloudDialog'); if (d?.open) d.close(); }
  // Les claims serveur sont la source d'autorité des récompenses d'exploration. On restaure les
  // marqueurs locaux (discover62, caches de la région 0) s'ils manquent, sans jamais créditer d'or.
  function reconcileWorldMarkers(claims) {
    if (!Array.isArray(claims) || !state.linked || !localHas(state.linked)) return false;
    const id = state.linked, active = activeProfile()?.id === id;
    let changed = false, bits = 0, treasure = false;
    for (const key of claims) { if (key === 'discovery:0:0') bits |= 1; else if (key === 'discovery:0:1') bits |= 2; else if (key === 'treasure:0') treasure = true; }
    const discoverKey = 'sb29.' + id + '.discover62';
    const parsed = Number.parseInt(storage.getItem(discoverKey) || '0', 10), current = Number.isInteger(parsed) && parsed >= 0 ? parsed : 0, next = current | bits;
    if (next !== current) { storage.setItem(discoverKey, String(next)); changed = true; if (active) visited62 = next; }
    if (treasure) {
      const regionsKey = 'sb29.' + id + '.sb.regions13';
      try {
        const data = JSON.parse(storage.getItem(regionsKey) || 'null');
        if (data && typeof data === 'object' && Array.isArray(data.caches) && data.caches.length >= 1 && data.caches[0] !== true) {
          data.caches[0] = true; storage.setItem(regionsKey, JSON.stringify(data)); changed = true; if (active) { caches[0] = true; }
        }
      } catch {}
    }
    return changed;
  }
  function repaintProfiles() {
    if (typeof index29 !== 'undefined' && typeof paint29 === 'function') {
      index29 = localIndex();
      paint29();
    }
  }
  async function refreshAccount() {
    state.profile = await state.client.profile();
    state.remote = await state.client.pullSave();
    state.serverEconomy = await state.client.pullEconomy();
    state.starter = await state.client.pullStarterGrant();
    let linked = storage.getItem(linkKey());
    if (!linked && state.remote?.snapshot?.profile?.id && localHas(state.remote.snapshot.profile.id)) linked = state.remote.snapshot.profile.id;
    if (state.remote && (!linked || !localHas(linked))) {
      const imported = state.client.adoptRemote(state.remote);
      linked = imported.id;
      storage.setItem(linkKey(), linked);
      storage.setItem(state.client.baseRevisionKey(), String(state.remote.revision));
    }
    if (linked) storage.setItem(linkKey(), linked);
    state.linked = linked || null;
    if (linked) repaintProfiles();
    state.lastSynced = null;
    state.conflict = null;
    if (state.linked && localHas(state.linked)) {
      if (state.remote) {
        const base = storage.getItem(state.client.baseRevisionKey());
        if (base !== String(state.remote.revision)) { setStatus('conflict', 'Version en ligne plus récente ou base locale inconnue.'); state.conflict = state.remote; configureDuelOnline(); return; }
        try { const claims = await state.client.worldClaims().catch(() => []); reconcileWorldMarkers(claims); state.lastSynced = JSON.stringify(Cloud.extractSnapshot(storage, state.linked)); } catch { state.lastSynced = null; }
        setStatus('synced', 'Révision ' + state.remote.revision + ' chargée.');
      } else setStatus('idle', 'Prêt à enregistrer la première révision.');
    } else setStatus('idle', state.remote ? 'Sauvegarde distante disponible : importe-la dans un nouveau profil local.' : 'Relie le profil local actif pour commencer les sauvegardes.');
    configureDuelOnline();
    updateButton();
  }

  async function syncNow(manual = false) {
    if (!state.client?.session || !state.linked || state.busy) return null;
    // Pendant un duel (et après un repli local), aucune synchronisation — même manuelle — ne doit
    // modifier l'économie officielle. La reprise se fait par rechargement ou par un règlement réussi.
    if (state.duelPaused) {
      if (manual) { state.error = 'Synchronisation suspendue pendant un duel : les récompenses en ligne sont appliquées par le règlement serveur.'; render(); }
      return null;
    }
    if (!manual && activeProfile()?.id !== state.linked) return null;
    if (state.sync === 'conflict' && state.auto && !manual) return null;
    const profileId = state.linked;
    let snapshot;
    try { snapshot = Cloud.extractSnapshot(storage, profileId); } catch (e) { setStatus('blocked', errorText(e)); if (manual) render(); return null; }
    const serialized = JSON.stringify(snapshot);
    if (!manual && state.lastSynced === serialized) return null;
    if (!manual && ['blocked', 'conflict', 'remote_exists'].includes(state.sync)) return null;
    state.busy = true; setStatus('saving', 'Enregistrement automatique…'); if (manual) { state.error = ''; state.message = ''; render(); }
    try {
      const result = await state.client.syncSnapshot(snapshot);
      if (result?.status === 'applied' || result?.status === 'duplicate') {
        state.lastSynced = serialized; state.remote = { revision: result.revision, snapshot: result.snapshot, updated_at: new Date().toISOString() };
        if (result.economy) state.serverEconomy = result.economy;
        setStatus('synced', 'Révision ' + result.revision + (result.status === 'duplicate' ? ' déjà enregistrée.' : ' enregistrée.'));
        state.conflict = null;
      } else if (result?.status === 'conflict') {
        state.conflict = result; state.remote = { revision: result.revision, snapshot: result.snapshot, updated_at: new Date().toISOString() };
        setStatus('conflict', 'Version locale basée sur une ancienne révision ; aucune écriture effectuée.');
      } else if (result?.status === 'remote_exists') {
        state.remote = result.remote; state.conflict = result.remote; setStatus('conflict', 'Une sauvegarde en ligne existe déjà : importe-la dans un nouveau profil local.');
      } else if (result?.status === 'remote_missing') setStatus('offline', 'La version distante n’est plus disponible ; nouvel essai requis.');
      else setStatus('offline', 'Réponse de synchronisation inattendue.');
    } catch (e) {
      if (/ECONOMY_MISMATCH/.test(String(e.code) + ' ' + String(e.message))) setStatus('blocked', 'Le serveur refuse l’économie locale : seule une récompense validée côté serveur peut modifier or, XP et cartes.');
      else if (/COMPTEURS_LOCAUX_INCOHERENTS/.test(String(e.code) + ' ' + String(e.message))) setStatus('blocked', 'Compteurs locaux incohérents avec le serveur (tickets, jetons, objectifs ou marqueurs) : sauvegarde suspendue sans écriture.');
      else if (e.code === 'NO_SESSION' || /REST_ERROR: 401/.test(String(e.code))) { setStatus('offline', 'Session expirée : reconnecte-toi. Les données locales restent intactes.'); }
      else setStatus('offline', 'Sauvegarde en ligne momentanément impossible. Les données locales restent intactes.');
      if (manual) state.error = errorText(e);
    } finally { state.busy = false; if ($('sbkCloudDialog')?.open) render(); updateButton(); }
    configureDuelOnline();
    return state.sync;
  }

  function sameEconomy(a, b) { return !!a && !!b && a.gold === b.gold && a.xp === b.xp && JSON.stringify(a.owned) === JSON.stringify(b.owned); }
  function marketModeActive() { return !!(state.client?.session && state.linked && activeProfile()?.id === state.linked && localHas(state.linked)); }
  function marketError(error) {
    const text = String(error?.code || '') + ' ' + String(error?.message || '');
    const messages = [
      ['REVISION_CONFLICT', 'Une autre sauvegarde a avancé : conflit. Aucun achat ni vente n’a été effectué.'],
      ['OR_INSUFFISANT', 'Or insuffisant : le serveur a refusé l’opération.'],
      ['PLAFOND_ATTEINT', 'Plafond de collection atteint pour cette carte.'],
      ['CARTE_NON_VENDUE', 'Cette carte n’est pas proposée à l’achat à l’unité.'],
      ['CARTE_RÉSERVÉE', 'Vente refusée : au moins un exemplaire doit rester dans ta collection.'],
      ['CARTE_INCONNUE', 'Carte inconnue du catalogue serveur.'],
      ['CARTE_INSUFFISANTE', 'Stock insuffisant pour cette opération.'],
      ['PAQUETS_INVALIDE', 'Paquets locaux illisibles ou invalides : vente suspendue sans modification.'],
      ['PAQUET_INDISPONIBLE', 'Paquet indisponible : stock épuisé, collection complète ou cartes déjà réunies.'],
      ['SOURCE_ALEATOIRE_INVALIDE', 'Tirage serveur invalide : aucune dépense locale appliquée.'],
      ['JETON_EPUISE', 'Aucun jeton de chaudron disponible pour ce niveau.'],
      ['FILTRE_INVALIDE', 'Famille d’ingrédient du chaudron invalide.'],
      ['OBJECTIF_INCONNU', 'Cet objectif n’est pas encore vérifiable côté serveur (quêtes de combat et coffre quotidien restent fermés).'],
      ['OBJECTIF_NON_ATTEINT', 'Objectif pas encore atteint selon le serveur.'],
      ['OBJECTIF_DEJA_RECLAME', 'Cet objectif de collection a déjà été récolté.'],
      ['AUCUN_OBJECTIF_PRET', 'Aucun objectif de collection n’est prêt à être récolté.'],
      ['WHEEL_EPUISE', 'Aucun tour de Roue gratuite disponible : les tours de victoire ne sont pas encore crédités.'],
      ['WHEEL_UNAVAILABLE', 'Roue gratuite vide : toutes les cartes éligibles sont au maximum.'],
      ['ETAT_ROUE_INVALIDE', 'État de la Roue gratuite invalide.'],
      ['RECOMPENSE_DEJA_RECUPEREE', 'Cette découverte ou ce trésor de l’Île des Veilleurs a déjà été récupéré.'],
      ['RECOMPENSE_INCONNUE', 'Cette récompense d’exploration n’est pas encore vérifiable côté serveur (autres régions et routes dépendent des combats).'],
      ['SAUVEGARDE_REQUISE', 'Sauvegarde serveur absente : synchronise d’abord le profil.'],
      ['ECONOMY_MISMATCH', 'Économie locale non validée : aucun gain officiel ne sera envoyé.']
    ];
    for (const [code, message] of messages) if (text.includes(code)) return message;
    return 'Opération de marché refusée par le serveur. Aucune modification locale n’a été appliquée.';
  }
  function ensureMarketReady() {
    if (!marketModeActive()) return false;
    if (!state.serverEconomy) { notify('Économie serveur indisponible : aucune opération de marché.'); return false; }
    let snapshot;
    try { snapshot = Cloud.extractSnapshot(storage, state.linked); } catch { notify('Progression locale illisible : aucune opération.'); return false; }
    const base = Number(storage.getItem(state.client.baseRevisionKey()));
    const ready = !state.busy && state.sync === 'synced' && !state.conflict && Number.isSafeInteger(base) && base > 0 &&
      state.lastSynced === JSON.stringify(snapshot) && sameEconomy(snapshot.economy, state.serverEconomy);
    if (!ready) {
      const why = state.sync === 'conflict' ? 'Conflit de sauvegarde en cours' : state.sync === 'blocked' ? 'Économie locale non validée' : 'Sauvegarde automatique en cours ou en attente';
      notify(why + ' : opération de marché suspendue. Aucune dépense ni vente locale n’est effectuée.');
      return false;
    }
    return true;
  }
  async function performMarket(operation, params, successText, soldCount = 0, localEffect = null) {
    if (!ensureMarketReady()) return null;
    const base = Number(storage.getItem(state.client.baseRevisionKey()));
    state.busy = true;
    try {
      const result = await state.client.market(operation, params, base);
      if (!result || !['applied', 'duplicate'].includes(result.status) || !result.economy) throw new Error('Réponse de marché inattendue.');
      state.serverEconomy = result.economy;
      try {
        // Application locale UNIQUEMENT de l’état renvoyé par le serveur : aucun prix ni stock client.
        gold = result.economy.gold;
        owned = result.economy.owned.slice();
        if (soldCount > 0 && J84 && typeof J84.add === 'function') J84.add('sold', soldCount);
        if (typeof localEffect === 'function') localEffect(result);
        if (typeof walletUI === 'function') walletUI();
        persist();
      } catch (e) { throw new Error('Application locale après validation serveur impossible : ' + (e?.message || e)); }
      storage.setItem(state.client.baseRevisionKey(), String(result.revision));
      state.remote = { ...(state.remote || {}), revision: result.revision, updated_at: new Date().toISOString() };
      state.busy = false;
      setStatus('idle', 'Marché validé par le serveur : sauvegarde automatique…');
      notify(successText);
      await syncNow(true);
      return result;
    } catch (error) {
      state.busy = false;
      const code = String(error?.code || error?.message || '');
      if (code.includes('REVISION_CONFLICT')) {
        try { const remote = await state.client.pullSave(); if (remote) { state.remote = remote; state.conflict = remote; } state.serverEconomy = await state.client.pullEconomy(); } catch {}
        setStatus('conflict', 'Une autre sauvegarde a avancé : marché refusé sans dépense. Importe la version distante ou recharge.');
      } else setStatus(state.sync === 'conflict' ? 'conflict' : 'synced', 'Marché refusé par le serveur : aucune écriture locale.');
      notify(marketError(error));
      if ($('sbkCloudDialog')?.open) render();
      updateButton();
      return null;
    }
  }
  async function handleCloudBuy(i) {
    if (i === -1 && marketModeActive()) return handleCloudRandomTrio();
    if (!ensureMarketReady()) return null;
    if (!Number.isInteger(i) || i < 0 || i >= 599) return null;
    const result = await performMarket('buy_card', { cardId: i, count: 1 }, 'Achat validé par le serveur · ' + cards[i][0] + '.');
    if (result) { try { showGoods('Reçu serveur · ' + cards[i][0]); } catch {} }
    return result;
  }
  async function handleCloudGhost() {
    if (!$('ghost70')?.open || !$('market').open) return null;
    if (!ensureMarketReady()) return null;
    if (!confirm('Acheter un exemplaire de chacune des 30 cartes Ghost Story pour 10 000 or ? Le serveur validera ce prix fixe.')) return null;
    const result = await performMarket('buy_ghost_story_bundle', {}, 'Ghost Story · 30 cartes achetées, prix serveur fixe de 10 000 or.');
    if (result) { try { ghostShop70('30 cartes obtenues · Solde ' + gold + ' or'); } catch {} }
    return result;
  }
  // Paquets aléatoires : le client ne tire aucune carte. Il demande l'achat, reçoit les cartes
  // choisies par PostgreSQL et n'affiche que ce résultat serveur. Le prix ci-dessous n'est qu'un
  // contrôle d'ergonomie/confirmation ; le serveur impose le coût et la disponibilité.
  async function handleCloudRandomTrio() {
    if (!ensureMarketReady()) return null;
    if (typeof gold !== 'number' || typeof box36 !== 'number' || gold < box36 || (typeof stock35 === 'function' && stock35() < 3)) return null;
    const result = await performMarket('buy_random_trio', {}, 'Tirage serveur · 3 cartes de la boutique pour 750 or.');
    if (!result) return null;
    try {
      const added = Array.isArray(result.added) ? result.added.filter((id) => Number.isInteger(id) && id >= 0 && id < 599) : [];
      const names = added.map((id) => cards[id]?.[0] || ('Carte ' + id));
      showGoods('Reçu serveur · ' + (names.length ? names.join(' + ') : '3 cartes ajoutées'));
      if (added.length) reveal11(added);
    } catch {}
    return result;
  }
  async function handleCloudSevenTides() {
    if (!ensureMarketReady()) return null;
    if (!$('market')?.open || !$('offer71')?.open || !(gold >= 2500)) return null;
    const result = await performMarket('buy_seven_tides', {}, 'Tirage serveur · Les sept marées, 7 cartes pour 2 500 or.');
    if (!result) return null;
    try {
      const added = Array.isArray(result.added) ? result.added.filter((id) => Number.isInteger(id) && id >= 0 && id < 599) : [];
      $('offer71').close(); showGoods('7 cartes obtenues · −2 500 or · tirage serveur');
      if (added.length) reveal11(added);
      $('headline').textContent = 'Les sept marées · 7 cartes'; $('subtitle').textContent = 'Cartes ajoutées à ta collection par le tirage serveur. Clique sur une carte pour lire son effet.';
    } catch {}
    return result;
  }
  async function handleCloudHivePack() {
    if (!ensureMarketReady()) return null;
    if (typeof hiveShop33 !== 'function') return null;
    const stock = hiveShop33();
    if (!stock.n) return null;
    if (!(gold >= stock.cost) || !confirm('Obtenir les ' + stock.n + ' cartes manquantes de l’Essaim nocturne pour ' + stock.cost + ' or ? Le serveur validera le prix et les cartes manquantes.')) return null;
    const result = await performMarket('buy_hive_pack', {}, 'Essaim nocturne · cartes manquantes obtenues, prix validé par le serveur.');
    if (!result) return null;
    try { showGoods('Essaim nocturne · cartes achetables réunies.'); } catch {}
    return result;
  }
  // Chaudron : le serveur vérifie le jeton de niveau à partir de l'XP autoritaire et du journal,
  // choisit la carte, met à jour used+1 ; le client n'apporte que la famille d'ingrédient.
  async function handleCloudBrew() {
    if (mixing17 || !$('labWindow17')?.open) return null;
    if (!ensureMarketReady()) return null;
    const filter = $('elixir17')?.value || '';
    try { if (balance17() < 1 || !brewPool17(filter).sum) return null; } catch { return null; }
    mixing17 = true; let result = null;
    try {
      result = await performMarket('brew_elixir', { filter }, 'Chaudron · carte obtenue du serveur, jeton consommé.', 0, () => {
        if (typeof journey17 !== 'undefined' && journey17) journey17.used += 1;
        if (J84 && typeof J84.add === 'function') J84.add('brew');
      });
    } finally { mixing17 = false; }
    if (!result) return null;
    try {
      const id = Array.isArray(result.added) ? result.added[0] : null;
      if (Number.isInteger(id) && id >= 0 && id < 599) {
        refresh17(); if (typeof hud12 === 'function') hud12();
        $('gift17').innerHTML = '<button class="card" style="--c:' + cards[id][4] + '" onclick="zoomCard(' + id + ')">' + face({ id, hp: cards[id][3] }) + '</button><p>' + (owned[id] === 1 ? 'Nouvelle découverte !' : 'Collection · ' + owned[id] + ' / ' + cap23(id)) + '</p><p>' + (cards[id][5] || 'Monstre sans effet') + '</p>';
        $('msg17').textContent = 'Transmutation terminée par le serveur.';
      }
      paint17();
    } catch {}
    return result;
  }
  // Objectifs permanents de collection : le serveur recalcule la progression depuis l'inventaire,
  // le registre des ventes et les lignes de chaudron. Le client ne fournit ni montant ni compteur.
  const localQuest = /^(?:day[0-5]|chest|days_[0-9]+)$/;
  let dailyView = 0;
  async function renderDaily(token) {
    const rows = $('rows84'), hint = $('hint84'), linked = state.linked;
    const current = () => token === dailyView && marketModeActive() && state.linked === linked && $('book84').open;
    rows.replaceChildren();
    hint.textContent = 'Chargement des objectifs...';
    try {
      const info = await state.client.market('daily_status', {}, 0);
      if (!current()) return;
      if (info.empty) { hint.textContent = 'Termine un premier duel officiel pour commencer.'; return; }
      const labels = {fight:'Duels',win:'Victoires',unit:'Monstres invoqu\u00e9s',attack:'Attaques',direct:'Attaques directes',spell:'Magies',sac:'Sacrifices',hide:'Poses en d\u00e9fense',trap:'Pi\u00e8ges',arena:'Duels en ar\u00e8ne',tower:'Duels en tour',wildWin:'Victoires en exp\u00e9dition',cupWin:'Victoires en tournoi',healthy:'Victoires avec 20 PV ou plus',fast:'Victoires en 6 tours ou moins',silent:'Victoires sans magie',ritual:'Victoires avec sacrifice',fleet:'Victoires avec 3 monstres ou plus'};
      const complete = info.eligible.filter(id=>id.startsWith('day')).length;
      hint.textContent = complete + '/6 objectifs - Minuit, heure du Qu\u00e9bec - ' + info.days + ' coffre(s)';
      const add = (id,label,value,goal,coins,xp,paid) => {
        const section = document.createElement('section'), name = document.createElement('div'), aside = document.createElement('aside'), button = document.createElement('button');
        name.textContent = label+' - '+Math.min(value,goal)+' / '+goal;
        aside.textContent = '+'+coins+' or / +'+xp+' XP ';
        button.disabled = paid || value < goal;
        button.textContent = paid ? 'Re\u00e7u' : button.disabled ? 'En cours' : 'R\u00e9colter';
        button.dataset.daily = id;
        section.className = paid ? 'done84' : button.disabled ? '' : 'ready84';
        button.onclick = async () => {
          if (!current() || button.disabled) return;
          button.disabled = true;
          await performMarket('daily', {day:info.day,revision:info.revision,id}, 'R\u00e9compense re\u00e7ue.',0,res=>{
            journey17.xp=res.economy.xp;
            refresh17();
          });
          if(current()) showQuestLimits();
        };
        aside.append(button); section.append(name,aside); rows.append(section);
      };
      info.keys.forEach((key,i)=>add('day'+i,labels[key],info.counts[key]||0,info.goals[i],60+15*i,15+5*i,info.paid.includes('day'+i)));
      add('chest','Coffre des mar\u00e9es',complete,4,250,75,info.paid.includes('chest'));
      [1,3,6,10,20,35,60,100].forEach((n,i)=>{
        if(info.days>=n&&!info.milestones.includes('days_'+n)) add('days_'+n,'Fid\u00e8le au poste',info.days,n,[30,55,85,130,200,320,500,800][i],[10,15,25,35,50,65,90,120][i],false);
      });
    } catch { if(current()) { rows.replaceChildren(); hint.textContent='Objectifs indisponibles. Rouvre cet onglet pour r\u00e9essayer.'; } }
  }
  function showQuestLimits() {
    if (!marketModeActive()) return;
    const button = $('take84');
    if (button) button.textContent = 'Récolter les objectifs de collection';
    const book = $('book84');
    if (!book) return;
    dailyView++;
    if (root.SBK_DAILY_ENABLED === true && book.querySelector('#tabs84 button:first-child[aria-pressed="true"]')) {
      void renderDaily(dailyView);
      return;
    }
    for (const b of book.querySelectorAll('button[onclick]')) {
      const id = /J84[.]claim[(]'([^']+)'/.exec(b.getAttribute('onclick'))?.[1];
      if (id && localQuest.test(id)) {
        b.disabled = true;
        b.textContent = 'Mode local uniquement';
      }
    }
    if (book.querySelector('#tabs84 button:first-child[aria-pressed="true"]'))
      $('hint84').textContent = 'Quêtes du jour et coffre disponibles uniquement en mode local.';
  }
  async function handleCloudClaim(id, date) {
    if (!exploring || !$('book84')?.open) return null;
    if (id !== null && id !== undefined && typeof id !== 'string') return null;
    if (typeof id === 'string' && localQuest.test(id)) {
      notify('Cette récompense est disponible uniquement en mode local.');
      return null;
    }
    const questId = id ?? null;
    const result = await performMarket('claim_collection_quest', { questId }, 'Objectif de collection récolté par le serveur.', 0, (res) => {
      if (typeof journey17 !== 'undefined' && journey17 && res.economy) journey17.xp = res.economy.xp;
      try {
        const journal = J84.roll(); if (!journal.paid) journal.paid = {};
        for (const claimedId of (res.claimed || [])) journal.paid[claimedId] = 1;
      } catch {}
    });
    if (!result) return null;
    try { J84.badge(); refresh17(); if (typeof hud12 === 'function') hud12(); J84.open(); } catch {}
    return result;
  }
  // Roue gratuite : le serveur remet un seul tour initial (aucun tour de combat n'est accepté),
  // choisit la carte avec les pools/poids du jeu, met à jour dry/free/tickets et l'inventaire.
  async function handleCloudWheel() {
    if ((typeof auto38 !== 'undefined' && auto38) || (typeof rolling37 !== 'undefined' && rolling37) || !exploring || spinning16) return null;
    try { if (!pool16().total || turns35() < 1) return null; } catch { return null; }
    spinning16 = true; let result = null;
    try {
      result = await performMarket('spin_wheel', {}, 'Roue gratuite · carte obtenue du serveur.', 0, (res) => {
        wheel16 = { ...wheel16, free: false, tickets: res.ticketsAfter ?? 0, dry: res.dryAfter };
      });
    } finally { spinning16 = false; }
    if (!result) return null;
    try {
      const id = Array.isArray(result.added) ? result.added[0] : null;
      if (Number.isInteger(id) && id >= 0 && id < 599) {
        wheelUI16(); if (typeof hud12 === 'function') hud12(); $('bank16').textContent = gold + ' or';
        $('result16').innerHTML = '<button class="card" style="--c:' + cards[id][4] + '" onclick="zoomCard(' + id + ')">' + face({ id, hp: cards[id][3] }) + '</button><p>' + (owned[id] === 1 ? 'Nouvelle carte !' : 'Collection · ' + owned[id] + ' / 5') + '</p>';
      }
    } catch {}
    return result;
  }
  // Découvertes de l'Île des Veilleurs : récompenses déterministes +50/+25 or, une fois par site.
  async function handleCloudDiscover(j) {
    if (!exploring) return null;
    if (land60 !== 0 || ![0, 1].includes(j)) { notify('Découverte de cette région pas encore vérifiable côté serveur : les autres régions dépendent des victoires.'); return null; }
    const bit = 1 << j;
    if (visited62 & bit) return null;
    const result = await performMarket('claim_world_reward', { kind: 'discovery', site: j }, 'Découverte de l’Île des Veilleurs récompensée par le serveur.', 0, () => {
      visited62 |= bit; try { db29.setItem('discover62', String(visited62)); } catch {}
    });
    if (!result) return null;
    try {
      if (typeof open12 === 'function') open12();
      const name = (j ? 'Sanctuaire' : 'Cache') + ' · ' + maps41()[0].name;
      popup(name, '+' + result.goldDelta + ' or · ' + (visited62.toString(2).split('1').length - 1) + ' / 18 lieux explorés', 'Continuer', '');
    } catch {}
    return result;
  }
  // Trésor du village de la région 0 : +20 or et carte 11, ou +45 or si cinq exemplaires déjà possédés.
  async function handleCloudTreasure() {
    if (!exploring) return null;
    if (region !== 0 || land60 !== 0) { notify('Trésor d’une autre région pas encore vérifiable côté serveur : les régions suivantes dépendent des victoires.'); return null; }
    if (caches[region]) { notify('Trésor de ce village déjà ouvert.'); return null; }
    const result = await performMarket('claim_world_reward', { kind: 'village_treasure', site: 0 }, 'Trésor du village récompensé par le serveur.', 0, () => {
      caches[region] = true; try { if (typeof saveRegions === 'function') saveRegions(); } catch {}
    });
    if (!result) return null;
    try {
      if (typeof open12 === 'function') open12();
      const id = Array.isArray(result.added) && result.added.length ? result.added[0] : -1;
      if (id >= 0) popup('Trésor de ' + villages[region].name, '<span class="prize">+' + result.goldDelta + ' or et une carte</span><br><button class="card" style="--c:' + cards[id][4] + '" onclick="zoomCard(' + id + ')">' + face({ id, hp: cards[id][3] }) + '</button>', 'Continuer', '');
      else popup('Trésor de ' + villages[region].name, 'Collection complète pour cette carte · +' + result.goldDelta + ' or', 'Continuer', '');
    } catch {}
    return result;
  }
  async function handleCloudSell(i, n) {
    if (!exploring || !$('studio').open || !$('sale84').open) return null;
    if (!Number.isInteger(n) || n < 1 || !Number.isInteger(i) || i < 0 || i >= 599) return null;
    if (!ensureMarketReady()) return null;
    // Même règle locale que J84.surplus, y compris le brouillon en cours qui n'est pas encore
    // enregistré dans le snapshot. Le serveur revérifie ensuite tous les paquets persistés.
    let sellable;
    try {
      let reserve = 1;
      const decks = [];
      if (typeof saved !== 'undefined' && Array.isArray(saved)) decks.push(saved);
      if (typeof draft !== 'undefined' && Array.isArray(draft)) decks.push(draft);
      if (typeof slots15 !== 'undefined' && Array.isArray(slots15)) for (const s of slots15) if (Array.isArray(s)) decks.push(s);
      for (const d of decks) reserve = Math.max(reserve, Number(d[i]) || 0);
      sellable = Number(owned[i]) - reserve;
      if (!Number.isSafeInteger(sellable)) throw new Error('réservation illisible');
    } catch (error) {
      notify('Vente suspendue : impossible de vérifier les cartes réservées à tes paquets. Aucune modification locale n’est effectuée.');
      return null;
    }
    if (n > sellable) {
      const dispo = sellable <= 0 ? 'aucun exemplaire n’est disponible' : sellable === 1 ? 'seul 1 exemplaire est disponible' : 'seuls ' + sellable + ' exemplaires sont disponibles';
      notify('Vente refusée : ' + dispo + ' hors paquets et dernière carte protégée. Aucune modification locale n’est effectuée.');
      return null;
    }
    const unit = [50, 100, 180, 400, 800][tier(i)];
    const money = unit * n;
    if (!confirm('Vendre ' + n + ' × ' + cards[i][0] + ' pour ' + money + ' or ? Le serveur validera le prix et protégera les exemplaires de tes paquets.')) return null;
    const result = await performMarket('sell_card', { cardId: i, count: n }, 'Vente validée par le serveur · +' + money + ' or.', n);
    if (result) { try { if (J84 && typeof J84.stock === 'function') J84.stock(); if (typeof paint === 'function') paint(); if ($('cash84')) $('cash84').textContent = gold + ' or'; } catch {} }
    return result;
  }
  function routeBulkClaim(event) {
    if (event.target?.closest?.('#take84') && marketModeActive()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return handleCloudClaim(null, J84.roll().date);
    }
  }
  root.document?.addEventListener('click', routeBulkClaim, true);
  function installMarketBridge() {
    if (originalMarket) return true;
    if (typeof root.buy !== 'function' || typeof root.buyGhost70 !== 'function' || typeof root.buy71 !== 'function' || typeof root.buy33 !== 'function' || typeof root.pour17 !== 'function' || typeof root.spin16 !== 'function' || typeof root.discover62 !== 'function' || typeof root.treasure13 !== 'function' || typeof J84 === 'undefined' || !J84 || typeof J84.sell !== 'function' || typeof J84.claim !== 'function') return false;
    const original = { buy: root.buy, ghost: root.buyGhost70, buy71: root.buy71, buy33: root.buy33, brew: root.pour17, wheel: root.spin16, discover: root.discover62, treasure: root.treasure13, sell: J84.sell, claim: J84.claim };
    originalMarket = original;
    root.buy = function (i) { if (!marketModeActive()) return original.buy.apply(this, arguments); return handleCloudBuy(i); };
    root.buyGhost70 = function () { if (!marketModeActive()) return original.ghost.apply(this, arguments); return handleCloudGhost(); };
    root.buy71 = function () { if (!marketModeActive()) return original.buy71.apply(this, arguments); return handleCloudSevenTides(); };
    root.buy33 = function () { if (!marketModeActive()) return original.buy33.apply(this, arguments); return handleCloudHivePack(); };
    root.pour17 = function () { if (!marketModeActive()) return original.brew.apply(this, arguments); return handleCloudBrew(); };
    root.spin16 = function () { if (!marketModeActive()) return original.wheel.apply(this, arguments); return handleCloudWheel(); };
    root.discover62 = function (j) { if (!marketModeActive()) return original.discover.apply(this, arguments); return handleCloudDiscover(j); };
    root.treasure13 = function () { if (!marketModeActive()) return original.treasure.apply(this, arguments); return handleCloudTreasure(); };
    J84.sell = function (i, n) { if (!marketModeActive()) return original.sell.apply(this, arguments); return handleCloudSell(i, n); };
    for (const key of ['open', 'select']) {
      original[key] = J84[key];
      J84[key] = function (...args) {
        const value = original[key].apply(this, args);
        showQuestLimits();
        return value;
      };
    }
    J84.claim = function (id, date) { if (!marketModeActive()) return original.claim.apply(this, arguments); return handleCloudClaim(id, date); };
    return true;
  }
  function restoreMarketBridge() {
    if (!originalMarket) return;
    root.buy = originalMarket.buy; root.buyGhost70 = originalMarket.ghost; root.buy71 = originalMarket.buy71; root.buy33 = originalMarket.buy33; root.pour17 = originalMarket.brew; root.spin16 = originalMarket.wheel; root.discover62 = originalMarket.discover; root.treasure13 = originalMarket.treasure; J84.sell = originalMarket.sell; J84.open = originalMarket.open; J84.select = originalMarket.select; J84.claim = originalMarket.claim; originalMarket = null;
  }

  const actions = {
    close: closeDialog, viewSignin() { state.view = 'signin'; state.error = ''; state.message = ''; render(); }, viewSignup() { state.view = 'signup'; state.error = ''; state.message = ''; render(); }, viewRecover() { state.view = 'recover'; state.error = ''; state.message = ''; render(); },
    async signin() {
      if (state.busy) return; const email = val('sbkCloudEmail'), password = val('sbkCloudPassword'); state.busy = true; state.error = ''; state.message = ''; render();
      try { await state.client.signIn(email, password); state.view = 'account'; await refreshAccount();
        state.message = state.remote ? 'Partie disponible dans Mes parties.' : 'Aucune partie en ligne. Sur le premier appareil, ouvre ta partie puis choisis Compte et Relier le profil local actif.';
        if (state.remote && !state.conflict && $('profiles29')?.open) closeDialog(); }
      catch (e) { state.error = errorText(e); } finally { state.busy = false; render(); }
    },
    async signup() {
      if (state.busy) return; state.error = ''; state.message = '';
      if (val('sbkCloudSignUpPassword') !== val('sbkCloudSignUpConfirm')) { state.error = 'Les deux mots de passe ne correspondent pas.'; render(); return; }
      const username = val('sbkCloudSignUpUsername'), email = val('sbkCloudSignUpEmail'), password = val('sbkCloudSignUpPassword'); state.busy = true; render();
      try { const result = await state.client.signUp(username, email, password); state.pendingEmail = email.trim().toLowerCase(); state.view = 'signin'; state.message = result.needsEmailConfirmation ? 'Compte créé. Ouvre le lien envoyé par courriel pour le vérifier, puis connecte-toi.' : 'Compte créé et connecté.'; if (!result.needsEmailConfirmation) { state.view = 'account'; await refreshAccount(); } }
      catch (e) { state.error = errorText(e); } finally { state.busy = false; render(); }
    },
    async resend() { if (state.busy) return; const email = state.pendingEmail || val('sbkCloudEmail') || state.client.session?.user.email; state.busy = true; state.error = ''; render(); try { await state.client.resendVerification(email); state.message = 'Demande de renvoi envoyée. Le service gratuit peut limiter les envois à deux par heure.'; } catch (e) { state.error = errorText(e); } finally { state.busy = false; render(); } },
    async recover() { if (state.busy) return; const email = val('sbkCloudRecoverEmail'); state.busy = true; state.error = ''; state.message = ''; render(); try { await state.client.recover(email); state.pendingEmail = email.trim().toLowerCase(); state.view = 'signin'; state.message = 'Si un compte correspond à cette adresse, un lien de réinitialisation a été envoyé. Le message est identique pour une adresse inconnue.'; } catch (e) { state.error = errorText(e); } finally { state.busy = false; render(); } },
    async resetPassword() { if (state.busy) return; state.error = ''; state.message = ''; if (val('sbkCloudNewPassword') !== val('sbkCloudNewConfirm')) { state.error = 'Les deux mots de passe ne correspondent pas.'; render(); return; } const nextPassword = val('sbkCloudNewPassword'); state.busy = true; render(); try { await state.client.changePassword(nextPassword); const email = state.client.session?.user?.email || state.pendingEmail; await state.client.signOut(); state.view = 'signin'; state.pendingEmail = email; state.message = 'Mot de passe modifié. Reconnecte-toi avec le nouveau.'; } catch (e) { state.error = errorText(e); } finally { state.busy = false; if (state.client.session && state.view === 'account') await refreshAccount(); render(); } },
    async signOut() { if (state.busy) return; state.busy = true; try { await state.client.signOut(); } catch {} state.busy = false; state.view = 'signin'; state.profile = null; state.remote = null; state.linked = null; state.serverEconomy = null; state.starter = null; state.conflict = null; setStatus('idle'); state.message = 'Déconnecté. Les profils locaux restent intacts.'; state.error = ''; configureDuelOnline(); render(); },
    async syncNow() { await syncNow(true); },
    async linkLocal() {
      if (state.busy) return; state.busy = true; state.error = ''; state.message = ''; render();
      try {
        const id = activeProfile()?.id; if (!id || !localHas(id)) throw new Error('Aucun profil local actif.');
        if (state.remote && state.remote.snapshot?.profile?.id !== id) throw new Error('Une autre progression est déjà en ligne pour ce compte. Importe-la à la place : elle ne sera jamais écrasée.');
        if (state.remote) throw new Error('Une sauvegarde en ligne existe déjà : importe-la dans un nouveau profil local.');
        const local = Cloud.extractSnapshot(storage, id);
        const localPristine = local.economy.gold === 0 && local.economy.xp === 0 && local.economy.owned.length === 599;
        if (!state.serverEconomy) throw new Error('Économie serveur indisponible.');
        const serverZero = state.serverEconomy.gold === 0 && state.serverEconomy.xp === 0 && state.serverEconomy.owned.every((n) => n === 0);
        let starterClaimed = false;
        if (!state.starter && serverZero) {
          const pack = localIndex().find((x) => x.id === id)?.pack;
          let expected = null; try { expected = counts29(pack); } catch {}
          const match = localPristine && expected && JSON.stringify(local.economy.owned) === JSON.stringify(expected);
          if (!match) throw new Error('La dotation locale n’est pas reconnue par le serveur. Aucune attribution ni économie locale n’est envoyée.');
          const claimed = await state.client.claimStarter(pack);
          if (claimed?.status !== 'applied') throw new Error('La dotation serveur n’a pas pu être attribuée.');
          state.serverEconomy = claimed.economy; state.starter = { pack }; starterClaimed = true;
        }
        if (!sameEconomy(local.economy, state.serverEconomy)) throw new Error('L’économie locale ne correspond pas à l’économie autoritaire du compte. Aucune synchronisation n’est effectuée.');
        storage.setItem(linkKey(), id); state.linked = id; state.lastSynced = null;
        state.message = starterClaimed ? 'Dotation exacte du paquet attribuée par le serveur. Profil local relié : la sauvegarde automatique commence.' : 'Profil local relié. La sauvegarde automatique vérifiera les prochaines modifications sans jamais contourner la validation économique.';
        await refreshAccount();
      } catch (e) { state.error = errorText(e); } finally { state.busy = false; render(); }
    },
    async importRemote() {
      if (state.busy) return; const remote = state.conflict || state.remote; if (!remote) { state.error = 'Aucune sauvegarde distante à importer.'; render(); return; }
      state.busy = true; state.error = ''; state.message = ''; render();
      try {
        const imported = state.client.adoptRemote(remote, { name: remote.snapshot.profile?.name });
        storage.setItem(linkKey(), imported.id); state.linked = imported.id; state.conflict = null;
        state.remote = remote; storage.setItem(state.client.baseRevisionKey(), String(remote.revision));
        repaintProfiles();
        state.lastSynced = JSON.stringify(Cloud.extractSnapshot(storage, imported.id));
        state.message = 'Sauvegarde distante importée dans un nouveau profil local « ' + imported.name + ' ». Ouvre-le dans les Parties locales pour jouer. Les autres profils restent intacts.';
        setStatus('synced', 'Révision ' + remote.revision + ' importée localement.');
        configureDuelOnline();
      } catch (e) { state.error = errorText(e); } finally { state.busy = false; render(); }
    },
    async deleteAccount() {
      if (state.busy) return; const password = val('sbkCloudDeletePassword'), confirmation = val('sbkCloudDeleteConfirm'), email = state.client.session.user.email; state.busy = true; state.error = ''; state.message = ''; render();
      try { await state.client.deleteAccount(email, password, confirmation); storage.removeItem(linkKey()); state.profile = null; state.remote = null; state.linked = null; state.serverEconomy = null; state.starter = null; state.view = 'signin'; state.message = 'Compte et données en ligne supprimés. Les profils de ce navigateur restent disponibles.'; } catch (e) { state.error = errorText(e); } finally { state.busy = false; configureDuelOnline(); render(); }
    }
  };

  async function consumeRedirect() {
    const href = root.location?.href || '';
    if (!/[#?&](access_token|error_description|type=recovery)/.test(href)) return false;
    try { const result = await state.client.consumeAuthRedirect(href); state.pendingEmail = state.client.session?.user?.email || ''; if (result.needsPasswordReset) { state.view = 'reset'; state.message = 'Lien de récupération accepté. Choisis un nouveau mot de passe.'; } else { state.view = 'account'; await refreshAccount(); state.message = 'Adresse courriel vérifiée. Session ouverte.'; } return true; }
    catch (e) { state.error = errorText(e); state.view = 'signin'; return false; }
  }

  async function start(options = {}) {
    if (state.started) stop();
    state.client = new Cloud.CloudClient(options); state.started = true; state.busy = false; state.error = ''; state.message = ''; state.auto = options.autoSave !== false; state.pollMs = Math.max(100, Number(options.pollMs || 600));
    install(); installMarketBridge(); state.view = state.client.session ? 'account' : 'signin';
    await consumeRedirect();
    if (state.client.session) { try { if (state.view !== 'reset') await refreshAccount(); } catch (e) { state.error = errorText(e); } }
    state.timer = setInterval(() => { if (state.auto && !state.duelPaused && state.client?.session && state.linked && activeProfile()?.id === state.linked && state.view !== 'reset') syncNow(false).catch(() => {}); }, state.pollMs);
    render();
    return state.client;
  }
  function stop() { if (state.timer) clearInterval(state.timer); state.timer = null; state.started = false; restoreMarketBridge(); state.client = null; try { root.DuelReplay13?.disableOnline?.(); } catch {} closeDialog(); $('sbkProfileAccount')?.remove(); $('sbkCloudOpen')?.remove(); $('sbkCloudDialog')?.remove(); $('sbkCloudToast')?.remove(); }
  // Pause l'autosave pendant un duel réglé : aucune sauvegarde locale ne doit avancer la révision
  // entre start et settle. Le flux de duel appelle pause puis, si aucun règlement n'est appliqué,
  // resume ; en cas de règlement, le rechargement réinitialise l'interface.
  function pauseDuelSync() { state.duelPaused = true; return true; }
  function resumeDuelSync() { state.duelPaused = false; return true; }
  // Active DuelReplay13 en ligne uniquement pour le profil lié, synchronisé, sans conflit et
  // sur un vrai domaine Supabase (les faux serveurs locaux de test ne sont jamais branchés).
  function configureDuelOnline() {
    const replay = root.DuelReplay13;
    if (!replay || typeof replay.enableOnline !== 'function') return false;
    try {
      const uid = state.client?.session?.user?.id;
      const baseUrl = String(state.client?.url || '').replace(/\/+$/, '');
      const ready = state.started && !!uid && !!state.linked && activeProfile()?.id === state.linked && state.sync === 'synced' && !state.conflict && /^https:\/\/[a-z0-9]+\.supabase\.co$/i.test(baseUrl);
      if (!ready) { try { replay.disableOnline?.(); } catch {} return false; }
      replay.enableOnline({ url: baseUrl + '/functions/v1/duel-session', apikey: state.client.anonKey, getToken: () => state.client.accessToken(), profileId: state.linked, cloudUserId: uid });
      return true;
    } catch { try { replay.disableOnline?.(); } catch {} return false; }
  }
  // Applique uniquement les écritures serveur du règlement (portefeuille, régions, voyage) au
  // profil local lié, met à jour la révision de base et l'état de synchro SANS réécrire les
  // autres entrées. Retourne {applied:true, profileId} ou {applied:false, reason}.
  function applyDuelSettlement(data) {
    try {
      const id = state.linked, uid = state.client?.session?.user?.id;
      if (!state.started || !id || !uid) return { applied: false, reason: 'COMPTE_NON_RELIE' };
      if (activeProfile()?.id !== id) return { applied: false, reason: 'PROFIL_LOCAL_NON_ACTIF' };
      if (!data || !data.writes || !Number.isSafeInteger(data.revision) || data.revision < 1) return { applied: false, reason: 'REGLEMENT_INCOMPLET' };
      const { wallet, regions, voyage, world12, guard14, expeditions22, champions13, cups19, tournoi19 } = data.writes;
      if (!wallet || !regions || (voyage != null && !Array.isArray(voyage)) || !wallet.owned || !wallet.journey || !wallet.wheel) return { applied: false, reason: 'ECRITURES_INVALIDES' };
      if (!['applied', 'duplicate'].includes(data.status)) return { applied: false, reason: 'STATUT_REGLEMENT' };
      const prefix = 'sb29.' + id + '.';
      const previous = { wallet: storage.getItem(prefix + 'sb.comptoir.v6'), regions: storage.getItem(prefix + 'sb.regions13'), voyage: storage.getItem(prefix + 'sb.voyage'), world12: storage.getItem(prefix + 'sb.world12'), guard14: storage.getItem(prefix + 'sb.guard14'), expeditions22: storage.getItem(prefix + 'sb.expeditions22'), champions13: storage.getItem(prefix + 'sb.champions13.v1'), cups19: storage.getItem(prefix + 'sb.cups19'), tournoi19: storage.getItem(prefix + 'sb.tournoi19'), base: storage.getItem(state.client.baseRevisionKey()) };
      try {
        storage.setItem(prefix + 'sb.comptoir.v6', JSON.stringify(wallet));
        storage.setItem(prefix + 'sb.regions13', JSON.stringify(regions));
        if (voyage != null) storage.setItem(prefix + 'sb.voyage', JSON.stringify(voyage));
        if (world12 != null) storage.setItem(prefix + 'sb.world12', JSON.stringify(world12));
        if (guard14 != null) storage.setItem(prefix + 'sb.guard14', JSON.stringify(guard14));
        if (expeditions22 != null) storage.setItem(prefix + 'sb.expeditions22', JSON.stringify(expeditions22));
        if (champions13 != null) storage.setItem(prefix + 'sb.champions13.v1', JSON.stringify(champions13));
        if (cups19 != null) storage.setItem(prefix + 'sb.cups19', JSON.stringify(cups19));
        if (tournoi19 != null) storage.setItem(prefix + 'sb.tournoi19', JSON.stringify(tournoi19));
        storage.setItem(state.client.baseRevisionKey(), String(data.revision));
        const snapshot = Cloud.extractSnapshot(storage, id);
        state.remote = { ...(state.remote || {}), revision: data.revision, snapshot, updated_at: new Date().toISOString() };
        state.serverEconomy = data.economy || { gold: wallet.gold, xp: wallet.journey?.xp ?? 0, owned: wallet.owned, revision: data.economy?.revision };
        state.lastSynced = JSON.stringify(snapshot);
        state.conflict = null;
        setStatus('synced', 'Règlement de duel appliqué · révision ' + data.revision + '.');
        return { applied: true, profileId: id };
      } catch (error) {
        for (const [suffix, value] of [['sb.comptoir.v6', previous.wallet], ['sb.regions13', previous.regions], ['sb.voyage', previous.voyage], ['sb.world12', previous.world12], ['sb.guard14', previous.guard14], ['sb.expeditions22', previous.expeditions22], ['sb.champions13.v1', previous.champions13], ['sb.cups19', previous.cups19], ['sb.tournoi19', previous.tournoi19]]) {
          if (value === null) storage.removeItem(prefix + suffix); else storage.setItem(prefix + suffix, value);
        }
        if (previous.base === null) storage.removeItem(state.client.baseRevisionKey()); else storage.setItem(state.client.baseRevisionKey(), previous.base);
        throw error;
      }
    } catch (error) {
      return { applied: false, reason: 'ERREUR_APPLICATION', message: errorText(error) };
    }
  }
  function getState() { return { started: state.started, view: state.view, busy: state.busy, error: state.error, message: state.message, sync: state.sync, syncText: state.syncText, linked: state.linked, remoteRevision: state.remote?.revision ?? null, profile: state.profile?.username ?? null, hasSession: !!state.client?.session, conflict: state.conflict ? true : false, starterPack: state.starter?.pack ?? null, serverGold: state.serverEconomy?.gold ?? null, serverOwned: state.serverEconomy?.owned?.slice?.() ?? null, duelPaused: state.duelPaused }; }

  function getCasinoAuth() { return { baseUrl: String(state.client?.url || '').replace(/\/+$/, ''), anonKey: state.client?.anonKey ?? null, token: state.client?.accessToken?.() ?? null, linked: state.linked ?? null, profileId: activeProfile()?.id ?? null }; }
  async function machine(game,action) {
    if (!marketModeActive() || root.SBK_MACHINES_ENABLED !== true) return null;
    if (!action) return state.client.market('machine-status',{game},0);
    return performMarket('machine-play',{game,action},'Tour confirme par le serveur.');
  }
  async function lan(op,match=null,data=null) {
    if(root.SBK_LAN_ENABLED!==true || !marketModeActive()) throw Error('LAN_SESSION_REQUIRED');
    return state.client._rest('/rest/v1/rpc/sbk_lan_v1',{method:'POST',body:{p_op:op,p_match:match,p_data:data}});
  }
  root.CloudAccount13UI = { lan, start, stop, syncNow: () => syncNow(true), getState, getCasinoAuth, machine, actions, pauseDuelSync, resumeDuelSync, applyDuelSettlement };
  function autoBoot() { if (root.SBK_CLOUD_CONFIG && typeof root.SBK_CLOUD_CONFIG === 'object') start(root.SBK_CLOUD_CONFIG).catch((e) => { root.console?.warn?.('Comptes SB KARDS indisponibles', e?.message || e); }); }
  if (root.SBK_CLOUD_CONFIG) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoBoot, { once: true }); else queueMicrotask(autoBoot); }
})(typeof globalThis !== 'undefined' ? globalThis : window);
