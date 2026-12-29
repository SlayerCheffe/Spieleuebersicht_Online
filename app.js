'use strict';
const $=i=>document.getElementById(i),E=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ONLINE=window.ONLINE||null; /* gesetzt in der Handyseite (web/daten.js) */
let S=null;
/* Als App vom Home-Bildschirm: Spiel ersetzt die Übersicht, damit ein Wisch vom Rand nicht zurückspringt. Zurück geht es im Menü des Spiels. */
if(ONLINE)document.addEventListener('click',e=>{const a=e.target.closest('a.kachel');if(a&&(navigator.standalone||matchMedia('(display-mode: standalone)').matches)){e.preventDefault();location.replace(a.href);}});
async function hole(weg,daten){
  if(ONLINE){if(weg==='versionen')return ONLINE.versionen;return{spiele:ONLINE.spiele,startet:''};}
  const r=await fetch('/api/'+weg,daten?{method:'POST',headers:{'X-Uebersicht':'1','Content-Type':'application/json'},body:JSON.stringify(daten)}:{});
  const a=await r.json();if(!r.ok)throw new Error(a.fehler||'Das hat nicht geklappt.');return a;
}
function zeichne(){
  const alt=document.activeElement&&document.activeElement.dataset.id;
  if(ONLINE){$('kacheln').innerHTML=S.spiele.map(s=>{const i=`<img src="bilder/${s.bild}.svg" alt=""><span>${E(s.name)}${s.url?'':'<small>nur am PC</small>'}</span>`;
    return s.url?`<a class="kachel" data-id="${s.id}" href="${E(s.url)}">${i}</a>`:`<button class="kachel fehlt" data-id="${s.id}">${i}</button>`;}).join('');return;}
  $('kacheln').innerHTML=S.spiele.map(s=>`<button class="kachel${s.da?'':' fehlt'}" data-id="${s.id}"><img src="bilder/${s.bild}.svg" alt=""><span>${E(s.name)}<small>${s.da?(s.version?'v'+E(s.version):''):'nicht gefunden'}</small></span></button>`).join('');
  const k=alt&&document.querySelector(`.kachel[data-id="${alt}"]`);if(k)k.focus();
}
function hinweis(titel,text){$('hinweis').innerHTML=titel?E(titel)+(text?`<p>${E(text)}</p><button class="knopf" id="zu">OK</button>`:''):'';$('hinweis').hidden=!titel;if($('zu')){$('zu').onclick=()=>hinweis();$('zu').focus();}}
async function neu(){try{S=await hole('stand');zeichne();if(!S.startet&&!$('zu'))hinweis();return true;}catch(e){return false;}}
async function starte(id){
  const s=S.spiele.find(x=>x.id===id);
  if(ONLINE){if(!s.url)hinweis(s.name,'Dieses Spiel gibt es bisher nur am PC.');return;}
  if(!s.da)return hinweis(s.name+' wurde nicht gefunden',`Entpacke die ZIP-Datei von ${s.klassiker?'Spiele-Klassiker':s.name} in deinen Spieleordner (${S.ordner}). Danach im Menü unter Einstellungen auf „Neu suchen“ gehen.`);
  hinweis(s.name+' wird gestartet …');
  try{await hole('starten',{id});warte();}catch(e){hinweis('Start nicht möglich',e.message);}
}
let uhr;function warte(){clearTimeout(uhr);uhr=setTimeout(async()=>{await neu();if(S.startet)warte();},1500);}
function dialog(html){$('inhalt').innerHTML=html;if(!$('dialog').open)$('dialog').showModal();const f=$('inhalt').querySelector('button,input');if(f)f.focus();}
const zurueck='<div class="reihe"><button class="knopf zwei" data-a="menue">Zurück</button></div>';
const seiten={
  menue:()=>dialog(`<h2>Menü</h2><div class="liste">${ONLINE?'':'<button class="knopf" data-a="einstellungen">Einstellungen</button>'}<button class="knopf" data-a="anleitung">Anleitung</button><button class="knopf" data-a="versionen">Versionen</button>${ONLINE?'':'<button class="knopf zwei" data-a="ende">Übersicht beenden</button>'}<button class="knopf zwei" data-a="schliessen">Schließen</button></div>`),
  einstellungen:(fehler='')=>{
    const gesehen=new Set(),zeilen=S.spiele.filter(s=>!s.klassiker||!gesehen.has('k')&&gesehen.add('k')).map(s=>{const n=s.klassiker?'Spiele-Klassiker (alle acht)':s.name;
      return `<label for="v_${s.id}" style="margin:0">${E(n)}</label>`+(s.da?`<select id="v_${s.id}" data-v="${s.id}"><option value="">Immer die neueste${s.versionen[0]?' ('+E(s.versionen[0])+')':''}</option>${[...new Set(s.versionen)].map(v=>`<option value="${E(v)}"${v===s.fest?' selected':''}>Fest: ${E(v)}</option>`).join('')}</select>`:'<span class="klein">nicht gefunden</span>');}).join('');
    dialog(`<h2>Einstellungen</h2><label for="ordner">Spieleordner</label><input id="ordner" value="${E(S.ordner)}" spellcheck="false"><p class="klein">${S.selbst?'Automatisch gefunden.':'Von dir eingetragen. Feld leeren und speichern = wieder automatisch.'}</p>${fehler?`<p class="fehler" role="alert">${E(fehler)}</p>`:''}<div class="reihe" style="margin-top:8px"><button class="knopf" data-a="ordner">Ordner speichern</button><button class="knopf" data-a="suchen">Neu suchen</button></div><h3>Welche Version starten?</h3><div class="vers">${zeilen}</div>${zurueck}`);},
  anleitung:()=>dialog(ONLINE?`<h2>Anleitung</h2><h3>Spiel starten</h3><p>Kachel antippen.</p><h3>Zurück zur Übersicht</h3><p>Im Menü des Spiels auf „Zur Spieleübersicht“ tippen. Das Spiel fragt vorher nach und bleibt gespeichert.</p><h3>Ohne Browser-Leiste spielen</h3><p>Am iPhone in Safari auf Teilen → „Zum Home-Bildschirm“ tippen und die Übersicht über das neue Symbol öffnen. Diese App speichert ihre Spielstände getrennt von Safari.</p><h3>Neue Versionen</h3><p>Du musst nichts tun: Die Kachel öffnet immer die aktuelle Fassung des Spiels.</p><h3>Graue Kachel</h3><p>Dieses Spiel gibt es bisher nur am PC.</p>${zurueck}`:`<h2>Anleitung</h2><h3>Spiel starten</h3><p>Kachel anklicken, oder mit den Pfeiltasten auswählen und Enter drücken. Wenn du das Spiel beendest, kommt die Übersicht zurück.</p><h3>Neue Version eines Spiels</h3><p>ZIP-Datei in den Spieleordner entpacken, fertig. Die Übersicht nimmt beim nächsten Start von selbst die höchste Nummer. Ist sie schon offen: Menü → Einstellungen → „Neu suchen“.</p><h3>Graue Kachel</h3><p>Das Spiel liegt nicht im Spieleordner. Der Ordner steht in den Einstellungen und lässt sich dort ändern.</p><h3>Ältere Version spielen</h3><p>In den Einstellungen beim Spiel „Fest“ mit der gewünschten Nummer wählen.</p>${zurueck}`),
  versionen:async()=>{const v=await hole('versionen');dialog(`<h2>Versionen</h2>${v.historie.map(h=>`<h3>Version ${E(h.version)} (${E(h.datum)})</h3><ul>${h.punkte.map(p=>`<li>${E(p)}</li>`).join('')}</ul>`).join('')}${zurueck}`);},
  schliessen:()=>$('dialog').close(),
  ende:async()=>{$('dialog').close();hinweis('Bis zum nächsten Mal!');try{await hole('ende',{});}catch(e){}},
  suchen:async()=>{S=await hole('suchen',{});zeichne();seiten.einstellungen();},
  ordner:async()=>{try{S=await hole('ordner',{ordner:$('ordner').value});zeichne();seiten.einstellungen();}catch(e){seiten.einstellungen(e.message);}}
};
$('menueKnopf').onclick=()=>seiten.menue();
$('kacheln').onclick=e=>{const k=e.target.closest('.kachel');if(k)starte(k.dataset.id);};
$('inhalt').onclick=e=>{const a=e.target.dataset.a;if(a)seiten[a]();};
$('inhalt').onchange=async e=>{const v=e.target.dataset.v;if(v){S=await hole('version',{id:v,version:e.target.value});zeichne();}};
document.addEventListener('keydown',e=>{
  const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
  if(!d||$('dialog').open||!$('hinweis').hidden)return;e.preventDefault();
  const alle=[...document.querySelectorAll('.kachel'),$('menueKnopf')],jetzt=document.activeElement;
  if(!alle.includes(jetzt))return alle[0].focus();
  const m=x=>{const r=x.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];},[x,y]=m(jetzt);let best,w=1e9;
  for(const k of alle){if(k===jetzt)continue;const[a,b]=m(k),l=(a-x)*d[0]+(b-y)*d[1],q=Math.abs((a-x)*d[1])+Math.abs((b-y)*d[0]);if(l>10){const n=l+q*(d[0]?4:1.2);if(n<w){w=n;best=k;}}}
  if(best){best.focus();best.scrollIntoView({block:'nearest'});}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)neu();});
if(!ONLINE)new EventSource('/api/offen');
neu().then(()=>{const k=document.querySelector('.kachel');if(k)k.focus({focusVisible:false});});
