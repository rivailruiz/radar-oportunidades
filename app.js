"use strict";
const templates=[
 {label:"O que sua empresa vende?",placeholder:"Software de gestão, consultoria, equipamentos...",value:document.querySelector("#sector").value,prompt:v=>`Localize nos Diários Oficiais contratos e avisos recentes relacionados a ${v}. Organize por órgão, objeto, data, valor quando publicado e status do procedimento. Inclua o link oficial de cada ato e separe contratos assinados de avisos. Pesquise também alterações e suspensões. Diferencie a data de abertura do prazo para propostas.`},
 {label:"Nome ou CNPJ de um concorrente",placeholder:"Nome da empresa ou CNPJ",value:"",prompt:v=>`Pesquise atos oficiais que mencionem ${v}. Identifique contratos, valores publicados, órgãos contratantes, objetos e vigências. Elimine duplicidades e cite o link oficial de cada publicação.`},
 {label:"Qual tipo de contrato deseja analisar?",placeholder:"Serviços de TI, limpeza, obras...",value:"Serviços de tecnologia",prompt:v=>`Encontre extratos e aditivos de contratos de ${v} com vigência prevista para terminar nos próximos meses. Liste órgão, fornecedor, valor quando publicado, término da vigência e link do ato. Diferencie informações confirmadas de hipóteses sobre futuras contratações.`}
];
const tabs=[...document.querySelectorAll(".tab")],input=document.querySelector("#sector"),promptText=document.querySelector("#prompt-text"),label=document.querySelector("#input-label"),status=document.querySelector("#copy-status"),panel=document.querySelector("#prompt-panel");
let active=0;
function updatePrompt(){const v=input.value.trim()|| (active===1?"[nome da empresa ou CNPJ]":"[seu segmento]");promptText.textContent=templates[active].prompt(v);status.textContent=active===1?"Use a razão social ou o CNPJ.":"Personalize a pergunta com o seu segmento.";}
function selectTab(idx, focus=false){active=idx;const data=templates[idx];tabs.forEach((t,i)=>{t.classList.toggle("active",i===idx);t.setAttribute("aria-selected",String(i===idx));t.tabIndex=i===idx?0:-1;});panel.setAttribute("aria-labelledby",tabs[idx].id);label.textContent=data.label;input.placeholder=data.placeholder;input.value=data.value;updatePrompt();if(focus)tabs[idx].focus();}
tabs.forEach((t,i)=>{t.addEventListener("click",()=>selectTab(i));t.addEventListener("keydown",e=>{let index=i;if(e.key==="ArrowDown"||e.key==="ArrowRight")index=(i+1)%tabs.length;else if(e.key==="ArrowUp"||e.key==="ArrowLeft")index=(i+tabs.length-1)%tabs.length;else if(e.key==="Home")index=0;else if(e.key==="End")index=tabs.length-1;else return;e.preventDefault();selectTab(index,true);});});
input.addEventListener("input",updatePrompt);
document.querySelectorAll("[data-demo]").forEach(button=>button.addEventListener("click",()=>{selectTab(Number(button.dataset.demo));document.querySelector("#demonstracao").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});input.focus({preventScroll:true});}));
document.querySelector("#copy").addEventListener("click",async()=>{if(!input.value.trim()){status.textContent="Preencha o campo acima para copiar a busca.";input.focus();return;}try{await navigator.clipboard.writeText(promptText.textContent);track("radar_copia","demo");status.textContent="Pergunta copiada. Abra o Radar e cole no ChatGPT.";}catch{track("radar_copia_manual","demo");const r=document.createRange();r.selectNodeContents(promptText);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);status.textContent="Pergunta selecionada. Copie o texto e abra o Radar.";}});updatePrompt();

const market=document.body.dataset.market;
const incoming=new URLSearchParams(location.search);
const nowBR=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
document.querySelectorAll('[data-date]').forEach(el=>{
  if(el.dataset.date<nowBR)el.textContent='Data original passada';
});
const allowed=(key,values,fallback)=>values.includes(incoming.get(key))?incoming.get(key):fallback;
const source=allowed('utm_source',['prospeccao','linkedin','instagram','whatsapp','indicacao'],'radar_oportunidades');
const medium=allowed('utm_medium',['email','social','referral'],'referral');
const variant=allowed('v',['a','b'],'padrao');
const campaign=allowed('utm_campaign',['fornecedores','piloto_dez26','conteudo_dez26'],'fornecedores');
for(const a of document.querySelectorAll('[data-plan],.markets a,.brand')){
  const dest=new URL(a.href);
  dest.searchParams.set('utm_source',source);
  dest.searchParams.set('utm_medium',medium);
  dest.searchParams.set('utm_campaign',campaign);
  if(a.dataset.plan)dest.searchParams.set('utm_content',[market,variant,a.dataset.plan].join('_'));
  else if(variant!=='padrao')dest.searchParams.set('v',variant);
  a.href=dest.toString();
}
// Mesmo fluxo das páginas de planos e pagamento. Não enviar texto digitado,
// identificadores de visitantes da campanha ou parâmetros livres da URL.
const gaId = 'G-HJZT9F0850';
const measure = location.hostname === 'radar-oportunidades.bardconnect.com.br'
  && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl;
function gtag(){ window.dataLayer.push(arguments); }
if (measure) {
  const page = new URL(document.querySelector('link[rel=canonical]').href);
  if (source !== 'radar_oportunidades') {
    page.searchParams.set('utm_source',source);
    page.searchParams.set('utm_medium',medium);
    page.searchParams.set('utm_campaign',campaign);
    page.searchParams.set('utm_content',market+'_'+variant);
  }
  window.dataLayer = window.dataLayer || [];
  gtag('js', new Date());
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  gtag('config',gaId,{
    page_location: page.href,
    page_referrer: document.referrer ? new URL(document.referrer).origin : '',
    allow_google_signals:false, allow_ad_personalization_signals:false
  });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id='+gaId;
  document.head.appendChild(tag);
}
function track(name, position) {
  if(!measure) return;
  gtag('event',name,{
    segmento:market, versao:variant, posicao:position,
    pesquisa:['compradores','concorrentes','vigencias'][active],
    transport_type:'beacon'
  });
}
for(const el of document.querySelectorAll('[data-plan]')){
  el.addEventListener('click',()=>track('radar_planos', el.dataset.plan));
}
for(const el of document.querySelectorAll('a[href^="https://chatgpt.com/plugins/"]')){
  el.addEventListener('click',()=>track('radar_plugin',el.dataset.cta || 'fim'));
}
for(const el of document.querySelectorAll('[data-demo],.tab')){
  el.addEventListener('click',()=>track('radar_demo',el.dataset.demo!==undefined?'casos':'aba'));
}
for(const el of document.querySelectorAll('.source-link')){
  el.addEventListener('click',()=>track('radar_fonte',el.hostname==='pesquisa.in.gov.br'||el.hostname==='www.in.gov.br'?'dou':'portal'));
}
