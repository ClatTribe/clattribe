/* eslint-disable */
const CSS = `:host{all:initial}.bkr{--room:#F6F6F6;--desk:#D9CFBC;--desk2:#C9BDA6;--page:#FFFDF7;--page2:#F3EDDF;--ink:#231E16;--soft:#625A4D;--rule:rgba(60,45,20,.16);--gold:#96600A;--fill:#F6EFE0;--ok:#177A4B;--okf:#DDF2E5;--no:#BE2C2C;--nof:#FAE2E0;--bar:#FFFDF7;--wood:#B98A55;--wood2:#8F6538;position:fixed;inset:0;z-index:60;color:var(--ink);font:16px/1.55 Inter,-apple-system,sans-serif;background:var(--desk);color-scheme:light;-webkit-text-size-adjust:100%}.bkr.dark{color-scheme:dark;--room:#100F0D;--desk:#0C0B0A;--desk2:#060605;--page:#23201B;--page2:#1A1814;--ink:#EFE8DA;--soft:#B1A794;--rule:rgba(255,240,210,.16);--gold:#FFBE4A;--fill:#2E2A23;--ok:#4CD08B;--okf:rgba(52,199,122,.16);--no:#FF7D75;--nof:rgba(255,105,97,.16);--bar:#1A1814;--wood:#6B4A28;--wood2:#3E2A15}
*{box-sizing:border-box;min-width:0}
button,select,input{font:inherit;color:inherit}button{cursor:pointer}
:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.wait{min-height:60vh;display:grid;place-items:center;text-align:center;color:var(--soft)}

.cv{display:block;position:relative;container-type:inline-size;aspect-ratio:5/7;color:#fff;border-radius:2px 4px 4px 2px;background:var(--c);box-shadow:1px 0 0 #fffdf5,2px 1px 0 #e5dcc7,3px 1px 0 #fffdf5,4px 2px 0 #dfd5bf,5px 2px 0 #fffdf5,6px 3px 0 #cfc4ab,10px 6px 14px rgba(40,25,5,.32)}
.cv::before{content:"";position:absolute;inset:0;border-radius:inherit;z-index:2;background:linear-gradient(90deg,rgba(0,0,0,.28),rgba(255,255,255,.14) 2.2%,rgba(0,0,0,.02) 4%,rgba(0,0,0,.26) 6%,rgba(255,255,255,.1) 7.4%,transparent 11%)}
.cv .art{position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;object-fit:cover}

/* the open book */
.rd{position:fixed;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;background:radial-gradient(ellipse at 50% 35%,var(--desk),var(--desk2));-webkit-user-select:none;user-select:none;touch-action:pan-y}
.top,.bot{background:var(--bar);display:flex;align-items:center;gap:6px;padding:0 10px;min-height:50px}
.top b{flex:1;text-align:center;font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tb{border:0;background:none;min-width:44px;min-height:44px;border-radius:10px;font-size:14.5px;font-weight:600;color:var(--gold);padding:0 8px;white-space:nowrap}
.tb svg{width:22px;height:22px;display:block;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.stage{position:relative;overflow:hidden}
.book{position:absolute;perspective:2600px}
.tabs{position:absolute;left:0;right:0;bottom:100%;display:flex;gap:4px;padding:0 14px;overflow-x:auto;scrollbar-width:none;height:38px;align-items:flex-end}
.tabs button{flex:none;border:0;border-radius:9px 9px 0 0;height:32px;padding:0 13px;background:var(--page2);color:var(--soft);font-size:13.5px;font-weight:600;box-shadow:inset 0 -5px 6px -4px rgba(60,40,10,.25)}
.tabs button.on{height:38px;background:var(--page);color:var(--ink);box-shadow:none}
.paper{position:absolute;inset:0;background:var(--page);border-radius:3px 6px 6px 3px;overflow:hidden}
.under{position:absolute;inset:0;border-radius:4px 7px 7px 4px;box-shadow:2px 2px 0 var(--page2),4px 4px 0 var(--page),6px 6px 0 var(--page2),8px 10px 26px rgba(40,25,5,.38)}
.two .under{box-shadow:3px 3px 0 var(--page2),6px 5px 0 var(--page),-3px 3px 0 var(--page2),-6px 5px 0 var(--page),0 14px 34px rgba(40,25,5,.4)}
.two .paper::after,.fc.two .paper::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,transparent 41%,rgba(70,50,20,.07) 47%,rgba(50,32,10,.26) 49.9%,rgba(50,32,10,.3) 50%,rgba(50,32,10,.2) 50.3%,rgba(70,50,20,.05) 54%,transparent 59%)}
.one .paper::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(50,32,10,.17),transparent 5%)}
.hd,.ft{position:absolute;font-size:13px;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:"Source Serif 4",Poppins,Arial,sans-serif}
.ft{text-align:center}
.win{position:absolute;overflow:hidden}
.flow{height:100%;column-fill:auto;font:var(--fs,17px)/1.55 "Source Serif 4",Poppins,Arial,sans-serif}
.flow p{margin:0 0 .7em;orphans:2;widows:2}
.flow h2{font-size:1.1em;line-height:1.35;margin:1.2em 0 .45em;color:var(--gold);font-weight:700}.flow h3{font-size:1em;margin:1em 0 .35em;font-weight:700;line-height:1.4}
.flow h2,.flow h3,.tier,.open{break-after:avoid;break-inside:avoid}
.open{padding:.4em 0 1.3em;border-bottom:1px solid var(--rule);margin-bottom:1.1em}.open span{color:var(--gold);font-weight:600}.open h1{font:600 1.95em/1.14 Fraunces,Poppins,Arial,sans-serif;letter-spacing:-.02em;margin:.12em 0 0}.open p{margin:.45em 0 0;color:var(--soft)}
.c{text-align:center}.i{padding-left:1.1em}.li{display:flex;gap:.6em;margin:0 0 .55em}.li>i{font-style:normal;font-weight:700;color:var(--gold);flex:none}
.flow sup,.flow sub{font-size:.7em;line-height:0}
.tw{margin:.5em 0 1em}.tw table{border-collapse:collapse;font-size:.9em;line-height:1.4;max-width:100%}.tw td{border:1px solid var(--rule);padding:.36em .6em;vertical-align:top}.tw tr{break-inside:avoid}.tw .hd2 td{font-weight:700;background:var(--fill)}.tw.n td{border:0;padding:.15em .9em .15em 0}
.tw.keep{break-inside:avoid}.tw.wide{overflow-x:auto;break-inside:avoid}.tw.wide table{font-size:.76em;max-width:none}
.ent{break-inside:avoid;padding:.42em 0;font-size:.95em;line-height:1.45;border-bottom:1px solid var(--rule)}.ent b{font-weight:700}.ent div{margin-top:.18em}.ent div span{color:var(--gold);font-weight:600;font-size:.86em;margin-right:.35em}
.pic{display:block;max-width:100%;max-height:calc(var(--ph)*.6);margin:.5em auto .8em;background:#fff;border-radius:4px;cursor:zoom-in;break-inside:avoid}.capn{text-align:center;color:var(--soft);font-size:.88em}
.dir{border-left:3px solid var(--gold);padding:.1em 0 .1em .8em;margin:1em 0}
.tier{font-weight:700;color:var(--gold);font-size:1.12em;margin:1em 0 .5em}
.q{margin:0 0 1.35em}.qb{break-inside:avoid}.qs{display:flex;gap:.5em}.qs>b{color:var(--gold);flex:none}.qs>div{overflow-wrap:anywhere}
.o{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;text-align:left;border:0;border-bottom:1px solid var(--rule);background:none;padding:5px 6px;font:inherit;line-height:1.4;border-radius:4px}
.o:not(:disabled):hover{background:var(--fill)}.o u{text-decoration:none;color:var(--soft);flex:none}.o span{flex:1;overflow-wrap:anywhere}.o:disabled{cursor:default;color:inherit;opacity:1}
.o.ok{background:var(--okf)}.o.no{background:var(--nof)}.o svg{flex:none;width:30px;height:26px;fill:none;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}.o.ok svg{stroke:var(--ok)}.o.no svg{stroke:var(--no)}
.new svg path{stroke-dasharray:60;animation:pen .38s ease-out both}@keyframes pen{from{stroke-dashoffset:60}to{stroke-dashoffset:0}}
.os.sh{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.os.five{grid-template-columns:repeat(5,1fr)}.sh .o{justify-content:center;padding:4px;gap:4px}
.f{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;font:600 14px/1.3 Inter,sans-serif}.f button{border:0;background:none;color:var(--gold);min-height:42px;padding:0;font-weight:600;text-decoration:underline;text-underline-offset:4px}.f .ag{color:var(--soft)}
.sol{border-left:3px solid var(--ok);padding:.1em 0 .1em .8em;margin:.1em 0 .4em}.sol>b{break-after:avoid;color:var(--ok);display:block;margin-bottom:.25em}.sol p{margin:0 0 .4em}.sol>b+p{break-before:avoid}
.toc{display:flex;align-items:baseline;gap:8px;width:100%;border:0;background:none;padding:0;min-height:44px;align-items:center;text-align:left;font:inherit;line-height:1.3;break-inside:avoid;border-radius:4px}.toc:hover{background:var(--fill)}.toc em{flex:none}.two .toc{min-height:36px}.toc i{font-style:normal;flex:none;width:1.7em;color:var(--gold);font-weight:700}.toc s{flex:1;border-bottom:2px dotted var(--rule);min-width:14px;height:.5em}.toc em{font-style:normal;color:var(--soft);font-size:.86em}
.title{height:var(--ph);break-after:column;display:grid;place-content:center;justify-items:center;text-align:center;gap:14px}.title h1{font:600 2.4em/1.1 Fraunces,Poppins,Arial,sans-serif;letter-spacing:-.02em;margin:0;max-width:11em}.title p{margin:0;color:var(--soft)}.title .cv{width:min(170px,46%)}
.paper{touch-action:pinch-zoom}.tw.wide{touch-action:pan-x pinch-zoom}
.lyr{position:absolute;top:0;left:0;pointer-events:none;transform-origin:0 0;will-change:transform,clip-path;overflow:hidden;background:var(--page)}.lyr>i{position:absolute;inset:0;display:block}
.lyr.bare{background:none}.lyr.sr::after,.lyr.sl::after{content:"";position:absolute;inset:0}.lyr.sr::after{background:linear-gradient(90deg,rgba(50,32,10,.3),rgba(50,32,10,.16) .8%,rgba(70,50,20,.05) 8%,transparent 18%)}.lyr.sl::after{background:linear-gradient(270deg,rgba(50,32,10,.3),rgba(50,32,10,.18) .8%,rgba(70,50,20,.07) 6%,transparent 18%)}.one .lyr.sr::after{background:linear-gradient(90deg,rgba(50,32,10,.17),transparent 5%)}
.lyr.blank{background:var(--page2)}
.bot{justify-content:space-between;padding-bottom:env(safe-area-inset-bottom)}.mid{display:flex;align-items:center;gap:6px 14px;font-size:14px;color:var(--soft);justify-content:center;flex:1;line-height:1.25}.pp{display:flex;gap:2px 14px;text-align:center}#score:empty{display:none}#score{color:var(--ink);font-weight:600}
.mid select{height:40px;border-radius:9px;border:1px solid var(--rule);background:var(--page);font-size:16px;padding:0 6px;color:var(--ink)}.mid input{width:170px;accent-color:var(--gold)}
.nav{border:0;border-radius:10px;min-width:48px;min-height:44px;background:var(--gold);color:var(--page);font-weight:700;padding:0 14px}.nav:disabled{opacity:.3;cursor:default}
.cx{position:fixed;inset:0;z-index:45;background:rgba(20,14,4,.5);display:grid;place-items:center;padding:14px}.cx>div{background:var(--page);border-radius:6px;width:min(720px,100%);max-height:100%;overflow:auto;padding:0 20px 20px;--ph:900px;--fs:17px}.cx header{position:sticky;top:0;background:var(--page);display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--rule);margin-bottom:14px;font-weight:600;min-height:52px}.cx .flow{height:auto}
.z{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.86);overflow:auto;display:grid;place-items:center;padding:10px;border:0}.z img{background:#fff;width:min(1100px,220vw);max-width:none}
.fly{position:fixed;z-index:40;transform-origin:left center;pointer-events:none;backface-visibility:hidden;-webkit-backface-visibility:hidden}.fly .cv{width:100%;height:100%;aspect-ratio:auto}
@media(max-width:699px){.mid input{display:none}.pp{flex-direction:column;font-size:13.5px}.mid select{max-width:128px}.top b{font-size:14px}.nm{display:none}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}

.rd{position:absolute}.wm{position:absolute;inset:0;z-index:70;pointer-events:none;overflow:hidden;opacity:.09;font-weight:500;display:flex;flex-wrap:wrap;align-content:space-around;justify-content:space-around;font-size:15px;color:var(--ink)}.wm span{transform:rotate(-24deg);padding:46px 18px;white-space:nowrap}
.bkr,.bkr *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.bkr img{-webkit-user-drag:none}
.wait2{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;text-align:center;padding:24px;background:radial-gradient(ellipse at 50% 35%,var(--desk),var(--desk2));z-index:20}.wait2 .cv{width:min(230px,52vw)}.wait2 p{margin:0;max-width:34ch;font-size:16px}.wait2 .nav{padding:0 22px}
.rd.ld .stage{opacity:.55;transition:opacity .2s .15s}
`;
export function mountBook(host, opts) {
const root=host.shadowRoot||host.attachShadow({mode:"open"}),ac=new AbortController(),signal=ac.signal;let dead=false;
const KEY="bk:"+String(opts.email||"").split("").reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7).toString(36)+":";
root.innerHTML=`<style>${CSS}</style><div class="bkr"><div id="app"></div><div id="over"></div></div>`;
/* the student's own e-mail lies over every page, passage and picture, so a shared photo shows whose it is */
const wm=document.createElement("div");wm.className="wm";wm.setAttribute("aria-hidden","true");for(let i=0;i<28;i++){const s=document.createElement("span");s.textContent=opts.email||"CLATutor";wm.append(s)}root.querySelector(".bkr").append(wm);
const shell=root.querySelector(".bkr"),theme=()=>shell.classList.toggle("dark",document.documentElement.getAttribute("data-theme")==="dark");theme();
const mo=new MutationObserver(theme);mo.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
const ON=(t,k,f,o)=>t.addEventListener(k,f,o===true?{capture:true,signal}:{...(o||{}),signal});
/* the reading fonts, once for the whole portal */
const ready=(async()=>{try{const u="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400&display=swap";let l=document.querySelector("link[data-bk]");if(!l){l=document.createElement("link");l.rel="stylesheet";l.href=u;l.dataset.bk="1";const p=new Promise(r=>{l.onload=l.onerror=r});document.head.append(l);await Promise.race([p,new Promise(r=>setTimeout(r,2500))])}
await Promise.race([Promise.all(["400","600","700","italic 400"].map(w=>document.fonts.load(w+' 17px "Source Serif 4"',"Aa1√−")).concat(document.fonts.load("600 30px Fraunces"))),new Promise(r=>setTimeout(r,2500))])}catch(e){}})();
const full=b=>b.title;
const cover=b=>`<span class="cv"><img class="art" src="${b.cover}" alt="" draggable="false"></span>`;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function mark(text){let out="",b=false,i=false;const t=String(text==null?"":text);for(let n=0;n<t.length;n++){if((t[n]==="^"||t[n]==="_")&&t[n+1]==="{"){const e=t.indexOf("}",n),g=t[n]==="^"?"sup":"sub";if(e>0){out+=`<${g}>${esc(t.slice(n+2,e))}</${g}>`;n=e;continue}}if(t[n]==="*"&&t[n+1]==="*"){out+=b?"</b>":"<b>";b=!b;n++;continue}if(t[n]==="*"){out+=i?"</i>":"<i>";i=!i;continue}if(t[n]==="~"&&t[n+1]==="~"){n++;continue}out+=t[n]==="\n"?"<br>":esc(t[n])}return out+(i?"</i>":"")+(b?"</b>":"")}
const lettersOf=x=>x.o&&x.o.length?x.o.map((_,n)=>n):/\(e\)/.test(x.s)?[0,1,2,3,4]:[0,1,2,3];
const rightOf=x=>{if(Number.isInteger(x.k))return x.k;const m=/^\(?([a-e])\)?/.exec(String(x.a||"").trim());return m?m[1].charCodeAt(0)-97:-1};
const $=(s,r=root)=>r.querySelector(s),still=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const over=$("#over"),app=$("#app");
const mem={get(k){try{return localStorage.getItem(KEY+k)}catch(e){return null}},set(k,v){try{localStorage.setItem(KEY+k,v)}catch(e){}}};
const js=(k,d)=>{try{return JSON.parse(mem.get(k))||d}catch(e){return d}};
const got={};let snd=mem.get("bk-sound")!=="off",big=Number(mem.get("bk-size"))||0,V=null,P={},open=new Set(),seq=0,where="start",busy=false,fresh="";
const FS=[17,19,21.5];

/* the passage or chart that a question belongs to */
const ctxOf=q=>{const b=parts(V.ch)[V.x].b,i=b.indexOf(q);let a=i;while(a>0&&b[a-1].q)a--;const c=[];for(let j=a-1;j>=0&&!b[j].q;j--){c.unshift(b[j]);if(b[j].h||b[j].h2)break}
 const im=c.some(z=>z.img),t=c.some(z=>z.t),tx=c.reduce((n,z)=>n+(z.p?z.p.length:0),0);const d=c.some(z=>z.dir&&z.dir.length>220&&/questions? \d+ to \d/i.test(z.dir));return im||t||d||tx>300?{c,n:tx>300?"passage":im?"chart":t?"table":"details"}:null};
/* page content */
const cell=c=>typeof c==="object"&&c?c.text||c.t||"":c;
function table(t){const rows=t.r.map(r=>r.map(c=>String(cell(c)))),hd=t.h!==0&&!t.n,n=rows[0].length,body=rows.slice(1);
 const longest=Math.max(...rows[0].map((_,j)=>body.reduce((a,r)=>a+(r[j]||"").length,0)/(body.length||1)));
 if(hd&&n>=3&&body.length>2&&longest>30){const num=rows[0][0]==="";return body.map(r=>{const lab=j=>mark(nice(rows[0][j])),dict=!num&&/^meaning|^what it/i.test(rows[0][1]||"");return `<div class="ent"><b>${mark(num?r[0]+". ":r[0])}</b> ${num||dict?mark(r[1]):""}${r.slice(num||dict?2:1).map((c,j)=>c?` <div><span>${lab(j+(num||dict?2:1))}</span>${mark(c)}</div>`:"").join("")}</div>`}).join("")}
 return `<div class="tw${t.n?" n":""}"><table><tbody>${rows.map((r,i)=>`<tr class="${hd&&i===0?"hd2":""}">${r.map((c,j)=>`<td style="${t.c?"text-align:center;":""}${t.b&&j===0?"font-weight:600":""}">${mark(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`}
const sol=(a,l)=>`<div class="sol"><b>Answer ${mark(a)}</b>${(l||[]).map(x=>`<p>${mark(x)}</p>`).join("")}</div>`;
const pic=(f,alt)=>`<img class="pic" src="${esc(f)}" alt="${alt}" draggable="false" data-zoom="${esc(f)}">`;
const PEN={ok:'<svg viewBox="0 0 34 28"><path d="M4 16C7 18 10 22 12 25C16 15 23 7 31 3"/></svg>',no:'<svg viewBox="0 0 34 28"><path d="M7 4C13 11 20 18 27 24M26 4C19 11 13 18 6 25"/></svg>'};
function question(x){const cx=V.x?ctxOf(x):null,r=rightOf(x),list=x.o&&x.o.length,ls=lettersOf(x),k=`${V.x}-${x.q}`,pk=P[k],done=pk!=null,op=open.has(k);
 return `<div class="q${fresh===k?" new":""}" id="q${x.q}" data-q="${x.q}"><div class="qb"><div class="qs"><b>${x.q}.</b><div>${mark(x.s)}</div></div>${x.img?pic(x.img,"Figures A to D for this question"):""}
 <div class="os${list?"":" sh"+(ls.length===5?" five":"")}">${ls.map(n=>{const c=done&&n===r?"ok":done&&n===pk?"no":"";return `<button type="button" class="o ${c}" data-pick="${n}"${done?" disabled":""}><u>(${"abcde"[n]})</u>${list?`<span>${mark(x.o[n])}</span>`:""}${c?PEN[c]:""}</button>`}).join("")}</div>
 <div class="f"><button type="button" data-sol aria-expanded="${op}">${op?"Hide solution":"Show solution"}</button>${done?`<span style="color:var(--${pk===r?"ok":"no"})">${pk===r?"Correct":`Not correct, the answer is (${"abcde"[r]})`}</span><button type="button" class="ag" data-again>Try again</button>`:""}${cx?`<button type="button" class="ag" data-ctx>See ${cx.n}</button>`:""}</div></div>${op?sol(x.a,x.l):""}</div>`}
const nice=t=>/^[A-Z][A-Z0-9 ,\u2019'-]*$/.test(t)&&t.length>3?t[0]+t.slice(1).toLowerCase():t;
function block(x){if(V.x>0){if(x.q)return question(x);if(x.h||(x.h2&&/^[A-Z ]+$/.test(x.h2)))return `<div class="tier">${esc(nice(x.h||x.h2))}</div>`}
 if(x.h)return`<h2>${mark(nice(x.h))}</h2>`;if(x.h2)return`<h3>${mark(x.h2)}</h3>`;if(x.dir)return`<div class="dir">${mark(x.dir)}</div>`;if(x.bullet)return`<div class="li"><i>•</i><div>${mark(x.bullet)}</div></div>`;if(x.num)return`<div class="li"><i>${mark(x.num)}</i><div>${mark(x.text)}</div></div>`;
 if(x.t)return table(x.t);if(x.img&&!x.q)return pic(x.img,"Chart or figure");if(x.cap)return`<p class="capn">${mark(x.cap)}</p>`;if(x.sol)return sol(x.a,x.l);
 if(x.q)return`<div class="q"><div class="qs"><b>${x.q}.</b><div>${mark(x.s)}</div></div>${(x.o||[]).map((o,n)=>`<div class="i">(${"abcde"[n]}) ${mark(o)}</div>`).join("")}</div>`;
 if(x.p)return`<p class="${x.c?"c":""}${x.i?" i":""}">${mark(x.p)}</p>`;return""}
const parts=ch=>[{t:"Theory",b:ch.theory},...ch.ex];
function content(){const b=V.b;
 if(!V.c){const pos=js("bk-pos",{})[b.id];return (V.two?`<div class="title">${cover(b)}<h1>${full(b)}</h1><p>CLATutor</p></div>`:"")+`<div class="open"><h1>Contents</h1>${pos?`<p>Your bookmark is in Chapter ${pos.c}. <button type="button" class="tb" style="padding:0" data-resume>Go to it</button></p>`:""}</div>`+V.all.map(z=>`<button type="button" class="toc" data-ch="${z.n}"><i>${z.n}</i><span>${esc(z.title)}</span><s></s>${pos&&pos.c===z.n?"<em>bookmark</em>":""}</button>`).join("")}
 const cur=parts(V.ch)[V.x];return `<div class="open"><span>Chapter ${V.c}</span><h1>${esc(V.ch.title)}</h1>${V.x?`<p>${esc(cur.t)}</p>`:""}</div>`+cur.b.map(block).join("")}

/* the pages: CSS columns, one column is one page */
function size(){const st=$(".stage"),w=st.clientWidth,h=st.clientHeight,two=w>=900&&h>=440,tab=V.c?38:0,gx=two?46:w>=600?34:9,top=tab+(two?16:8),bot=two?24:14;
 let W=Math.min(w-2*gx,two?1240:720),H=h-top-bot;if(two)W=Math.min(W,H*1.75);if(!two&&w>=600)W=Math.min(W,Math.max(430,H*.82));
 const pw=two?W/2:W,pad=two?Math.min(44,pw*.085):w<600?20:44;V.two=two;Object.assign(V,{W,H,pw,pad,cw:pw-2*pad,ph:H-46-38});
 const bk=$(".book");bk.className="book "+(two?"two":"one");bk.style.cssText=`left:${(w-W)/2}px;top:${top}px;width:${W}px;height:${H}px;--ph:${V.ph}px;--fs:${FS[big]-(w<600?.5:0)}px`}
const step=()=>V.two?2:1;
function lay(){const f=$(".book>.paper .flow");f.style.cssText=`width:${V.two?2*V.pw-2*V.pad:V.cw}px;columns:${V.cw}px auto;column-gap:${2*V.pad}px`;
 for(const t of f.querySelectorAll(".tw")){t.classList.remove("wide");const tb=t.firstElementChild;if(tb.rows.length<=9)t.classList.add("keep");if(tb.scrollWidth>V.cw+1||tb.offsetWidth>V.cw+1)t.classList.add("wide")}
 const n=Math.round((f.scrollWidth+2*V.pad)/V.pw);V.n=Math.max(1,n);V.last=V.two?Math.max(0,(Math.ceil(V.n/2)-1)*2):V.n-1}
function pageOf(el){const f=$(".book>.paper .flow"),r=el.getClientRects()[0]||el.getBoundingClientRect();return Math.max(0,Math.floor((r.left-f.getBoundingClientRect().left+2)/V.pw))}
/* the block a page begins with, so a bookmark finds the same words on any screen */
function spot(p){const k=$(".book>.paper .flow").children;let a=0,b=k.length-1;while(a<b){const m=(a+b+1)>>1;if(pageOf(k[m])<=p)a=m;else b=m-1}while(a>0&&pageOf(k[a-1])===p)a--;return{i:a,d:Math.max(0,p-pageOf(k[a]))}}
const clampP=p=>Math.max(0,Math.min(V.last,V.two?p-p%2:p));
function heads(i,p){const n=V.n,cur=V.c?parts(V.ch)[V.x].t:"Contents";return V.two?(i?[V.c?`${V.ch.title}, ${cur}`:"",p+2<=n?p+2:""]:[full(V.b),p+1]):[V.c?V.ch.title:full(V.b),p+1]}
function put(p){V.p=clampP(p);const pr=$(".book>.paper");pr.querySelector(".flow").style.transform=`translateX(${-V.p*V.pw}px)`;pr.querySelectorAll(".hd").forEach((h,i)=>{const t=heads(i,V.p);h.textContent=t[0];pr.querySelectorAll(".ft")[i].textContent=t[1]});chrome()}
function chrome(){const n=V.n,p=V.p;
 $("#pg").textContent=V.two&&p+2<=n?`Pages ${p+1} and ${p+2} of ${n}`:`Page ${p+1} of ${n}`;const s=$("#sl");s.max=V.last/step();s.value=p/step();s.hidden=V.last<2;
 $("#prev").disabled=!V.c&&p===0;$("#next").disabled=!!V.c&&p>=V.last&&V.x+1>=parts(V.ch).length&&V.c>=V.all.length;
 if(V.c){const pos=js("bk-pos",{});pos[V.b.id]={c:V.c,x:V.x,f:n>1?p/n:0,...spot(p),t:V.ch.title};mem.set("bk-pos",JSON.stringify(pos))}score()}
function score(){const el=$("#score");if(!V.c||!V.x){el.textContent="";return}const q=parts(V.ch)[V.x].b.filter(z=>z.q),d=q.filter(z=>P[`${V.x}-${z.q}`]!=null);el.textContent=d.length?`${d.filter(z=>P[`${V.x}-${z.q}`]===rightOf(z)).length} right of ${d.length}`:""}
/* one still page: only the blocks that stand on it are copied, so long chapters stay fast */
function still1(p,side){const d=document.createElement("div");d.className="lyr "+(side?"sr":V.two?"sl":"sr");d.style.width=V.pw+"px";d.style.height=V.H+"px";const h=heads(side,V.two?p-side:p);
 d.innerHTML=`<div class="hd" style="left:${V.pad}px;width:${V.cw}px;top:14px;text-align:${V.two?(side?"right":"left"):"center"}">${esc(h[0])}</div><div class="ft" style="left:${V.pad}px;width:${V.cw}px;bottom:9px">${h[1]}</div>`;
 if(p<V.n){const f=$(".book>.paper .flow"),k=f.children,F=f.getBoundingClientRect();let a=0,b=k.length-1;while(a<b){const m=(a+b+1)>>1;if(pageOf(k[m])<=p)a=m;else b=m-1}
  let i=a;while(i>0&&pageOf(k[i])===p)i--;const first=pageOf(k[i]),q=k[i].getClientRects()[0]||k[i].getBoundingClientRect(),w=document.createElement("div");w.className="win";w.style.cssText=`left:${V.pad}px;width:${V.cw}px;top:46px;height:${V.ph}px`;const c=document.createElement("div");c.className="flow";c.style.cssText=`width:${V.cw}px;columns:${V.cw}px auto;column-gap:${2*V.pad}px;transform:translateX(${-(p-first)*V.pw}px)`;
  const gap=q.top-F.top;if(gap>.5){const g=document.createElement("div");g.style.height=gap+"px";c.append(g)}
  for(let j=i;j<=a;j++){const n=k[j].cloneNode(true);if(j===i)n.style.marginTop="0";n.removeAttribute("id");for(const e of n.querySelectorAll("[id]"))e.removeAttribute("id");c.append(n)}w.append(c);d.append(w)}
 return d}
const clip=(P,M,n,s)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=((a[0]-M[0])*n[0]+(a[1]-M[1])*n[1])*s,db=((b[0]-M[0])*n[0]+(b[1]-M[1])*n[1])*s;if(da>=0)o.push(a);if(da*db<0){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o};
const poly=l=>l.length>2?`polygon(${l.map(p=>`${p[0].toFixed(2)}px ${p[1].toFixed(2)}px`).join()})`:"polygon(0 0,0 0,0 0)";
let T=null;
/* u runs from the spine to the outer edge, v from top to bottom; P is where the held corner is now */
function fold(P){const {pw,H}=V,{dir,two,cv}=T;let [u,v]=P;const lim=(sv,R)=>{const du=u,dv=v-sv,l=Math.hypot(du,dv);if(l>R){u=du/l*R;v=sv+dv/l*R}};lim(cv,pw);lim(H-cv,Math.hypot(pw,H));lim(cv,pw);
 let nx=pw-u,ny=cv-v,L=Math.hypot(nx,ny);if(L<1){nx=1;ny=0;L=1;u=pw-1;v=cv}nx/=L;ny/=L;const M=[(pw+u)/2,(cv+v)/2],n=[nx,ny],pg=[[0,0],[pw,0],[pw,H],[0,H]],off=clip(pg,M,n,1),stay=clip(pg,M,n,-1);
 const flat=two?dir>0:true,sx=X=>[flat?X[0]:pw-X[0],X[1]];/* page drawn right of the spine or left of it */
 T.front.style.clipPath=poly(stay.map(sx));
 const R=X=>{const d=2*((X[0]-M[0])*nx+(X[1]-M[1])*ny);return[X[0]-d*nx,X[1]-d*ny]},toU=(x,y)=>[flat?pw-x:x,y],spine=two?pw:0,scr=X=>[two&&dir<0?spine-X[0]:spine+X[0],X[1]];
 const o=scr(R(toU(0,0))),a=scr(R(toU(1,0))),b=scr(R(toU(0,1))),m=`matrix(${a[0]-o[0]},${a[1]-o[1]},${b[0]-o[0]},${b[1]-o[1]},${o[0]},${o[1]})`,bl=off.map(X=>toU(X[0],X[1]));
 T.back.style.transform=m;T.back.style.clipPath=poly(bl);T.edge.style.transform=m;const cx=bl.reduce((t,p)=>t+p[0],0)/(bl.length||1),cy=bl.reduce((t,p)=>t+p[1],0)/(bl.length||1);T.edge.style.clipPath=poly(bl.map(p=>{const dx=p[0]-cx,dy=p[1]-cy,l=Math.hypot(dx,dy)||1;return[p[0]+dx/l*7,p[1]+dy/l*7]}));
 /* light and shade that follow the fold line */
 const sh=(el,mx,my,dx,dy,stops)=>{const th=Math.atan2(dx,-dy),len=Math.abs(pw*Math.sin(th))+Math.abs(H*Math.cos(th)),s0=(mx-pw/2)*dx+(my-H/2)*dy+len/2;el.style.background=`linear-gradient(${th}rad,${stops.map(([c,q])=>`${c} ${(s0+q*pw).toFixed(1)}px`).join()})`};
 const amt=Math.min(1,L/(pw*.5))*Math.min(1,.35+(pw+u)/(pw*1.2)),k=(z,c="58,38,8")=>`rgba(${c},${(z*amt).toFixed(3)})`;
 const bm=toU(M[0],M[1]),bd=flat?-nx:nx;sh(T.bs,bm[0],bm[1],bd,ny,[[k(.34),0],[k(.1),.035],[k(.5,"255,255,255"),.075],[k(.13),.2],[k(.03),.42],[k(0),.7]]);
 const fm=sx(M),fd=flat?nx:-nx;sh(T.fs,fm[0],fm[1],-fd,-ny,[[k(.2),0],[k(.05),.05],[k(0),.16]]);sh(T.us,fm[0],fm[1],fd,ny,[[k(.42),0],[k(.18),.05],[k(.05),.16],[k(0),.32]]);T.P=[u,v]}
/* dir 1 is forward. olds are taken before the change when another section follows */
function begin(dir,target,cv,cross){const two=V.two,pw=V.pw,bk=$(".book"),add=(el,x,z)=>{if(x)el.style.left=x+"px";el.style.zIndex=z;bk.append(el);return el},bare=(w,x,z)=>{const d=document.createElement("div");d.className="lyr bare";d.style.width=(w||pw)+"px";d.style.height=V.H+"px";return add(d,x,z)};
 const o=cross||(two?[still1(V.p,0),still1(V.p+1,1)]:[still1(V.p,0)]),t=target;T={dir,two,cv,els:[],target:t};const nw=two?[still1(t,0),still1(t+1,1)]:[still1(t,0)],E=T.els;
 const side=dir>0?pw:0;
 if(two){if(cross)E.push(add(dir>0?o[0]:o[1],dir>0?0:pw,3));E.push(add(dir>0?nw[1]:nw[0],side,4));T.us=bare(0,side,5);T.front=add(dir>0?o[1]:o[0],side,6);T.back=nw[dir>0?0:1]}
 else{if(dir>0){E.push(add(nw[0],0,4))}else E.push(add(o[0],0,4));T.us=bare(0,0,5);T.front=add(dir>0?o[0]:nw[0],0,6);T.back=document.createElement("div");T.back.className="lyr blank";T.back.style.width=pw+"px";T.back.style.height=V.H+"px"}
 T.fs=document.createElement("i");T.front.append(T.fs);T.bs=document.createElement("i");T.back.append(T.bs);T.edge=bare(0,0,7);T.edge.style.background="rgba(45,28,6,.13)";add(T.back,0,8);E.push(T.us,T.front,T.back,T.edge);
 /* on one page, going back is the same fold played from the far side */
 T.c0=!two&&dir<0?[-pw,cv]:[pw,cv];T.c1=!two&&dir<0?[pw,cv]:[-pw,cv];fold(T.c0);return T}
function drop(){if(T){cancelAnimationFrame(T.raf);for(const e of T.els)e.remove();const f=T.done;T=null;busy=false;if(f)f()}}
function glide(to,ms,lift,ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2){return new Promise(ok=>{const t=T,a=t.P.slice(),h=t.cv?-1:1;let s=0;t.done=ok;const f=n=>{if(T!==t)return;s=s||n;const q=Math.min(1,(n-s)/ms),e=ease(q);fold([a[0]+(to[0]-a[0])*e,a[1]+(to[1]-a[1])*e+h*lift*Math.sin(Math.PI*e)]);if(q<1)t.raf=requestAnimationFrame(f);else{t.done=null;ok()}};t.raf=requestAnimationFrame(f)})}
const quiet=()=>still()||!V||!("animate"in Element.prototype);
async function flip(dir,p,build){if(busy)return;drop();if(quiet()){build?build():put(p);return}
 busy=true;try{let o=null;if(build){o=V.two?[still1(V.p,0),still1(V.p+1,1)]:[still1(V.p,0)];const w=V.two;build();if(V.two!==w)return;p=V.p}
  begin(dir,clampP(p),V.H,o);rustle();const t=T;await glide(t.c1,V.two?760:560,V.H*.2);if(T===t){if(!build)put(p);drop()}else if(!build)put(p)}finally{busy=false}if(pend){const q=pend;pend=0;turn(q)}}
const nextIn=d=>{const p=V.p+d*step();return p>=0&&p<=V.last?p:null};
let pend=0;function turn(d){if(!V)return;if(busy){if(T&&T.done&&!D){pend=d;drop()}return}const p=nextIn(d);if(p!=null)return flip(d,p);
 if(d>0){if(!V.c)go(V.b.id,V.all[0].n,0);else if(V.x+1<parts(V.ch).length)go(V.b.id,V.c,V.x+1);else if(V.c<V.all.length)go(V.b.id,V.c+1,0)}
 else{if(!V.c)return;where="end";if(V.x>0)go(V.b.id,V.c,V.x-1);else if(V.c>1)go(V.b.id,V.c-1,V.all.find(z=>z.n===V.c-1).parts-1);else{where="start";go(V.b.id,0,0)}}}

/* hold a page and pull it; a corner lifts when the cursor comes near */
let D=null,ate=0;const at=e=>{const b=$(".book").getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
const free=e=>V&&!over.innerHTML&&e.target.closest&&e.target.closest(".book")&&!e.target.closest(".tabs,.wide");
function peek(e){if(D||busy||quiet()||e.pointerType!=="mouse")return;const [x,y]=at(e),{W,H}=V,z=64,cor=x>-6&&x<W+6&&y>-6&&y<H+6&&(y>H-z||y<z)&&(x>W-z?1:x<z?-1:0)||0;
 if(cor&&(V.two||cor>0)){const cv=y>H/2?H:0;if(T&&T.peek===cor&&T.cv===cv)return;drop();const p=nextIn(cor);if(p==null)return;begin(cor,p,cv);T.peek=cor;$(".book").style.cursor="grab";glide([V.pw-46,cv?H-30:30],260,0)}
 else if(T&&T.peek&&!T.out){const t=T;t.out=1;$(".book").style.cursor="";glide(t.c0,220,0).then(()=>{if(T===t)drop()})}}
ON(root,"pointerdown",e=>{ate=0;if(e.button||!e.isPrimary||busy||!free(e))return;const [x,y]=at(e);D={x,y,id:e.pointerId,t:e.timeStamp,held:T&&T.peek&&!T.out}});
ON(root,"pointermove",e=>{if(!D||e.pointerId!==D.id){if(V&&$(".book"))peek(e);return}
 const [x,y]=at(e),dx=x-D.x,dy=y-D.y;if(!D.on){if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.1)return;const d=dx<0?1:-1,p=nextIn(d);D.dir=d;D.on=1;ate=1;
   if(p==null||quiet()){D.jump=1;return}const cv=D.y>V.H/2?V.H:0;if(!(T&&T.peek===d&&T.cv===cv)){drop();begin(d,p,cv)}T.peek=0;cancelAnimationFrame(T.raf);T.done=null;busy=true;D.p=p;const edge=V.two?(d>0?V.W-D.x:D.x):(d>0?V.pw-D.x:0);D.k=V.two?(edge<V.pw*.3?1:1.35):d>0?1.7:1.9;D.from=T.P.slice();if(!V.two&&d<0)D.from=[-V.pw,cv];document.body.style.cursor="grabbing"}
 if(D.jump||!T)return;const s=V.two&&D.dir<0?-1:1,now=e.timeStamp;D.v=(x-(D.lx??D.x))/Math.max(1,now-(D.lt??D.t));D.lx=x;D.lt=now;const P=[D.from[0]+dx*s*D.k,D.from[1]+dy*.9];T.want=P;if(!T.tick){const t=T;T.tick=requestAnimationFrame(()=>{t.tick=0;if(T===t&&D)fold(t.want)})}});
async function let_go(e){if(!D||e.pointerId!==D.id)return;const d=D;D=null;document.body.style.cursor="";if(!d.on)return;if($(".book"))$(".book").style.cursor="";if(d.jump){if(e.type==="pointerup"&&Math.abs(at(e)[0]-d.x)>45)turn(d.dir);return}const t=T;if(!t){busy=false;return}
 cancelAnimationFrame(t.tick);const go1=e.type==="pointerup"&&((t.c1[0]-t.P[0])/(t.c1[0]-t.c0[0])<.62||d.v*d.dir<-.35);if(go1)rustle();const left=Math.abs((go1?t.c1:t.c0)[0]-t.P[0])/(2*V.pw);await glide(go1?t.c1:t.c0,160+left*460,go1?V.H*.05:0,q=>1-(1-q)**2);if(T===t){if(go1)put(d.p);drop()}busy=false}
ON(root,"pointerup",let_go);ON(root,"pointercancel",let_go);
ON(root,"click",e=>{if(ate){ate=0;e.stopPropagation();e.preventDefault();return}if(T&&T.peek&&!T.out&&!busy&&e.isTrusted&&free(e)){const [x,y]=at(e);if(y>V.H-64||y<64){const d=T.peek;if(d>0?x>V.W-64:x<64){e.stopPropagation();drop();turn(d)}}}},true);

/* the paper sound, made here from scratch: grain, crackle, a breath of air and the page landing */
let AC=null,bufs=[],lastS=0;
function paperSound(rate,seed){let q=seed*7919+13;const R=()=>((q=(q*48271)%2147483647)/2147483647),N=Math.floor(rate*.62),o=new Float32Array(N),T1=.40+R()*.05;
 let h=0,l=0,l2=0,g=0,gt=1,a1=0,a2=0,t1=0,t2=0;const kH=Math.exp(-2*Math.PI*1500/rate),kL=1-Math.exp(-2*Math.PI*(5200+R()*900)/rate);
 for(let i=0;i<N;i++){const t=i/rate,w=R()*2-1,sw=Math.min(1,t/.07)*Math.exp(-(((t-.17)/.15)**2))*1+.55*Math.exp(-(((t-.34)/.055)**2));
  if(i%Math.floor(rate/110)===0)gt=.35+R()*R()*1.5;g+=(gt-g)*.012;l+=(w-l)*kL;l2+=(l-l2)*kL;h=kH*(h+l2-t1);t1=l2;
  a1+=(w-a1)*.055;a2+=(a1-a2)*.055;o[i]=h*sw*g*1.5+a2*sw*1.1;
  const d=t-T1;if(d>0&&d<.09){t2+=(w-t2)*.16;o[i]+=t2*Math.exp(-d*62)*1.25+Math.sin(2*Math.PI*(150-300*d)*d)*Math.exp(-d*70)*.22}}
 const n=150+Math.floor(R()*50);for(let c=0;c<n;c++){const t0=.03+Math.abs(R()+R()-1)*.30+R()*.06,s=Math.floor(t0*rate),f=1700+R()*4300,am=.05+.32*R()**5,dc=700+R()*1700,ph=R()*6;for(let i=0;i<rate*.006&&s+i<N;i++){const t=i/rate;o[s+i]+=Math.sin(2*Math.PI*f*t+ph)*Math.exp(-t*dc)*am}}
 let m=0;for(const x of o)m=Math.max(m,Math.abs(x));for(let i=0;i<N;i++)o[i]=o[i]/m*.8*Math.min(1,(N-i)/(rate*.04));return o}
function rustle(slow){if(!snd)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume().catch(()=>{});if(!bufs.length)for(let i=1;i<=4;i++){const d=paperSound(AC.sampleRate,i),b=AC.createBuffer(1,d.length,AC.sampleRate);b.getChannelData(0).set(d);bufs.push(b)}
 const n=AC.createBufferSource(),g=AC.createGain();n.buffer=bufs[lastS=(lastS+1+Math.floor(Math.random()*2))%4];n.playbackRate.value=(slow?.78:.94)+Math.random()*.12;g.gain.value=slow?.5:.42;n.connect(g).connect(AC.destination);n.start()}catch(e){}}
const SPK=()=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>${snd?'<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>':'<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`;

/* screens */
const go=(id,c,x)=>{if(!id)return opts.onHome();return reader(c||0,x||0)};
const SAY={closed:"The books are coming soon.",not_in_plan:"This book is part of the full CLAT course. Please talk to our team to add it.",limit:"You have opened a lot of chapters today. Please come back tomorrow.",auth:"Please sign in again to read this book.",net:"This chapter did not open. Please check your internet."};
function stop(code,c,x){for(const f of root.querySelectorAll(".wait2"))f.remove();const d=document.createElement("div");d.className="wait2";d.innerHTML=`<p>${SAY[code]||SAY.net}</p><button type="button" class="nav" ${SAY[code]&&code!=="net"?"data-home":"data-retry"}>${SAY[code]&&code!=="net"?"Back to My Books":"Try again"}</button>`;app.append(d);stop.c=c;stop.x=x}
/* one chapter at a time comes from the server */
async function reader(c,x){const me=++seq,b=opts.book,all=opts.chapters,w=where;where="start";
 if(c&&!all.some(z=>z.n===c))c=0;
 if(c&&!got[c]){const rd=$(".rd");if(rd){rd.classList.add("ld");$("#pg").textContent="Opening"}
  try{got[c]=await opts.load(c)}catch(e){if(me!==seq||dead)return;if(rd)rd.classList.remove("ld");if(V)chrome();stop(e.message,c,x);return}}
 if(me!==seq||dead)return;await ready;if(me!==seq||dead)return;
 const ch=c?got[c]:null;if(ch&&!parts(ch)[x])x=0;
 const prev=V,same=prev&&$(".rd"),dir=!same?0:(c-prev.c)||(x-prev.x);if(same)$(".rd").classList.remove("ld");
 const build=()=>{if(!same||prev.c!==c)open=new Set();V={b,all,ch,c:ch?ch.n:0,x,p:0};P=js(`bk-${b.id}-${V.c}`,{});
  const ps=ch?parts(ch):[],qn=ch&&x?ps[x].b.filter(z=>z.q):[];
  if(!same)app.insertAdjacentHTML("afterbegin",`<div class="rd"><div class="top"><button type="button" class="tb" data-home>‹ <span class="nm">My </span>Books</button><b></b><button type="button" class="tb" data-size aria-label="Text size">AA</button><button type="button" class="tb" data-snd aria-pressed="${snd}" aria-label="Page sound">${SPK()}</button><button type="button" class="tb" data-toc>Contents</button></div><div class="stage"><div class="book"><div class="under"></div><div class="paper"></div></div></div><div class="bot"><button type="button" class="nav" id="prev" aria-label="Previous page">‹</button><div class="mid"><span class="pp"><span id="pg"></span><span id="score"></span></span><input type="range" id="sl" min="0" step="1" aria-label="Go to page"><select id="qj" aria-label="Go to"></select></div><button type="button" class="nav" id="next" aria-label="Next page">›</button></div></div>`);
  $(".top b").textContent=full(b);const old=$(".tabs");if(old)old.remove();
  if(ch){const t=document.createElement("div");t.className="tabs";t.setAttribute("role","tablist");t.innerHTML=ps.map((p,i)=>`<button type="button" role="tab" aria-selected="${i===x}" class="${i===x?"on":""}" data-part="${i}">${esc(p.t.replace(" Exercise",""))}</button>`).join("");$(".book").prepend(t)}
  draw();const s=$("#qj");let op="";if(qn.length)op=`<option value="">Question</option>`+qn.map(q=>`<option value="${q.q}">${q.q}</option>`).join("");
  else if(ch){const f=$(".book>.paper .flow"),hs=[...f.querySelectorAll("h2")],en=[...f.querySelectorAll(".ent>b")],let_={};if(en.length>100)en.forEach((e,i)=>{const l=(e.textContent.trim()[0]||"").toUpperCase();if(/[A-Z]/.test(l)&&!(l in let_))let_[l]=i});
   op=`<option value="">Go to</option>`+hs.map((h,i)=>`<option value="h${i}">${esc(h.textContent)}</option>`).join("")+(Object.keys(let_).length>5?`<optgroup label="Letter">${Object.keys(let_).sort().map(l=>`<option value="e${let_[l]}">${l}</option>`).join("")}</optgroup>`:"")}
  s.innerHTML=op;s.hidden=!op;if(w==="end")put(V.last);else if(w==="resume"){const z=js("bk-pos",{})[b.id];const k=z&&z.i!=null?$(".book>.paper .flow").children[z.i]:null;put(k?pageOf(k)+(z.d||0):Math.round((z?z.f:0)*V.n));if(k)V.hold={k,d:z.d||0,p:V.p}}else put(0);
  const on=$(".tabs .on");if(on)on.parentElement.scrollLeft=on.offsetLeft-50};
 if(same&&dir&&prev.two!==undefined&&!!prev.c===!!c)await flip(dir>0?1:-1,0,build);else{drop();build()}
 if(!same)uncover()}
function draw(){size();const p=V.two?[0,1]:[0];$(".book>.paper").innerHTML=p.map(i=>`<div class="hd" style="left:${i*V.pw+V.pad}px;width:${V.cw}px;top:14px;text-align:${V.two?(i?"right":"left"):"center"}"></div><div class="ft" style="left:${i*V.pw+V.pad}px;width:${V.cw}px;bottom:9px"></div>`).join("")+`<div class="win" style="left:${V.pad}px;right:${V.pad}px;top:46px;height:${V.ph}px"><div class="flow">${content()}</div></div>`;
 lay();for(const im of root.querySelectorAll(".book>.paper .pic"))if(!im.complete)im.addEventListener("load",()=>{if(im.isConnected)relay()},{once:true})}
function anchor(){const f=$(".book>.paper .flow");for(const e of f.children)if(pageOf(e)>=V.p)return e;return null}
let rt=0;function relay(){clearTimeout(rt);rt=setTimeout(()=>{if(!V||!$(".book"))return;if(busy||T||D)return relay();drop();const h=V.hold&&V.hold.p===V.p?V.hold:null,a=h?h.k:V.p?anchor():null;lay();put(a?pageOf(a)+(h?h.d:0):0);if(h)h.p=V.p},60)}
function redraw(q){drop();const x=parts(V.ch)[V.x].b.find(z=>String(z.q)===String(q)),el=$("#q"+q);el.outerHTML=question(x);fresh="";lay();const n=$("#q"+q),a=pageOf(n);let e=a;const s=n.querySelector(".sol");if(s)e=pageOf(s);put(V.p>=a&&V.p<=e?V.p:a)}
/* the cover waits in the middle, grows to the page and swings open */
async function uncover(){const w=root.querySelector(".wait2");if(!w)return;const cv=w.querySelector(".cv");if(!cv||still()||!cv.animate){w.remove();return}
 const r=cv.getBoundingClientRect(),k=$(".book").getBoundingClientRect(),W=V.two?k.width/2:k.width,x=V.two?k.left+W:k.left,d=document.createElement("div");d.className="fly";d.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;d.append(cv);app.append(d);w.remove();setTimeout(()=>d.remove(),1700);rustle(1);
 const to=`translate(${x-r.left}px,${k.top+k.height/2-r.top-r.height/2}px) scale(${W/r.width},${k.height/r.height})`;
 try{await d.animate([{transform:"translate(0,0) scale(1,1)"},{transform:to}],{duration:360,easing:"cubic-bezier(.3,.7,.3,1)",fill:"forwards"}).finished;
 await d.animate([{transform:"perspective(2600px) "+to+" rotateY(0)"},{transform:"perspective(2600px) "+to+" rotateY(-92deg)"}],{duration:430,easing:"cubic-bezier(.5,.05,.8,.6)",fill:"forwards"}).finished}catch(e){}finally{d.remove()}}

ON(root,"click",e=>{if(e.target.classList.contains("cx")){over.innerHTML="";return}const t=e.target.closest("button,img[data-zoom],.z");if(!t)return;const d=t.dataset;
 if(t.classList.contains("z")){over.innerHTML="";return}if(d.zoom){over.innerHTML=`<button type="button" class="z" aria-label="Close picture"><img src="${esc(d.zoom)}" alt="Chart, large"></button>`;return}
 if("shut"in d){over.innerHTML="";return}if("home"in d){go();return}if("retry"in d){if(!opts.chapters.length){location.reload();return}t.closest(".wait2").remove();if(!V)waiting();reader(stop.c||0,stop.x||0);return}if(!V||(busy&&t.id!=="next"&&t.id!=="prev"))return;
 const q=t.closest(".q"),n=q&&q.dataset.q,k=V.x+"-"+n,save=()=>mem.set(`bk-${V.b.id}-${V.c}`,JSON.stringify(P));
 if(t.id==="next")turn(1);else if(t.id==="prev")turn(-1);else if("toc"in d)go(V.b.id,0,0);else if(d.ch)go(V.b.id,+d.ch,0);else if(d.part)go(V.b.id,V.c,+d.part);
 else if("resume"in d){const z=js("bk-pos",{})[V.b.id];where="resume";go(V.b.id,z.c,z.x)}
 else if("snd"in d){snd=!snd;mem.set("bk-sound",snd?"on":"off");t.innerHTML=SPK();t.setAttribute("aria-pressed",snd);if(snd)rustle()}else if("size"in d){big=(big+1)%3;mem.set("bk-size",big);const f=V.n>1?V.p/V.n:0;draw();put(Math.round(f*V.n))}
 else if(d.pick){P[k]=+d.pick;save();fresh=k;redraw(n)}else if("ctx"in d){const c=ctxOf(parts(V.ch)[V.x].b.find(z=>String(z.q)===n));over.innerHTML=`<div class="cx" role="dialog" aria-label="The ${c.n}"><div><header><span>The ${c.n} for question ${n}</span><button type="button" class="tb" data-shut>Close</button></header><div class="flow">${c.c.map(block).join("")}</div></div></div>`;$("[data-shut]").focus()}else if("sol"in d){open.has(k)?open.delete(k):open.add(k);redraw(n)}else if("again"in d){delete P[k];open.delete(k);save();redraw(n)}});
ON(root,"change",e=>{if(e.target.id==="qj"&&e.target.value){const v=e.target.value,F=$(".book>.paper .flow"),p=pageOf(v[0]==="h"?F.querySelectorAll("h2")[+v.slice(1)]:v[0]==="e"?F.querySelectorAll(".ent>b")[+v.slice(1)]:$("#q"+v)),t=V.two?p-p%2:p;e.target.value="";if(t!==V.p)flip(t>V.p?1:-1,t)}else if(e.target.id==="sl"){const p=e.target.value*step();if(p!==V.p)flip(p>V.p?1:-1,p)}});
ON(window,"keydown",e=>{if(dead)return;if(e.key==="Escape")over.innerHTML="";if(!V||over.innerHTML||/INPUT|SELECT/.test(e.target.tagName))return;if(e.key==="ArrowRight"||e.key==="PageDown")turn(1);if(e.key==="ArrowLeft"||e.key==="PageUp")turn(-1)});
for(const k of ["copy","cut","dragstart","selectstart"])ON(root,k,e=>e.preventDefault());ON(document,"copy",e=>e.preventDefault());ON(root,"contextmenu",e=>e.preventDefault());ON(window,"keydown",e=>{if((e.ctrlKey||e.metaKey)&&/^[pscau]$/i.test(e.key))e.preventDefault()});
let zt=0;ON(window,"resize",()=>{clearTimeout(zt);zt=setTimeout(()=>{if(V){drop();D=null;const f=V.n>1?V.p/V.n:0;draw();put(Math.round(f*V.n))}},120)});
try{document.fonts.addEventListener("loadingdone",()=>{if(V&&$(".book"))relay()},{signal})}catch(e){}
const waiting=()=>app.insertAdjacentHTML("beforeend",`<div class="wait2">${cover(opts.book)}<p>Opening your book</p></div>`);
waiting();if(opts.error){stop(opts.error,0,0)}else{const pos=js("bk-pos",{})[opts.book.id];if(pos){where="resume";reader(pos.c,pos.x)}else reader(0,0)}
return ()=>{dead=true;ac.abort();mo.disconnect();clearTimeout(rt);clearTimeout(zt);drop();try{AC&&AC.close().catch(()=>{})}catch(e){}root.innerHTML=""};
}
// the shelf shows a ribbon where a student stopped
export function bookmarks(email){try{const k="bk:"+String(email||"").split("").reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7).toString(36)+":";return JSON.parse(localStorage.getItem(k+"bk-pos"))||{}}catch(e){return{}}}
