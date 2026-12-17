// node tests/medicao.cjs — sem rede e sem eventos reais no GA.
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const code=fs.readFileSync(__dirname+'/../app.js','utf8');
const host='radar-oportunidades.bardconnect.com.br';
function start({hostname=host,dnt='0',gpc=false,search='?v=a&utm_source=prospeccao&utm_medium=email&utm_campaign=piloto_dez26&email=privado@example.org'}={}) {
 const nodes=new Map(),scripts=[];
 function node(id){
   if(!nodes.has(id)) nodes.set(id,{id,value:'privado@example.org',dataset:{},listeners:{},
    href:'https://diario.bardconnect.com.br/planos#assinar',addEventListener(k,f){(this.listeners[k]??=[]).push(f)},
    async click(){for(const fn of this.listeners.click)await fn()}});
   return nodes.get(id)
 }
 const cta=node('cta'),plugin=node('plugin');cta.dataset.plan='hero';plugin.dataset.cta='header';
 node('link[rel=canonical]').href='https://'+host+'/seguranca.html';
 const doc={body:{dataset:{market:'seguranca'}},referrer:'https://example.org/?person=privado',
   querySelector:node,querySelectorAll:s=>s.startsWith('[data-plan]')?[cta]:s.startsWith('a[href')?[plugin]:[],
   createElement:node,head:{appendChild:n=>scripts.push(n.src)}};
 const ctx={document:doc,URL,URLSearchParams,location:{hostname,search},navigator:{doNotTrack:dnt,globalPrivacyControl:gpc,clipboard:{writeText:async()=>{}}}};
 ctx.window=ctx;
 vm.runInNewContext(code,ctx);
 return {scripts,node,cta,plugin,events:()=>Array.from(ctx.dataLayer||[],a=>Array.from(a))};
}
(async()=>{
 const a=start();
 assert.deepEqual(a.scripts,['https://www.googletagmanager.com/gtag/js?id=G-HJZT9F0850']);
 assert.equal(a.events().filter(e=>e[0]==='config').length,1);
 assert.equal(new URL(a.cta.href).hash,'#assinar');
 assert.equal(new URL(a.cta.href).searchParams.get('utm_content'),'seguranca_a_hero');
 await a.cta.click();await a.plugin.click();await a.node('#copy').click();
 assert.deepEqual(a.events().filter(e=>e[0]==='event').map(e=>e[1]),['radar_planos','radar_plugin','radar_copia']);
 assert.ok(!JSON.stringify(a.events()).includes('privado'));
 for(const cfg of [{dnt:'1'},{gpc:true},{hostname:'localhost'}]){
   const x=start(cfg);await x.cta.click();assert.equal(x.scripts.length+x.events().length,0)
 }
 const x=start({search:'?v=privado&utm_source=privado&utm_campaign=privado'});await x.cta.click();
 assert.ok(!JSON.stringify(x.events()).includes('privado')&&!x.cta.href.includes('privado'));
 console.log('OK: tag, UTMs, eventos, privacidade e domínio');
})().catch(e=>{console.error(e);process.exitCode=1});
