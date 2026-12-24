// Extension optionnelle, chargée exclusivement par le raccourci Wi-Fi.
;(()=>{
 if(!current29)return
 const token83=crypto.randomUUID().replaceAll('-','')
 const url='http://127.0.0.1:42983/'+token83
 let live83=false,launched83=false
 document.body.insertAdjacentHTML('beforeend',"<style>\n#lobby82{width:min(620px,95vw);color:#ecf7ff;max-height:94vh;padding:0;border:1px solid #75ddcb;border-radius:19px;background:radial-gradient(ellipse at 14% 0,#133e4f,transparent 58%),linear-gradient(125deg,#111424,#150d24);box-shadow:0 24px 100px #000b}\n#lobby82::backdrop{background:#020515ba;backdrop-filter:blur(6px)}\n#lobby82 .pane82{padding:clamp(17px,4vw,34px)}\n#lobby82 h2{margin:6px 0 12px;font:700 32px Georgia;color:#ffe4a8}\n#lobby82 p{font:15px/1.48 'Segoe UI';color:#d4e0ef}\n#lobby82 small,#lobby82 label{font:600 13px/1.4 'Segoe UI';color:#90e6da;letter-spacing:.055em}\n#lobby82 button,#lobby82 select,#lobby82 input{border:1px solid #5c6983;background:#151931;color:#fff;min-height:41px;border-radius:9px;padding:8px 12px;font:bold 15px 'Segoe UI';max-width:100%}\n#lobby82 button:hover{border-color:#deb37b;filter:brightness(1.24)}\n#lobby82 .main82{background:linear-gradient(#ffe5ab,#dc9e56);color:#211428;border-color:#ffe8a5}\n#lobby82 #deck82{width:100%;margin:7px 0 14px}\n#lobby82 input{width:100%;margin:5px 0 10px}\n#lobby82 #pin82,#lobby82 output{font:700 26px Consolas;letter-spacing:.17em}\n#lobby82 output{font-size:38px;display:block;color:#ffe29d;margin:10px auto}\n#lobby82 .options82{display:grid;grid-template-columns:1fr 1fr;gap:12px}\n#lobby82 .options82>div{background:#060a1e7a;border:1px solid #7798a760;padding:16px;border-radius:13px}\n#lobby82 #state82{color:#ffdf9a;min-height:1em;margin:12px 0}\n#lobby82 #solo82{border:none;background:none;color:#a4dadc;padding:4px}\n#lobby82 #body82 button{margin:4px}\n#lobby82 details{margin:8px 0;font:13px 'Segoe UI'}\n#lobby82 summary{cursor:pointer}\nbody.duel82 #game header :is(#gold,#pack,button[onclick=\"restart()\"]){display:none!important}\nbody.duel82 #game #voyage{display:block!important;opacity:1!important;color:#ffcfad}\nbody.duel82 #contract{color:#a2f2e2;text-align:center}\n@media(max-width:550px){#lobby82 .options82{grid-template-columns:1fr}}\n</style>\n<dialog id=\"lobby82\"><div class=\"pane82\"><small>♆　SB KARDS　 /　 WI-FI LOCAL</small><h2 id=\"title82\">Duel à deux</h2><div id=\"body82\"></div><p id=\"state82\" role=\"status\"></p><button id=\"solo82\">← Retour au solo</button></div></dialog>")
 const dialog=$('lobby82'),body=$('body82'),state=$('state82'),title=$('title82')
 const base={play,place23,invoke,render,begin,fight,combat},me=cleanName(current29.name)
 let side=-1,phase='lobby',stopped=false,gameNo=1,profiles=[],myOffer,peerOffer,active=0,ply=0,seq=0,waiting=false,pending=null,settled=false,timeout,firstMove=true,ready=[false,false],ourDigest='',writes=Promise.resolve(),initialWallet
 let decks=slots15.map((a,i)=>a&&allowed(a)?i:-1).filter(i=>i>=0)
 let pick=decks.includes(active15)?active15:decks[0]
 function cleanName(n){return String(n||'').replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,18)||'Capitaine'}
 function check(v){if(!v)throw Error('Échange invalide')}
 function panel82(t,msg=''){
  title.textContent=t;body.replaceChildren();state.textContent=msg
  if(!dialog.open)dialog.showModal()
 }
 function btn(label,fn,primary=false,root=body){
  let b=document.createElement('button');b.textContent=label;if(primary)b.className='main82';b.onclick=fn;root.append(b);return b
 }
 function solo(){
  if(!launched83){dialog.close();dialog.remove();window.removeEventListener('pagehide',stop);return}
  stop();sessionStorage.setItem('sb29.launch',current29.id);location.hash='';location.reload()
 }
 $('solo82').onclick=solo
 dialog.oncancel=e=>{e.preventDefault();if(phase==='lobby')solo()}
 function stop(){
  if(stopped)return
  stopped=true;clearTimeout(timeout);epoch++
  if(launched83)try{navigator.sendBeacon(url,'QUIT')}catch{}
 }
 function fail(reason){
  if(stopped)return
  stop();busy=true
  for(let d of document.querySelectorAll('dialog[open]'))if(d!==dialog)d.close()
  panel82(settled?'Salon fermé':'Connexion interrompue',reason||'La partie réseau a été arrêtée. Retourne au menu pour réessayer.')
  if(!settled)body.innerHTML='<p>Aucun résultat n’a été compté. Tu peux continuer ta progression en solo.</p>'
 }
 window.addEventListener('pagehide',stop)
 async function ask(data){
  let r=await fetch(url,{method:'POST',body:data,cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(6500)})
  if(!r.ok)throw Error('local')
  return r.text()
 }
 function send(data){
  let packet=JSON.stringify({...data,gameNo})
  writes=writes.then(async()=>{if(!stopped)check(await ask('D '+packet)==='OK')}).catch(()=>fail())
  return writes
 }
 async function poll(){
  try{
   while(!stopped){
    let line=await ask('POLL')
    if(stopped)return
    if(line==='WAIT')continue
    if(line.startsWith('HOST ')){
     let [,pin,...ips]=line.split(' ')
     panel82('Salon ouvert','En attente du deuxième PC…')
     body.innerHTML='<p>Sur l’autre PC, choisis « Rejoindre » avec ce code.</p><output id="code82"></output><p id="ip82"></p>'
     $('code82').textContent=pin;$('ip82').textContent='Adresse locale facultative • '+(ips.filter(Boolean).join(' / ')||'aucune interface privée')
    }else if(line.startsWith('ERR '))home(line.slice(4))
    else if(line.startsWith('LINK ')){
     side=line==='LINK H'?0:1;phase='connected';panel82('Partenaire trouvé','Échange des profils…')
     send({t:'hello',name:me})
    }else if(line.startsWith('D '))await receive(JSON.parse(line.slice(2)))
    else return fail('Ton partenaire a quitté le salon ou le Wi-Fi a été coupé. Pour rejouer, rouvre Multijoueur.')
   }
  }catch(e){console.warn('Wi-Fi',e);fail(side<0?'Rouvre Multijoueur. Si le navigateur le demande, autorise le réseau local.':'Le lien a été perdu ou les deux plateaux ne correspondent plus. Le duel est arrêté.')}
 }
 function home(error=''){
  panel82('Multijoueur · Wi-Fi',error)
  body.innerHTML='<p id="who82"></p><label>TON PAQUET<select id="deck82"></select></label><div class="options82"><div><b>Créer un salon</b><p>Un seul PC crée le salon sur votre Wi-Fi privé.</p><button class="main82" id="host82">Créer le salon</button></div><div><label>CODE DU SALON<input inputmode="numeric" maxlength="6" id="pin82" placeholder="000000" autocomplete="off"></label><details><summary>Adresse IP facultative</summary><input id="addr82" placeholder="192.168.1.20" maxlength="15"></details><button id="join82">Rejoindre</button></div></div><p>Victoire · 100 XP et 60 or　/　Défaite · 25 XP et 10 or<br>Égalité · 40 XP et 20 or. Aucun gain en cas de départ.</p>'
  $('who82').textContent=me+' · Choisis ton paquet avant de jouer.'
  for(let i of decks)$('deck82').add(new Option(names15[i]+' · '+count55(slots15[i])+' cartes',i,false,i===pick))
  if(!decks.length){state.textContent='Équipe un paquet valide dans Mes cartes en solo.';$('host82').disabled=$('join82').disabled=true}
  $('deck82').onchange=e=>pick=+e.target.value
  async function connect(cmd){
   $('host82').disabled=$('join82').disabled=$('deck82').disabled=true
   if(!live83){
    if(!window.cle83){fail('Module absent. Réinstalle la version 83 pour activer le Wi-Fi.');return}
    launched83=true
    state.textContent='Si Windows ou ton navigateur le demande, autorise l’ouverture de SB Kards Wi-Fi.'
    const a=document.createElement('a')
    a.href='sbkardswifi83://start/'+window.cle83+'/'+token83
    a.click()
    for(let j=0;j<35&&!stopped;j++){
     await new Promise(resolve=>setTimeout(resolve,400))
     try{if(await ask('HELLO')==='READY83'){live83=true;break}}catch{}
    }
    if(stopped)return
    if(!live83){fail('Le module Wi-Fi ne répond pas. Vérifie que tu as accepté son ouverture et que le jeu est installé.');return}
    poll()
   }
   state.textContent='Recherche sur le réseau local…'
   ask(cmd).then(x=>{if(x!=='OK')fail()}).catch(()=>fail())
  }
  $('host82').onclick=()=>connect('HOST')
  $('join82').onclick=()=>{
   let pin=$('pin82').value.trim(),ip=$('addr82').value.trim()
   if(!/^\d{6}$/.test(pin)||ip&&!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)){state.textContent='Vérifie les six chiffres et l’adresse facultative.';return}
   connect('JOIN '+pin+' '+ip)
  }
 }
 function confirmBox(){
  panel82(me+' contre '+profiles[1-side],'Connexion établie · 30 PV chacun')
  body.innerHTML='<p>Paquet · <b id="my82"></b><br>Terrain partagé, pièges manuels et initiative aux dés.</p>'
  $('my82').textContent=names15[pick]
  btn('Prêt à jouer',readyUp,true).id='ready82'
 }
 function readyUp(){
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
  let prev=level17(journey17.xp)
  try{
   let raw=db29.getItem(purseKey);check(raw===initialWallet)
   let w=JSON.parse(raw);check(w&&w.gold===gold)
   J84.finish(won,true);w.journal84=J84.roll();w.gold+=coins;w.journey={...journey17,xp:journey17.xp+xp}
   db29.setItem(purseKey,JSON.stringify(w));gold=w.gold;journey17.xp+=xp
   refresh17();walletUI()
   body.innerHTML='<p id="reward82">+'+coins+' or　·　+'+xp+' XP　·　Niveau '+level17(journey17.xp)+(level17(journey17.xp)>prev?'　✦ Nouveau niveau !':'')+'</p>'
  }catch{body.textContent='Sauvegarde indisponible ou modifiée dans un autre onglet. Gains non enregistrés.'}
  sfx15(won?'win':'lose')
  btn('Revanche',()=>{if(phase!=='complete')return;phase='again';send({t:'again'});state.textContent='Revanche demandée…';if(again)repeat()},true).id='again82'
 }
 let again=false
 function repeat(){gameNo++;again=false;phase='connected';myOffer=peerOffer=null;confirmBox()}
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
   profiles[side]=me;profiles[1-side]=cleanName(m.name);confirmBox()
  }else if(m.t==='deck'){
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

