(() => {
'use strict';
const $ = id => document.getElementById(id);
const crea = (tag, classe, testo) => { const e = document.createElement(tag); if (classe) e.className = classe; if (testo) e.textContent = testo; return e; };
const FERMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!FERMO) document.documentElement.classList.add('muove');
const vai = id => $(id).scrollIntoView();

/* ---------- contenuti ---------- */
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
const REPARTI = [
  ['Farmaci e ricette', 'Al banco', ['Ricetta elettronica e cartacea', 'Farmaci equivalenti', 'Farmaci da banco', 'Ordini in arrivo']],
  ['Pelle e viso', 'Dermocosmesi', ['Pelli sensibili e reattive', 'Protezione solare', 'Cura delle mani', 'Capelli e cuoio capelluto']],
  ['Mamma e bambino', 'Dai primi giorni', ['Allattamento', 'Igiene e cambio', 'Termometri', 'Svezzamento']],
  ['Integratori', 'Con misura', ['Vitamine e minerali', 'Sonno e riposo', 'Digestione', 'Sport e recupero']],
  ['Animali di casa', 'Veterinaria', ['Antiparassitari', 'Farmaci veterinari con ricetta', 'Igiene', 'Alimenti dedicati']]
];
const CONSIGLI = {
  Inverno: [['Raffreddore: cosa fare subito', 'Riposo, acqua e aria non troppo secca in casa. Se la febbre dura più di qualche giorno o respiri male, senti il medico.'], ['Antibiotici', 'Solo con la ricetta, e solo fino alla fine della cura indicata. Contro l\'influenza non servono.'], ['Mani screpolate', 'Crema dopo ogni lavaggio e guanti quando esci. Se ci sono tagli, mostraceli.']],
  Primavera: [['Occhi e naso che prudono', 'Cambia i vestiti quando rientri e arieggia nelle ore con meno polline. Chiedici prima di prendere un antistaminico: alcuni danno sonnolenza.'], ['Stanchezza di stagione', 'Prima degli integratori contano sonno e pasti regolari. Se dura, parlane con il medico.'], ['Armadietto dei farmaci', 'Controlla le scadenze. Quelli scaduti portali in farmacia, nel contenitore apposito.']],
  Estate: [['Sole, senza fretta', 'Crema prima di uscire e ancora ogni due ore, anche con le nuvole. I bambini piccoli restano all\'ombra.'], ['Farmaci in viaggio', 'Tienili nel bagaglio a mano e lontano dal caldo dell\'auto. Porta con te la ricetta.'], ['Punture d\'insetto', 'Lava, raffredda, non grattare. Se il gonfiore si estende o manca il respiro, chiama il 112.']],
  Autunno: [['Il momento dei vaccini', 'L\'antinfluenzale si fa in autunno. Chiedici se rientri tra le persone a cui è raccomandato.'], ['Rientro a scuola', 'Contro i pidocchi conta controllare spesso. Il trattamento si fa solo se ci sono davvero.'], ['Dormire meglio', 'Stessi orari e schermi spenti prima di andare a letto. Se non basta, ne parliamo insieme.']]
};
const DOMANDE = [
  ['Posso ritirare per un\'altra persona?', 'Di solito sì. Passa al banco e ti diciamo cosa serve, caso per caso.'],
  ['Per quanto tempo vale la ricetta?', 'La ricetta del Servizio sanitario per i farmaci vale 30 giorni, senza contare quello in cui è stata scritta.'],
  ['Il farmaco equivalente è la stessa cosa?', 'Ha lo stesso principio attivo, nella stessa dose e nella stessa forma. Può cambiare il nome, la confezione o qualche eccipiente: se hai allergie, diccelo a voce.'],
  ['Dove butto i farmaci scaduti?', 'Nel contenitore apposito che trovi in farmacia. La scatola di carta e il foglietto vanno nella carta.'],
  ['Devo prenotare per un consiglio?', 'No, entra quando vuoi. L\'appuntamento serve solo per alcuni servizi, come vaccini ed elettrocardiogramma.']
];
const VOCI = [
  ['Codice', '1300A 0000000000', 'Il codice della ricetta', 'È il numero che identifica la ricetta elettronica. Non scriverlo nei messaggi: lo leggiamo noi al banco.'],
  ['Esenzione', 'Non esente', 'L\'esenzione', 'Dice se paghi il ticket per intero, in parte o per niente.'],
  ['Prescrizione', 'Principio attivo 500 mg, 20 compresse', 'Il farmaco', 'Spesso trovi il principio attivo e non la marca. Puoi scegliere l\'equivalente.'],
  ['Quantità', '1 confezione', 'La quantità', 'Quante confezioni puoi ritirare con questa ricetta.'],
  ['Data', '16/12/2026', 'La data', 'Da qui si contano i 30 giorni di validità per i farmaci.']
];

/* ---------- menu ---------- */
const apri = $('apriMenu'), menu = $('menu');
function statoMenu(s){ menu.classList.toggle('aperto', s); apri.setAttribute('aria-expanded', s); apri.textContent = s ? 'Chiudi' : 'Menu'; document.body.style.overflow = s ? 'hidden' : ''; }
apri.onclick = () => statoMenu(!menu.classList.contains('aperto'));
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => statoMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aperto')) { statoMenu(false); apri.focus(); } });
matchMedia('(min-width:1081px)').addEventListener('change', () => statoMenu(false));

/* ---------- movimenti legati allo scorrimento ---------- */
const ritiro = $('ritiro'), tubo = $('tubo'), passi = [...$('passi').children], numeri = [...tubo.children], capsulaNoi = document.querySelector('.dentro');
const limita = v => Math.min(1, Math.max(0, v));
let attesa = false;
function scena(){
  attesa = false;
  const b = ritiro.getBoundingClientRect(), p = FERMO ? 1 : limita((-b.top + innerHeight * .25) / (b.height - innerHeight * .95));
  tubo.style.setProperty('--p', p.toFixed(4));
  [.1, .42, .76].forEach((s, i) => { passi[i].classList.toggle('pieno', p > s); numeri[i].classList.toggle('pieno', p > s); });
  const n = $('noi').getBoundingClientRect(), a = limita((innerHeight * .95 - n.top) / (innerHeight * .75));
  capsulaNoi.style.setProperty('--a', FERMO ? 1 : (a * a * (3 - 2 * a)).toFixed(3));
}
const chiama = () => { if (!attesa) { attesa = true; requestAnimationFrame(scena); } };
addEventListener('scroll', chiama, { passive: true }); addEventListener('resize', chiama);

/* ---------- schede con tastiera ---------- */
function schede(contenitore, n, scegli){ contenitore.addEventListener('keydown', e => {
  const b = [...contenitore.querySelectorAll('button')], i = b.indexOf(document.activeElement); if (i < 0) return;
  const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const k = b[(i + d + b.length) % b.length]; k.click(); k.focus(); }); }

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
segna();

/* ---------- ricetta ---------- */
const spiega = $('spiega');
function mostraVoce(i){ spiega.querySelector('h3').textContent = VOCI[i][2]; spiega.querySelector('p').textContent = VOCI[i][3]; $('carta').querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }
VOCI.forEach(([t, v], i) => { const b = crea('button'); b.type = 'button'; b.append(crea('small', '', t), crea('span', '', v)); b.onclick = () => mostraVoce(i); $('carta').append(b); }); mostraVoce(0);

/* ---------- righe che si aprono ---------- */
function righe(dove, voci, contenuto, prima = true){ voci.forEach((v, n) => { const d = crea('details'), s = crea('summary'), i = crea('i'); d.open = prima && !n; i.setAttribute('aria-hidden', 'true'); s.append(crea('span', '', v[0]), i); d.append(s, contenuto(v)); $(dove).append(d); }); }
righe('elenco', SERVIZI, ([nome, cosa, prima]) => { const g = crea('div'), b = crea('button', 'tasto', 'Chiedi questo servizio'); b.type = 'button'; b.onclick = () => { scelta.tipo = 'Un servizio'; scelta.servizio = nome; segna(); vai('prenota'); }; g.append(crea('p', '', cosa), crea('p', '', prima), b); return g; }, false);
righe('righeReparti', REPARTI, r => { const u = crea('ul'); u.append(...r[2].map(v => crea('li', '', v))); return u; });
righe('risposte', DOMANDE, r => crea('p', '', r[1]));

/* ---------- armadietto ---------- */
const COSE = ['Termometro', 'Cerotti', 'Disinfettante', 'Garze sterili', 'Soluzione fisiologica', 'Ghiaccio istantaneo', 'Crema solare', 'Misuratore di pressione'], hai = new Set();
function conta(){ const n = hai.size, pieno = n === COSE.length; $('conto').textContent = pieno ? 'Hai già tutto.' : n ? `Ne hai ${n} su ${COSE.length}.` : 'Non hai ancora scelto niente.'; $('manca').disabled = pieno; }
COSE.forEach(c => { const b = crea('button', 'cosa'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.innerHTML = '<i aria-hidden="true"><svg viewBox="0 0 32 32"><path pathLength="1" d="M6 17l7 7 13-15"/></svg></i>'; b.append(crea('span', '', c));
  b.onclick = () => { const s = !hai.has(c); s ? hai.add(c) : hai.delete(c); b.setAttribute('aria-pressed', s); conta(); }; $('cose').append(b); }); conta();
$('manca').onclick = () => { scelta.tipo = 'Un prodotto'; scelta.servizio = ''; scelta.prodotti = COSE.filter(c => !hai.has(c)).join(', ').toLowerCase(); segna(); vai('prenota'); };

/* ---------- consigli ---------- */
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
  document.querySelectorAll('.stato').forEach(e => e.textContent = t);
  $('tabella').tBodies[0].replaceChildren(...[1, 2, 3, 4, 5, 6, 0].map(k => { const r = crea('tr', k === g ? 'oggi' : ''), h = crea('th', '', G[k]); h.scope = 'row'; r.append(h, crea('td', '', ORARI[k].length ? ORARI[k].map(([a, b]) => `${ora(a)} – ${ora(b)}`).join(', ') : 'Chiuso')); return r; }));
}
orari(); setInterval(orari, 60000);
scena();
})();
