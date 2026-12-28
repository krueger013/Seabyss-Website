/* SB KARDS — laboratoire local des comptes et sauvegardes en ligne.
 *
 * Ce module est VOLONTAIREMENT DORMANT : il ne s'active que si le site l'appelle avec une
 * configuration Supabase (`CloudAccount13.createClient({url, anonKey})`). Aucune URL, clé ou
 * identité réelle n'est présente dans ce fichier. La clé anon peut être publique ; la clé
 * service_role ne doit JAMAIS être fournie ici. Les mots de passe ne sont ni stockés ni journalisés.
 *
 * Les opérations réseau sont injectables. Elles sont exercées contre le faux Supabase des tests
 * locaux ET contre le projet Supabase de développement dédié ; la clé service_role n'entre jamais ici.
 */
;(function (root) {
  'use strict';

  const SESSION_KEY = 'sbk.cloud.session.v1';
  const DEVICE_KEY = 'sbk.cloud.device.v1';
  const INDEX_KEY = 'sb29.campaigns';
  const WALLET = 'sb.comptoir.v6';
  const CARD_COUNT = 599;
  const KEY_ALLOWLIST = new Set([
    'sbkards.custom.v4', WALLET, 'sb.style14', 'sb.slots15', 'sb.sound15', 'sb.mix20',
    'sb.expeditions22', 'sb.voyage', 'loot66', 'discover62', 'sb.land60', 'sb.regions13',
    'sb.guard14', 'sb.world12', 'sb.look54', 'sb.cups19', 'sb.speed', 'sb.champions13.v1', 'sb.tournoi19'
  ]);

  class CloudError extends Error {
    constructor(code, message) { super(message || code); this.name = 'CloudError'; this.code = code; }
  }
  function fail(code, message) { throw new CloudError(code, message); }
  function isPlainObject(value) { return !!value && typeof value === 'object' && !Array.isArray(value); }
  function safeParse(text) { try { return { ok: true, value: JSON.parse(text) }; } catch { return { ok: false }; } }
  function normalizeBase(url) {
    if (typeof url !== 'string') fail('CONFIG_URL', 'URL Supabase absente.');
    let parsed;
    try { parsed = new URL(url); } catch { fail('CONFIG_URL', 'URL Supabase invalide.'); }
    if (!['https:', 'http:'].includes(parsed.protocol)) fail('CONFIG_URL', 'Protocole Supabase invalide.');
    if (parsed.username || parsed.password) fail('CONFIG_URL', 'Les identifiants ne doivent pas être placés dans l’URL.');
    return parsed.href.replace(/\/+$/, '');
  }

  function validateUsername(username) {
    const value = String(username ?? '').trim();
    if (!/^[\p{L}\p{N} ._-]{3,24}$/u.test(value)) fail('INVALID_USERNAME', 'Le pseudonyme doit comporter 3 à 24 lettres, chiffres, espaces, points, tirets ou soulignés.');
    return value;
  }
  function validateEmail(email) {
    const value = String(email ?? '').trim().toLowerCase();
    if (value.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) fail('INVALID_EMAIL', 'Adresse courriel invalide.');
    return value;
  }
  function validatePassword(password) {
    if (typeof password !== 'string' || password.length < 10 || password.length > 128) fail('INVALID_PASSWORD', 'Le mot de passe doit comporter 10 à 128 caractères.');
    if (!/[\p{L}]/u.test(password) || !/\d/.test(password)) fail('INVALID_PASSWORD', 'Le mot de passe doit mélanger lettres et chiffres.');
    return password;
  }

  function validateSnapshot(snapshot) {
    if (!isPlainObject(snapshot) || snapshot.format !== 'sbk-cloud-snapshot' || snapshot.version !== 1) fail('INVALID_SNAPSHOT', 'Format de sauvegarde cloud inattendu.');
    if (!isPlainObject(snapshot.profile) || typeof snapshot.profile.name !== 'string' || !snapshot.profile.name.trim() || snapshot.profile.name.length > 24 || !Number.isInteger(snapshot.profile.pack) || snapshot.profile.pack < 0 || snapshot.profile.pack > 5) fail('INVALID_SNAPSHOT', 'Profil de sauvegarde invalide.');
    if (!isPlainObject(snapshot.entries)) fail('INVALID_SNAPSHOT', 'Données locales absentes.');
    const keys = Object.keys(snapshot.entries);
    if (keys.length > KEY_ALLOWLIST.size) fail('INVALID_SNAPSHOT', 'Trop de clés de sauvegarde.');
    for (const key of keys) {
      if (!KEY_ALLOWLIST.has(key) || typeof snapshot.entries[key] !== 'string' || snapshot.entries[key].length > 240000) fail('INVALID_SNAPSHOT', 'Clé locale non autorisée : ' + key);
    }
    if (typeof snapshot.entries[WALLET] !== 'string') fail('INVALID_SNAPSHOT', 'Portefeuille local absent.');
    const wallet = safeParse(snapshot.entries[WALLET]);
    if (!wallet.ok || !isPlainObject(wallet.value) || !Number.isSafeInteger(wallet.value.gold) || wallet.value.gold < 0) fail('INVALID_SNAPSHOT', 'Or du portefeuille invalide.');
    if (!Array.isArray(wallet.value.owned) || wallet.value.owned.length !== CARD_COUNT || !wallet.value.owned.every((n) => Number.isSafeInteger(n) && n >= 0)) fail('INVALID_SNAPSHOT', 'Collection locale invalide.');
    const xp = wallet.value.journey?.xp ?? 0;
    if (!Number.isSafeInteger(xp) || xp < 0) fail('INVALID_SNAPSHOT', 'Expérience locale invalide.');
    if (!isPlainObject(snapshot.economy) || snapshot.economy.gold !== wallet.value.gold || snapshot.economy.xp !== xp || !Array.isArray(snapshot.economy.owned) || snapshot.economy.owned.length !== CARD_COUNT || !snapshot.economy.owned.every((n, i) => n === wallet.value.owned[i])) fail('INVALID_SNAPSHOT', 'Projection économique incohérente.');
    if (JSON.stringify(snapshot).length > 240000) fail('INVALID_SNAPSHOT', 'Sauvegarde trop volumineuse.');
    return snapshot;
  }

  // Capture INTACTE des chaînes localStorage du profil. On ne restaure que dans un NOUVEAU profil :
  // une sauvegarde distante ne peut jamais écraser silencieusement une partie locale existante.
  function extractSnapshot(storage, profileId) {
    const parsedIndex = safeParse(storage.getItem(INDEX_KEY) || '[]');
    if (!parsedIndex.ok || !Array.isArray(parsedIndex.value)) fail('LOCAL_INDEX', 'Index local illisible.');
    const entry = parsedIndex.value.find((row) => row && row.id === profileId);
    if (!entry) fail('LOCAL_PROFILE_NOT_FOUND', 'Profil local absent.');
    const prefix = 'sb29.' + profileId + '.';
    const entries = {};
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key && key.startsWith(prefix)) {
        const suffix = key.slice(prefix.length);
        if (KEY_ALLOWLIST.has(suffix)) entries[suffix] = storage.getItem(key);
      }
    }
    const wallet = safeParse(entries[WALLET] || '');
    if (!wallet.ok) fail('INVALID_SNAPSHOT', 'Portefeuille local absent ou illisible.');
    const snapshot = {
      format: 'sbk-cloud-snapshot', version: 1,
      profile: { id: profileId, name: entry.name, pack: entry.pack }, entries,
      economy: { gold: wallet.value.gold, xp: wallet.value.journey?.xp ?? 0, owned: wallet.value.owned }
    };
    return validateSnapshot(snapshot);
  }

  // Importer une sauvegarde (cloud ou fichier validé) crée toujours un profil local supplémentaire.
  // Les clés existantes de ce navigateur ne sont jamais modifiées. Le serveur reste seul juge de
  // l'économie : cette fonction locale ne doit pas servir à téléverser un document fabriqué à la main.
  function importSnapshot(storage, snapshot, options = {}) {
    validateSnapshot(snapshot);
    const id = options.id || (root.crypto && typeof root.crypto.randomUUID === 'function' ? root.crypto.randomUUID() : fail('NO_UUID', 'Générateur UUID indisponible.'));
    if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/i.test(id)) fail('INVALID_ID', 'Identifiant de profil invalide.');
    let index = safeParse(storage.getItem(INDEX_KEY) || '[]');
    if (!index.ok || !Array.isArray(index.value)) fail('LOCAL_INDEX', 'Index local illisible.');
    if (index.value.some((row) => row && row.id === id)) fail('PROFILE_EXISTS', 'Ce profil local existe déjà.');
    let name = options.name || snapshot.profile.name;
    if (index.value.some((row) => row && String(row.name).toLowerCase() === String(name).toLowerCase())) name = (name + ' (restauré)').slice(0, 24);
    const prefix = 'sb29.' + id + '.';
    const written = [];
    const oldIndex = storage.getItem(INDEX_KEY);
    try {
      for (const [suffix, raw] of Object.entries(snapshot.entries)) {
        const key = prefix + suffix;
        storage.setItem(key, raw); written.push(key);
      }
      const next = [{ id, name, pack: snapshot.profile.pack }, ...index.value];
      storage.setItem(INDEX_KEY, JSON.stringify(next));
    } catch (error) {
      for (const key of written) try { storage.removeItem(key); } catch {}
      try { if (oldIndex === null) storage.removeItem(INDEX_KEY); else storage.setItem(INDEX_KEY, oldIndex); } catch {}
      throw error;
    }
    return { id, name, pack: snapshot.profile.pack };
  }

  class CloudClient {
    constructor(options = {}) {
      if (!options || typeof options.url !== 'string' || typeof options.anonKey !== 'string' || !options.anonKey) fail('CONFIG_REQUIRED', 'Configuration Supabase absente : url et anonKey sont nécessaires.');
      this.url = normalizeBase(options.url);
      this.anonKey = options.anonKey;
      this.fetchImpl = options.fetch || root.fetch?.bind(root);
      if (typeof this.fetchImpl !== 'function') fail('NO_FETCH', 'fetch indisponible.');
      this.storage = options.storage || root.localStorage;
      if (!this.storage) fail('NO_STORAGE', 'Stockage localStorage indisponible.');
      this.sessionKey = options.sessionKey || SESSION_KEY;
      this.deviceKey = options.deviceKey || DEVICE_KEY;
      this.session = this._loadSession();
    }

    _loadSession() {
      const parsed = safeParse(this.storage.getItem(this.sessionKey) || 'null');
      if (!parsed.ok || !isPlainObject(parsed.value)) return null;
      const s = parsed.value;
      if (typeof s.access_token !== 'string' || typeof s.refresh_token !== 'string' || !isPlainObject(s.user)) return null;
      return s;
    }
    _saveSession(raw) {
      if (!raw || typeof raw.access_token !== 'string' || !raw.refresh_token || !raw.user) { this.session = null; this.storage.removeItem(this.sessionKey); return null; }
      const expiresAt = Number.isFinite(raw.expires_at) ? raw.expires_at : Math.floor(Date.now() / 1000) + Number(raw.expires_in || 3600);
      this.session = {
        access_token: raw.access_token, refresh_token: raw.refresh_token, expires_at: expiresAt,
        user: { id: raw.user.id, email: raw.user.email || null, email_confirmed_at: raw.user.email_confirmed_at || null }
      };
      this.storage.setItem(this.sessionKey, JSON.stringify(this.session));
      return this.session;
    }
    _errorText(data, fallback) {
      return data?.msg || data?.message || data?.error_description || data?.error || fallback || 'Erreur du service.';
    }
    async _auth(path, options = {}) {
      let response;
      try {
        response = await this.fetchImpl(this.url + path, {
          method: options.method || 'POST',
          headers: { apikey: this.anonKey, Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.token ? { Authorization: 'Bearer ' + options.token } : {}) },
          ...(options.body ? { body: JSON.stringify(options.body) } : {})
        });
      } catch { fail('NETWORK', 'Service d’authentification injoignable.'); }
      const text = await response.text();
      const parsed = safeParse(text || '{}');
      const data = parsed.ok ? parsed.value : {};
      if (!response.ok) fail(options.failure || 'AUTH_ERROR', this._errorText(data, 'Opération d’authentification refusée.'));
      return data;
    }
    sessionInfo() { return this.session; }
    async signUp(username, email, password) {
      const body = { email: validateEmail(email), password: validatePassword(password), data: { username: validateUsername(username) } };
      const data = await this._auth('/auth/v1/signup', { body, failure: 'SIGNUP_FAILED' });
      // Selon la configuration Auth et la version de GoTrue, la session peut être imbriquée
      // (`session: {...}`) ou renvoyée directement à la racine (`access_token`, `refresh_token`).
      // Ne pas confondre absence de `session` et absence de jeton : sinon un compte auto-confirmé
      // est présenté à tort comme en attente de courriel et la session est perdue.
      const session = data.session || (data.access_token && data.refresh_token ? data : null);
      if (session) this._saveSession(session);
      return { user: data.user || session?.user || null, needsEmailConfirmation: !session };
    }
    async signIn(email, password) {
      if (typeof password !== 'string' || !password) fail('INVALID_PASSWORD', 'Mot de passe requis.');
      const data = await this._auth('/auth/v1/token?grant_type=password', { body: { email: validateEmail(email), password }, failure: 'SIGNIN_FAILED' });
      return this._saveSession(data);
    }
    async signOut() {
      const current = this.session;
      try { if (current?.access_token) await this._auth('/auth/v1/logout?scope=global', { token: current.access_token, failure: 'LOGOUT_FAILED' }); }
      finally { this.session = null; this.storage.removeItem(this.sessionKey); }
    }
    async refresh() {
      if (!this.session?.refresh_token) fail('NO_SESSION', 'Aucune session à renouveler.');
      const data = await this._auth('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: this.session.refresh_token }, failure: 'REFRESH_FAILED' });
      return this._saveSession(data);
    }
    async accessToken() {
      if (!this.session) fail('NO_SESSION', 'Connexion requise.');
      if (!Number.isFinite(this.session.expires_at) || this.session.expires_at < Math.floor(Date.now() / 1000) + 30) await this.refresh();
      return this.session.access_token;
    }
    async recover(email) {
      return this._auth('/auth/v1/recover', { body: { email: validateEmail(email), redirect_to: options_recoveryRedirect(), }, failure: 'RECOVERY_FAILED' });
      function options_recoveryRedirect() { return root.location ? root.location.origin + root.location.pathname : undefined; }
    }
    async resendVerification(email) {
      return this._auth('/auth/v1/resend', { body: { type: 'signup', email: validateEmail(email) }, failure: 'RESEND_FAILED' });
    }
    async changePassword(newPassword) {
      validatePassword(newPassword);
      const token = await this.accessToken();
      const data = await this._auth('/auth/v1/user', { method: 'PUT', token, body: { password: newPassword }, failure: 'PASSWORD_CHANGE_FAILED' });
      if (this.session && data?.id === this.session.user.id) this.session.user.email_confirmed_at = data.email_confirmed_at || this.session.user.email_confirmed_at;
      return data;
    }
    // Suppression définitive : réauthentification du mot de passe juste avant l'appel Edge.
    // La clé service_role reste exclusivement dans l'environnement de la fonction serveur.
    async deleteAccount(email, password, confirmation = 'SUPPRIMER MON COMPTE') {
      await this.signIn(email, password);
      const token = await this.accessToken();
      let response;
      try {
        response = await this.fetchImpl(this.url + '/functions/v1/delete-account', {
          method: 'POST',
          headers: { apikey: this.anonKey, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ confirmation })
        });
      } catch { fail('NETWORK', 'Suppression injoignable. La session locale est conservée.'); }
      const parsed = safeParse(await response.text() || '{}');
      if (!response.ok) fail('DELETE_FAILED', parsed.ok ? this._errorText(parsed.value, 'Suppression refusée.') : 'Suppression refusée.');
      this.session = null; this.storage.removeItem(this.sessionKey);
      return parsed.ok ? parsed.value : { deleted: true };
    }
    // Retour d'un lien courriel Supabase (flux implicite). Ne journalise jamais l'URL : elle contient
    // un jeton de session temporaire. Retire les jetons de la barre d'adresse après consommation.
    async consumeAuthRedirect(href) {
      const url = new URL(href);
      const params = new URLSearchParams(url.hash.slice(1));
      const type = params.get('type') || 'signup';
      if (url.searchParams.get('error_description')) fail('AUTH_REDIRECT_ERROR', url.searchParams.get('error_description'));
      if (!params.get('access_token') || !params.get('refresh_token')) fail('AUTH_REDIRECT_INVALID', 'Lien de vérification incomplet ou déjà utilisé.');
      const data = await this._auth('/auth/v1/user', { method: 'GET', token: params.get('access_token'), failure: 'AUTH_REDIRECT_INVALID' });
      this._saveSession({ access_token: params.get('access_token'), refresh_token: params.get('refresh_token'), expires_at: Number(params.get('expires_at')) || undefined, expires_in: Number(params.get('expires_in')) || 3600, user: data });
      if (root.history?.replaceState && root.location?.href === href) root.history.replaceState({}, '', root.location.pathname + root.location.search);
      return { type, needsPasswordReset: type === 'recovery', user: data };
    }
    deviceId() {
      let id = this.storage.getItem(this.deviceKey);
      if (!id) { id = root.crypto.randomUUID(); this.storage.setItem(this.deviceKey, id); }
      return id;
    }
    async _rest(path, options = {}) {
      const token = await this.accessToken();
      let response;
      try {
        response = await this.fetchImpl(this.url + path, {
          method: options.method || 'GET',
          headers: { apikey: this.anonKey, Authorization: 'Bearer ' + token, Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) },
          ...(options.body ? { body: JSON.stringify(options.body) } : {})
        });
      } catch { fail('NETWORK', 'Service de sauvegarde injoignable.'); }
      const text = await response.text();
      const parsed = safeParse(text || 'null');
      if (!response.ok) fail('REST_ERROR: ' + (parsed.ok ? this._errorText(parsed.value, '') : ''), 'Le service de sauvegarde a refusé l’opération.');
      return parsed.ok ? parsed.value : null;
    }
    async profile() {
      await this.accessToken();
      const rows = await this._rest('/rest/v1/player_profiles?select=user_id,username,updated_at&user_id=eq.' + encodeURIComponent(this.session.user.id) + '&limit=1');
      return Array.isArray(rows) ? rows[0] || null : null;
    }
    async pullSave() {
      await this.accessToken();
      const rows = await this._rest('/rest/v1/player_saves?select=revision,snapshot,updated_at&user_id=eq.' + encodeURIComponent(this.session.user.id) + '&limit=1');
      return Array.isArray(rows) ? rows[0] || null : null;
    }
    async pullEconomy() {
      await this.accessToken();
      const rows = await this._rest('/rest/v1/player_economy?select=gold,xp,owned,revision&user_id=eq.' + encodeURIComponent(this.session.user.id) + '&limit=1');
      return Array.isArray(rows) ? rows[0] || null : null;
    }
    async pullStarterGrant() {
      await this.accessToken();
      const rows = await this._rest('/rest/v1/player_starter_grants?select=pack,mutation_id,granted_at&user_id=eq.' + encodeURIComponent(this.session.user.id) + '&limit=1');
      return Array.isArray(rows) ? rows[0] || null : null;
    }
    // Lecture seule des réclamations d'exploration du compte : sert à restaurer discover62/caches.
    async worldClaims() {
      await this.accessToken();
      const result = await this._rest('/rest/v1/rpc/sbk_world_claim_state_v1', { method: 'POST', body: {} });
      if (!result || !Array.isArray(result.claims) || !result.claims.every((x) => typeof x === 'string')) fail('INVALID_WORLD_STATE', 'État des réclamations d’exploration illisible.');
      return result.claims;
    }
    // Attribution initiale UNE SEULE FOIS. Le navigateur propose seulement le paquet choisi ;
    // le serveur vérifie l’état zéro et applique les compteurs exacts. Aucun delta d’or/XP reçu.
    async claimStarter(pack, mutationId = root.crypto.randomUUID()) {
      if (!Number.isInteger(pack) || pack < 0 || pack > 5) fail('INVALID_STARTER_PACK', 'Paquet de départ invalide.');
      if (!mutationId || !/^[a-f0-9-]{36}$/i.test(mutationId)) fail('INVALID_MUTATION', 'Identifiant d’opération invalide.');
      return this._rest('/rest/v1/rpc/sbk_claim_starter_v1', { method: 'POST', body: { p_pack: pack, p_mutation_id: mutationId } });
    }
    // Marché et paquets : le client n’envoie ni prix, ni delta, ni nouvel inventaire. Pour les
    // paquets aléatoires, le tirage et les cartes obtenues sont choisis exclusivement par le serveur.
    async market(operation, params = {}, expectedSaveRevision, mutationId = root.crypto.randomUUID()) {
      if (!Number.isSafeInteger(expectedSaveRevision) || expectedSaveRevision < 0) fail('INVALID_REVISION', 'Révision attendue invalide.');
      if (!mutationId || !/^[a-f0-9-]{36}$/i.test(mutationId)) fail('INVALID_MUTATION', 'Identifiant d’opération invalide.');
      if (operation === 'brew_elixir') {
        if (!['', 'Monstre', 'Piège', 'Magie', 'Terrain'].includes(params.filter ?? '')) fail('MARKET_OPERATION_REFUSED', 'Famille de chaudron invalide.');
        return this._rest('/rest/v1/rpc/sbk_brew_elixir_v1', { method: 'POST', body: { p_filter: params.filter ?? '', p_expected_save_revision: expectedSaveRevision, p_device_id: this.deviceId(), p_mutation_id: mutationId } });
      }
      if (operation === 'machine-play' || operation === 'machine-status') {
        return this._rest('/functions/v1/casino',{method:'POST',body:{operation,game:params.game,action:params.action,saveRevision:expectedSaveRevision,mutationId}});
      }
      if (operation === 'daily' || operation === 'daily_status') {
        const preview = operation === 'daily_status';
        return this._rest('/rest/v1/rpc/sbk_my_daily_v1', {method:'POST',body:{
          p_day:preview?null:params.day,p_rev:preview?null:params.revision,p_save:preview?null:expectedSaveRevision,
          p_device:this.deviceId(),p_id:mutationId,p_claims:preview?null:[params.id]
        }});
      }
      if (operation === 'claim_collection_quest') {
        const questId = params.questId ?? null;
        if (questId !== null && (typeof questId !== 'string' || !/^[a-z]+_[0-9]+$/.test(questId))) fail('MARKET_OPERATION_REFUSED', 'Objectif de collection invalide.');
        return this._rest('/rest/v1/rpc/sbk_claim_collection_quest_v1', { method: 'POST', body: { p_quest_id: questId, p_expected_save_revision: expectedSaveRevision, p_device_id: this.deviceId(), p_mutation_id: mutationId } });
      }
      if (operation === 'spin_wheel') {
        return this._rest('/rest/v1/rpc/sbk_spin_wheel_v1', { method: 'POST', body: { p_expected_save_revision: expectedSaveRevision, p_device_id: this.deviceId(), p_mutation_id: mutationId } });
      }
      if (operation === 'claim_world_reward') {
        if (!['discovery', 'village_treasure'].includes(params.kind) || !Number.isInteger(params.site) || params.site < 0 || params.site > 2) fail('MARKET_OPERATION_REFUSED', 'Récompense d’exploration invalide.');
        return this._rest('/rest/v1/rpc/sbk_claim_world_reward_v1', { method: 'POST', body: { p_kind: params.kind, p_site: params.site, p_expected_save_revision: expectedSaveRevision, p_device_id: this.deviceId(), p_mutation_id: mutationId } });
      }
      if (!['buy_card', 'sell_card', 'buy_ghost_story_bundle', 'buy_random_trio', 'buy_seven_tides', 'buy_hive_pack'].includes(operation)) fail('MARKET_OPERATION_REFUSED', 'Opération de marché non autorisée.');
      return this._rest('/rest/v1/rpc/sbk_market_command_v1', { method: 'POST', body: {
        p_operation: operation, p_card_id: params.cardId ?? null, p_count: params.count ?? null,
        p_expected_save_revision: expectedSaveRevision, p_device_id: this.deviceId(), p_mutation_id: mutationId
      } });
    }
    async pushSave(snapshot, expectedRevision, mutationId) {
      validateSnapshot(snapshot);
      if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) fail('INVALID_REVISION', 'Révision attendue invalide.');
      if (!mutationId || !/^[a-f0-9-]{36}$/i.test(mutationId)) fail('INVALID_MUTATION', 'Identifiant d’opération invalide.');
      return this._rest('/rest/v1/rpc/sbk_commit_save_v1', { method: 'POST', body: { p_expected_revision: expectedRevision, p_snapshot: snapshot, p_mutation_id: mutationId, p_device_id: this.deviceId() } });
    }
    baseRevisionKey() { return 'sbk.cloud.base.' + this.session.user.id; }
    async syncSnapshot(snapshot) {
      validateSnapshot(snapshot);
      await this.accessToken();
      const remote = await this.pullSave();
      const key = this.baseRevisionKey();
      let base = safeParse(this.storage.getItem(key) || 'null');
      if (!base.ok || !Number.isSafeInteger(base.value)) base = null;
      if (remote && base === null) return { status: 'remote_exists', remote };
      if (!remote && base !== null) return { status: 'remote_missing', base: base.value };
      let expected = remote ? base.value : 0;
      if (remote && base.value !== remote.revision) return { status: 'conflict', revision: remote.revision, snapshot: remote.snapshot };
      const result = await this.pushSave(snapshot, expected, root.crypto.randomUUID());
      if (result?.status === 'applied' || result?.status === 'duplicate') this.storage.setItem(key, String(result.revision));
      return result;
    }
    // Résolution explicite : adopter la version distante crée un NOUVEAU profil local. On ne
    // remplace jamais le profil local en conflit. L'autre choix (publier le local) doit être une
    // action séparée et consciente, jamais automatique.
    adoptRemote(remote, options = {}) { validateSnapshot(remote?.snapshot); return importSnapshot(this.storage, remote.snapshot, options); }
  }

  const api = {
    CloudClient, CloudError, extractSnapshot, validateSnapshot, importSnapshot,
    KEY_ALLOWLIST, SESSION_KEY, DEVICE_KEY
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CloudAccount13 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
