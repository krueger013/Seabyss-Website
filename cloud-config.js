/* Configuration PUBLIQUE de PRODUCTION — www.seabyss.com.
 * Clé publishable uniquement (destinée au navigateur) ; aucune clé service_role ni secret.
 * Le mode compte s'active sur www.seabyss.com / seabyss.com, ou en prévisualisation locale
 * explicite avec ?sbk-preview=1. Le relais Wi-Fi est le Worker Cloudflare TLS vérifié.
 */
(function () {
  var host = location.hostname;
  var preview = new URLSearchParams(location.search).get('sbk-preview') === '1';
  if (!(host === 'www.seabyss.com' || host === 'seabyss.com' || preview)) return;
  window.SBK_CLOUD_CONFIG = { url: 'https://qlmdreycqwfovdmqjlzo.supabase.co', anonKey: 'sb_publishable_CKsSSTTT5cGr6eLzZTcLrg_B6uelX2D', pollMs: 600, autoSave: true };
  window.SBK_DAILY_ENABLED = true;
  window.SBK_LAN_ENABLED = true;
  window.SBK_MACHINES_ENABLED = true;
  window.WIFI_SIGNAL_URL = 'wss://sbkards-wifi-relay.krueger013.workers.dev/signal';
})();
