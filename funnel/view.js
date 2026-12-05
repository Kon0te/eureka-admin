'use strict';
const el = id => document.getElementById(id);
const make = (tag, text, cls) => { const n=document.createElement(tag); if(text!=null)n.textContent=text; if(cls)n.className=cls; return n; };
const count = n => Number.isInteger(n) && n>=0;
const pct = n => (100*n).toLocaleString('fr-FR',{maximumFractionDigits:1})+' %';
function box(title){const s=make('section');s.append(make('h2',title));return s;}
function row(parent,label,num,den,note,target){
 const valid=count(num)&&count(den)&&num<=den;
 const r=make('div',null,'row'), top=make('div',null,'top');
 top.append(make('h3',label),make('span',valid?num+' / '+den+(den?' · '+pct(num/den):' · taux indisponible'):'Indisponible','number'));r.append(top);
 if(valid&&den){const bar=make('progress');bar.max=den;bar.value=num;bar.setAttribute('aria-label',label);bar.setAttribute('aria-valuetext',num+' sur '+den);r.append(bar);}
 let status='';
 if(valid&&den&&target!=null){status=den<20?'Effectif inférieur à 20 · comparaison suspendue':num/den>=target?'Objectif interne atteint':'Sous l’objectif interne';r.className+=' '+(den<20?'neutral':num/den>=target?'good':'attention');}
 r.append(make('p',[note,status].filter(Boolean).join(' · '),'meta'));parent.append(r);
}
function journeyGraphic(d) {
  const figure = make('figure', null, 'journey');
  const totals = d.onboarding_funnel?.totals || {};
  const activity = d.activation_24h || {};
  const premium = d.premium_funnel || {};
  const verified = premium.verified_payment_linkage || {};
  const opening = d.new_first_launch_observed;
  figure.append(make('h2','De l’ouverture à la première activité'));
  figure.append(make('figcaption','Largeur = part observée dans la population indiquée sur chaque ligne.'));
  function band(parent, label, value, base, denominator, color, initial = false) {
    const item = make('div',null,'band');
    const valid = count(value) && count(base) && base > 0 && value <= base;
    const lane = make('div',null,'lane');
    if (valid) {
      const fill = make('i');
      fill.style.width = (100 * value / base) + '%';
      fill.style.backgroundColor = color;
      lane.append(fill);
    }
    lane.setAttribute('aria-hidden','true');
    const legend = make('div',null,'legend');
    legend.append(make('b',label),make('small',count(base)?denominator+' · '+base:denominator));
    const result = make('div',null,'ratio');
    result.append(make('b',initial && count(value)?String(value):valid?pct(value/base):'—'));
    if (!initial) result.append(make('small',valid?value+' sur '+base:base===0?'Aucune base éligible':'Indisponible'));
    item.append(legend,lane,result);parent.append(item);
  }
  band(figure,'Première ouverture',opening,opening,'Installations nouvelles','#90dcca',true);
  band(figure,'Accueil terminé',totals.completed,totals.observed,'Parcours d’accueil','#96c8f8');
  band(figure,'Activité dans les 24 h',activity.activated,activity.mature,'Installations matures','#ac9aee');
  const notices = make('div',null,'notices');
  if (count(totals.completed) && count(totals.observed) && totals.observed>0) {
    const assessed = totals.observed>=20;
    const low = assessed && totals.completed/totals.observed<.70;
    notices.append(make('span',assessed?(low?'↓ Accueil sous la cible de 70 %':'✓ Cible d’accueil de 70 % atteinte'):'Accueil · effectif inférieur à 20',low?'notice low':'notice'));
  }
  const stalled = (Array.isArray(d.onboarding_funnel?.steps)?d.onboarding_funnel.steps:[])
    .filter(x=>count(x.no_continuation_30m)&&x.no_continuation_30m>0)
    .sort((x,y)=>y.no_continuation_30m-x.no_continuation_30m)[0];
  if(stalled) {
    const labels={welcome:'Bienvenue',goal:'Objectif',benefits:'Bénéfices',evolution:'Progression',reminder:'Rappel'};
    notices.append(make('span','⚑ '+(labels[stalled.step_id]||stalled.step_id)+' · '+stalled.no_continuation_30m+' sans suite à 30 min','notice low'));
  }
  figure.append(notices);
  const branches=make('div',null,'branches');
  const returns=make('div',null,'branch'), sales=make('div',null,'branch sale');
  returns.append(make('h3','↳ Retour dans l’app'));
  const days=make('div',null,'days');
  for (const n of [1,7,30]) {
    const m=d.retention?.['d'+n]||{}, cell=make('div',null,'day');
    const eligible=count(m.eligible)&&m.eligible>0&&count(m.returned)&&m.returned<=m.eligible;
    cell.append(make('small','J'+n),make('b',eligible?pct(m.returned/m.eligible):'—'),make('small',eligible?m.returned+'/'+m.eligible:m.pending>0?'En attente':'Sans base'));
    days.append(cell);
  }
  returns.append(days);
  sales.append(make('h3','↳ Parcours Premium facultatif'));
  band(sales,'Paywall → checkout',premium.paywall_views_with_checkout,premium.paywall_views,'Vues distinctes','#efb988');
  sales.append(make('small',verified.status==='OBSERVED'?'Essais confirmés : '+(verified.trial_checkouts??'—')+' · Achats payés : '+(verified.paid_checkouts??'—'):'Essais et achats · liaison indisponible'));
  branches.append(returns,sales);figure.append(branches);return figure;
}


function render(d){
 const host=el('result');host.replaceChildren();el('dates').textContent='';
 if(!d||typeof d!=='object'||!['OBSERVED','NO_OBSERVATIONS'].includes(d.status)){
   const p=make('aside',d==='login'?'Connectez-vous au portail avec votre compte administrateur.':'Les agrégats sont indisponibles. Vérifiez la session ou actualisez la vue.');const a=make('a','Ouvrir le portail');a.href='/#/admin';p.append(make('br'),a);host.append(p);return;
 }
 const fmt=x=>new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'short'}).format(new Date(x));
 if(d.from&&d.to)el('dates').textContent=fmt(d.from)+' – '+fmt(d.to)+' · Europe/Paris'+(['year','all'].includes(el('period').value)?' · historique produit limité à 90 jours':'');
 const on=d.onboarding_funnel||{},t=on.totals||{},a=d.activation_24h||{},p=d.premium_funnel||{},v=p.verified_payment_linkage||{};
 const steps=Array.isArray(on.steps)?on.steps:[], stops=steps.filter(x=>count(x.no_continuation_30m)&&x.no_continuation_30m>0).sort((x,y)=>y.no_continuation_30m-x.no_continuation_30m);
 const names={welcome:'Bienvenue',goal:'Objectif',benefits:'Bénéfices',evolution:'Progression',reminder:'Rappel'};
 const step=x=>(names[x.step_id]||x.step_id)+' · v'+x.onboarding_version;
 const priority=make('aside');priority.append(make('h2','À examiner'));
 priority.append(make('p',stops.length?'Accueil · '+step(stops[0])+' concentre le plus de parcours sans suite depuis 30 min ('+stops[0].no_continuation_30m+').':'Accueil · aucun arrêt de 30 min localisable sur les étapes disponibles.'));
 const j=d.retention?.d7;
 if(count(j?.eligible))priority.append(make('p',j.eligible?'Retour à J7 · '+j.returned+' installations revenues sur '+j.eligible+' arrivées à maturité.':'Retour à J7 · aucune cohorte arrivée à maturité.'));
 host.append(journeyGraphic(d),priority);
 const s=box('Accueil et première activité');s.append(make('p',(count(d.new_first_launch_observed)?d.new_first_launch_observed:'—')+' premières ouvertures locales observées. Une réinstallation peut ouvrir un nouveau parcours.'));
 row(s,'Onboarding terminé',t.completed,t.observed,'Par installation et version d’accueil · objectif interne 70 %'+(count(t.no_continuation_30m)?' · '+t.no_continuation_30m+' sans suite depuis 30 min':''),.70);
 if(steps.length){const details=make('details');details.append(make('summary','Voir les étapes de l’accueil'));for(const x of [...steps].sort((x,y)=>String(x.onboarding_version).localeCompare(String(y.onboarding_version))||x.step_index-y.step_index)){row(details,step(x),x.continued,x.reached,'Ont continué parmi les parcours ayant atteint cette étape · '+(x.no_continuation_30m??'—')+' sans suite depuis 30 min');}s.append(details);}
 row(s,'Première activité dans les 24 h',a.activated,a.mature,'Installations observées pendant 24 h · '+(a.pending??'—')+' en attente');
 s.append(make('p','Moment, quiz et découverte sont des chemins alternatifs. Une installation peut emprunter plusieurs chemins.','meta'));host.append(s);
 const r=box('Rétention par installation');for(const n of [1,7,30]){const m=d.retention?.['d'+n]||{};row(r,'Retour à J'+n,m.returned,m.eligible,(count(m.eligible)&&count(m.returned)?(m.eligible-m.returned)+' sans retour ce jour · ':'')+(m.pending??'—')+' en attente');}
 r.append(make('p','Retour le jour calendaire exact à Paris. Seules les journées entièrement écoulées entrent au dénominateur. Une connexion ou un changement de compte conserve la même installation.','meta'));host.append(r);
 const c=box('Branche Premium');row(c,'Vue du paywall suivie d’un checkout',p.paywall_views_with_checkout,p.paywall_views,'Vues distinctes reliées à un début de checkout dans la période'+(count(p.paywall_views)&&count(p.paywall_views_with_checkout)?' · '+(p.paywall_views-p.paywall_views_with_checkout)+' vues sans checkout relié':''));
 const premium=p.premium||{};row(c,'Checkout annulé',premium.client_cancelled,premium.checkouts,'Opérations Premium observées côté client');
 c.append(make('p',v.status==='OBSERVED'?'Transactions reliées · '+(v.trial_checkouts??'—')+' essais et '+(v.paid_checkouts??'—')+' achats payants.':'Achats et essais vérifiés · liaison aux transactions indisponible.'));host.append(c);
}
let reader,sequence=0;
async function refresh(){const token=++sequence;el('dates').textContent='';el('result').textContent='Chargement des agrégats…';if(!reader)return;try{const d=await reader(el('period').value);if(token===sequence)render(d);}catch{if(token===sequence)render(null);}}
window.setFunnelReader=fn=>{reader=fn;refresh();};
const period=el('period');const initial=new URL(location.href).searchParams.get('period');if([...period.options].some(o=>o.value===initial))period.value=initial;
period.onchange=()=>{const u=new URL(location.href);u.searchParams.set('period',period.value);history.replaceState(null,'',u);refresh();};el('refresh').onclick=refresh;
setInterval(()=>{if(!document.hidden&&reader)refresh();},900000);
setTimeout(()=>{if(!reader)render(null);},30000);
