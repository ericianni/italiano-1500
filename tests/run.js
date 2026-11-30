// Test suite: node tests/run.js (or npm test). Exits non-zero on any failure.
'use strict';
const M = require('../lang/it/morph.js');
const D = require('../lang/it/drills.js');
const SRS = require('../core/srs.js'), DP = require('../core/drillpick.js'), DS = require('../core/drillsession.js');
const Store = require('../core/store.js'), Packs = require('../core/packs.js');
const LESSONS = require('../lang/it/lessons.js');
const WORDS = require('../data/packs/core/words.json');
let pass = 0, fail = 0; const fails = [];
const eq = (got, want, msg) => { const g = JSON.stringify(got), w = JSON.stringify(want); if (g === w) pass++; else { fail++; fails.push(msg + '\n    got  ' + g + '\n    want ' + w); } };
const ok = (c, msg) => eq(!!c, true, msg);
const BY = {}; WORDS.forEach(w => { BY[w.it] = BY[w.it] || w; });
const V = it => BY[it] && BY[it].pos === 'v' ? BY[it] : { it, conj: M.cls(it), aux: 'a' };
const conj = (it, t, want) => eq(M.tense(V(it), t), want.split(' '), it + ' ' + t);

// ---------- articles ----------
const ART = [['libro', 'm', 'il', 'i', 'un'], ['studente', 'm', 'lo', 'gli', 'uno'], ['zaino', 'm', 'lo', 'gli', 'uno'], ['gnomo', 'm', 'lo', 'gli', 'uno'],
  ['psicologo', 'm', 'lo', 'gli', 'uno'], ['xilofono', 'm', 'lo', 'gli', 'uno'], ['yogurt', 'm', 'lo', 'gli', 'uno'], ['amico', 'm', "l'", 'gli', 'un'],
  ['uomo', 'm', "l'", 'gli', 'un'], ['sbaglio', 'm', 'lo', 'gli', 'uno'], ['spazio', 'm', 'lo', 'gli', 'uno'], ['treno', 'm', 'il', 'i', 'un'], ['sport', 'm', 'lo', 'gli', 'uno'],
  ['pneumatico', 'm', 'lo', 'gli', 'uno'], ['casa', 'f', 'la', 'le', 'una'], ['amica', 'f', "l'", 'le', "un'"], ['zia', 'f', 'la', 'le', 'una'], ['scuola', 'f', 'la', 'le', 'una'],
  ['isola', 'f', "l'", 'le', "un'"], ['ora', 'f', "l'", 'le', "un'"], ['idea', 'f', "l'", 'le', "un'"], ['hotel', 'm', "l'", 'gli', 'un'], ['psicologa', 'f', 'la', 'le', 'una']];
for (const [w, g, d, p, i] of ART) { eq(M.defArt(w, g, 's'), d, 'def sg ' + w); eq(M.defArt(w, g, 'p'), p, 'def pl ' + w); eq(M.indefArt(w, g), i, 'indef ' + w); }
eq(M.withArt("l'", 'amico'), "l'amico", 'withArt elision'); eq(M.withArt("un'", 'amica'), "un'amica", 'withArt un\''); eq(M.withArt('il', 'libro'), 'il libro', 'withArt space');
eq(M.defArt('ieri', 'm', 's'), 'lo', 'i+vowel takes lo (lo iato)');
eq(M.defArt('dei', 'm', 'p'), 'gli', 'gli dei');

// ---------- noun plurals ----------
const N = (it, g, extra) => M.nounPlural(Object.assign({ it, g }, BY[it] && BY[it].pos === 'n' ? BY[it] : {}, extra || {}));
const PL = [['libro', 'm', 'libri'], ['casa', 'f', 'case'], ['padre', 'm', 'padri'], ['notte', 'f', 'notti'], ['problema', 'm', 'problemi'], ['città', 'f', 'città'], ['caffè', 'm', 'caffè'],
  ['film', 'm', 'film'], ['bar', 'm', 'bar'], ['foto', 'f', 'foto'], ['auto', 'f', 'auto'], ['radio', 'f', 'radio'], ['crisi', 'f', 'crisi'], ['serie', 'f', 'serie'], ['specie', 'f', 'specie'],
  ['parco', 'm', 'parchi'], ['gioco', 'm', 'giochi'], ['lago', 'm', 'laghi'], ['albergo', 'm', 'alberghi'], ['amico', 'm', 'amici'], ['medico', 'm', 'medici'], ['psicologo', 'm', 'psicologi'],
  ['nemico', 'm', 'nemici'], ['greco', 'm', 'greci'], ['porco', 'm', 'porci'], ['amica', 'f', 'amiche'], ['banca', 'f', 'banche'], ['collega', 'm', 'colleghi'], ['camicia', 'f', 'camicie'],
  ['valigia', 'f', 'valigie'], ['arancia', 'f', 'arance'], ['spiaggia', 'f', 'spiagge'], ['faccia', 'f', 'facce'], ['provincia', 'f', 'province'], ['figlio', 'm', 'figli'], ['zio', 'm', 'zii'],
  ['occhio', 'm', 'occhi'], ['studio', 'm', 'studi'], ['uomo', 'm', 'uomini'], ['dio', 'm', 'dei'], ['mano', 'f', 'mani'], ['moglie', 'f', 'mogli'], ['ala', 'f', 'ali'], ['bue', 'm', 'buoi'],
  ['re', 'm', 're'], ['virtù', 'f', 'virtù'], ['cinema', 'm', 'cinema'], ['papà', 'm', 'papà'], ['programma', 'm', 'programmi'], ['poeta', 'm', 'poeti'], ['tema', 'm', 'temi'], ['analisi', 'f', 'analisi']];
for (const [w, g, p] of PL) eq(N(w, g).pl, p, 'plural ' + w);
eq(N('uovo', 'm'), { pl: 'uova', g: 'f' }, 'uovo -> le uova'); eq(N('paio', 'm'), { pl: 'paia', g: 'f' }, 'paio -> le paia');
eq(N('braccio', 'm'), { pl: 'braccia', g: 'f' }, 'braccio -> le braccia'); eq(N('dito', 'm'), { pl: 'dita', g: 'f' }, 'dito -> le dita');
eq(N('labbro', 'm'), { pl: 'labbra', g: 'f' }, 'labbro'); eq(N('ginocchio', 'm'), { pl: 'ginocchia', g: 'f' }, 'ginocchio'); eq(N('centinaio', 'm'), { pl: 'centinaia', g: 'f' }, 'centinaio');
eq(N('mille', 'm', { pl: 'mila', inv: 0 }).pl, 'mila', 'explicit plural wins');

// ---------- adjectives ----------
const A = (it, f) => eq(M.adjForms({ it }), f.split(' '), 'adj ' + it);
A('nuovo', 'nuovo nuova nuovi nuove'); A('grande', 'grande grande grandi grandi'); A('bianco', 'bianco bianca bianchi bianche'); A('lungo', 'lungo lunga lunghi lunghe');
A('simpatico', 'simpatico simpatica simpatici simpatiche'); A('vecchio', 'vecchio vecchia vecchi vecchie'); A('blu', 'blu blu blu blu'); A('rosa', 'rosa rosa rosa rosa');
A('ricco', 'ricco ricca ricchi ricche'); A('pratico', 'pratico pratica pratici pratiche'); A('largo', 'largo larga larghi larghe'); A('grigio', 'grigio grigia grigi grigie');
A('felice', 'felice felice felici felici'); A('ottimista', 'ottimista ottimista ottimisti ottimiste'); A('antico', 'antico antica antichi antiche'); A('pari', 'pari pari pari pari');
A('sporco', 'sporco sporca sporchi sporche'); A('stanco', 'stanco stanca stanchi stanche'); A('magnifico', 'magnifico magnifica magnifici magnifiche');
eq(M.adjAgree({ it: 'nuovo' }, 'f', 'p'), 'nuove', 'adjAgree f.p');

// ---------- present ----------
conj('parlare', 'pres', 'parlo parli parla parliamo parlate parlano'); conj('credere', 'pres', 'credo credi crede crediamo credete credono');
conj('dormire', 'pres', 'dormo dormi dorme dormiamo dormite dormono'); conj('capire', 'pres', 'capisco capisci capisce capiamo capite capiscono');
conj('finire', 'pres', 'finisco finisci finisce finiamo finite finiscono'); conj('preferire', 'pres', 'preferisco preferisci preferisce preferiamo preferite preferiscono');
conj('cercare', 'pres', 'cerco cerchi cerca cerchiamo cercate cercano'); conj('pagare', 'pres', 'pago paghi paga paghiamo pagate pagano');
conj('cominciare', 'pres', 'comincio cominci comincia cominciamo cominciate cominciano'); conj('mangiare', 'pres', 'mangio mangi mangia mangiamo mangiate mangiano');
conj('lasciare', 'pres', 'lascio lasci lascia lasciamo lasciate lasciano'); conj('studiare', 'pres', 'studio studi studia studiamo studiate studiano');
conj('inviare', 'pres', 'invio invii invia inviamo inviate inviano'); conj('sciare', 'pres', 'scio scii scia sciamo sciate sciano');
conj('conoscere', 'pres', 'conosco conosci conosce conosciamo conoscete conoscono'); conj('leggere', 'pres', 'leggo leggi legge leggiamo leggete leggono');
conj('essere', 'pres', 'sono sei è siamo siete sono'); conj('avere', 'pres', 'ho hai ha abbiamo avete hanno'); conj('fare', 'pres', 'faccio fai fa facciamo fate fanno');
conj('andare', 'pres', 'vado vai va andiamo andate vanno'); conj('venire', 'pres', 'vengo vieni viene veniamo venite vengono'); conj('dire', 'pres', 'dico dici dice diciamo dite dicono');
conj('potere', 'pres', 'posso puoi può possiamo potete possono'); conj('volere', 'pres', 'voglio vuoi vuole vogliamo volete vogliono');
conj('dovere', 'pres', 'devo devi deve dobbiamo dovete devono'); conj('sapere', 'pres', 'so sai sa sappiamo sapete sanno'); conj('stare', 'pres', 'sto stai sta stiamo state stanno');
conj('dare', 'pres', 'do dai dà diamo date danno'); conj('uscire', 'pres', 'esco esci esce usciamo uscite escono'); conj('bere', 'pres', 'bevo bevi beve beviamo bevete bevono');
conj('tenere', 'pres', 'tengo tieni tiene teniamo tenete tengono'); conj('rimanere', 'pres', 'rimango rimani rimane rimaniamo rimanete rimangono');
conj('morire', 'pres', 'muoio muori muore moriamo morite muoiono'); conj('piacere', 'pres', 'piaccio piaci piace piacciamo piacete piacciono');
conj('scegliere', 'pres', 'scelgo scegli sceglie scegliamo scegliete scelgono'); conj('salire', 'pres', 'salgo sali sale saliamo salite salgono');
conj('sedere', 'pres', 'siedo siedi siede sediamo sedete siedono'); conj('tradurre', 'pres', 'traduco traduci traduce traduciamo traducete traducono');
conj('porre', 'pres', 'pongo poni pone poniamo ponete pongono'); conj('ottenere', 'pres', 'ottengo ottieni ottiene otteniamo ottenete ottengono');
conj('aprire', 'pres', 'apro apri apre apriamo aprite aprono'); conj('spegnere', 'pres', 'spengo spegni spegne spegniamo spegnete spengono');

// ---------- imperfetto ----------
conj('parlare', 'imp', 'parlavo parlavi parlava parlavamo parlavate parlavano'); conj('credere', 'imp', 'credevo credevi credeva credevamo credevate credevano');
conj('capire', 'imp', 'capivo capivi capiva capivamo capivate capivano'); conj('essere', 'imp', 'ero eri era eravamo eravate erano');
conj('fare', 'imp', 'facevo facevi faceva facevamo facevate facevano'); conj('dire', 'imp', 'dicevo dicevi diceva dicevamo dicevate dicevano');
conj('bere', 'imp', 'bevevo bevevi beveva bevevamo bevevate bevevano'); conj('tradurre', 'imp', 'traducevo traducevi traduceva traducevamo traducevate traducevano');
conj('porre', 'imp', 'ponevo ponevi poneva ponevamo ponevate ponevano'); conj('avere', 'imp', 'avevo avevi aveva avevamo avevate avevano');
conj('stare', 'imp', 'stavo stavi stava stavamo stavate stavano'); conj('dare', 'imp', 'davo davi dava davamo davate davano');

// ---------- future ----------
conj('parlare', 'fut', 'parlerò parlerai parlerà parleremo parlerete parleranno'); conj('credere', 'fut', 'crederò crederai crederà crederemo crederete crederanno');
conj('dormire', 'fut', 'dormirò dormirai dormirà dormiremo dormirete dormiranno'); conj('cercare', 'fut', 'cercherò cercherai cercherà cercheremo cercherete cercheranno');
conj('pagare', 'fut', 'pagherò pagherai pagherà pagheremo pagherete pagheranno'); conj('cominciare', 'fut', 'comincerò comincerai comincerà cominceremo comincerete cominceranno');
conj('mangiare', 'fut', 'mangerò mangerai mangerà mangeremo mangerete mangeranno'); conj('sciare', 'fut', 'scierò scierai scierà scieremo scierete scieranno');
conj('essere', 'fut', 'sarò sarai sarà saremo sarete saranno'); conj('avere', 'fut', 'avrò avrai avrà avremo avrete avranno'); conj('fare', 'fut', 'farò farai farà faremo farete faranno');
conj('andare', 'fut', 'andrò andrai andrà andremo andrete andranno'); conj('venire', 'fut', 'verrò verrai verrà verremo verrete verranno');
conj('potere', 'fut', 'potrò potrai potrà potremo potrete potranno'); conj('volere', 'fut', 'vorrò vorrai vorrà vorremo vorrete vorranno');
conj('dovere', 'fut', 'dovrò dovrai dovrà dovremo dovrete dovranno'); conj('sapere', 'fut', 'saprò saprai saprà sapremo saprete sapranno');
conj('stare', 'fut', 'starò starai starà staremo starete staranno'); conj('dare', 'fut', 'darò darai darà daremo darete daranno');
conj('bere', 'fut', 'berrò berrai berrà berremo berrete berranno'); conj('tenere', 'fut', 'terrò terrai terrà terremo terrete terranno');
conj('rimanere', 'fut', 'rimarrò rimarrai rimarrà rimarremo rimarrete rimarranno'); conj('vedere', 'fut', 'vedrò vedrai vedrà vedremo vedrete vedranno');
conj('vivere', 'fut', 'vivrò vivrai vivrà vivremo vivrete vivranno'); conj('dire', 'fut', 'dirò dirai dirà diremo direte diranno'); conj('morire', 'fut', 'morirò morirai morirà moriremo morirete moriranno');

// ---------- participles and passato prossimo ----------
const PP = { parlare: 'parlato', credere: 'creduto', dormire: 'dormito', capire: 'capito', essere: 'stato', stare: 'stato', fare: 'fatto', dire: 'detto', vedere: 'visto', prendere: 'preso',
  mettere: 'messo', scrivere: 'scritto', leggere: 'letto', aprire: 'aperto', chiudere: 'chiuso', chiedere: 'chiesto', rispondere: 'risposto', perdere: 'perso', vincere: 'vinto', rompere: 'rotto',
  decidere: 'deciso', scegliere: 'scelto', correre: 'corso', scendere: 'sceso', nascere: 'nato', morire: 'morto', venire: 'venuto', rimanere: 'rimasto', bere: 'bevuto', vivere: 'vissuto',
  offrire: 'offerto', succedere: 'successo', uccidere: 'ucciso', piangere: 'pianto', ridere: 'riso', muovere: 'mosso', spegnere: 'spento', tradurre: 'tradotto', porre: 'posto',
  conoscere: 'conosciuto', piacere: 'piaciuto', avere: 'avuto', andare: 'andato', uscire: 'uscito', sapere: 'saputo', potere: 'potuto', tenere: 'tenuto', ottenere: 'ottenuto', permettere: 'permesso',
  accendere: 'acceso', spendere: 'speso', scoprire: 'scoperto', cuocere: 'cotto', apparire: 'apparso', esistere: 'esistito', dare: 'dato', mangiare: 'mangiato', cercare: 'cercato' };
for (const v in PP) eq(M.pastPart(V(v)), PP[v], 'pp ' + v);
const PASS = (v, i, g, a, want) => eq(M.passato(V(v), i, g, a), want, 'passato ' + v + ' ' + i + g + (a || ''));
PASS('parlare', 0, 'm', 'a', 'ho parlato'); PASS('parlare', 3, 'f', 'a', 'abbiamo parlato'); PASS('andare', 0, 'f', 'e', 'sono andata'); PASS('andare', 2, 'm', 'e', 'è andato');
PASS('andare', 3, 'm', 'e', 'siamo andati'); PASS('andare', 5, 'f', 'e', 'sono andate'); PASS('essere', 1, 'f', 'e', 'sei stata'); PASS('venire', 4, 'f', 'e', 'siete venute');
PASS('fare', 5, 'f', 'a', 'hanno fatto'); PASS('nascere', 2, 'f', 'e', 'è nata'); PASS('morire', 5, 'm', 'e', 'sono morti'); PASS('rimanere', 3, 'f', 'e', 'siamo rimaste');
for (const v of ['andare', 'venire', 'arrivare', 'partire', 'uscire', 'entrare', 'tornare', 'nascere', 'morire', 'restare', 'rimanere', 'diventare', 'essere', 'stare', 'cadere', 'succedere', 'piacere'])
  if (BY[v]) ok(D.auxes(BY[v]).includes('e'), 'aux essere: ' + v);
for (const v of ['avere', 'fare', 'dire', 'parlare', 'mangiare', 'vedere', 'prendere', 'mettere', 'scrivere', 'dormire', 'capire', 'lavorare', 'dare', 'bere'])
  if (BY[v]) eq(D.auxes(BY[v]), ['a'], 'aux avere: ' + v);
for (const v of ['correre', 'cambiare', 'finire', 'cominciare', 'passare', 'salire', 'scendere', 'vivere']) if (BY[v]) eq(D.auxes(BY[v]).length, 2, 'aux both: ' + v);
eq(D.ppAnswers(BY.correre, 0, 'f'), ['ho corso', 'sono corsa'], 'a/e verbs accept both');

// ---------- irregular flags and classes ----------
for (const v of ['essere', 'avere', 'fare', 'andare', 'venire', 'dire', 'potere', 'volere', 'dovere', 'sapere', 'stare', 'dare', 'uscire', 'bere', 'tenere', 'rimanere', 'morire', 'scegliere', 'salire', 'tradurre', 'porre'])
  { ok(BY[v], 'in list: ' + v); if (BY[v]) { ok(M.isIrregular(BY[v]), 'irregular: ' + v); ok(BY[v].irr, 'irr flag: ' + v); } }
eq(['parlare', 'credere', 'dormire', 'capire', 'finire', 'partire'].map(v => BY[v] && BY[v].conj), ['are', 'ere', 'ire', 'isc', 'isc', 'ire'], 'verb classes');

// ---------- answer checking ----------
eq(D.check('citta', ['città'], true).ok, false, 'strict accents'); eq(D.check('citta', ['città'], true).accent, true, 'accent-only miss flagged');
eq(D.check('citta', ['città'], false).ok, true, 'lenient accents'); eq(D.check('  Parlo ', ['parlo'], true).ok, true, 'trim/case');
eq(D.check('l’amico', ["l'amico"], true).ok, true, 'curly apostrophe'); eq(D.check("l' amico", ["l'amico"], true).ok, true, 'space after apostrophe');
eq(D.check('perche', ['perché'], false).ok, true, 'é lenient'); eq(D.check('io parlo', ['parlo'], true).ok, true, 'optional subject pronoun');
// dashes and similar punctuation are folded the same way on the key and on what was typed; a real hyphen still counts
eq(D.check('e\u2013mail', ['e-mail'], true).ok, true, 'en dash matches hyphen');
eq(D.check('e\u2014mail', ['e-mail'], true).ok, true, 'em dash matches hyphen');
eq(D.check('e\u2212mail', ['e-mail'], true).ok, true, 'minus sign matches hyphen');
eq(D.check('e-mail', ['e\u2013mail'], true).ok, true, 'key dash is folded too');
eq(D.check('par\u00ADlo', ['parlo'], true).ok, true, 'soft hyphen is not a letter');
eq(D.check('parlo', ['par-lo'], true).ok, false, 'a real hyphen is not optional');
eq(D.check('par-lo', ['parlo'], true).ok, false, 'typing a hyphen does not match a plain word');
// accent policy: strict (the app default) rejects a missing accent; lenient accepts it only when that setting is off
eq(D.check('e', ['è'], true).ok, false, 'accents: strict rejects a missing accent');
eq(D.check('e', ['è'], false).ok, true, 'accents: optional accepts a missing accent');

// ---------- data integrity ----------
eq(WORDS.length, 1500, 'word count'); eq(new Set(WORDS.map(w => w.id)).size, 1500, 'unique ids');
eq(new Set(WORDS.map(w => w.it + '|' + w.pos)).size, 1500, 'unique headword+pos');
ok(WORDS.every((w, i) => w.rank === i + 1), 'ranks 1..1500 in order');
{
  const par = BY.parente; ok(par && par.pos === 'n' && par.g === 'mf' && par.en === 'relative, family member', 'parente restored');
  eq(par && par.pl, 'parenti', 'parente plural'); eq(M.nounPlural(par).pl, 'parenti', 'parente plural from the engine');
  ok(!BY.esprimere, 'esprimere dropped (lowest news-lifted word)');
  const i = WORDS.findIndex(w => w.it === 'parente');
  ok(i > 0 && WORDS[i - 1].freq >= par.freq && WORDS[i + 1].freq <= par.freq, 'parente sits at its frequency');
}
ok(WORDS.every(w => w.en && w.en.trim() && !/[A-Z]{3,}|\bTODO\b|\?\?/.test(w.en)), 'every word has a clean gloss');
ok(WORDS.every(w => /^[a-zàèéìòù']+$/.test(w.it)), 'headwords lowercase Italian letters');
ok(WORDS.filter(w => w.pos === 'n').every(w => ['m', 'f', 'mf'].includes(w.g)), 'every noun has a gender');
ok(WORDS.filter(w => w.pos === 'adj').every(w => Array.isArray(w.forms) && w.forms.length === 4), 'every adjective has 4 forms');
ok(WORDS.filter(w => w.pos === 'v').every(w => ['are', 'ere', 'ire', 'isc'].includes(w.conj) && ['a', 'e', 'a/e'].includes(w.aux || 'a')), 'every verb has class + aux');
ok(WORDS.filter(w => w.pos === 'v').every(w => w.conj === 'isc' ? /ire$/.test(w.it) : w.it.endsWith(w.conj === 'ere' ? 'rre' : 'xx') || w.it.endsWith(w.conj === 'ere' ? 'ere' : w.conj === 'are' ? 'are' : 'ire') || /(rre|ere)$/.test(w.it)), 'verb class matches ending');
const dc = require('./datacheck.js').check(); eq(dc, [], 'cross-check vs Wiktionary + Morph-it: unreviewed discrepancies');

// ---------- drills: every combo × every word yields a sane question ----------
const UALL = D.buildUnits(WORDS, D.DF), CTX = { agrNouns: D.agrNouns(WORDS) }, BID = {}; WORDS.forEach(w => BID[w.id] = w);
let nq = 0, bad = [];
ok(CTX.agrNouns.length >= 8, 'agreement nouns available');
for (const c of Object.keys(UALL)) for (const id of UALL[c]) {
  const q = D.makeQ(c, BID[id], CTX, () => 0.37); nq++;
  if (!q) { bad.push(c + ' ' + id + ': null'); continue; }
  if (!q.answers.length || q.answers.some(a => !a)) bad.push(c + ' ' + id + ': empty answer');
  if (!q.answers.every(a => D.check(a, q.answers, true).ok)) bad.push(c + ' ' + id + ': answers rejected');
  if (!q.valid.length || !q.rows.length) bad.push(c + ' ' + id + ': no identify data');
  else { const want = q.valid[0]; if (!D.idRight(q, want)) bad.push(c + ' ' + id + ': idRight rejects valid'); }
  if (q.rows.some(r => !r.opts.some(([v]) => q.valid.some(x => x[r.key] === v)))) bad.push(c + ' ' + id + ': right chip missing');
}
eq(bad.slice(0, 10), [], 'drill questions (' + nq + ' checked)');
ok(nq > 10000, 'many drill questions generated: ' + nq);
for (const k of ['verb', 'art', 'agr']) ok(Object.keys(UALL).some(c => D.kindOf(c) === k), 'combos of kind ' + k);
for (const t of ['pres', 'pp', 'imp', 'fut']) for (const g of ['are', 'ere', 'ire', 'isc', 'irr']) ok(Object.keys(UALL).some(c => c.startsWith('v' + g + '|' + t + '.')), 'combos v' + g + '|' + t);
ok(Object.keys(UALL).every(c => D.comboLabel(c) && D.comboAnchor(c)), 'every combo has a label and cheat-sheet anchor');
// spot checks of generated questions
const Qf = (c, it) => D.makeQ(c, BY[it], CTX, () => 0.1);
eq(Qf('virr|pres.1s', 'essere').answers, ['sono'], 'drill: essere io'); eq(Qf('vare|fut.3p', 'parlare').answers, ['parleranno'], 'drill: parleranno');
const keyFor = (it, re) => Object.keys(UALL).find(c => re.test(c) && UALL[c].includes(BY[it].id));
ok(keyFor('andare', /\|pp\./), 'andare in pp drills');
const qa = D.makeQ(keyFor('andare', /\|pp\.1s/) || 'virr|pp.1s', BY.andare, CTX, () => 0.1); ok(qa && qa.answers.some(a => /^sono andat[oa]$/.test(a)), 'drill: sono andato/a');
const qart = D.makeQ(keyFor('studente', /^art\|def\.m\.s/), BY.studente, CTX, () => 0.1); eq(qart && qart.answers, ['lo studente'], 'drill: lo studente');
const qp = D.makeQ(keyFor('studente', /^art\|def\.m\.p/), BY.studente, CTX, () => 0.1); eq(qp && qp.answers, ['gli studenti'], 'drill: gli studenti');
for (const [it, re, want] of [['idea', /^art\|ind/, ["un'idea"]], ['amico', /^art\|ind/, ['un amico']], ['zio', /^art\|ind/, ['uno zio']], ['zio', /^art\|def\.m\.p/, ['gli zii']], ['uovo', /^art\|def\.m\.p|^art\|def\.f\.p/, ['le uova']]])
  if (BY[it]) { const k = keyFor(it, re); const q = k && D.makeQ(k, BY[it], CTX, () => 0.1); eq(q && q.answers, want, 'drill: ' + want[0]); }
// refl/impers verbs excluded
ok(!Object.values(UALL).some(ids => ids.some(id => BID[id].refl || BID[id].impers)), 'reflexive/impersonal verbs not drilled');

// ---------- drill settings: single selections (regression: only "Passato prossimo" selected still asked for the tense) ----------
const dfWith = (g, v) => Object.assign({}, D.DF, { [g]: v });
// onset of the word an article combo is about (feminine plurals have no onset in the key: use the words' plurals)
const artOnset = (c, ids) => { const k = c.split('|')[1].split('.'); if (k[0] === 'ind') return k[2]; if (k[3]) return k[3];
  const os = new Set(ids.map(id => { const o = M.onset(D.plOf(BID[id]).pl); return o === 'z' ? 'c' : o; })); return os.size === 1 ? [...os][0] : 'mixed'; };
for (const [g, vals] of Object.entries(D.DF)) for (const v of vals) {
  const U1 = D.buildUnits(WORDS, dfWith(g, [v])), cs = Object.keys(U1);
  const okC = c => { const kd = D.kindOf(c), [pd, key] = c.split('|'), k = key.split('.');
    switch (g) {
      case 'types': return kd === v;
      case 'tenses': return kd !== 'verb' || k[0] === v;
      case 'groups': return kd !== 'verb' || pd === 'v' + v;
      case 'persons': return kd !== 'verb' || k[1][0] === v;
      case 'vnums': return kd !== 'verb' || k[1][1] === v;
      case 'arts': return kd !== 'art' || k[0] === v;
      case 'agen': return kd !== 'art' || k[1] === v;
      case 'anum': return kd !== 'art' || (k[0] === 'ind' ? 's' : k[2]) === v;
      case 'onsets': return kd !== 'art' || artOnset(c, U1[c]) === v;
      case 'acls': return kd !== 'agr' || pd === 'agr:' + v;
      case 'jgen': return kd !== 'agr' || k[0] === v;
      case 'jnum': return kd !== 'agr' || k[1] === v;
    } throw new Error('untested setting ' + g); };
  ok(cs.length && cs.every(okC), 'settings: only ' + g + '=' + v + ' gives only matching forms (' + cs.length + ')');
}
eq([...D.poolTenses(['vare|pp.1s', 'virr|pp.3p', 'art|def.m.s.c'])], ['pp'], 'poolTenses: one tense');
eq([...D.poolTenses(Object.keys(UALL))].sort(), ['imp', 'fut', 'pp', 'pres'].sort(), 'poolTenses: all tenses');
for (const t of D.DF.tenses) {
  const U1 = D.buildUnits(WORDS, Object.assign({}, D.DF, { types: ['verb'], tenses: [t] })), ts = D.poolTenses(Object.keys(U1));
  let n = 0; const badT = [];
  for (const c of Object.keys(U1)) for (const id of U1[c].slice(0, 3)) {
    const q = D.makeQ(c, BID[id], Object.assign({}, CTX, { tenses: ts }), () => 0.37), st = D.idSetup(q), tr = q.rows.find(r => r.key === 't'); n++;
    if (q.t !== t || tr.opts.length !== 1 || tr.opts[0][0] !== t) badT.push(c + ': tense row ' + JSON.stringify(tr.opts));
    if (st.sel.t !== t || !st.fixed.has('t') || st.open !== 1) badT.push(c + ': tense not pre-selected');
    if (!q.valid.some(v => v.t === t && D.idRight(q, Object.assign({}, st.sel, { p: v.p })))) badT.push(c + ': picking only the person fails');
  }
  eq(badT.slice(0, 5), [], 'identify with only ' + t + ': tense pre-selected and fixed (' + n + ' questions)');
}
{ // two tenses: both offered, nothing pre-selected; no settings info: all four offered
  const q = D.makeQ('vare|imp.2s', BY.parlare, Object.assign({}, CTX, { tenses: new Set(['imp', 'fut']) }));
  eq(q.rows[0].opts.map(o => o[0]), ['imp', 'fut'], 'identify: only the enabled tenses are offered');
  eq(D.idSetup(q).open, 2, 'identify: two tenses -> tense and person both open');
  eq(D.makeQ('vare|imp.2s', BY.parlare, CTX).rows[0].opts.length, 4, 'identify: no tense info -> all four tenses');
  const qd = D.makeQ(keyFor('studente', /^art\|def\.m\.s/), BY.studente, CTX), qi = D.makeQ(keyFor('studente', /^art\|ind/), BY.studente, CTX);
  ok(qd.rows[0].opts.every(o => D.DEF_ARTS.includes(o[0])) && qi.rows[0].opts.every(o => D.IND_ARTS.includes(o[0])), 'identify: article choices match the article type');
  const inv = WORDS.find(w => D.adjOk(w) && D.aclass(w) === 'inv'), qa = inv && D.makeQ('agr:inv|f.p', inv, CTX, () => 0.3);
  ok(!qa || D.idSetup(qa).open === 0, 'identify: invariable adjective has nothing to pick (asked typed instead)');
}

// ---------- person / number, article and agreement settings (maximum settings) ----------
eq(Object.keys(D.DF).sort(), ['acls', 'agen', 'anum', 'arts', 'groups', 'jgen', 'jnum', 'onsets', 'persons', 'tenses', 'types', 'vnums'], 'settings: all groups');
{ // feminine plural definite combos with an onset filter: every word's plural starts with an allowed sound
  for (const o of D.DF.onsets) { const U1 = D.buildUnits(WORDS, dfWith('onsets', [o])), bad = (U1['art|def.f.p'] || []).filter(id => { const x = M.onset(D.plOf(BID[id]).pl); return (x === 'z' ? 'c' : x) !== o; });
    eq(bad.length, 0, 'settings: onset ' + o + ' also filters feminine plurals'); }
  eq(Object.keys(D.buildUnits(WORDS, Object.assign({}, D.DF, { types: ['art'], arts: ['ind'], anum: ['p'] }))).length, 0, 'settings: indefinite + plural only -> nothing (no indefinite plural)');
  const old = D.buildUnits(WORDS, { types: D.DF.types, tenses: D.DF.tenses, groups: D.DF.groups, arts: D.DF.arts });   // settings saved before the new groups existed
  eq(Object.keys(old).length, Object.keys(UALL).length, 'settings: missing groups default to all');
}
{ // comboArt agrees with the article every question actually asks for (except gli dei, irregular; Identify always offers the real answer)
  const bad = []; for (const c of Object.keys(UALL).filter(c => D.kindOf(c) === 'art')) for (const id of UALL[c]) { const q = D.makeQ(c, BID[id], CTX, () => 0.2); if (q.art !== D.comboArt(c) && BID[id].it !== 'dio') bad.push(c + ' ' + BID[id].it + ' ' + q.art); }
  eq(bad.slice(0, 5), [], 'comboArt matches every article question');
}
// Identify with a single person / number: only enabled persons offered, a lone one pre-selected and fixed
for (const per of D.DF.persons) for (const num of D.DF.vnums) {
  const U1 = D.buildUnits(WORDS, Object.assign({}, D.DF, { types: ['verb'], persons: [per], vnums: [num] })), pool = D.poolInfo(Object.keys(U1)), want = per + num;
  const bad = []; let n = 0;
  if (!Object.keys(U1).length || !Object.keys(U1).every(c => c.endsWith('.' + want))) bad.push('units');
  for (const c of Object.keys(U1).slice(0, 40)) { const id = U1[c][0], q = D.makeQ(c, BID[id], Object.assign({}, CTX, { pool }), () => 0.6), st = D.idSetup(q), pr = q.rows.find(r => r.key === 'p'); n++;
    if (pr.opts.length !== 1 || pr.opts[0][0] !== want || st.sel.p !== want || !st.fixed.has('p')) bad.push(c + ' person row ' + JSON.stringify(pr.opts));
    if (st.open !== 1 || !q.valid.some(v => v.p === want && D.idRight(q, Object.assign({}, st.sel, { t: v.t })))) bad.push(c + ' picking only the tense fails'); }
  eq(bad.slice(0, 5), [], 'identify with only ' + want + ': person pre-selected and fixed (' + n + ' questions)');
}
{ // person + tense both single: nothing left to pick -> typed; plural only: three persons offered
  const pool = D.poolInfo(Object.keys(D.buildUnits(WORDS, Object.assign({}, D.DF, { types: ['verb'], tenses: ['fut'], persons: ['2'], vnums: ['s'] }))));
  eq(D.idSetup(D.makeQ('vare|fut.2s', BY.parlare, Object.assign({}, CTX, { pool }))).open, 0, 'identify: single tense + single person -> asked typed');
  const pp = D.poolInfo(Object.keys(D.buildUnits(WORDS, Object.assign({}, D.DF, { types: ['verb'], vnums: ['p'] }))));
  eq(D.makeQ('vare|pres.2p', BY.parlare, Object.assign({}, CTX, { pool: pp })).rows[1].opts.map(o => o[0]), ['1p', '2p', '3p'], 'identify: plural only -> noi/voi/loro offered');
  eq(D.makeQ('vare|pres.2p', BY.parlare, CTX).rows[1].opts.length, 6, 'identify: no pool -> all six persons');
}
{ // articles: choices limited to what the settings can ask
  const cases = [[{ agen: ['f'], arts: ['def'] }, ['la', "l'", 'le']], [{ agen: ['m'], anum: ['p'] }, ['i', 'gli']], [{ arts: ['ind'], onsets: ['v'] }, ['un', "un'"]], [{ arts: ['def'], anum: ['s'], onsets: ['c'] }, ['il', 'la']]];
  for (const [o, want] of cases) {
    const U1 = D.buildUnits(WORDS, Object.assign({}, D.DF, { types: ['art'] }, o)), pool = D.poolInfo(Object.keys(U1)), bad = [];
    if (!Object.keys(U1).length) bad.push('no units');
    for (const c of Object.keys(U1)) { const q = D.makeQ(c, BID[U1[c][0]], Object.assign({}, CTX, { pool }), () => 0.4), got = q.rows[0].opts.map(x => x[0]);
      if (!got.includes(q.art) || got.some(a => !want.includes(a))) bad.push(c + ' ' + got); }
    eq(bad.slice(0, 3), [], 'identify articles with ' + JSON.stringify(o) + ': only ' + want.join(' / '));
  }
  const pool = D.poolInfo(Object.keys(D.buildUnits(WORDS, Object.assign({}, D.DF, { types: ['art'], arts: ['def'], agen: ['m'], anum: ['s'], onsets: ['z'] }))));
  const lo = D.makeQ(keyFor('studente', /^art\|def\.m\.s/), BY.studente, Object.assign({}, CTX, { pool }));
  eq(D.idSetup(lo).open, 0, 'identify: a single possible article (lo) -> asked typed');
}
{ // agreement: forms limited to the enabled gender / number
  const adj = WORDS.find(w => D.adjOk(w) && D.aclass(w) === 'o'), f4 = M.adjForms(adj);
  const pf = D.poolInfo(Object.keys(D.buildUnits(WORDS, Object.assign({}, D.DF, { types: ['agr'], jgen: ['f'] })))), qf = D.makeQ('agr:o|f.p', adj, Object.assign({}, CTX, { pool: pf }), () => 0.3);
  eq(qf.rows[0].opts.map(o => o[0]), [f4[1], f4[3]], 'identify agreement, feminine only: ' + f4[1] + ' / ' + f4[3]);
  const ps = D.poolInfo(Object.keys(D.buildUnits(WORDS, Object.assign({}, D.DF, { types: ['agr'], jgen: ['m'], jnum: ['s'] })))), qs = D.makeQ('agr:o|m.s', adj, Object.assign({}, CTX, { pool: ps }), () => 0.3);
  eq(D.idSetup(qs).open, 0, 'identify agreement, masc. sing. only: nothing to pick -> typed');
  eq(D.makeQ('agr:o|m.s', adj, CTX, () => 0.3).rows[0].opts.length, 4, 'identify agreement, no pool: all four forms');
}
// "And…?": sono is both io and loro. Guesses: one per reading left; a repeat spends none.
{
  const es = BY.essere, q = D.makeQ('virr|pres.1s', es, CTX, () => 0.2), ps = D.andReadings(q);
  eq(ps.map(p => p.t + '.' + p.p).sort(), ['pres.1s', 'pres.3p'], 'sono: io and loro');
  eq(ps.map(p => p.p).sort(), ['1s', '3p'], 'sono readings are 1s and 3p');
  const io = ps.find(p => p.p === '1s'), loro = ps.find(p => p.p === '3p');
  eq(D.andGrade({ t: 'pres', p: '3p' }, ps, [io]).kind, 'new', 'And…?: loro is the other reading');
  eq(D.andGrade({ t: 'pres', p: '1s' }, ps, [io]).kind, 'dup', 'And…?: repeating io is not a new reading');
  eq(D.andGrade({ t: 'imp', p: '3s' }, ps, [io]).kind, 'no', 'And…?: era is not a reading of sono');
  eq(D.idRight(q, { t: 'pres', p: '3p' }), true, 'sono: loro counts as right on the first answer');
  const onlyIo = D.poolInfo(Object.keys(D.buildUnits(WORDS, Object.assign({}, D.DF, { types: ['verb'], persons: ['1'], vnums: ['s'] }))));
  eq(D.andReadings(D.makeQ('virr|pres.1s', es, Object.assign({}, CTX, { pool: onlyIo }))).map(p => p.p), ['1s'], 'sono with only io: no second reading');
  eq(D.andReadings(D.makeQ('vare|pres.1s', BY.parlare, CTX)).length, 1, 'parlo has one reading');
  eq(D.andSpend(1, 'dup', 1, 2), { guesses: 1, named: 1, done: false }, 'And…?: a repeat spends no guess');
  eq(D.andSpend(1, 'no', 1, 2), { guesses: 0, named: 1, done: true }, 'And…?: a wrong guess spends the last one');
  eq(D.andSpend(1, 'new', 1, 2), { guesses: 0, named: 2, done: true }, 'And…?: naming the last reading ends it');
  eq(D.andSpend(2, 'no', 1, 3), { guesses: 1, named: 1, done: false }, 'And…?: a wrong guess leaves the ones still left');
}

// ---------- lessons ----------
eq(LESSONS.length >= 10, true, 'at least 10 lessons');
for (const l of LESSONS) {
  ok(l.id && l.title && l.body && l.tables && l.tables.length && l.quiz, 'lesson complete: ' + l.id);
  if (l.drill) ok(Object.keys(UALL).some(c => new RegExp(l.drill.re).test(c)), 'lesson drill matches combos: ' + l.id);
  if (l.quiz.t === 'drill') ok(Object.keys(UALL).filter(c => new RegExp(l.quiz.re).test(c))
    .reduce((n, c) => n + UALL[c].length, 0) >= 5, 'lesson quiz has combos: ' + l.id);
  if (l.quiz.t === 'mc') ok(l.quiz.qs.every(([q, o, a]) => q && o.length >= 2 && o[a] != null && new Set(o).size === o.length), 'mc quiz well-formed: ' + l.id);
  for (const t of l.tables) if (t.t === 'verbs') for (const v of t.vs) ok(t.tense === 'pp' ? M.pastPart(V(v)) : M.tense(V(v), t.tense).length === 6, 'lesson verb table: ' + v);
}
const DANTE_L = require('../lang/it/dante_lessons.js');
eq(DANTE_L.length, 36, 'dante lessons: 36');
eq(DANTE_L[0].id, 'd-lang', 'dante lessons: language lesson first');
eq(DANTE_L[0].title, "Dante's Italian", 'dante lessons: title');
eq(DANTE_L[1].id, 'd-order', 'word-order lesson follows Dante’s Italian');
eq(DANTE_L[1].title, "Reading Dante's word order", 'word-order lesson title');
ok(DANTE_L[0].read && DANTE_L[0].body && DANTE_L[0].tables && DANTE_L[0].tables.length, 'dante lessons: language lesson is a reading with a form table');
eq(DANTE_L.slice(2).map(l => l.canto), Array.from({ length: 34 }, (_, i) => i + 1), 'dante lessons: cantos 1–34');
ok(DANTE_L.every(l => l.read) && LESSONS.every(l => !String(l.id).startsWith('d-')), 'dante lessons stay out of the grammar list');
{
  const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
  const inf = {};
  for (const line of fs.readFileSync(path.join(root, 'data/dante/inferno.txt'), 'utf8').split('\n')) {
    if (!line) continue;
    const tab = line.indexOf('\t');
    inf[line.slice(0, tab)] = line.slice(tab + 1);
  }
  const heads = new Set();
  for (const file of ['data/packs/core/words.json', 'data/packs/dante/words.json']) {
    JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')).forEach(w => heads.add(w.it));
  }
  let quotes = 0;
  for (const l of DANTE_L) {
    if (!l.canto) continue;
    ok(l.plot && (l.plot.match(/[.!?](?:\s|$)/g) || []).length <= 2 && (l.plot.match(/[.!?](?:\s|$)/g) || []).length >= 1, 'plot length ' + l.canto);
    ok(l.quotes && l.quotes.length >= 2 && l.quotes.length <= 3, '2–3 passages ' + l.canto);
    for (const q of l.quotes) {
      quotes++;
      ok(q.lines && q.lines.length >= 1 && q.gloss && q.gloss.length === q.lines.length && q.en, 'passage shape ' + l.canto + '.' + q.start);
      ok(q.prose && String(q.prose).trim(), 'prose order ' + l.canto + '.' + q.start);
      q.lines.forEach((verse, i) => eq(verse, inf[l.canto + '.' + (q.start + i)], 'quote ' + l.canto + '.' + (q.start + i)));
      q.gloss.forEach(row => row.forEach(tok => { if (tok.to) ok(heads.has(tok.to), 'gloss card ' + tok.to); }));
    }
  }
  ok(quotes >= 68, 'dante lessons quote at least two tercets each');
  for (const q of DANTE_L[1].quotes) q.lines.forEach((verse, i) => eq(verse, inf[q.canto + '.' + (q.start + i)], 'word-order quote ' + q.canto + '.' + (q.start + i)));
  ok(DANTE_L[1].quotes.every(q => q.prose && q.lines.length >= 1), 'word-order lesson has prose for each example');
}
{
  const fs = require('fs'), path = require('path');
  const appSrc = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  ok(/function lessonList\(\)/.test(appSrc) && /DANTE_LESSONS/.test(appSrc) && /indexOf\('dante'\)/.test(appSrc), 'dante lessons follow the pack');
}

// ---------- core: SRS ----------
{
  const ids = ['a', 'b', 'c'], cards = {}, t = 100; let d = SRS.dayState(null, t);
  eq(SRS.counts(cards, ids, t, 2, d), { due: 0, fresh: 2 }, 'srs: new per day');
  const q = SRS.session(cards, ids, t, 2, d); eq(q.items.map(x => x.k), ['r:a', 'r:b'], 'srs: session order');
  SRS.answer({ cards, day: d, queue: q }, q.items.shift(), true, t);
  eq(cards['r:a'], { box: 1, due: 101 }, 'srs: right -> box 1, tomorrow'); eq(cards['p:a'], { box: 0, due: 101 }, 'srs: production card unlocked');
  SRS.answer({ cards, day: d, queue: q }, q.items.shift(), false, t);
  eq(cards['r:b'], { box: 0, due: 100 }, 'srs: wrong -> box 0 today'); eq(q.items.map(x => x.k), ['r:b'], 'srs: missed card re-queued');
  eq(d.nv, 2, 'srs: new words counted once'); eq(SRS.counts(cards, ids, t, 2, d).fresh, 0, 'srs: daily new limit');
  let c = { box: 0, due: 0 }; const seen = []; for (let i = 0; i < 8; i++) { c = SRS.sched(c, true, 0); seen.push(c.due); } eq(seen, [1, 3, 7, 14, 30, 60, 120, 120], 'srs: intervals');
  eq(SRS.dayState({ d: 5, nv: 3 }, 6), { d: 6, nv: 0, extra: 0, dn: 0 }, 'srs: day rollover');
  // a card whose word left the list (pack update) is kept but never reviewed
  const oc = { 'r:gone': { box: 2, due: 1 }, 'r:a': { box: 1, due: 1 } }, od = SRS.dayState(null, t);
  eq(SRS.session(oc, ['a'], t, 0, od).items.map(x => x.k), ['r:a'], 'srs: orphaned card skipped in session');
  eq(SRS.counts(oc, ['a'], t, 0, od).due, 1, 'srs: orphaned card not counted as due'); eq(!!oc['r:gone'], true, 'srs: orphaned card kept');
}
// ---------- core: drill picking + sessions ----------
{
  let st; st = DP.record(st, false, 0, 1); st = DP.record(st, true, 0, 2); ok(DP.acc(st) > 0 && DP.acc(st) < 1, 'drillpick: accuracy');
  eq(DP.weakest({ a: DP.record(null, false, 0, 1), b: DP.record(null, true, 0, 1) }, 5, null, 0.85), ['a'], 'drillpick: weakest');
  const ents = [{ c: 'x', kind: 'k', g: 'g' }, { c: 'y', kind: 'k', g: 'g' }]; let nx = 0, ny = 0;
  let sx; for (let i = 1; i <= 5; i++) sx = DP.record(sx, true, Date.now(), i); const stats = { x: sx };
  for (let i = 0; i < 400; i++) (DP.pickCombo(ents, stats, { q: 101 }) === 'x' ? nx++ : ny++);
  ok(ny > nx, 'drillpick: untried/weak combos favored (' + nx + ' vs ' + ny + ')');
  eq(DP.pickWord([{ id: 'a' }, { id: 'b' }], new Set(['a'])), 'b', 'drillpick: avoid recent word');
  const Q = DS.create(4); let k = 0; const src = { pick: () => ({ c: 'c' + (k % 2), id: 'w' + k++ }), pickRedo: (c, av) => ({ c, id: 'redo' }) };
  const seenQ = []; let it; while ((it = DS.next(Q, src))) { seenQ.push(it.id); DS.answer(Q, it, it.id !== 'w0'); }
  eq(seenQ.length, 5, 'drillsession: one re-ask per miss'); ok(seenQ.includes('redo'), 'drillsession: miss re-asked with another word'); eq(Q.done, Q.total, 'drillsession: progress adds up');
}
// ---------- core: store + packs ----------
let shareTests = Promise.resolve();
{
  const mem = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } };
  const s = Store.create('t.v1', x => Object.assign({ cards: {} }, x), mem);
  s.save({ cards: { 'r:a': { box: 2, due: 9 } } }); eq(s.load().cards['r:a'].box, 2, 'store: round trip');
  const txt = s.exportText(s.load());
  const payload = JSON.parse(txt);
  eq(payload.app, 't.v1', 'store: export stamps app');
  ok(/^\d{4}-\d{2}-\d{2}T/.test(payload.exported), 'store: export stamps exported');
  ok(!('exported' in s.load()), 'store: exported is not live state');
  eq(s.importText(txt).cards['r:a'].due, 9, 'store: export/import');
  const again = JSON.parse(s.exportText(s.importText(txt)));
  eq(again.cards['r:a'].due, 9, 'store: round trip keeps cards');
  eq(again.app, 't.v1', 'store: round trip keeps the app field on the file');
  let threw = false; try { s.importText('{"x":1}'); } catch (e) { threw = true; } ok(threw, 'store: rejects foreign files');
  threw = false; try { s.importText('not json'); } catch (e) { threw = true; } ok(threw, 'store: rejects garbage');
  threw = false; try { s.importText('{"cards":1}'); } catch (e) { threw = true; } ok(threw, 'store: rejects a file with no cards object');
  threw = false; try { s.importText('{"cards":{}}'); } catch (e) { threw = true; } ok(threw, 'store: rejects a missing app field');
  threw = false; try { s.importText('{"app":"latin1400.v1","cards":{"r:a":{"box":1}}}'); } catch (e) { threw = true; } ok(threw, 'store: rejects a Latin export');
  threw = false; try { Store.create('other.v1', x => x, mem).importText(txt); } catch (e) { threw = true; } ok(threw, 'store: rejects other app exports');
  const legacy = Store.importObj('{"cards":{"r:a":{"due":3}}}', 'latin1400.v1', true);
  eq(legacy.cards['r:a'].due, 3, 'store: Latin still accepts a legacy file with no app field');
  threw = false; try { Store.importObj('{"cards":{"r:a":{"due":3}}}', 'italiano1500.v1', false); } catch (e) { threw = true; } ok(threw, 'store: Italian rejects a missing app field');
  const before = { cards: { 'r:a': { due: 1 } } };
  eq(Store.keepIfConfirmed(before, { cards: { 'r:b': { due: 2 } } }, false), before, 'store: cancelling confirm leaves state unchanged');
  eq(Store.keepIfConfirmed(before, { cards: { 'r:b': { due: 2 } } }, true).cards['r:b'].due, 2, 'store: confirm replaces state');
  const bak = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; }, removeItem(k) { delete this.d[k]; } };
  Store.rememberBackup(bak, 'italiano1500.v1', '2026-11-12');
  eq(bak.getItem('italiano1500.v1.lastBackup'), '2026-11-12', 'store: lastBackup is a separate key');
  ok(!txt.includes('lastBackup'), 'store: lastBackup stays out of the file');
  Store.forgetBackup(bak, 'italiano1500.v1');
  eq(bak.getItem('italiano1500.v1.lastBackup'), null, 'store: reset clears lastBackup');
  eq(Store.longDate('2026-11-12'), 'November 12, 2026', 'store: US long date');
  const lateLocal = new Date(2026, 10, 28, 23, 0, 0);
  eq(Store.isoDay(lateLocal), '2026-11-28', 'store: a local 11pm stays on that calendar day');
  eq(Store.fileName('italiano1500', lateLocal), 'italiano1500-progress-2026-11-28.json', 'store: filename uses the local day');
  const eastern = require('child_process').execSync("TZ=America/New_York node -e \"const S=require('./core/store.js'); const d=new Date('2026-11-29T04:00:00Z'); process.stdout.write(S.isoDay(d)+' '+S.fileName('italiano1500', d))\"", { cwd: require('path').join(__dirname, '..'), encoding: 'utf8' });
  eq(eastern, '2026-11-28 italiano1500-progress-2026-11-28.json', 'store: 11pm US Eastern on Nov 28 is not the next UTC day');
  eq(Store.resolvedTheme('auto', true), 'dark', 'store: Auto follows a dark system');
  eq(Store.resolvedTheme('auto', false), 'light', 'store: Auto follows a light system');
  eq(Store.resolvedTheme('dark', false), 'dark', 'store: Dark stays dark when the system is light');
  eq(Store.resolvedTheme('light', true), 'light', 'store: Light stays light when the system is dark');
  eq(Store.themeColor(true, false), '#15130f', 'store: Espresso browser chrome');
  const ItSpeech = require('../lang/it/speech.js');
  const voices = [{ lang: 'en-US', localService: true, name: 'Samantha' }, { lang: 'it-IT', localService: false, name: 'Alice' }, { lang: 'it-IT', localService: true, name: 'Luca' }];
  eq(ItSpeech.pickVoice(voices).name, 'Luca', 'speech: a local Italian voice wins');
  eq(ItSpeech.pickVoice([{ lang: 'it', localService: false, name: 'Remote' }]).name, 'Remote', 'speech: any Italian voice is the fallback');
  eq(ItSpeech.pickVoice([{ lang: 'en-GB', localService: true, name: 'Daniel' }]), null, 'speech: no Italian voice');
  eq(ItSpeech.pickVoice([]), null, 'speech: empty voice list');
  ok(ItSpeech.isItalian('it_IT') && ItSpeech.isItalian('it-IT') && !ItSpeech.isItalian('en-US'), 'speech: Italian language codes');
  eq(JSON.parse(Store.exportText({ cards: { a: 1 }, set: { audio: false } }, 'italiano1500.v1')).set.audio, false, 'speech: Audio off is in the export');
  eq(Store.importObj(Store.exportText({ cards: { a: 1 }, set: { audio: true } }, 'italiano1500.v1'), 'italiano1500.v1', false).set.audio, true, 'speech: Audio survives import');
  eq(Store.themeColor(true, true), '#120c0a', 'store: Inferno night browser chrome');
  eq(Store.backupLine('2026-11-12', '2026-11-20', true), 'Last saved copy: November 12, 2026.', 'store: a recent copy shows the date');
  ok(/It's been a while/.test(Store.backupLine('2026-11-01', '2026-11-15', true)), 'store: 14 days asks for a new copy');
  ok(/It's been a while/.test(Store.backupLine('', '2026-11-15', true)), 'store: progress with no copy asks for one');
  eq(Store.backupLine('', '2026-11-15', false), '', 'store: a fresh start stays quiet');
  const shared = [], downloaded = [];
  const yes = { canShare: () => true, share: async () => { shared.push(1); } };
  shareTests = (async () => {
    eq(await Store.deliver('{"a":1}', 'italiano1500-progress-2026-11-28.json', yes, (n, t) => downloaded.push(n + t)), 'share', 'store: share when the sheet can take a file');
    eq(downloaded.length, 0, 'store: a successful share does not also download');
    eq(await Store.deliver('{"a":1}', 'italiano1500-progress-2026-11-28.json', { canShare: () => false, share: async () => {} }, n => downloaded.push(n)), 'download', 'store: download when share is unavailable');
    eq(downloaded[0], 'italiano1500-progress-2026-11-28.json', 'store: download keeps the json name');
    eq(await Store.deliver('x', 'italiano1500-progress-2026-11-28.json', { canShare: () => true, share: async () => { throw new Error('cancel'); } }, n => downloaded.push('fb:' + n)), 'download', 'store: a cancelled share falls back to download');
  })();
  eq(Store.importObj('{"app":"italiano1500.v1","cards":{"r:a":{"due":4}}}', 'italiano1500.v1', false).cards['r:a'].due, 4, 'store: a txt file is the same JSON');
  let persisted = 0;
  Store.askPersist({ storage: { persist: () => { persisted++; return Promise.resolve(true); } } });
  eq(persisted, 1, 'store: persist is called');
  Store.askPersist({});
  Store.askPersist(null);
  ok(true, 'store: boot works without the storage API');
  eq(Store.homeTip(true), '', 'store: the home-screen tip is hidden in the app wrapper');
  ok(/Add to Home Screen/.test(Store.homeTip(false)), 'store: the web tip names Add to Home Screen');
}
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const mem = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } };
mem.setItem('italiano1500.v1', JSON.stringify({ v: 1, cards: { 'r:casa': { box: 1 } } }));
const migrated = Store.create('italiano1500.v1', s => {
  s.set = s.set || {};
  const pack = Packs.normalize(s.set.pack);
  s.set.pack = pack.id; s.packs = pack.packs;
  return s;
}, mem).load();
eq(migrated.set.pack, 'core', 'saved progress with no pack stays on Modern Italian');
eq(migrated.packs, [], 'saved progress loads no extra pack');
mem.setItem('italiano1500.v1', JSON.stringify({ v: 1, cards: { 'r:casa': { box: 1 } }, set: { pack: 'dante' }, packs: ['core', 'dante'] }));
const switched = Store.create('italiano1500.v1', s => {
  s.set = s.set || {};
  const pack = Packs.normalize(s.set.pack);
  s.set.pack = pack.id; s.packs = pack.packs;
  return s;
}, mem).load();
eq(switched.set.pack, 'dante', 'pack switch keeps Dante');
eq(switched.packs, ['dante'], 'pack switch loads only the Dante extra pack');

const pending = Packs.load('data/packs/', u => Promise.resolve(JSON.parse(fs.readFileSync(path.join(root, u), 'utf8'))), new Set()).then(async r => {
  eq(r.words.length, 1500, 'packs: core loaded'); eq(r.packs.map(p => p.id), ['core', 'dante'], 'packs: index');
  ok(r.packs[0].loaded && r.packs[1].loaded === false, 'packs: dante off by default');
  ok(r.words.every(w => w.pack === 'core'), 'packs: tagged');
  eq(Packs.gid('rome', 'x'), 'rome/x', 'packs: non-core ids prefixed');
  eq(Packs.normalize(undefined).id, 'core', 'pack: missing choice is core');
  eq(Packs.normalize('nope').packs.join(), '', 'pack: unknown choice drops extra packs');
  eq(Packs.normalize('dante'), { id: 'dante', packs: ['dante'] }, 'pack: Dante choice');
  const both = await Packs.load('data/packs/', u => Promise.resolve(JSON.parse(fs.readFileSync(path.join(root, u), 'utf8'))), new Set(['dante']));
  const coreIt = new Set(r.words.map(w => w.it));
  const dante = both.words.filter(w => w.pack === 'dante');
  ok(dante.length > 0 && dante.every(w => w.id.indexOf('dante/') === 0), 'dante ids are prefixed');
  ok(dante.every(w => w.en && String(w.en).trim()), 'dante: every lemma has a gloss');
  ok(dante.every(w => w.count >= 3 && w.ref && w.canto >= 1 && w.line >= 1), 'dante: count and first line');
  ok(dante.every(w => !coreIt.has(w.it)), 'dante: no headword already in core');
  const ids = dante.map(w => w.id); ok(new Set(ids).size === ids.length, 'dante: unique ids');
  ok(dante.filter(w => w.name).every(w => w.nodrill && w.group === 'name'), 'dante names are not drilled');
  ok(dante.filter(w => w.note).every(w => w.nodrill), 'dante notes stay out of form drills');
  const UD = D.buildUnits(both.words, D.DF), inDrill = new Set();
  Object.keys(UD).forEach(k => UD[k].forEach(id => inDrill.add(id)));
  ok(dante.filter(w => w.nodrill).every(w => !inDrill.has(w.id)), 'nodrill words are absent from drill units');
  ok(dante.some(w => !w.nodrill && inDrill.has(w.id)), 'drillable Dante words enter the same drills');
  const ex = JSON.parse(fs.readFileSync(path.join(root, 'data/dante-excluded.json'), 'utf8'));
  const danteIt = new Set(dante.map(w => w.it));
  ok(ex.length > 0 && ex.every(w => w.count === 1 || w.count === 2), 'excluded: counts are 1 or 2');
  ok(ex.every(w => !coreIt.has(w.it) && !danteIt.has(w.it)), 'excluded: not core and not in the pack');
  // service worker precaches every file the page loads
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  ok(/const CACHE = 'italiano1500-v30'/.test(sw), 'sw: cache name');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  const ui = fs.readFileSync(path.join(root, 'core/ui.js'), 'utf8');
  const lessons = fs.readFileSync(path.join(root, 'lang/it/lessons.js'), 'utf8');
  ok(/const VERSION = 'v30'/.test(app), 'app version v30');
  const packsJs = fs.readFileSync(path.join(root, 'core/packs.js'), 'utf8');
  ok(/Modern Italian \+ Dante: Inferno/.test(packsJs) && /label: 'Modern Italian'/.test(packsJs), 'pack labels');
  ok(/Dante: Inferno adds words from the poem/.test(app), 'how it works names Dante: Inferno');
  ok(/classList\.toggle\('theme-descent'/.test(app) && /Prose order/.test(app) && /Lasciate ogne speranza/.test(app), 'descent theme and prose order are in the app');
  ok(/Project Gutenberg eBook #997/.test(app) && /indexOf\('dante'\)/.test(app), 'Dante credits are conditional');
  ok(/<b>Word list:<\/b> frequencies from FrequencyWords/.test(app) && /Made by Eric Ianni\. App code: MIT\. Word data: CC BY-SA 4\.0\. Source: github\.com\/ericianni\/italiano-1500\. Version \$\{VERSION\}\./.test(app), 'about credits');
  ok(/<b>Cards:<\/b> learn a few new words a day/.test(app) && /<b>Cheat sheet:<\/b> all the tables in one place\./.test(app) && /Your progress stays on this device\./.test(app), 'how it works');
  ok(/<b>Sentences in drills<\/b> stay off until you turn them on/.test(app), 'sentences hint');
  ok(/<b>Irregular<\/b> covers only the tenses where a verb is irregular/.test(app), 'irregular hint');
  ok(/With <b>Accents count<\/b>, <i>citta<\/i> for <i>città<\/i> is marked wrong/.test(app), 'accents hint');
  ok(/Ask “And…\?”<\/b> then lets you name the others/.test(app), 'and-more hint');
  ok(!/id="godr"/.test(app) && /Drill answers:/.test(app), 'today goals keep the drill count without a Drills link');
  const drillGoal = dn => dn + ' / ' + 20 + (dn >= 20 ? ' ✓' : '');
  eq(drillGoal(27), '27 / 20 ✓', 'drill goal past 20 shows the real count and a check');
  eq(drillGoal(20), '20 / 20 ✓', 'drill goal just met');
  eq(drillGoal(3), '3 / 20', 'drill goal not yet met');
  ok(/const drillGoal = dn => dn \+ ' \/ ' \+ DAILY_DRILLS \+ \(dn >= DAILY_DRILLS \? ' ✓' : ''\)/.test(app), 'app drill goal formula');
  ok(/Drill answers: <b>\$\{drillGoal\(dn\)\}<\/b>/.test(app) && /Daily goal: \$\{drillGoal\(dn\)\}/.test(app), 'both drill counters use the same display');
  const newGoal = (n, goal) => (n || 0) + ' / ' + goal + ((n || 0) >= goal ? ' ✓' : '');
  eq(newGoal(8, 5), '8 / 5 ✓', 'new words past the goal show the real count and a check');
  eq(newGoal(5, 5), '5 / 5 ✓', 'new words goal just met');
  eq(newGoal(2, 10), '2 / 10', 'new words not yet met');
  ok(/const newGoal = \(n, goal\) => \(n \|\| 0\) \+ ' \/ ' \+ goal \+ \(\(n \|\| 0\) >= goal \? ' ✓' : ''\)/.test(app), 'app new-words goal formula');
  ok(/New words: <b>\$\{newGoal\(d\.nv, goal\)\}<\/b>/.test(app) && !/Math\.min\(d\.nv/.test(app) && !/Math\.min\(dn, DAILY_DRILLS\)/.test(app), 'new words and drills both show the real count');
  ok(/Math\.min\(100, 100 \* n \/ of\)/.test(app), 'goal bar stays capped at 100%');
  ok(/placeholder="Type Italian \(optional\)"/.test(app), 'card typing placeholder');
  ok(/p === 'art' \? 'Articles'/.test(app), 'words filter lists Articles');
  const about = app.slice(app.indexOf('function renderAbout'), app.indexOf('// ---------- shell'));
  const drills = app.slice(app.indexOf('function renderDrills'), app.indexOf('function renderWeak'));
  ok(!/id="sand"|Ask “And…\?”/.test(about), 'About no longer holds And…?');
  ok(/UI\.seg\('sand'/.test(drills) && /S\.set\.andMore/.test(drills), 'And…? lives on How to answer');
  const how = drills.indexOf('How to answer'), what = drills.indexOf('What to drill'), sandAt = drills.indexOf("UI.seg('sand'");
  ok(how >= 0 && sandAt > how && sandAt < what, 'And…? sits above What to drill');
  ok(/<h3>Sentences<\/h3>[\s\S]*Questions per set[\s\S]*id="tdone"[\s\S]*Your choices are saved automatically/.test(drills), 'sentences, then set length, then Done');
  ok(/Seen in drills so far:/.test(drills), 'seen in drills line');
  ok(/Cheat sheet — verb and noun tables/.test(drills), 'cheat sheet button names the tables');
  ok(/<select id="pack" aria-label="Pack"><option value="core"/.test(about) && />Dante: Inferno<\/option>/.test(about), 'pack dropdown');
  ok(/The core word list is always included\. One added pack can be on at a time\./.test(about), 'pack helper');
  ok(about.indexOf('id="pack"') < about.indexOf('New words per day') && about.indexOf('New words per day') > 0, 'pack select is first in Settings');
  ok(/Export progress/.test(about) && !/location\.reload/.test(about), 'export label; pack switch does not reload');
  const aboutOrder = ['>Settings<', 'Your progress', 'How it works', 'Word packs', 'Sources &amp; credits', 'Your privacy'].map(s => about.indexOf(s));
  ok(/Italiano 1500 has no accounts, ads, or tracking\. Your progress is saved only on this device\. It leaves the device only if you export or share a copy\. The optional feedback form below is run by Google Forms\./.test(about), 'privacy note');
  ok(/Export a copy to back it up or move it to another device\./.test(about) && /Store\.homeTip\(window\.Capacitor\)/.test(about) && /Store\.askPersist\(navigator\)/.test(app) && /accept="\.json,\.txt,application\/json,text\/plain"/.test(about), 'progress card, tip, and persist');
  ok(/appearance: 'auto'/.test(app) && /UI\.seg\('slook', \[\['auto', 'Auto'\], \['light', 'Light'\], \['dark', 'Dark'\]\]/.test(app) && /function applyAppearance\(\)/.test(app) && /classList\.toggle\('dark-inferno'/.test(app) && /classList\.toggle\('dark-espresso'/.test(app), 'appearance setting and dark classes');
  ok(/aria-label="Play pronunciation"/.test(app) && /u\.lang = 'it-IT'/.test(app) && /u\.rate = 0\.9/.test(app) && /voiceschanged/.test(app) && /synth\.cancel\(\)/.test(app) && /No Italian voice found on this device/.test(app) && /UI\.seg\('saud'/.test(app) && /audio: true/.test(app), 'speech buttons, voice, and Audio setting');
  ok(/English → Italian<\/div><div class="english"/.test(app), 'english card hides the Italian until you answer');
  ok(/data-theme/.test(html) && /prefers-color-scheme: dark/.test(html), 'theme is set before the stylesheet');
  ok(/html\[data-theme="dark"\]\[data-pack="core"\]\{--bg:#15130f;--card:#201d18;--ink:#eee8de;--muted:#a59b8e;--line:#352f27;--accent:#7cc48a;--accent-ink:#0f1a11;--good:#66bb6a;--bad:#ef6c6c;--hard:#f0a540;--easy:#64a8f0;--soft:#2a261f/.test(css), 'Espresso values stay exact');
  ok(/body\.theme-descent\.dark-inferno\{/.test(css) && /--bg:#120c0a;--card:#1c1410/.test(css) && /html\[data-theme="dark"\] \.opts button\.right/.test(css) && /color:var\(--accent-ink\)/.test(css), 'Inferno night and dark fill-button ink');
  ok(/target="_blank" rel="noopener">Send feedback or report a mistake<\/a>/.test(about) && /https:\/\/docs\.google\.com\/forms\/d\/e\/1FAIpQLScf3Tjl_imDAjzyN4wqziyCnQGW7e4EgbsVOiY2AWA9qiSMqg\/viewform/.test(about), 'feedback form link');
  ok(about.indexOf('Your privacy') < about.indexOf('href="privacy.html">Privacy policy</a>') && about.indexOf('Privacy policy</a>') < about.indexOf('Send feedback') && about.indexOf('Sources &amp; credits') < about.indexOf('Your privacy'), 'privacy policy and feedback links sit under the privacy note, after credits (same order as Latin 1400)');
  ok(/!window\.Capacitor && typeof speechSynthesis/.test(app) && /\$\{window\.Capacitor \? '' : `<div class="small muted chiph">Audio<\/div>/.test(about), 'Android app hides the Audio setting and speaker buttons');
  ok(/Free to use and share\./.test(about) && !/classroom use/.test(about) && about.indexOf('<b>Word list:</b>') < about.indexOf('Free to use and share.') && about.indexOf('Free to use and share.') < about.indexOf('Made by Eric Ianni'), 'free-to-share line sits above Made by, as in Latin 1400');
  const setOrder = ["<select id=\"pack\"", "UI.seg('slook'", "UI.seg('snew'", "UI.seg('sacc'", "UI.seg('saud'"].map(x => about.indexOf(x));
  ok(setOrder.every((n, i) => n >= 0 && (i === 0 || n > setOrder[i - 1])), 'settings order matches Latin 1400: Pack, Appearance, New words, Accents, Audio');
  ok(aboutOrder.every((n, i) => n >= 0 && (i === 0 || n > aboutOrder[i - 1])), 'about section order');
  const quiz = app.slice(app.indexOf('function renderQuiz'), app.indexOf('function renderList'));
  ok(/Quick quiz · 10 questions/.test(quiz) && /Quiz results don’t change your review schedule/.test(quiz) && !/save\(/.test(quiz) && !/SRS\.answer/.test(quiz), 'quick quiz is off the schedule');
  ok(/Learn 5 more words<\/button><button class="grow" id="goquiz">Quick quiz<\/button>/.test(app), 'quiz button sits with Learn 5 more');
  ok(/Quick quiz \(doesn’t affect your schedule\)/.test(app), 'quiz link while cards are due');
  ok(/<div class="card sheetcard"><div class="sheet">\$\{cheatHTML\(\)\}<\/div><\/div>/.test(app), 'cheat sheet wraps in a sheet card');
  ok(/Tap a heading to open it\./.test(app) && !/Endings are in <b>bold<\/b>/.test(app), 'cheat sheet intro; Italian shows the whole form');
  ok(!/\.packseg/.test(css) && !/id="spack"/.test(app), 'stacked pack buttons are gone');
  ok(/\.card\.sheetcard\{padding:18px 16px\}/.test(css), 'sheet card padding');
  ok(/details\.cs summary\{cursor:pointer;padding:6px 0;list-style:none/.test(css) && /details\.cs summary::before\{content:""/.test(css), 'custom disclosure triangle');
  ok(/margin:0 0 8px;padding:8px 0/.test(css) && /\.ovbody \.jump\{top:-8px;margin:-8px -16px 8px/.test(css), 'jump stays inside the card; overlay jump still bleeds');
  ok(/Back to drill ✕/.test(ui), 'overlay closes with Back to drill');
  ok(/class="lfilters"/.test(app) && /\.lfilters\{display:flex;flex-direction:column/.test(css), 'word filters stack');
  ok(/min-width:720px\) and \(max-width:1179px\)/.test(css) && /grid-template-areas:"nav nav nav"/.test(css), 'tablet top tab bar from 720px');
  ok(/min-width:1180px/.test(css) && /grid-template-columns:188px minmax\(0,760px\)/.test(css) && /#ll\.list\{display:grid/.test(css), 'wide sidebar and two-column lists');
  ok(/<span class="muted">›<\/span>/.test(app), 'lesson rows have a chevron');
  ok(/Stop whenever you like — every answer is saved\./.test(app) && /Stop — progress is saved/.test(app), 'stop copy uses an em dash');
  ok(/Start \(\$\{SESSION_MAX\} cards\)/.test(app), '30-card session label stays');
  ok(/Show more \(\$\{chunks\.length - LN\} left\)/.test(app), 'show more keeps the remaining count');
  ok(/Uses your drill settings\./.test(app) && !/About tab/.test(app), 'test mode points at drill settings');
  ok(/Typed answers check accents unless you make them optional in Settings/.test(lessons), 'lesson 1 accent sentence');
  ok(/input\[type=text\]\{font-family:Georgia,serif;font-size:1\.25rem\}/.test(css), 'typed answer font stays 1.25rem');
  // 320px phone: main 16+16, card 18+18, input padding 14+14, border 1+1. Root font is 17px.
  const inner = 320 - 16 * 2 - 18 * 2 - 14 * 2 - 1 * 2;
  eq(inner, 222, 'card input inner width at 320px');
  ok(inner > 212, 'Type Italian (optional) fits at 1.25rem without shrinking');
  const assets = [...sw.matchAll(/'([^']+\.(?:js|css|json|png|html|webmanifest))'/g)].map(m => m[1]);
  for (const a of assets) ok(fs.existsSync(path.join(root, a)), 'sw asset exists: ' + a);
  for (const m of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) ok(assets.includes(m[1]), 'index asset precached: ' + m[1]);
});

// ---------- hand spot-check sample (reviewed against Treccani/Wiktionary by hand; frozen here) ----------
const SPOT = { casa: ['f', 'case'], uomo: ['m', 'uomini'], mano: ['f', 'mani'], problema: ['m', 'problemi'], città: ['f', 'città'], amico: ['m', 'amici'], giorno: ['m', 'giorni'],
  notte: ['f', 'notti'], volta: ['f', 'volte'], tempo: ['m', 'tempi'], vita: ['f', 'vite'], padre: ['m', 'padri'], madre: ['f', 'madri'], figlio: ['m', 'figli'], occhio: ['m', 'occhi'],
  luogo: ['m', 'luoghi'], gioco: ['m', 'giochi'], medico: ['m', 'medici'], film: ['m', 'film'], foto: ['f', 'foto'], braccio: ['m', 'braccia'], dito: ['m', 'dita'], porta: ['f', 'porte'],
  acqua: ['f', 'acque'], cosa: ['f', 'cose'], posto: ['m', 'posti'], lavoro: ['m', 'lavori'], mondo: ['m', 'mondi'], parte: ['f', 'parti'], fine: ['f', 'fini'], amore: ['m', 'amori'] };
for (const it in SPOT) { const w = BY[it]; if (!w) { ok(false, 'spot: missing ' + it); continue; } eq([w.g, M.nounPlural(w).pl], SPOT[it], 'spot noun ' + it); }

require('./sentences.js')(eq, ok);

Promise.all([pending, shareTests]).then(() => {
  console.log(fails.map(f => 'FAIL ' + f).join('\n'));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
