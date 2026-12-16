(() => {
'use strict';
const $ = id => document.getElementById(id);
const crea = (tag, classe, testo) => { const e = document.createElement(tag); if (classe) e.className = classe; if (testo) e.textContent = testo; return e; };
const FERMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SALTO = new URLSearchParams(location.search).get('jump');
if (SALTO !== null) history.scrollRestoration = 'manual';

/* ---------- film ---------- */
const FILM = window.FILM || { totale: 0, capitoli: [0, .2, .4, .6, .8] };
const TOT = FILM.totale, film = $('inizio'), tela = $('tela'), ctx = tela.getContext('2d', { alpha: false });
const dati = new Array(TOT), pronti = new Map(), inCorso = new Set();
const AVANTI = 40, DIETRO = 24, TIENI = 48;
let testina = 0, mostrato = -1, centro = -1e9;
const percorso = i => `film/f_${String(i + 1).padStart(4, '0')}.webp`;
function avanzamento(){ const b = film.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / (b.height - innerHeight))); }
/* disegna il fotogramma giusto; se non c'è ancora, il più vicino tra quello a schermo e quello voluto: il film non torna mai indietro da solo */
function disegna(i){
  let k = pronti.has(i) ? i : -1;
  if (k < 0) { const lo = Math.min(i, mostrato), hi = Math.max(i, mostrato); for (const c of pronti.keys()) if ((mostrato < 0 || (c >= lo && c <= hi)) && (k < 0 || Math.abs(c - i) < Math.abs(k - i))) k = c; }
  if (k < 0 || k === mostrato) return;
  ctx.drawImage(pronti.get(k), 0, 0, tela.width, tela.height); mostrato = k; inquadra(k);
}
/* a schermo intero si vede solo una fascia del film verticale: [fotogramma, altezza da tenere al centro] */
const FUOCO = [[0, .43], [40, .5], [110, .5], [222, .52], [250, .5], [287, .46], [330, .42], [375, .5], [540, .5], [575, .48], [615, .42], [634, .42]];
let fascia = 1, misura = '', alta = 0;
/* sugli schermi larghi il film non si ingrandisce: resta nitido al centro e la scena continua sfocata ai lati */
const lati = $('lati'), ctxLati = lati.getContext('2d', { alpha: false }), bozza = document.createElement('canvas'), ctxBozza = bozza.getContext('2d', { alpha: false });
let largo = false, quota = 1, fLati = -9;
function inquadra(f){
  const m = innerWidth + 'x' + innerHeight;
  if (m !== misura) {
    misura = m; fLati = -9; const q = tela.parentElement, w = q.clientWidth, h = q.clientHeight, W = Math.min(w, Math.max(h * .95, h * 9 / 16));
    largo = W < w - 1; quota = W / w; alta = W * 16 / 9; fascia = Math.min(1, h / alta); q.classList.toggle('largo', largo);
    tela.style.width = largo ? W + 'px' : ''; tela.style.left = largo ? (w - W) / 2 + 'px' : ''; tela.style.height = fascia < 1 ? alta + 'px' : ''; tela.style.transform = '';
    if (largo) { lati.height = bozza.height = Math.round(lati.width * h / w); bozza.width = lati.width; }
  }
  if (fascia >= 1) return;
  let k = 0; while (k < FUOCO.length - 2 && f > FUOCO[k + 1][0]) k++;
  const [a, ya] = FUOCO[k], [b, yb] = FUOCO[k + 1], t = Math.min(1, Math.max(0, (f - a) / (b - a))), c = ya + (yb - ya) * t * t * (3 - 2 * t), su = Math.min(1 - fascia, Math.max(0, c - fascia / 2));
  tela.style.transform = `translate3d(0,${(-alta * su).toFixed(2)}px,0)`;
  if (!largo || Math.abs(f - fLati) < 2) return; fLati = f;
  const im = tela, iw = im.width, ih = im.height, L = lati.width, H = lati.height, l = L * quota, x = (L - l) / 2;
  /* ai lati la stessa immagine allo specchio, così i bordi combaciano */
  for (const [n, verso] of [[-1, -1], [0, 1], [1, -1]]) { ctxBozza.setTransform(verso, 0, 0, 1, verso > 0 ? x : x + l + n * l, 0); ctxBozza.drawImage(im, 0, su * ih, iw, fascia * ih, 0, 0, l, H); }
  ctxLati.drawImage(bozza, 0, 0); ctxLati.filter = 'blur(1.3px) brightness(.8)'; ctxLati.drawImage(bozza, 0, 0); ctxLati.filter = 'none';
}
function prepara(c){
  if (c !== centro) { centro = c; for (const [i, b] of pronti) if (Math.abs(i - c) > TIENI && pronti.size > 6) { b.close(); pronti.delete(i); } }
  for (let d = 0; d <= AVANTI; d++) for (const i of d <= DIETRO ? [c + d, c - d] : [c + d]) {
    if (inCorso.size >= 4) return;
    if (i < 0 || i >= TOT || pronti.has(i) || inCorso.has(i) || !dati[i]) continue;
    inCorso.add(i);
    /* dal file, non dall'immagine: così la decodifica resta fuori dal thread della pagina */
    createImageBitmap(dati[i]).then(b => { inCorso.delete(i); if (Math.abs(i - centro) > TIENI) b.close(); else pronti.set(i, b); }).catch(() => { inCorso.delete(i); dati[i] = null; });
  }
}
async function carica(i){ if (dati[i]) return; try { const r = await fetch(percorso(i)); if (r.ok) { dati[i] = await r.blob(); return; } } catch {}
  /* aperto come file dal computer: fetch non funziona, uso l'immagine */
  const m = new Image(); m.src = percorso(i); try { await m.decode(); dati[i] = m; } catch {} }
/* prima un fotogramma ogni otto, poi quelli in mezzo: il film scorre subito e si riempie da solo */
async function caricaTutto(){ const ordine = []; for (const salto of [8, 4, 2, 1]) for (let i = 0; i < TOT; i += salto) if (salto === 8 || i % (salto * 2)) ordine.push(i); let n = 0; const lavora = async () => { while (n < TOT) await carica(ordine[n++]); }; await Promise.all(Array.from({ length: 6 }, lavora)); }
async function primo(i){ await carica(i); if (!dati[i]) return; if (!pronti.has(i)) pronti.set(i, await createImageBitmap(dati[i])); centro = i; disegna(i); }

/* le frasi salgono e scendono dietro una maschera, senza sfumare */
const battute = [...document.querySelectorAll('.battuta')], cap = FILM.capitoli, QUANTE = cap.length;
const morbido = t => t * t * (3 - 2 * t), tra = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
function frasi(p){
  battute.forEach((b, n) => {
    const i = n % QUANTE;
    const inizio = cap[i], fine = cap[i + 1] ?? 1.5, passo = .02;
    const entra = i ? morbido(tra(p, inizio, inizio + passo)) : 1, esce = i < QUANTE - 1 ? morbido(tra(p, fine - passo, fine)) : 0;
    const vede = entra > 0 && esce < 1; b.style.visibility = vede ? 'visible' : 'hidden';
    if (vede) for (const f of b.children) f.style.transform = FERMO ? 'none' : `translateY(${(1 - entra) * 100 - esce * 100}vh)`;
  });
}
const testata = $('testata');

/* ---------- scene legate allo scorrimento ---------- */
const nastro = $('nastro').firstElementChild, ritiro = $('ritiro'), passi = [...$('passi').children], mondo = $('mondo'), pacco = $('pacco'), noi = $('noi'), croce = $('croce');
const righe = [...document.querySelectorAll('.riga')], reparto = document.querySelector('.reparti img');
const lungo = el => { const b = el.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - innerHeight))); };
const vicino = el => { const b = el.getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0 ? (innerHeight - b.top) / (innerHeight + b.height) : -1; };
const mix = (a, b, t) => a + (b - a) * t;
function disegnaRitiro(p){
  const giu = morbido(tra(p, .26, .42)), fine = morbido(tra(p, .6, .8)), esce = morbido(tra(p, .48, .6));
  mondo.setAttribute('transform', `translate(0 ${-mix(mix(0, 620, giu), 1230, fine)})`);
  righe.forEach((r, i) => r.style.strokeDashoffset = 1 - tra(p, .03 + i * .05, .08 + i * .05));
  document.querySelector('.risp').style.transform = `scale(${morbido(tra(p, .17, .21))})`; document.querySelector('.spunta2').style.strokeDashoffset = 1 - tra(p, .21, .25);
  /* la stessa scatola va dal messaggio allo scaffale e poi al banco */
  const x = mix(mix(226, 256, giu), 300, fine), y = mix(mix(250, 838, giu), 1503, fine), s = mix(mix(.72, 1, giu), 1 + .25 * esce, 1) ;
  pacco.setAttribute('transform', `translate(${x} ${mix(y, y - 14, esce * (1 - fine))}) scale(${s})`);
  document.querySelector('.tondo').style.transform = `scale(${morbido(tra(p, .8, .88))})`; document.querySelector('.spunta').style.strokeDashoffset = 1 - tra(p, .87, .95);
  const k = p < .34 ? 0 : p < .68 ? 1 : 2; passi.forEach((l, i) => { l.classList.toggle('qui', i === k); l.style.setProperty('--fatto', tra(p, [0, .34, .68][i], [.34, .68, .96][i])); });
}
function scene(){
  let v = vicino(nastro.parentElement); if (v >= 0) nastro.style.transform = `translateX(${FERMO ? 0 : mix(4, -46, v)}%)`;
  if (vicino(ritiro) >= 0) disegnaRitiro(FERMO ? 1 : lungo(ritiro));
  v = vicino(reparto); if (v >= 0 && !FERMO) reparto.style.objectPosition = `50% ${mix(20, 75, v)}%`;
  if (vicino(noi) >= 0) { const t = FERMO ? 1 : morbido(tra(lungo(noi), .02, .75)), s = mix(.34, 1, Math.min(1, t * 1.5)), a = mix(200, 0, tra(t, .6, 1)); croce.setAttribute('d', `M${a} 0H${600 - a}V${a}H600V${600 - a}H${600 - a}V600H${a}V${600 - a}H0V${a}H${a}z`); croce.setAttribute('transform', `translate(${300 * (1 - s)} ${300 * (1 - s)}) scale(${s})`); }
}
/* titoli, righe ed elementi che entrano da dietro una maschera */
function entrate(){
  document.querySelectorAll('main section:not(.film) h2').forEach(h => { const m = crea('span', 'riga-su'); m.append(...h.childNodes); h.append(m); h.classList.add('maschera'); });
  if (FERMO) return; document.documentElement.classList.add('muove');
  const o = new IntersectionObserver(v => v.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); o.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.maschera,.elenco,.scheda,.foglio,.carta,.cassettiera,.foglie,.ante,#tabella,.reparti img').forEach(e => { e.classList.add('entra'); o.observe(e); });
}
let pUltimo = -1;
function giro(){
  const p = avanzamento();
  if (TOT) { const meta = p * (TOT - 1); testina += (meta - testina) * (FERMO ? 1 : .14); if (Math.abs(meta - testina) < .01) testina = meta; const i = Math.round(testina); prepara(i); if (i !== mostrato) disegna(i); if (misura !== innerWidth + 'x' + innerHeight && mostrato >= 0) inquadra(mostrato); }
  if (p !== pUltimo) { frasi(p); pUltimo = p; }
  testata.classList.toggle('sopra', film.getBoundingClientRect().bottom > testata.offsetHeight);
  scene();
  requestAnimationFrame(giro);
}
let lenis = null;
if (!FERMO && SALTO === null && window.Lenis) { lenis = new Lenis({ lerp: .1, smoothWheel: true }); window.lenis = lenis; const r = t => { lenis.raf(t); requestAnimationFrame(r); }; requestAnimationFrame(r); }
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const meta = document.querySelector(a.getAttribute('href')); if (!meta) return; e.preventDefault(); chiudiMenu();
  lenis ? lenis.scrollTo(meta, { offset: 0, duration: 1.2 }) : meta.scrollIntoView();
  if (meta !== film) { meta.tabIndex = -1; meta.focus({ preventScroll: true }); }
}));

/* ---------- menu ---------- */
const apri = $('apriMenu'), menu = $('menu');
function statoMenu(s){ menu.classList.toggle('aperto', s); testata.classList.toggle('menu-su', s); apri.setAttribute('aria-expanded', s); apri.textContent = s ? 'Chiudi' : 'Menu'; }
function chiudiMenu(){ statoMenu(false); }
apri.addEventListener('click', () => statoMenu(!menu.classList.contains('aperto')));
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aperto')) { chiudiMenu(); apri.focus(); } });

/* schede con tastiera */
function schede(contenitore, n, scegli){ contenitore.addEventListener('keydown', e => {
  const b = [...contenitore.querySelectorAll('button')], i = b.indexOf(document.activeElement); if (i < 0) return;
  const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const k = b[(i + d + b.length) % b.length]; k.click(); k.focus(); }); }

/* ---------- servizi ---------- */
const SERVIZI = [
  ['Misurazione della pressione', 'Un controllo rapido, seduti e con calma.', 'Riposa qualche minuto prima della misura. Evita caffè e fumo nella mezz\'ora precedente.', 'cuore ipertensione'],
  ['Autoanalisi del sangue', 'Glicemia, colesterolo e trigliceridi da una goccia di sangue.', 'Chiedici prima se serve il digiuno: dipende dal valore da misurare.', 'glicemia colesterolo diabete esami'],
  ['Elettrocardiogramma', 'Il tracciato si fa qui e viene letto a distanza da un medico.', 'Su appuntamento. Dura pochi minuti.', 'ecg cuore holter'],
  ['Vaccinazioni', 'Antinfluenzale e altri vaccini previsti in farmacia.', 'Su appuntamento. Alle domande rispondiamo insieme, di persona.', 'vaccino influenza'],
  ['Preparazioni galeniche', 'Formule e dosaggi preparati in laboratorio, su misura.', 'Passa al banco: ti diciamo subito quando sarà pronta.', 'laboratorio creme capsule'],
  ['Prenotazione visite ed esami', 'Prenotiamo con te le prestazioni sanitarie, senza file allo sportello.', 'Si fa al banco, insieme a noi. Online non serve inviare nulla.', 'cup visita ticket'],
  ['Noleggio apparecchi', 'Aerosol, tiralatte, stampelle e misuratori, per il tempo che serve.', 'Chiedici la disponibilità prima di passare.', 'aerosol stampelle tiralatte'],
  ['Consegna a domicilio', 'Per chi non può muoversi, portiamo noi quello che serve.', 'Chiamaci o passa al banco: ci accordiamo a voce.', 'casa anziani']
];
const elenco = $('elenco'), scheda = $('scheda'); let servizio = 0;
function mostraServizio(i){
  servizio = i; const [nome, cosa, prima] = SERVIZI[i];
  elenco.querySelectorAll('button').forEach(b => { const s = +b.dataset.i === i; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; });
  const dl = crea('dl'); for (const [t, d] of [['Di cosa si tratta', cosa], ['Prima di venire', prima]]) { const r = crea('div'); r.append(crea('dt', '', t), crea('dd', '', d)); dl.append(r); }
  const b = crea('button', 'tasto', 'Chiedi questo servizio'); b.type = 'button';
  b.onclick = () => { scelta.tipo = 'Un servizio'; scelta.servizio = nome; segna(); lenis ? lenis.scrollTo('#prenota') : $('prenota').scrollIntoView(); };
  scheda.replaceChildren(crea('h3', '', nome), dl, b);
}
function elencaServizi(q = ''){
  const pulisci = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); q = pulisci(q.trim());
  const ok = SERVIZI.map((s, i) => [s, i]).filter(([s]) => pulisci(s.join(' ')).includes(q));
  elenco.replaceChildren(...ok.map(([s, i]) => { const b = crea('button', '', s[0]); b.type = 'button'; b.role = 'tab'; b.dataset.i = i; b.setAttribute('aria-controls', 'scheda');
    b.onclick = () => { mostraServizio(i); if (innerWidth <= 820) scheda.scrollIntoView({ behavior: FERMO ? 'auto' : 'smooth', block: 'start' }); }; return b; }));
  if (!ok.length) { elenco.append(crea('p', 'vuoto', 'Non è in elenco, ma chiedici pure: scrivici cosa cerchi.')); return; }
  mostraServizio(ok.some(([, i]) => i === servizio) ? servizio : ok[0][1]);
}
$('cerca').addEventListener('input', e => elencaServizi(e.target.value)); schede(elenco);

/* ---------- messaggio ---------- */
const scelta = { tipo: 'Una ricetta', servizio: '', prodotti: '', giorno: 'Oggi', fascia: 'In mattinata' };
function radio(dove, nome, voci){ $(dove).replaceChildren(...voci.map(v => { const l = crea('label'), i = crea('input'); i.type = 'radio'; i.name = nome; i.value = v; i.onchange = () => { scelta[nome] = v; if (nome === 'tipo') scelta.servizio = scelta.prodotti = ''; messaggio(); }; l.append(i, crea('span', '', v)); return l; })); }
function segna(){ for (const n of ['tipo', 'giorno', 'fascia']) { const i = document.querySelector(`input[name="${n}"][value="${scelta[n]}"]`); if (i) i.checked = true; } messaggio(); }
function messaggio(){
  const nome = $('nome').value.trim();
  const cosa = { 'Una ricetta': 'ho una ricetta da ritirare', 'Un prodotto': scelta.prodotti ? `vorrei sapere se avete: ${scelta.prodotti}` : 'vorrei sapere se avete un prodotto', 'Un servizio': scelta.servizio ? `vorrei informazioni su: ${scelta.servizio}` : 'vorrei prenotare un servizio', 'Un consiglio': 'vorrei un consiglio' }[scelta.tipo];
  const t = `Buongiorno${nome ? `, sono ${nome}` : ''}. Scrivo perché ${cosa}. Passerei ${scelta.giorno.toLowerCase()}, ${scelta.fascia.toLowerCase()}. Va bene? Grazie.`;
  $('messaggio').textContent = t; $('whatsapp').href = 'https://wa.me/?text=' + encodeURIComponent(t);
}
radio('tipi', 'tipo', ['Una ricetta', 'Un prodotto', 'Un servizio', 'Un consiglio']);
radio('giorni', 'giorno', ['Oggi', 'Domani', 'In settimana']);
radio('fasce', 'fascia', ['In mattinata', 'Nel pomeriggio', 'Verso sera']);
$('nome').addEventListener('input', messaggio); $('modulo').addEventListener('submit', e => e.preventDefault());
$('copia').addEventListener('click', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText($('messaggio').textContent); b.textContent = 'Copiato'; } catch { const s = getSelection(); s.selectAllChildren($('messaggio')); b.textContent = 'Testo selezionato'; } setTimeout(() => b.textContent = 'Copia il testo', 2000); });

/* ---------- cassetti ---------- */
const REPARTI = [
  ['Farmaci e ricette', 'Al banco', ['Ricetta elettronica e cartacea', 'Farmaci equivalenti', 'Farmaci da banco', 'Ordini in arrivo']],
  ['Pelle e viso', 'Dermocosmesi', ['Pelli sensibili e reattive', 'Protezione solare', 'Cura delle mani', 'Capelli e cuoio capelluto']],
  ['Mamma e bambino', 'Dai primi giorni', ['Allattamento', 'Igiene e cambio', 'Termometri', 'Svezzamento']],
  ['Integratori', 'Con misura', ['Vitamine e minerali', 'Sonno e riposo', 'Digestione', 'Sport e recupero']],
  ['Animali di casa', 'Veterinaria', ['Antiparassitari', 'Farmaci veterinari con ricetta', 'Igiene', 'Alimenti dedicati']]
];
function cassetti(dove, righe, id, contenuto){ righe.forEach((riga, i) => {
  const c = crea('div', 'cassetto' + (i ? '' : ' aperto')), h = crea('h3'), b = crea('button'), d = crea('div', 'dentro'), g = crea('div'), m = crea('span', 'maniglia');
  b.type = 'button'; b.setAttribute('aria-expanded', !i); b.setAttribute('aria-controls', id + i); g.id = id + i; m.setAttribute('aria-hidden', 'true');
  b.append(crea('span', '', riga[0]), m); g.append(contenuto(riga)); d.append(g); h.append(b); c.append(h, d);
  b.onclick = () => { const s = c.classList.toggle('aperto'); b.setAttribute('aria-expanded', s); }; $(dove).append(c);
}); }
cassetti('cassettiera', REPARTI, 'cas', r => { const u = crea('ul'); u.append(...r[2].map(v => crea('li', '', v))); return u; });
cassetti('risposte', [
  ['Posso ritirare per un\'altra persona?', 'Di solito sì. Passa al banco e ti diciamo cosa serve, caso per caso.'],
  ['Per quanto tempo vale la ricetta?', 'La ricetta del Servizio sanitario per i farmaci vale 30 giorni, senza contare quello in cui è stata scritta.'],
  ['Il farmaco equivalente è la stessa cosa?', 'Ha lo stesso principio attivo, nella stessa dose e nella stessa forma. Può cambiare il nome, la confezione o qualche eccipiente: se hai allergie, diccelo a voce.'],
  ['Dove butto i farmaci scaduti?', 'Nel contenitore apposito che trovi in farmacia. La scatola di carta e il foglietto vanno nella carta.'],
  ['Devo prenotare per un consiglio?', 'No, entra quando vuoi. L\'appuntamento serve solo per alcuni servizi, come vaccini ed elettrocardiogramma.']
], 'ris', r => crea('p', '', r[1]));

/* ---------- come si legge la ricetta ---------- */
const VOCI = [
  ['Il codice della ricetta', 'È il numero che identifica la ricetta elettronica. Non scriverlo nei messaggi: lo leggiamo noi al banco.'],
  ['L\'esenzione', 'Dice se paghi il ticket per intero, in parte o per niente.'],
  ['Il farmaco', 'Spesso trovi il principio attivo e non la marca. Puoi scegliere l\'equivalente.'],
  ['La quantità', 'Quante confezioni puoi ritirare con questa ricetta.'],
  ['La data', 'Da qui si contano i 30 giorni di validità per i farmaci.']
];
let voce = 0;
function mira(i){ voce = i; const q = document.querySelector(`#carta [data-v="${i}"]`), c = $('carta').getBoundingClientRect(), b = q.getBoundingClientRect(), m = $('mirino').style;
  m.width = b.width + 24 + 'px'; m.height = b.height + 20 + 'px'; m.transform = `translate(${b.left - c.left - 12}px, ${b.top - c.top - 10}px)`;
  [...$('voci').querySelectorAll('button')].forEach((x, k) => { const s = k === i; x.setAttribute('aria-selected', s); x.tabIndex = s ? 0 : -1; x.parentElement.classList.toggle('aperto', s); }); }
VOCI.forEach(([t, d], i) => { const r = crea('div', 'voce'), b = crea('button', '', t), q = crea('div', 'dentro'), g = crea('div'); b.type = 'button'; b.role = 'tab'; b.onclick = () => mira(i); g.append(crea('p', '', d)); q.append(g); r.append(b, q); $('voci').append(r); });
schede($('voci')); addEventListener('resize', () => mira(voce)); document.fonts.ready.then(() => mira(voce));

/* ---------- armadietto ---------- */
const COSE = ['Termometro', 'Cerotti', 'Disinfettante', 'Garze sterili', 'Soluzione fisiologica', 'Ghiaccio istantaneo', 'Crema solare', 'Misuratore di pressione'], hai = new Set();
function conta(){ const n = hai.size; $('conto').textContent = n === COSE.length ? 'Hai già tutto.' : `${n} su ${COSE.length}`; $('manca').disabled = n === COSE.length; }
COSE.forEach(c => { const b = crea('button', 'anta'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.append(crea('span', '', c)); b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 32 32" aria-hidden="true"><path pathLength="1" d="M6 17l7 7 13-15"/></svg>');
  b.onclick = () => { const s = !hai.has(c); s ? hai.add(c) : hai.delete(c); b.setAttribute('aria-pressed', s); conta(); }; $('ante').append(b); }); conta();
$('manca').onclick = () => { scelta.tipo = 'Un prodotto'; scelta.prodotti = COSE.filter(c => !hai.has(c)).join(', ').toLowerCase(); segna(); lenis ? lenis.scrollTo('#prenota') : $('prenota').scrollIntoView(); };

/* ---------- consigli ---------- */
const CONSIGLI = {
  Inverno: [['Raffreddore: cosa fare subito', 'Riposo, acqua e aria non troppo secca in casa. Se la febbre dura più di qualche giorno o respiri male, senti il medico.'], ['Antibiotici', 'Solo con la ricetta, e solo fino alla fine della cura indicata. Contro l\'influenza non servono.'], ['Mani screpolate', 'Crema dopo ogni lavaggio e guanti quando esci. Se ci sono tagli, mostraceli.']],
  Primavera: [['Occhi e naso che prudono', 'Cambia i vestiti quando rientri e arieggia nelle ore con meno polline. Chiedici prima di prendere un antistaminico: alcuni danno sonnolenza.'], ['Stanchezza di stagione', 'Prima degli integratori contano sonno e pasti regolari. Se dura, parlane con il medico.'], ['Armadietto dei farmaci', 'Controlla le scadenze. Quelli scaduti portali in farmacia, nel contenitore apposito.']],
  Estate: [['Sole, senza fretta', 'Crema prima di uscire e ancora ogni due ore, anche con le nuvole. I bambini piccoli restano all\'ombra.'], ['Farmaci in viaggio', 'Tienili nel bagaglio a mano e lontano dal caldo dell\'auto. Porta con te la ricetta.'], ['Punture d\'insetto', 'Lava, raffredda, non grattare. Se il gonfiore si estende o manca il respiro, chiama il 112.']],
  Autunno: [['Il momento dei vaccini', 'L\'antinfluenzale si fa in autunno. Chiedici se rientri tra le persone a cui è raccomandato.'], ['Rientro a scuola', 'Contro i pidocchi conta controllare spesso. Il trattamento si fa solo se ci sono davvero.'], ['Dormire meglio', 'Stessi orari e schermi spenti prima di andare a letto. Se non basta, ne parliamo insieme.']]
};
const nomi = Object.keys(CONSIGLI), mese = new Date().getMonth(), adesso = mese < 2 || mese === 11 ? 0 : mese < 5 ? 1 : mese < 8 ? 2 : 3;
function stagione(n){ document.querySelectorAll('#stagioni button').forEach(b => { const s = b.textContent === n; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; });
  $('foglie').replaceChildren(...CONSIGLI[n].map(([t, x]) => { const a = crea('article'); a.append(crea('h3', '', t), crea('p', '', x)); return a; })); }
nomi.forEach(n => { const b = crea('button', '', n); b.type = 'button'; b.role = 'tab'; b.setAttribute('aria-controls', 'foglie'); b.onclick = () => stagione(n); $('stagioni').append(b); }); schede($('stagioni')); stagione(nomi[adesso]);

/* ---------- orari ---------- */
const G = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'], F = [[510, 780], [930, 1170]];
const ORARI = [[], F, F, F, F, F, [F[0]]], ora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
function orari(){
  const parti = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
  const g = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parti.weekday), m = +parti.hour * 60 + +parti.minute, qui = ORARI[g].find(([a, b]) => m >= a && m < b);
  let t; if (qui) t = `Siamo aperti, fino alle ${ora(qui[1])}.`;
  else for (let d = 0; d < 8 && !t; d++) { const k = (g + d) % 7, f = ORARI[k].find(([a]) => d || a > m); if (f) t = `Ora siamo chiusi. Riapriamo ${d === 0 ? 'oggi' : d === 1 ? 'domani' : G[k].toLowerCase()} alle ${ora(f[0])}.`; }
  $('stato').textContent = t;
  $('tabella').tBodies[0].replaceChildren(...[1, 2, 3, 4, 5, 6, 0].map(k => { const r = crea('tr', k === g ? 'oggi' : ''), h = crea('th', '', G[k]); h.scope = 'row'; r.append(h, crea('td', '', ORARI[k].length ? ORARI[k].map(([a, b]) => `${ora(a)} – ${ora(b)}`).join(', ') : 'Chiuso')); return r; }));
}
orari(); setInterval(orari, 60000); elencaServizi(); segna();

/* ---------- avvio ---------- */
entrate();
(async () => {
  if (SALTO === null) { frasi(0); requestAnimationFrame(giro); if (TOT) await primo(0); window.__ready = true; caricaTutto(); return; }
  if (TOT) await caricaTutto(); await document.fonts.ready; scrollTo(0, +SALTO || 0);
  const p = avanzamento(); testina = p * Math.max(0, TOT - 1); if (TOT) await primo(Math.round(testina)); frasi(p); requestAnimationFrame(giro);
  setTimeout(() => window.__ready = true, 400);
})();
})();
