'use strict';
const menu=document.querySelector('.menu'),nav=document.querySelector('#nav');
menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
const catalog=document.querySelector('[data-catalog]');
if(catalog){
 const type=catalog.dataset.catalog, items=(window.DELIMAR?.[type]||[]).filter(x=>x&&x.titulo), search=document.querySelector('#busca'), category=document.querySelector('#categoria'), results=document.querySelector('#resultados'),total=document.querySelector('#total');
 const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;};
 const safePath=v=>typeof v==='string'&&/^conteudos\/[\w./%() -]+$/i.test(v)&&!v.split('/').includes('..')&&!/%2e/i.test(v);
 const external=v=>{try{return new URL(v).protocol==='https:';}catch{return false;}};
 const link=(label,url,cls,download=false)=>{const a=el('a',label,'btn '+cls);a.href=url;if(download)a.download='';else{a.target='_blank';a.rel='noopener noreferrer';}return a;};
 const categories=[...new Set([...(type==='simulados'?['1º ano','2º ano','3º ano']:[]),...items.map(x=>x.categoria).filter(Boolean)])];
 categories.forEach(c=>{const o=el('option',c);o.value=c;category.append(o);});
 const dialog=document.querySelector('#galeria'), photo=document.querySelector('#galeria-img'),counter=document.querySelector('#contador'),prev=document.querySelector('#anterior'),next=document.querySelector('#proximo');let images=[],idx=0;
 function show(){photo.src=images[idx];photo.alt='Página demonstrativa '+(idx+1);counter.textContent=`${idx+1} / ${images.length}`;prev.disabled=idx===0;next.disabled=idx===images.length-1;}
 prev.onclick=()=>{if(idx>0){idx--;show();}};next.onclick=()=>{if(idx<images.length-1){idx++;show();}};document.querySelector('#fechar').onclick=()=>dialog.close();dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')prev.click();if(e.key==='ArrowRight')next.click();});
 function render(){const q=norm(search.value),cat=category.value;const filtered=items.filter(x=>(!cat||x.categoria===cat)&&norm([x.titulo,x.assunto,x.descricao,x.categoria].join(' ')).includes(q));results.replaceChildren();total.textContent=`${filtered.length} ${filtered.length===1?'item disponível':'itens disponíveis'}`;
 if(!filtered.length){const box=el('div',undefined,'empty');box.append(el('h2',items.length?'Nenhum resultado encontrado':'Acervo em preparação'),el('p',items.length?'Experimente outro termo ou categoria.':'Os materiais serão disponibilizados aqui após a organização do acervo.'));results.append(box);return;}
 filtered.forEach(x=>{const card=el('article',undefined,'entry');if(safePath(x.capa)){const img=el('img',undefined,'cover');img.src=x.capa;img.alt='Capa de '+x.titulo;img.loading='lazy';card.append(img);}if(x.categoria)card.append(el('span',x.categoria,'chip'));card.append(el('h2',x.titulo));if(x.assunto)card.append(el('p',x.assunto));if(x.descricao)card.append(el('p',x.descricao));if(Number.isInteger(x.questoes))card.append(el('p',`${x.questoes} questões`));const actions=el('div',undefined,'actions');if(safePath(x.arquivo)){actions.append(link(type==='simulados'?'Iniciar simulado ↗':'Abrir PDF ↗',x.arquivo,'primary'));if(type==='slides'||type==='materiais')actions.append(link('↓ Baixar PDF',x.arquivo,'secondary',true));}if(type==='livros'){const samples=[...new Set([x.capa,...(Array.isArray(x.amostras)?x.amostras:[])].filter(safePath))];if(samples.length){const b=el('button','Ver amostras','btn primary');b.onclick=()=>{images=samples;idx=0;document.querySelector('#galeria-titulo').textContent=x.titulo;show();dialog.showModal();};actions.append(b);}if(external(x.link))actions.append(link('🛒 Adquirir na plataforma ↗',x.link,'purchase'));}if(type==='cursos'&&external(x.link))actions.append(link('Informações e inscrição ↗',x.link,'secondary'));card.append(actions);results.append(card);});}
 search.addEventListener('input',render);category.addEventListener('change',render);render();
}
