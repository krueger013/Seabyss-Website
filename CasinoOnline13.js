/* SB KARDS — casino en ligne (Jaguar) : appelle l'Edge casino avec le jeton du compte lié.
   Le mode est 'online' seulement pour le profil local actif lié et avec jeton ; 'blocked'
   pour ce même profil sans jeton (aucun repli local, pour ne jamais mélanger) ; 'local'
   pour les profils locaux séparés. */
(() => {
  'use strict';
  function auth() {
    try { return window.CloudAccount13UI && typeof window.CloudAccount13UI.getCasinoAuth === 'function' ? window.CloudAccount13UI.getCasinoAuth() : null; } catch { return null; }
  }
  function mode() {
    const a = auth();
    if (a && a.linked && a.profileId === a.linked) return a.token && a.baseUrl ? 'online' : 'blocked';
    return 'local';
  }
  async function spin(stake) {
    const a = auth();
    if (!a || !a.linked || a.profileId !== a.linked) throw new Error('CASINO_COMPTE_NON_LIE');
    if (!a.token || !a.baseUrl) throw new Error('CASINO_SESSION_ABSENTE');
    const response = await fetch(a.baseUrl + '/functions/v1/casino', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.token, apikey: a.anonKey || '' },
      body: JSON.stringify({ operation: 'jungle-spin', payload: { stake } }),
    });
    let data = null;
    try { data = await response.json(); } catch { /* réponse illisible */ }
    if (!response.ok || !data || !data.ok || !data.wallet || !data.state || !data.result) {
      throw new Error('CASINO_HTTP_' + response.status + ':' + (data && data.error ? data.error : 'REPONSE_INVALIDE'));
    }
    return data;
  }
  window.SBK_CASINO_JUNGLE_ONLINE = mode;
  window.SBK_CASINO_JUNGLE_SPIN = spin;
  // Les autres machines ne sont pas encore réglées par le serveur : un compte officiel
  // lié ne doit pas y jouer en local (mélange local/officiel). Profils locaux séparés OK.
  const machineTabs = {tabSlot37:'abyss',tabForge39:'forge',tab43:'nile',tab51:'maya'};
  async function openMachine(game){
    const profile = auth()?.profileId;
    const account=window.CloudAccount13UI;
    const title={abyss:'Le Tr\u00e9sor des abysses',forge:'La Forge du dragon',nile:'Pharaon',maya:'Jade'}[game];
    if(document.getElementById('officialSlots'))return;
    const dialog=document.createElement('dialog');
    dialog.id='officialSlots';
    dialog.innerHTML=`<style>
    #officialSlots{box-sizing:border-box;max-height:94vh;overflow:auto;inset:0;margin:auto;height:fit-content;width:min(620px,90vw);padding:24px;border:1px solid #bb945c;border-radius:20px;color:#fff2cb;background:radial-gradient(ellipse at top,#283361,#100f22 78%);box-shadow:0 20px 80px #000b;text-align:center}
    #officialSlots::backdrop{background:#060917bf}
    #officialSlots header,#officialSlots footer,#officialSlots main{position:static!important;inset:auto!important;pointer-events:auto!important;transform:none!important;overflow:visible;min-height:0;height:auto;width:100%;padding:0;margin:0;background:none;box-shadow:none} #officialSlots header,#officialSlots footer{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
    #officialSlots header strong{font-size:20px;letter-spacing:.4px} #officialSlots button,#officialSlots select{position:relative;z-index:1;pointer-events:auto;width:auto;min-width:0;min-height:38px;padding:8px;border-radius:9px;border:1px solid #947852;color:#ffe7aa;background:#22243c;cursor:pointer;font:600 15px system-ui}
    #officialSlots button:disabled{opacity:.55;cursor:default}
    #officialSlots button:not(:disabled):hover{background:#49385e}
    #officialSlots main{display:grid;gap:7px;margin:16px 0}
    #officialSlots main>div{min-height:66px;padding:6px;background:#080c20;border:1px solid #4c5077;border-radius:12px;display:grid;place-items:center;font-size:12px}
    #officialSlots main i{display:block;position:relative;width:clamp(30px,6vw,58px);height:clamp(30px,6vw,58px)}
    #officialSlots [data-play]{background:#ffe1a0;color:#271630;flex:1}
    #officialSlots p{min-height:24px;color:#97dfde}
    </style><header><strong></strong><span></span><button data-exit>Fermer</button></header><main></main><p role="status">Connexion\u2026</p><footer></footer>`;
    const el=q=>dialog.querySelector(q), grid=el('main'), note=el('p'), footer=el('footer');
    el('strong').textContent=title;
    let busy=false,stake=1,view,remaining=0,timer;
    el('[data-exit]').onclick=()=>dialog.close();
    dialog.oncancel=e=>{if(busy)e.preventDefault()};
    dialog.onclose=()=>{clearTimeout(timer);dialog.remove()};
    document.body.append(dialog);dialog.showModal();
    const active=()=>dialog.open&&mode()==='online'&&auth()?.profileId===profile;
    const button=(parent,label,fn,disabled=false)=>{
      const node=document.createElement('button');node.textContent=label;node.onclick=fn;node.disabled=disabled;parent.append(node);return node;
    };
    function draw(receipt){
      grid.replaceChildren();footer.replaceChildren();
      const b=view.bonus;
      el('header span').textContent=gold+' or'+(game==='maya'?'':' \u00b7 Cagnotte '+Math.floor(view.pot/10));
      note.textContent=receipt?'Mise '+receipt.cost+' \u00b7 Gain '+receipt.gross+' or'+(receipt.card!=null?' \u00b7 '+cards[receipt.card][0]:'')+(receipt.event.skull?' \u00b7 Cr\u00e2ne':''):'Choisis ta mise';
      grid.style.gridTemplateColumns='repeat(5,minmax(0,1fr))';
      if(!b){
        for(let i=0;i<15;i++){
          const cell=document.createElement('div'),v=view.grid[3*(i%5)+Math.floor(i/5)];
          if(v==null)cell.textContent='\u2726';
          else{
            const family=game==='maya'?51:game==='nile'?43:game==='forge'?39:37;
            const cfg=game==='nile'?game43:games37[+(game==='forge')];
            const icon=document.createElement('i');
            if(game==='maya')icon.className='m51 n51'+[0,1,2,3,12,17,23][v];
            else if(game==='abyss'&&v>=7)icon.className='sprite38 '+(v===7?'closed38':'bird38');
            else icon.className='m'+family+' n'+family+cfg.icons[v];
            cell.append(icon,game==='maya'?names52[v]:cfg.names[v]);
          }
          grid.append(cell);
          if(receipt && !matchMedia('(prefers-reduced-motion: reduce)').matches)cell.animate([{opacity:0,transform:'translateY(-12px)'},{opacity:1,transform:'none'}],{duration:190,delay:(i%5)*55,fill:'backwards'});

        }
        if(view.free)stake=view.stake;
        const select=document.createElement('select');
        for(let i=1;i<=10;i++)select.add(new Option(i+' or',String(i)));
        select.value=String(stake);select.disabled=!!view.free||!!remaining;
        select.onchange=()=>stake=Number(select.value);footer.append(select);
        const spin=()=>act({type:'spin',stake});
        button(footer,view.free?'Tour gratuit \u00b7 '+view.free:'Jouer',spin,!!remaining).dataset.play='1';
        if(remaining){
          button(footer,'Arr\u00eater \u00b7 '+remaining,()=>{clearTimeout(timer);remaining=0;draw(receipt)});
          timer=setTimeout(()=>{remaining--;spin()},1100);
        }else if(!view.free){
          const count=document.createElement('select');
          for(const n of [25,50,100])count.add(new Option(n+' tours',String(n)));
          footer.append(count);
          button(footer,'Auto',()=>{remaining=Number(count.value)-1;spin()});
        }
        return;
      }
      remaining=0;
      if(game==='abyss'){
        b.picks.forEach((pick,index)=>button(grid,pick?(pick.card!=null?'Carte':'+'+pick.gold):'\u25c6 '+(index+1),()=>act({type:'chest',index}),!!pick));
        footer.textContent='Choisis un coffre. Un cr\u00e2ne termine la chasse.';
      }else if(game==='forge'){
        grid.style.display='block';
        const track=document.createElement('div');
        track.style.cssText='position:relative;display:block;background:linear-gradient(90deg,#672c29 '+(b.target-7)+'%,#fabc52 0 '+(b.target+7)+'%,#672c29 0)';
        const needle=document.createElement('b');needle.style.cssText='position:absolute;top:0;bottom:0;width:5px;background:#87fff3';
        track.append(needle);grid.append(track);
        const anim=needle.animate([{left:'0%'},{left:'100%'}],{duration:1400-b.hits.length*110,direction:'alternate',iterations:Infinity});
        anim.currentTime=Math.max(0,Date.now()-b.start);
        button(footer,'Frapper \u00b7 '+(b.hits.length+1)+'/5',()=>act({type:'strike'}));
      }else if(game==='nile'){
        const level=b.level;
        if(level<4)b.rows[level].forEach((x,index)=>button(grid,x===null?'\u25c6':x===-1?'\u2620':x===5?'Carte':'+'+x*view.stake,()=>act({type:'choose',index,level}),x!==null));
        else button(footer,level===4?'Recevoir la carte':'Atteindre le sommet',()=>act({type:'choose',level}));
        note.textContent+=' \u00b7 \u00c9tage '+(level+1)+' \u00b7 Cr\u00e2nes '+b.rows.flat().filter(x=>x===-1).length+'/3';
      }else{
        grid.style.gridTemplateColumns='repeat(4,minmax(0,1fr))';
        b.deck.forEach((v,index)=>button(grid,v===null?'\u25c6':names52[v],()=>act({type:'flip',index}),v!==null));
        note.textContent+=' \u00b7 '+b.left+' essais'+(receipt?.event.symbol!=null?' \u00b7 '+names52[receipt.event.symbol]:'');
      }
    }
    async function act(action){
      if(busy||!active())return;
      busy=true;el('[data-exit]').disabled=true;grid.inert=footer.inert=true;
      try {
        const response=await account.machine(game,action?{...action,revision:view.revision}:null);
        if(!active())return;
        if(!response?.view)throw Error();
        view=response.view;grid.style.display='grid';draw(response.receipt);
      }catch{
        remaining=0;note.textContent='Action non confirm\u00e9e. V\u00e9rifie ta connexion et la synchronisation du compte.';
        footer.replaceChildren();grid.replaceChildren();button(footer,'Actualiser',()=>act(null));
      }finally{busy=false;el('[data-exit]').disabled=false;grid.inert=footer.inert=false}
    }
    await act(null);
  }
  // The hall initially displays the local Abyss reels even without a tab click.
  for (const name of ['roll37','startAuto38','chest37','strike39','spin43','auto43','choose43','spin51','flip51']) {
    const local = window[name];
    if (typeof local !== 'function') continue;
    window[name] = function (...args) {
      if (mode() === 'local') return local.apply(this,args);
      const game = name.endsWith('51')?'maya':name.endsWith('43')?'nile':forge39?'forge':'abyss';
      if (mode()==='online' && window.SBK_MACHINES_ENABLED===true) return openMachine(game);
      popup('Machine hors ligne','<p>Utilise un profil local pour cette machine.</p>','Fermer','');
    };
  }
  const NON_INTEGREES = new Set(['tabSlot37', 'tabForge39', 'tab43', 'tab51']);
  document.addEventListener('click', (event) => {
    try {
      const button = event.target && event.target.closest ? event.target.closest('button[id]') : null;
      if (!button || !NON_INTEGREES.has(button.id)) return;
      if (mode() === 'local') return;
      event.preventDefault(); event.stopImmediatePropagation();
      if (window.SBK_MACHINES_ENABLED === true && mode() === 'online') {
        void openMachine(machineTabs[button.id]);
        return;
      }
      popup('Machine pas encore en ligne', '<p>Ce compte officiel est lié : cette machine n’est pas encore intégrée au règlement serveur et ne peut pas être jouée en local avec la progression officielle.</p><p>Utilise un profil local séparé pour y jouer, ou joue au Masque du Jaguar en ligne.</p>', 'Fermer', '');
    } catch { /* la garde ne doit jamais casser le casino */ }
  }, true);
})();
