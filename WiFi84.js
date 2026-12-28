// SB KARDS — Wi-Fi direct WebRTC avec appairage par code court via un relais de signalisation.
// Le relais ne voit jamais les profils, les cartes ni les sauvegardes ; le duel passe en pair-à-pair.
// Le protocole de duel sous « function confirmBox() » est inchangé.
;(()=>{
 if(!current29)return
   document.body.insertAdjacentHTML('beforeend',"<style>\n#lobby82{width:min(620px,95vw);color:#ecf7ff;max-height:94vh;padding:0;border:1px solid #75ddcb;border-radius:19px;background:radial-gradient(ellipse at 14% 0,#133e4f,transparent 58%),linear-gradient(125deg,#111424,#150d24);box-shadow:0 24px 100px #000b}\n#lobby82::backdrop{background:#020515ba;backdrop-filter:blur(6px)}\n#lobby82 .pane82{padding:clamp(17px,4vw,34px)}\n#lobby82 h2{margin:6px 0 12px;font:700 32px Georgia;color:#ffe4a8}\n#lobby82 p{font:15px/1.48 'Segoe UI';color:#d4e0ef}\n#lobby82 small,#lobby82 label{font:600 13px/1.4 'Segoe UI';color:#90e6da;letter-spacing:.055em}\n#lobby82 button,#lobby82 select,#lobby82 input{border:1px solid #5c6983;background:#151931;color:#fff;min-height:41px;border-radius:9px;padding:8px 12px;font:bold 15px 'Segoe UI';max-width:100%}\n#lobby82 button:hover{border-color:#deb37b;filter:brightness(1.24)}\n#lobby82 .main82{background:linear-gradient(#ffe5ab,#dc9e56);color:#211428;border-color:#ffe8a5}\n#lobby82 #deck82{width:100%;margin:7px 0 14px}\n#lobby82 input{width:100%;margin:5px 0 10px}\n#lobby82 #pin82,#lobby82 output{font:700 26px Consolas;letter-spacing:.17em}\n#lobby82 output{font-size:38px;display:block;color:#ffe29d;margin:10px auto}\n#lobby82 .options82{display:grid;grid-template-columns:1fr 1fr;gap:12px}\n#lobby82 .options82>div{background:#060a1e7a;border:1px solid #7798a760;padding:16px;border-radius:13px}\n#lobby82 #state82{color:#ffdf9a;min-height:1em;margin:12px 0}\n#lobby82 #solo82{border:none;background:none;color:#a4dadc;padding:4px}\n#lobby82 #body82 button{margin:4px}\n#lobby82 details{margin:8px 0;font:13px 'Segoe UI'}\n#lobby82 summary{cursor:pointer}\nbody.duel82 #game header :is(#gold,#pack,button[onclick=\"restart()\"]){display:none!important}\nbody.duel82 #game #voyage{display:block!important;opacity:1!important;color:#ffcfad}\nbody.duel82 #contract{color:#a2f2e2;text-align:center}\n@media(max-width:550px){#lobby82 .options82{grid-template-columns:1fr}}\n</style>\n<dialog id=\"lobby82\"><div class=\"pane82\"><small>♆　SB KARDS　 /　 WI-FI LOCAL</small><h2 id=\"title82\">Duel à deux</h2><div id=\"body82\"></div><p id=\"state82\" role=\"status\"></p><button id=\"solo82\">← Retour au solo</button></div></dialog>")
 document.head.insertAdjacentHTML('beforeend','<style>#lobby82 input#code82{font:700 31px Consolas,monospace;letter-spacing:.19em;text-align:center;text-transform:none}#lobby82 .hint82{font-size:13px;color:#a9dcd5;line-height:1.45}#lobby82 .webBadge82{display:inline-block;margin-bottom:5px;padding:3px 9px;border:1px solid #4caa9e;border-radius:20px;color:#9bf6df;font-size:11px;font-weight:700;letter-spacing:.06em}#lobby82 #cancelSignal{background:none;color:#c6d6e6}#lobby82 button:disabled{opacity:.55;cursor:wait}#lobby82 .roomCode82{padding:16px 10px;margin:14px 0 6px;border:1px solid #deb37b;border-radius:14px;background:radial-gradient(ellipse at 50% 0,#5e492f55,transparent),#080d20;color:#ffe4a8;text-align:center;font:700 68px/1 Consolas,monospace;letter-spacing:.2em;text-indent:.2em;user-select:all}</style>')
 const dialog=$('lobby82'),body=$('body82'),state=$('state82'),title=$('title82')
 const base={play,place23,invoke,render,begin,fight,combat},me=cleanName(current29.name)
 let side=-1,phase='lobby',stopped=false,gameNo=1,profiles=[],myOffer,peerOffer,active=0,ply=0,seq=0,waiting=false,pending=null,settled=false,timeout,firstMove=true,ready=[false,false],ourDigest='',writes=Promise.resolve(),initialWallet
 let decks=slots15.map((a,i)=>a&&allowed(a)?i:-1).filter(i=>i>=0)
 let pick=decks.includes(active15)?active15:decks[0]
 let pc=null,channel=null,role=null,connectTimer=null,inbox=Promise.resolve(),roomCode='',relaySocket=null,relayTimer=null
 let linked=false,matchId=null,invite=null,committed=false,historyLAN=[];
 const lan=(op,data=null,id=matchId)=>window.CloudAccount13UI.lan(op,id,data);
 function launchLinked(room){
  check(!stopped&&room.status==='active'&&room.version===1&&room.side===side&&room.id===matchId&&Number.isInteger(room.seed)&&room.rewards===false)
  check(room.decks.every(d=>valid(d))&&JSON.stringify(room.decks[side])===JSON.stringify(slots15[pick]))
  myOffer={deck:room.decks[side],seed:room.seed};peerOffer={deck:room.decks[1-side],seed:0}
  historyLAN=[];launch()
 }
 async function joinLinked(){
  if(!committed||!invite||matchId)return
  matchId=invite
  const room=await lan('join',slots15[pick])
  if(stopped){await lan('leave');return}
  check(room.side===1&&room.status==='active')
  await send({t:'joined',id:matchId});launchLinked(room)
 }
 async function readyLinked(){
  if(committed)return
  committed=true;$('ready82').disabled=true
  state.textContent='Validation du paquet et attente du partenaire...'
  try{
   if(side===1)return await joinLinked()
   const room=await lan('create',slots15[pick],null)
   matchId=room.id
   if(stopped){await lan('leave');return}
   check(room.status==='waiting'&&room.side===0)
   await send({t:'invite',id:matchId})
  }catch{fail('Impossible de valider le compte ou le paquet. Aucun gain.')}
 }
 const CODE_PATTERN=/^[0-9]{3,4}$/
 function cleanName(n){return String(n||'').replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,18)||'Capitaine'}
 function check(v){if(!v)throw Error('Échange invalide')}
 function panel82(t,msg=''){
  title.textContent=t;body.replaceChildren();state.textContent=msg
  if(!dialog.open)dialog.showModal()
 }
 function btn(label,fn,primary=false,root=body){
  let b=document.createElement('button');b.type='button';b.textContent=label;if(primary)b.className='main82';b.onclick=fn;root.append(b);return b
 }
 function solo(){
  if(['dice','match','complete','again'].includes(phase)){
   stop();sessionStorage.setItem('sb29.launch',current29.id);location.hash='';location.reload();return
  }
  stop()
  try{dialog.close();dialog.remove()}catch{}
  window.removeEventListener('pagehide',stop)
 }
 function closePeerConnection(sayBye=false){
  clearTimeout(connectTimer)
  const dc=channel
  channel=null
  if(dc){
   try{if(sayBye&&dc.readyState==='open')dc.send(JSON.stringify({t:'_bye'}))}catch{}
   try{dc.onopen=dc.onmessage=dc.onclose=dc.onerror=null;dc.close()}catch{}
  }
  try{pc?.close()}catch{}
  pc=null
 }
 function closeRelay(action='silent'){
  clearTimeout(relayTimer)
  const ws=relaySocket
  relaySocket=null
  if(!ws)return
  ws.onopen=ws.onmessage=ws.onclose=ws.onerror=null
  try{
   if(ws.readyState===1&&action==='leave')ws.send('{"type":"leave"}')
   else if(ws.readyState===1&&action==='sealed')ws.send('{"type":"sealed"}')
   ws.close(1000,action.slice(0,30))
  }catch{}
 }
 function stop(){
  if(stopped)return
  if(linked&&matchId&&!settled)void lan("leave").catch(()=>{})
  stopped=true;clearTimeout(timeout);clearTimeout(connectTimer);epoch++
  closeRelay('leave')
  closePeerConnection(true)
 }
 function resetToHome(error=''){
  if(stopped)return
  clearTimeout(timeout);clearTimeout(connectTimer);closeRelay('leave');closePeerConnection(true)
  role=null;side=-1;phase='lobby';roomCode='';profiles=[];myOffer=peerOffer=undefined;waiting=false;pending=null;busy=false;writes=Promise.resolve();inbox=Promise.resolve()
  home(error)
 }
 function fail(reason){
  if(stopped)return
  stop();busy=true
  for(let d of document.querySelectorAll('dialog[open]'))if(d!==dialog)d.close()
  panel82(settled?'Salon fermé':'Connexion interrompue',reason||'La partie réseau a été arrêtée. Retourne au menu pour réessayer.')
  if(!settled)body.innerHTML='<p>Aucun résultat n’a été compté. Tu peux continuer ta progression en solo.</p>'
 }
 window.addEventListener('pagehide',()=>stop())
 $('solo82').onclick=solo
 dialog.oncancel=e=>{e.preventDefault();if(['lobby','signaling','connected'].includes(phase))solo()}
 function signalingEndpoint(){
  let value=String(window.WIFI_SIGNAL_URL||'').trim().replace(/\/+$/,'')
  if(!value&&['localhost','127.0.0.1','[::1]'].includes(location.hostname))value='ws://127.0.0.1:8787'
  if(!value||!/^wss?:\/\//i.test(value))return ''
  return /\/signal$/i.test(value)?value:value+'/signal'
 }
 function relayErrorText(code){
  return ({
   ROOM_NOT_FOUND:'Aucun salon n’est ouvert avec ce code. Vérifie les chiffres ou demande un nouveau code à l’hôte.',
   ROOM_FULL:'Ce salon a déjà son deuxième joueur. Demande un nouveau code à l’hôte.',
   NOT_LOCAL:'Ce salon n’est accessible qu’aux appareils du même réseau Wi-Fi que l’hôte. Rejoins son réseau puis redemande-lui un code.',
   RATE_LIMITED:'Trop de tentatives ou de salons en peu de temps. Patiente un instant puis réessaie.',
   ROOM_EXPIRED:'Ce code de salon a expiré. Demande à l’hôte de créer un nouveau salon.',
   BAD_REQUEST:'Le service de rapprochement n’a pas compris la demande. Rouvre Multijoueur pour réessayer.'
  })[code]||'Le service de rapprochement a refusé la demande. Réessaie dans un instant.'
 }
 function relaySend(message){
  if(!relaySocket||relaySocket.readyState!==1)throw Error('Relais de signalisation indisponible')
  relaySocket.send(JSON.stringify(message))
 }
 function waitForIce(connection){
  if(connection.iceGatheringState==='complete')return Promise.resolve()
  return new Promise(resolve=>{
   let settled=false
   const finish=()=>{if(settled)return;settled=true;clearTimeout(timer);connection.removeEventListener('icegatheringstatechange',check);connection.removeEventListener('icecandidate',candidate);resolve()}
   const check=()=>{if(connection.iceGatheringState==='complete')finish()}
   const candidate=e=>{if(!e.candidate)finish()}
   const timer=setTimeout(finish,4500)
   connection.addEventListener('icegatheringstatechange',check);connection.addEventListener('icecandidate',candidate);check()
  })
 }
 function armConnectTimeout(){
  clearTimeout(connectTimer)
  connectTimer=setTimeout(()=>{
   if(stopped||!pc)return
   if(phase==='signaling'||(phase==='connected'&&!profiles.length))resetToHome('La connexion directe n’a pas abouti. Vérifie que les deux appareils sont sur le même Wi-Fi, puis redemande le code à l’hôte.')
  },20000)
 }
 function linkState(){
  return phase==='signaling'||phase==='connected'||phase==='dice'||phase==='match'||phase==='complete'||phase==='again'
 }
 function watchConnection(connection){
  connection.addEventListener('connectionstatechange',()=>{
   if(pc!==connection||stopped||connection.connectionState!=='failed')return
   if(phase==='dice'||phase==='match'||phase==='complete'||phase==='again')fail('Le lien direct a échoué. Vérifie que les deux appareils sont toujours sur le même Wi-Fi, puis rouvre Multijoueur.')
   else if(phase==='signaling'||phase==='connected')resetToHome('La connexion directe a échoué. Vérifie que les deux appareils sont sur le même Wi-Fi, puis fais saisir un nouveau code par l’hôte.')
  })
 }
 function send(data){
  const packet=JSON.stringify({...data,gameNo})
  writes=writes.then(()=>{if(stopped)return;if(!channel||channel.readyState!=='open')throw Error('Lien direct fermé');channel.send(packet)}).catch(e=>{console.warn('Wi-Fi',e);fail('Le lien direct a été interrompu. Le duel est arrêté ; aucun résultat n’a été compté.')})
  return writes
 }
 function incoming(data){
  if(stopped)return
  inbox=inbox.then(async()=>{
   if(stopped)return
   let m
   try{m=JSON.parse(data)}catch{throw Error('Message Wi-Fi illisible')}
   if(m&&m.t==='_bye')throw Error('PARTNER_LEFT')
   await receive(m)
  }).catch(e=>{
   if(stopped)return
   console.warn('Wi-Fi',e)
   fail(e&&e.message==='PARTNER_LEFT'?'Ton partenaire a quitté le salon ou le Wi-Fi a été coupé. Pour rejouer, rouvre Multijoueur.':'Le lien a été perdu ou les deux plateaux ne correspondent plus. Le duel est arrêté.')
  })
 }
 function channelReady(dc){
  if(stopped||!channel||dc!==channel)return
  if(dc.readyState!=='open'||phase!=='signaling')return
  clearTimeout(connectTimer)
  closeRelay('sealed')
  side=role==='host'?0:1;phase='connected';profiles=[];myOffer=peerOffer=undefined;waiting=false;pending=null;busy=false;gameNo=1;writes=Promise.resolve();inbox=Promise.resolve()
  panel82('Partenaire trouvé','Échange des profils…')
  send({t:'hello',name:me,linked})
 }
 function bindChannel(dc){
  channel=dc
  dc.binaryType='arraybuffer'
  dc.onopen=()=>channelReady(dc)
  dc.onmessage=e=>{if(typeof e.data==='string')incoming(e.data);else if(e.data instanceof ArrayBuffer)incoming(new TextDecoder().decode(e.data))}
  dc.onerror=()=>{if(!stopped)fail('Le lien direct a rencontré une erreur. Rouvre Multijoueur pour recommencer.')}
  dc.onclose=()=>{if(!stopped&&channel===dc&&linkState())fail('Ton partenaire a quitté le salon ou le Wi-Fi a été coupé. Pour rejouer, rouvre Multijoueur.')}
  if(dc.readyState==='open')channelReady(dc)
 }
 async function hostNegotiate(){
  if(stopped||role!=='host'||phase!=='signaling'||pc)return
  const connection=pc=new RTCPeerConnection({iceServers:[],bundlePolicy:'max-bundle'})
  watchConnection(connection)
  bindChannel(connection.createDataChannel('sbkards',{ordered:true}))
  await connection.setLocalDescription(await connection.createOffer())
  await waitForIce(connection)
  if(stopped||pc!==connection)return
  if(!connection.localDescription.sdp.includes('a=candidate:'))throw Error('Aucun chemin réseau local détecté. Vérifie que les deux appareils sont sur le même Wi-Fi.')
  relaySend({type:'signal',data:{kind:'offer',sdp:connection.localDescription.sdp}})
  armConnectTimeout()
 }
 async function relaySignal(data){
  if(!data||typeof data.sdp!=='string'||!data.sdp.startsWith('v=0'))throw Error('Signal de connexion incomplet')
  if(role==='host'&&data.kind==='answer'){
   if(!pc||pc.signalingState!=='have-local-offer')return
   await pc.setRemoteDescription({type:'answer',sdp:data.sdp})
   armConnectTimeout();return
  }
  if(role==='guest'&&data.kind==='offer'){
   if(pc||phase!=='signaling')return
   const connection=pc=new RTCPeerConnection({iceServers:[],bundlePolicy:'max-bundle'})
   watchConnection(connection)
   connection.ondatachannel=event=>bindChannel(event.channel)
   await connection.setRemoteDescription({type:'offer',sdp:data.sdp})
   await connection.setLocalDescription(await connection.createAnswer())
   await waitForIce(connection)
   if(stopped||pc!==connection)return
   if(!connection.localDescription.sdp.includes('a=candidate:'))throw Error('Aucun chemin réseau local détecté. Vérifie que les deux appareils sont sur le même Wi-Fi.')
   relaySend({type:'signal',data:{kind:'answer',sdp:connection.localDescription.sdp}})
   armConnectTimeout();return
  }
 }
 function relayMessage(ws,raw){
  if(ws!==relaySocket||stopped)return
  let msg
  try{msg=JSON.parse(raw)}catch{resetToHome('Réponse illisible du service de rapprochement. Réessaie dans un instant.');return}
  if(msg.type==='room'){
   if(role!=='host'||phase!=='signaling'||typeof msg.code!=='string'||!CODE_PATTERN.test(msg.code)){resetToHome('Le service de rapprochement a renvoyé un code invalide.');return}
   roomCode=msg.code;showHostCode();return
  }
  if(msg.type==='joined'){
   if(role!=='guest'||phase!=='signaling'||msg.code!==roomCode){resetToHome('Le service de rapprochement a renvoyé une réponse inattendue.');return}
   showGuestWaiting();return
  }
  if(msg.type==='peer-joined'){
   if(role!=='host'||phase!=='signaling'||!roomCode||pc)return
   if($('signalInfo82'))$('signalInfo82').textContent='Le deuxième joueur est là. Établissement de la connexion directe…'
   state.textContent='Le deuxième joueur a rejoint. Connexion directe en cours…'
   hostNegotiate().catch(error=>{console.warn('Wi-Fi',error);if(!stopped)resetToHome('La connexion directe n’a pas pu démarrer : '+String(error&&error.message||error))})
   return
  }
  if(msg.type==='signal'){
   relaySignal(msg.data).catch(error=>{console.warn('Wi-Fi',error);if(!stopped)resetToHome('La négociation de la connexion directe a échoué. Réessaie avec un nouveau code.')});return
  }
  if(msg.type==='sealed'){closeRelay('silent');return}
  if(msg.type==='peer-left'){
   if(phase==='signaling')resetToHome('L’autre joueur a quitté ou annulé le salon. Demande un nouveau code à l’hôte.');return
  }
  if(msg.type==='error'){
   resetToHome(relayErrorText(msg.code));return
  }
 }
 function openRelay(onOpen){
  const endpoint=signalingEndpoint()
  if(!endpoint){home('Le service de rapprochement Wi-Fi n’est pas configuré. Il faut renseigner window.WIFI_SIGNAL_URL avec un relais WebSocket public en wss://.');return null}
  let ws
  try{ws=new WebSocket(endpoint)}catch(error){console.warn('Wi-Fi',error);home('Impossible de joindre le service de rapprochement. Vérifie que le relais est démarré et accessible en wss://.');return null}
  relaySocket=ws
  relayTimer=setTimeout(()=>{if(relaySocket===ws){closeRelay('silent');if(!stopped)resetToHome('Le service de rapprochement ne répond pas. Vérifie qu’il est démarré, puis réessaie.')}},8000)
  ws.onopen=()=>{clearTimeout(relayTimer);if(relaySocket===ws&&!stopped)onOpen(ws)}
  ws.onmessage=event=>{if(typeof event.data==='string')relayMessage(ws,event.data)}
  ws.onerror=()=>{}
  ws.onclose=()=>{if(relaySocket!==ws)return;relaySocket=null;clearTimeout(relayTimer);if(!stopped&&phase==='signaling')resetToHome('Le service de rapprochement a interrompu la mise en relation. Réessaie dans un instant.')}
  return ws
 }
 function showHostCode(){
  panel82('Salon créé · code à communiquer','Seul le deuxième joueur doit saisir ce code. Aucun long code à copier.')
  const codeText=roomCode.length===4?'ces 4 chiffres':'ces 3 chiffres'
  body.innerHTML='<p class="hint82">Lis ou écris ce code à la personne qui rejoint. Elle n’a rien d’autre à copier.</p><div class="roomCode82" id="roomCode82" aria-label="Code du salon"></div><p class="hint82">Le premier joueur garde cette page ouverte. Le salon accepte un seul deuxième joueur.</p><button type="button" id="cancelSignal">Fermer le salon</button><p id="signalInfo82" class="hint82" role="status">En attente du deuxième joueur…</p>'
  $('roomCode82').textContent=roomCode
  $('cancelSignal').onclick=()=>resetToHome('Salon fermé.')
  state.textContent='Code prêt : communique-le au deuxième joueur.'
 }
 function showGuestWaiting(){
  panel82('Salon trouvé · '+roomCode,'Code accepté. Le premier joueur est prévenu : la connexion directe se fait automatiquement.')
  body.innerHTML='<p class="hint82">Aucun autre code à saisir ni à copier. Garde cette page ouverte pendant l’établissement de la liaison directe entre les deux appareils.</p><button type="button" id="cancelSignal">Annuler</button><p id="signalInfo82" class="hint82" role="status">Connexion directe en cours…</p>'
  $('cancelSignal').onclick=()=>resetToHome('Connexion annulée.')
 }
 function hostOffer(){
  if(stopped||phase!=='lobby')return
  $('host82').disabled=true;$('join82').disabled=true;$('deck82').disabled=true;$('code82').disabled=true
  role='host';side=0;phase='signaling';roomCode='';state.textContent='Création du salon et du code…'
  const ws=openRelay(socket=>{try{socket.send('{"type":"host"}')}catch(error){console.warn('Wi-Fi',error);if(!stopped)resetToHome('Le service de rapprochement s’est refermé avant la création du salon.')}})
  if(!ws){role=null;side=-1;phase='lobby'}
 }
 function guestJoin(){
  if(stopped||phase!=='lobby')return
  const input=$('code82'),code=(input?.value||'').trim()
  if(!CODE_PATTERN.test(code)){state.textContent='Saisis le code de 3 ou 4 chiffres communiqué par l’hôte.';input?.focus();return}
  $('host82').disabled=true;$('join82').disabled=true;$('deck82').disabled=true;input.disabled=true
  role='guest';side=1;phase='signaling';roomCode=code;state.textContent='Recherche du salon '+code+'…'
  const ws=openRelay(socket=>{try{socket.send(JSON.stringify({type:'join',code}))}catch(error){console.warn('Wi-Fi',error);if(!stopped)resetToHome('Le service de rapprochement s’est refermé avant la recherche du salon.')}})
  if(!ws){role=null;side=-1;phase='lobby'}
 }
  function home(error=''){
   phase='lobby'
   let cloudState=null
   try{cloudState=window.CloudAccount13UI?.getState?.()||null}catch{}
   linked=!!(cloudState?.linked&&cloudState.linked===current29.id&&cloudState.hasSession&&window.SBK_LAN_ENABLED===true)
   if(cloudState&&cloudState.linked&&!linked){
    panel82('Duel à deux · Wi-Fi direct','Les duels Wi-Fi locaux ne sont pas disponibles quand un compte officiel est lié.')
    body.innerHTML='<p id="lanLinked82">Un compte officiel est lié à ce navigateur : les duels LAN locaux et leurs récompenses ne sont pas mélangés avec la progression officielle. Déconnecte le compte officiel (ou utilise un profil local séparé) pour jouer en Wi-Fi direct.</p>'
    state.textContent='LAN local uniquement · compte officiel lié'
    return
   }
   panel82('Duel à deux · Wi-Fi direct',error||'Un code court communiqué par l’hôte, et la connexion directe se fait entre les navigateurs.')
  body.innerHTML='<p id="who82"></p><label for="deck82">TON PAQUET</label><select id="deck82"></select><div class="options82"><div><b>Créer le salon</b><p>Le jeu crée un code de 4 chiffres. Communique-le simplement au deuxième joueur.</p><button type="button" class="main82" id="host82">Créer le salon</button></div><div><b>Rejoindre avec un code</b><p>Saisis le code court affiché chez l’hôte. Aucun long code à coller.</p><label for="code82">CODE À 3 OU 4 CHIFFRES</label><input id="code82" type="text" inputmode="numeric" autocomplete="off" maxlength="4" pattern="[0-9]{3,4}" placeholder="1234"><button type="button" id="join82">Rejoindre</button></div></div><p class="hint82">Les deux appareils doivent être sur le même Wi-Fi et garder la page ouverte. Le service de rapprochement transmet uniquement les données de connexion ; les profils, les cartes et les sauvegardes circulent ensuite directement entre les navigateurs. Aucun lanceur ni réglage « Réseau local » n’est nécessaire.</p><p>Victoire · 100 XP et 60 or　/　Défaite · 25 XP et 10 or　/　Égalité · 40 XP et 20 or. Aucun gain en cas de départ.</p>'
  $('who82').textContent=me+' · Choisis ton paquet avant de jouer.'
  for(let i of decks)$('deck82').add(new Option(names15[i]+' · '+count55(slots15[i])+' cartes',i,false,i===pick))
  if(!decks.length){state.textContent='Équipe un paquet valide dans Mes cartes en solo.';$('host82').disabled=true;$('join82').disabled=true}
  $('deck82').onchange=e=>pick=+e.target.value
  $('host82').onclick=hostOffer
  $('join82').onclick=guestJoin
  $('code82').onkeydown=e=>{if(e.key==='Enter')guestJoin()}
 }
function confirmBox(){
  panel82(me+' contre '+profiles[1-side],'Connexion établie · 30 PV chacun')
  body.innerHTML='<p>Paquet · <b id="my82"></b><br>Terrain partagé, pièges manuels et initiative aux dés.</p>'
  $('my82').textContent=names15[pick]
  if(linked)state.textContent='Duel amical sur compte : sans or ni XP. Les actions seront comparees.'
  btn('Prêt à jouer',readyUp,true).id='ready82'
 }
 function readyUp(){
  if(linked)return readyLinked()
  if(myOffer)return
  check(allowed(slots15[pick]))
  myOffer={t:'deck',deck:slots15[pick],seed:crypto.getRandomValues(new Uint32Array(1))[0]}
  $('ready82').disabled=true;state.textContent='En attente de '+profiles[1-side]+'…'
  send(myOffer);if(peerOffer)launch()
 }
 function rng(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 }
 function build(deck,name,rand){
  let a=deck.flatMap((v,i)=>Array(v).fill(i))
  for(let j=a.length-1;j>0;j--){let i=Math.floor(rand()*(j+1));[a[i],a[j]]=[a[j],a[i]]}
  let p={n:name,hp:30,deck:a,hand:[],units:[],grave:[],terrain:null,fire:0,wall:0,spells:0,used:false,traps:Array(5).fill(null),get trap(){return this.traps.some(Boolean)}}
  deal58(p,low);for(let i=0;i<4;i++)draw(p)
  return p
 }
 let seed=0
 function launch(){
  if(phase!=='connected')return
  if(gameNo===1)hook83();phase='dice';initialWallet=db29.getItem(purseKey);dialog.close();reset30()
  seed=(myOffer.seed^peerOffer.seed)>>>0
  let rand=rng(seed),offers=side===0?[myOffer,peerOffer]:[peerOffer,myOffer]
  let players=offers.map((o,i)=>build(o.deck,profiles[i],rand))
  J84.reset();P=players[side];A=players[1-side]
  document.body.classList.add('duel82')
  exploring=false;held12.clear();$('game').classList.remove('exploring');$('world').hidden=true
  epoch++;round=1;questCount=earned=0;hp15=[30,30];previousHP=30;sel=null;busy=true
  arena12=boss14=opening=battle=post=over=settled58=false;path41=exp22=cup19=null;logs=['Duel en réseau local.']
  seq=ply=0;pending=null;waiting=settled=false;ready=[false,false]
  let rolls=[];do{rolls=[1+Math.floor(rand()*6),1+Math.floor(rand()*6)]}while(rolls[0]===rolls[1])
  active=rolls[0]>rolls[1]?0:1
  render();$('rival78').textContent=A.n
  const box=$('dice78');box.oncancel=e=>e.preventDefault();box.showModal()
  firstMove=true
  box.querySelector('strong').textContent=active===side?'Tu commences !':A.n+' commence !'
  ;[rolls[side],rolls[1-side]].forEach((v,j)=>{
   let die=box.querySelectorAll('i')[j];die.innerHTML=[1,2,3,4,5,6,7,8,9].map(n=>'<u style="opacity:'+Number([[],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]][v].includes(n))+'"></u>').join('')
  })
  say('Initiative · '+rolls[side]+' contre '+rolls[1-side]);sfx15('start')
  setTimeout(()=>{if(stopped||phase!=='dice')return;box.close();ready[side]=true;send({t:'start'});activate()},1450)
 }
 function activate(){if(ready.every(Boolean)){phase='match';sync()}}
 function sync(){
  if(stopped)return
  clearTimeout(timeout);waiting=false
  if(over){settle();return}
  busy=active!==side||!!pending;opening=firstMove&&ply<2&&!busy;render()
  if(pending&&active!==side){
   let c=A.units[pending[0]],t=P.units[pending[1]]
   let opts=P.traps.map((v,j)=>trapOK34(v,P,c)?j:-1).filter(j=>j>=0)
   if(!opts.length){act(['react',0]);return}
   panel82('Activer un piège ?',nameOf(c)+' · '+atk(c)+' ATQ contre '+(t?nameOf(t):'ton capitaine'))
   for(let j of opts){let v=P.traps[j];btn(nameOf(v)+' · '+cards[v.id][5],()=>{dialog.close();act(['react',j+1])},true)}
   btn('Laisser passer',()=>{dialog.close();act(['react',0])})
  }
 }
 function settle(){
  if(settled)return
  settled=true;phase='complete';busy=true;render()
  let tie=P.hp<=0&&A.hp<=0,won=P.hp>0,coins=won?60:tie?20:10,xp=Math.min(cap17-journey17.xp,won?100:tie?40:25)
  panel82(won?'Victoire !':tie?'Égalité':'Défaite',me+'  '+Math.max(P.hp,0)+' — '+Math.max(A.hp,0)+'  '+A.n)
  if(linked){
   const line=document.createElement('p');body.append(line)
   line.textContent='Duel amical sans gain. Envoi du journal...'
   const completed=matchId
   void lan('finish',historyLAN).then(async report=>{
    for(let n=0;report.status==='active'&&n<5&&!stopped;n++){
     await new Promise(resolve=>setTimeout(resolve,600))
     report=await lan('status',null,completed)
    }
    if(stopped||completed!==matchId)return
    line.textContent=(report.status==='matched'?'Journaux concordants.':report.status==='disputed'?'Divergence des actions.':'Resultat non confirme.')+' Aucun gain.'
    if(['matched','disputed'].includes(report.status))$('again82').disabled=false
   }).catch(()=>{line.textContent='Journal non confirme. Aucun gain.'})
  }else{
  let prev=level17(journey17.xp)
  try{
   let raw=db29.getItem(purseKey);check(raw===initialWallet)
   let w=JSON.parse(raw);check(w&&w.gold===gold)
   J84.finish(won,true);w.journal84=J84.roll();w.gold+=coins;w.journey={...journey17,xp:journey17.xp+xp}
   db29.setItem(purseKey,JSON.stringify(w));gold=w.gold;journey17.xp+=xp
   refresh17();walletUI()
   body.innerHTML='<p id="reward82">+'+coins+' or　·　+'+xp+' XP　·　Niveau '+level17(journey17.xp)+(level17(journey17.xp)>prev?'　✦ Nouveau niveau !':'')+'</p>'
  }catch{body.textContent='Sauvegarde indisponible ou modifiée dans un autre onglet. Gains non enregistrés.'}
  }
  sfx15(won?'win':'lose')
  btn('Revanche',()=>{if(phase!=='complete')return;phase='again';send({t:'again'});state.textContent='Revanche demandée…';if(again)repeat()},true).id='again82'
  if(linked)$('again82').disabled=true
 }
 let again=false
 function repeat(){matchId=invite=null;committed=false;settled=false;gameNo++;again=false;phase='connected';myOffer=peerOffer=null;confirmBox()}
 function targetGroups(p,q){return [p.units,q.units,p.grave]}
 function ref(u){
  if(u===false)return false
  if(!u)return null
  for(let [i,a] of targetGroups(P,A).entries())if(a.includes(u))return [i,a.indexOf(u)]
  throw Error('Cible absente')
 }
 function targets(c,p,q){
  let i=c.id
  if(i>=389)return targets68(i,p,q)
  if([216,250].includes(i))return pick40(p,i)
  if([72,73,75].includes(i))return fit34(p,i)
  if(i===12)return q.units.filter(u=>!u.def)
  if(i===6)return q.units.filter(u=>!u.hidden)
  if([9,76,77].includes(i))return remains40(p)
  if([10,74].includes(i))return p.units.filter(u=>!u.hidden)
  return []
 }
 function dispatch(cmd,actor){
  check(phase==='match'&&!over&&actor===(pending?1-active:active)&&Array.isArray(cmd))
  let p=side===active?P:A,q=p===P?A:P
  let [type,i,j,offer,r]=cmd
  check(!!pending===(type==='react'))
  check(type==='end'||Number.isInteger(i))
  sel=null;close49();close50();opening=false
  let c=p.units[i]
  if(type==='exchange'){
   check(firstMove&&ply<2&&i>=0&&i<p.hand.length&&Number.isInteger(j)&&j>=-1&&j<p.hand.length&&i!==j)
   let idx=j===-1?[i]:[i,j],old=idx.map(k=>p.hand[k].id)
   for(let k of idx)p.hand[k]=cleanCard40(p.deck.pop())
   for(let id of old)p.deck.splice(Math.floor(Math.random()*(p.deck.length+1)),0,id)
   say(p.n+' renouvelle '+idx.length+' carte(s).');sfx15('draw')
  }else if(type==='end'){
   end22(p);active=1-active;ply++;round=1+Math.floor(ply/2);base.begin(q)
   if(!over&&active===side)sfx15('turn')
  }else if(type==='play'){
   let x=i>=0?p.hand[i]:p.traps[-1-i]
   check(x&&(i>=0||spell23(x))&&legal(p,x)&&Array.isArray(offer)&&offer.length===(atk(x)?tribute(x):0)&&typeof j==='boolean'&&(!j||atk(x)))
   let sacrifices=offer.map(k=>{check(Number.isInteger(k)&&p.units[k]);return p.units[k]})
   check(new Set(sacrifices).size===offer.length)
   let t
   if(r===false){check([87,169].includes(x.id));t=false}
   else if(r!=null){
    check(Array.isArray(r)&&r.length===2&&r.every(Number.isInteger))
    t=targetGroups(p,q)[r[0]]?.[r[1]]
    check(t&&([87,169].includes(x.id)?pick40(p,x.id,sacrifices):targets(x,p,q)).includes(t))
   }
   base.play(p,q,x,j,sacrifices,t)
  }else if(type==='set'){
   check(p.hand[i]&&spell23(p.hand[i])&&p.traps.includes(null))
   check(base.place23(p,p.hand[i]))
  }else if(type==='stance'){
   check(c&&!c.lock&&!c.spent);open40(p,'Position',c.id);c.hidden=false;c.lock=true;c.def=!c.def;finish40(false)
  }else if(type==='power'){
   check(canUse(p,q,c)&&Number.isInteger(j))
   let t=p.units[j];if(c.id===2)check(t&&t!==c&&!t.hidden)
   base.invoke(p,q,c,t)
  }else if(type==='attack'){
   check(c&&!c.spent&&!c.def&&Number.isInteger(j)&&(q.units.length?q.units[j]:j===-1))
   if(c.id!==46&&q.trap)pending=[i,j]
   else base.fight(c,q,q.units[j],false)
  }else if(type==='react'){
   let [a,b]=pending
   check(i===0||i>=1&&i<=5&&trapOK34(q.traps[i-1],q,p.units[a]))
   pending=null;base.fight(p.units[a],q,q.units[b],i||false)
  }else throw Error('Commande inconnue')
  firstMove=type==='end'
 }
 async function apply(cmd,actor){
  const old=Math.random
  try{
   Math.random=rng(seed+Math.imul(++seq,10007))
   dispatch(cmd,actor)
   if(linked){check(historyLAN.length<2048);historyLAN.push([actor,structuredClone(cmd)])}
  }finally{Math.random=old}
  busy=true;render()
  let pl=side===0?[P,A]:[A,P]
  let raw=JSON.stringify([seq,active,ply,pending,pl.map(({n,...p})=>p)])
  let bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))
  return Array.from(new Uint8Array(bytes)).join('-')
 }
 function act(cmd){
  if(waiting||stopped||over||phase!=='match'||side!==(pending?1-active:active))return false
  waiting=true
  timeout=setTimeout(()=>fail('Ton partenaire ne répond plus.'),25000)
  apply(cmd,side).then(sig=>{ourDigest=sig;return send({t:'act',cmd,seq,sig})}).catch(e=>{console.warn(e);fail()})
  return true
 }
 async function receive(m){
  check(m?.gameNo===gameNo)
  if(m.t==='hello'){
   check(phase==='connected'&&!profiles.length)
   check((m.linked===true)===linked)
   profiles[side]=me;profiles[1-side]=cleanName(m.name);confirmBox()
  }else if(linked&&m.t==='invite'){
   check(side===1&&phase==='connected'&&!invite&&typeof m.id==='string'&&m.id.length===36)
   invite=m.id;await joinLinked()
  }else if(linked&&m.t==='joined'){
   check(side===0&&phase==='connected'&&matchId&&m.id===matchId)
   launchLinked(await lan('status'))
  }else if(m.t==='deck'){
   check(!linked)
   check(phase==='connected'&&!peerOffer&&valid(m.deck)&&Number.isInteger(m.seed)&&m.seed>=0&&m.seed<=4294967295)
   peerOffer=m;if(myOffer)launch();else state.textContent=profiles[1-side]+' est prêt. À toi de confirmer.'
  }else if(m.t==='start'){
   check(phase==='dice'&&!ready[1-side]);ready[1-side]=true;activate()
  }else if(m.t==='act'){
   check(!waiting&&m.seq===seq+1)
   let sig=await apply(m.cmd,1-side)
   check(sig===m.sig);await send({t:'ack',seq,sig});sync()
  }else if(m.t==='ack'){
   check(waiting&&seq===m.seq&&m.sig===ourDigest);sync()
  }else if(m.t==='again'){
   check(phase==='complete'||phase==='again');again=true
   if(phase==='again')repeat();else state.textContent=A.n+' propose une revanche.'
  }else throw Error('Message inconnu')
 }
 function hook83(){
 window.removeEventListener('pagehide',save12)
 // Les commandes du solo sont remplacées seulement dans cet onglet du salon.
 play=(p,q,c,d=false,offer=[],t)=>{if(p===P)act(['play',P.hand.includes(c)?P.hand.indexOf(c):-1-P.traps.indexOf(c),!!d,offer.map(u=>P.units.indexOf(u)),ref(t)])}
 place23=(p,c)=>p===P&&act(['set',P.hand.indexOf(c)])
 invoke=(p,q,c,t)=>{if(p===P)act(['power',P.units.indexOf(c),P.units.indexOf(t)])}
 stance21=i=>{let c=P.units[i];if(c&&!c.spent&&!c.lock&&!busy)act(['stance',i])}
 setGuard=i=>{$('modal').close();stance21(i)}
 strike21=(c,t)=>{if(ready21(c))act(['attack',P.units.indexOf(c),A.units.indexOf(t)])}
 pass=()=>{if(!busy)act(['end'])}
 swap11=()=>{if(!opening||busy||over||swaps.length<1||swaps.length>2)return;$('spread').close();act(['exchange',swaps[0],swaps[1]??-1])}
 account58=()=>{};progress11=(k,n=1)=>J84.hit(['unit','trap','sac','spell'][k],n);result=()=>{}
 render=()=>{
  base.render()
  $('voyage').textContent='Quitter le duel';$('voyage').disabled=false
  $('contract').textContent='Wi-Fi • '+(over?'Fin du duel':waiting?'Synchronisation…':pending?'Choix du piège…':'Tour '+round)
  if(pending)$('phase').textContent='Réaction'
  if(!busy&&!over&&!A.units.length&&!sel)$('combat').textContent='Attaque directe'
  $('notice').textContent=pending?'En attente de la réponse du défenseur…':busy&&!over?A.n+' joue.':$('notice').textContent
 }
 leave12=()=>{if(confirm('Quitter le duel Wi-Fi sans récompense et revenir au solo ?'))solo()}
 restart=leave12
 }
 home()
})()
