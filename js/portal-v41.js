/* Configuração compartilhada de navegação e contatos */
(()=>{'use strict';
const pages=[["index.html", "Início"], ["slides.html", "Slides"], ["simulados.html", "Simulados"], ["materiais.html", "Materiais gratuitos"], ["livros.html", "Publicações"], ["cursos.html", "Cursos"], ["sobre.html", "Sobre"], ["contato.html", "Contato"]];
const contacts=[["WhatsApp", "https://wa.me/5593991749657", "chat"], ["Telegram", "https://t.me/+5593991749657", "send"], ["Comunidade", "https://t.me/delimaroficial", "users"], ["Instagram", "https://instagram.com/professordelimar", "instagram"], ["YouTube", "https://youtube.com/@professordelimar", "youtube"], ["GitHub", "https://github.com/professordelimar", "github"]];
const icons={"chat": "<svg aria-hidden=\"true\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 11.5a8 8 0 0 1-8 8 9 9 0 0 1-3.5-.8L4 20l1.3-4.3A8 8 0 1 1 20 11.5Z\"/></svg>", "send": "<svg aria-hidden=\"true\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m22 2-7 20-4-9-9-4 20-7Z\"/><path d=\"m22 2-11 11\"/></svg>", "users": "<svg aria-hidden=\"true\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a4 4 0 0 1 3 4v2\"/></svg>", "instagram": "<svg aria-hidden=\"true\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M17.5 6.5h.01\"/></svg>", "youtube": "<svg aria-hidden=\"true\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"4\"/><path d=\"m10 9 5 3-5 3Z\"/></svg>", "github": "<svg aria-hidden=\"true\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 6 3 12l5 6m8-12 5 6-5 6m-3-14-2 16\"/></svg>"};
const header=document.querySelector('.portal-header');
if(header){const nav=header.querySelector('#nav');if(nav){const prefix=header.dataset.prefix||'';const active=header.dataset.active;nav.replaceChildren(...pages.map(([path,label])=>{const a=document.createElement('a');a.href=prefix+path;a.textContent=label;if(path===active)a.setAttribute('aria-current','page');return a;}));}}
const social=document.querySelector('.portal-footer .portal-social');
if(social){social.replaceChildren(...contacts.map(([label,url,key])=>{const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.innerHTML=icons[key]||'';const span=document.createElement('span');span.textContent=label;a.append(span);return a;}));}
})();

/* V4.1: controle único do menu móvel; mantém os demais scripts intactos. */
(()=>{'use strict';
 const header=document.querySelector('.portal-header');
 const button=header?.querySelector('.menu'), nav=header?.querySelector('#nav');
 if(!button||!nav)return;
 const mobile=window.matchMedia('(max-width: 950px)');
 function setOpen(open){nav.classList.toggle('open',open);button.setAttribute('aria-expanded',String(open));}
 function close(){setOpen(false);}
 // Captura o clique antes dos manipuladores legados para evitar dupla alternância.
 button.addEventListener('click',event=>{if(!mobile.matches)return;event.stopImmediatePropagation();setOpen(!nav.classList.contains('open'));},true);
 nav.addEventListener('click',event=>{if(mobile.matches&&event.target.closest('a'))close();});
 document.addEventListener('click',event=>{if(mobile.matches&&!header.contains(event.target))close();});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&mobile.matches&&nav.classList.contains('open')){close();button.focus();}});
 if(mobile.addEventListener)mobile.addEventListener('change',close);else if(mobile.addListener)mobile.addListener(close);
 close();
})();
