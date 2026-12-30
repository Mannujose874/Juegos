/* En línea: partidas de dos personas con código, conectadas directo entre navegadores (WebRTC con PeerJS).
   Lo usan Llamada en Espera, Hora Pico y Bolón de nieve.

   const net=EnLinea({
     id:'llamada', v:1,                      // identificador y versión: los dos deben traer la misma
     intro:'…', color:'#0e5a5e', acento:'#ffd23f', tinta:'#15302f', fuente:'"Lilita One"',
     opciones:[{k:'min',t:'Duración',v:[3,5,10],n:v=>v+' min',d:5}],   // las escoge quien crea la partida
     datos:()=>({}),                         // lo que cada quien le cuenta al otro al estar listo
     extra:()=>({}),                         // solo quien crea: datos comunes, como una semilla
     alEmpezar(cfg){}, alMensaje(d){}, alPerder(txt){}, alCerrar(){}
   });
   net.abrir()  net.mandar({t:…})  net.resultado(titulo,texto)  net.salir()
   net.soy: 0 quien crea, 1 quien entra.  net.on: hay conexión.  net.ms: ida y vuelta. */
(()=>{
const AQUI=document.currentScript.src.replace(/[^/]*$/,''),ABC='BCDFGHJKLMNPQRSTVWXZ';
window.EnLinea=o=>{
 const st=document.createElement('style');st.textContent=`
#enl{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:14px;overflow:auto;background:color-mix(in srgb,${o.color} 86%,transparent);color:#fff;font-size:17px;line-height:1.4;touch-action:pan-y}
#enl[hidden],#enl [hidden]{display:none!important}
#enl .cj{width:min(560px,100%);background:${o.color};border:4px solid ${o.acento};border-radius:18px;padding:22px}
#enl h2{font:400 clamp(26px,6vw,38px)/1.05 ${o.fuente},Impact,sans-serif;margin:0 0 10px;color:${o.acento}}
#enl p{margin:0 0 14px;color:#fff;background:none;padding:0;max-width:none;font-weight:600}
#enl .fi{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 16px}
#enl button{font:800 17px/1.15 inherit;font-family:inherit;min-height:46px;padding:10px 18px;border:0;border-radius:10px;background:#fff;color:${o.tinta};box-shadow:none;cursor:pointer;width:auto;height:auto;position:static}
#enl button.p{background:${o.acento}}#enl button:disabled{opacity:.6;cursor:default}
#enl button[aria-pressed=true]{background:${o.acento}}#enl button:focus-visible,#enl input:focus-visible{outline:3px solid #fff;outline-offset:3px}
#enl input{font:400 30px/1 ${o.fuente},Impact,sans-serif;width:5em;max-width:none;flex:none;height:54px;min-height:0;text-align:center;text-transform:uppercase;border:3px solid ${o.acento};border-radius:10px;background:#0004;color:#fff;user-select:text;-webkit-user-select:text}
#enl .co{font:400 clamp(54px,16vw,96px)/1 ${o.fuente},Impact,sans-serif;letter-spacing:.08em;margin:0 0 14px;color:#fff}
#enl .ms{min-height:1.4em;color:${o.acento};font-weight:800}#enl .ms a{color:#fff}
#enlE{position:fixed;left:50%;bottom:24%;transform:translateX(-50%);z-index:55;background:${o.color};color:#fff;font-weight:800;padding:9px 18px;border-radius:10px;pointer-events:none}#enlE[hidden]{display:none}`;
 document.head.append(st);
 const D=document.createElement('div');D.id='enl';D.hidden=true;D.setAttribute('role','dialog');D.setAttribute('aria-modal','true');
 D.innerHTML=`<div class="cj"><h2></h2><p class="tx"></p>
<div class="a"><div class="fi"><button class="p cr" type="button">Crear partida</button></div><form class="fi"><label for="enlC" style="display:inline;margin:0">¿Ya tienes código?</label><input id="enlC" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false"><button>Entrar</button></form></div>
<div class="b" hidden><div class="co"></div><div class="fi"><button class="cp" type="button">Copiar enlace</button></div></div>
<div class="c" hidden><div class="op"></div><div class="fi"><button class="p li" type="button">Listo</button></div></div>
<p class="ms" role="status"></p><button class="sa" type="button">Volver</button></div>`;
 const E=document.createElement('div');E.id='enlE';E.hidden=true;E.textContent='Esperando a tu compa…';document.body.append(D,E);
 for(const t of['keydown','keyup','pointerdown','pointerup','mousedown','click'])D.addEventListener(t,e=>e.stopPropagation());
 const q=s=>D.querySelector(s),ver=x=>{for(const k of['a','b','c'])q('.'+k).hidden=k!==x},di=t=>{q('.ms').textContent=t};
 let P=null,C=null,to=0,hb=0,visto=0,cod='',tok=null,rd=[0,0],dat=[{},{}],op={},prim=true;
 for(const x of o.opciones||[])op[x.k]=x.d;
 const N={on:0,soy:0,ms:80,
  abrir(txt=''){cerrar();q('h2').textContent='En línea';q('.tx').textContent=o.intro;q('.sa').textContent='Volver';ver('a');di(txt);D.hidden=false},
  mandar(m){try{if(C?.open){C.send(m);return true}}catch(e){}return false},
  atorado(){return(C?.dataChannel?.bufferedAmount||0)>60000},
  resultado(t,x){rd[N.soy]=0;q('h2').textContent=t;q('.tx').textContent=x;q('.sa').textContent='Salir';ver('c');pinta();D.hidden=false},
  esperar(v,t){E.hidden=!v;if(t)E.textContent=t},
  salir(){if(N.on)N.mandar({_:'bye'});const e=N.on;cerrar();D.hidden=true;o.alCerrar(e)}};
 function pinta(){const b=q('.li'),m=rd[N.soy],r=rd[1-N.soy];b.disabled=!!m;b.textContent=m?'Esperando a tu compa…':prim?'Estoy listo':'Revancha';di(!m&&r?'Tu compa ya está listo.':`Conexión: ${Math.round(N.ms)} ms`);
  q('.op').innerHTML='';for(const x of o.opciones||[]){const f=document.createElement('div');f.className='fi';const l=document.createElement('span');l.textContent=x.t+':';f.append(l);for(const v of x.v){if(N.soy&&op[x.k]!==v)continue;const e=document.createElement('button');e.type='button';e.textContent=x.n(v);e.setAttribute('aria-pressed',op[x.k]===v);e.disabled=N.soy===1;e.onclick=()=>{op[x.k]=v;N.mandar({_:'op',op});pinta()};f.append(e)}q('.op').append(f)}}
 function cerrar(){tok=null;clearTimeout(to);clearInterval(hb);const p=P;P=C=null;N.on=0;N.esperar(0);if(p)setTimeout(()=>{try{p.destroy()}catch(e){}},300)}
 function perdida(t){const e=N.on;cerrar();if(e)o.alPerder(t);N.abrir(t)}
 async function lib(){if(window.Peer)return 1;if(!window.RTCPeerConnection)return 0;return new Promise(ok=>{const s=document.createElement('script');s.src=AQUI+'peerjs.min.js';s.onload=()=>ok(!!window.Peer);s.onerror=()=>ok(0);document.head.append(s)})}
 async function peer(id){const k=tok={};di('Conectando…');if(!await lib()){di('Este navegador no permite partidas en línea.');return null}if(tok!==k)return null;clearTimeout(to);try{P?.destroy()}catch(e){}C=null;const c=window.TZ_PEER||{};return P=id?new Peer(id,c):new Peer(c)}
 const PRE='sala-mx-'+o.id+'-';
 function mal(e){cerrar();ver('a');di(e.type==='peer-unavailable'?'No hay ninguna partida con ese código. Revisa que sea de este juego y que tu compa siga esperando.':'No se pudo conectar con el servicio de partidas. Revisa tu internet e intenta de nuevo.')}
 async function crear(){const c=Array.from({length:4},()=>ABC[Math.random()*20|0]).join(''),p=await peer(PRE+c);if(!p)return;N.soy=0;
  p.on('open',()=>{if(P!==p||N.on)return;cod=c;q('.co').textContent=c;q('.tx').textContent='Pásale este código a tu compa:';ver('b');di('Esperando a que entre…')});
  p.on('connection',x=>{if(P!==p)return;if(C){x.on('open',()=>{x.send({_:'full'});setTimeout(()=>x.close(),500)});return}cable(x)});
  p.on('disconnected',()=>setTimeout(()=>{if(P===p&&!N.on&&p.disconnected&&!p.destroyed)p.reconnect()},1500));
  p.on('error',e=>{if(P!==p||N.on)return;e.type==='unavailable-id'?crear():mal(e)})}
 async function entrar(c){c=c.toUpperCase().replace(/[^A-Z]/g,'');if(c.length!==4)return di('El código son 4 letras.');const p=await peer();if(!p)return;N.soy=1;
  p.on('open',()=>{if(P!==p)return;di('Buscando la partida '+c+'…');cable(p.connect(PRE+c,{reliable:true,serialization:'json'}));to=setTimeout(()=>{if(P===p&&!N.on){cerrar();di('No se pudo conectar. Prueben con otra red, por ejemplo los datos del celular.')}},20000)});
  p.on('error',e=>{if(P===p&&!N.on)mal(e)})}
 function cable(x){C=x;x.on('open',()=>{if(C!==x)return;visto=performance.now();N.mandar({_:'hi',v:o.v});clearInterval(hb);hb=setInterval(()=>{N.mandar({_:'pi',a:performance.now()});if(performance.now()-visto>20000)perdida('Se perdió la conexión con tu compa.')},1000)});
  x.on('data',d=>{if(C!==x||!d||typeof d!=='object')return;visto=performance.now();llega(d)});x.on('close',()=>{if(C===x)perdida('Tu compa se desconectó.')})}
 function llega(d){if(!d._){if(N.on)o.alMensaje(d);return}
  if(d._==='pi')N.mandar({_:'po',a:d.a});
  else if(d._==='po'){const v=performance.now()-d.a;if(v>=0&&v<1e5)N.ms+=(v-N.ms)*.3}
  else if(d._==='full'){cerrar();ver('a');di('Esa partida ya está llena.')}
  else if(d._==='bye')perdida('Tu compa salió de la partida.');
  else if(d._==='hi'){if(N.on)return;if(d.v!==o.v){cerrar();ver('a');return di('Tienen versiones distintas del juego. Recarguen la página los dos.')}clearTimeout(to);N.on=1;prim=true;rd=[0,0];N.resultado('¡Conectados!',N.soy?'Tu compa escoge las opciones. Cuando los dos estén listos, empieza.':'Cuando los dos estén listos, empieza.')}
  else if(!N.on)return;
  else if(d._==='op'&&N.soy===1){for(const x of o.opciones||[])if(x.v.includes(d.op?.[x.k]))op[x.k]=d.op[x.k];if(!q('.c').hidden)pinta()}
  else if(d._==='rd'){rd[1-N.soy]=1;dat[1-N.soy]=d.d||{};if(!q('.c').hidden)pinta();va()}
  else if(d._==='st'&&N.soy===1)arranca(d.c)}
 function va(){if(N.soy===0&&rd[0]&&rd[1]){const c={...op,...o.extra?.()};N.mandar({_:'st',c});arranca(c)}}
 function arranca(c){rd=[0,0];prim=false;D.hidden=true;document.activeElement?.blur?.();o.alEmpezar(c,dat[1-N.soy],dat[N.soy])}
 q('.cr').onclick=crear;q('form').onsubmit=e=>{e.preventDefault();entrar(q('#enlC').value)};q('.sa').onclick=()=>N.salir();
 q('.li').onclick=()=>{rd[N.soy]=1;dat[N.soy]=o.datos?.()||{};if(!N.soy)N.mandar({_:'op',op});N.mandar({_:'rd',d:dat[N.soy]});pinta();va()};
 q('.cp').onclick=async()=>{const u=location.href.split('#')[0]+'#'+cod;try{await navigator.clipboard.writeText(u);di('Enlace copiado. Mándaselo a tu compa.')}catch(e){di(u)}};
 addEventListener('pagehide',()=>{if(N.on)N.mandar({_:'bye'})});
 const h=location.hash.slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(h))setTimeout(()=>{N.abrir('Te invitaron a una partida. Toca Entrar.');q('#enlC').value=h},0);
 return N}})();
