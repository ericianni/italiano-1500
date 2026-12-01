/* Italiano 1500 — app shell. Language-agnostic logic lives in core/ (SRS, drill picking, drill sets, storage, packs, UI helpers);
   Italian grammar lives in lang/it/ (morph.js engine, drills.js question builder, lessons.js). */
(function () {
  'use strict';
  const { $, $$, esc, shuffle } = UI;
  const M = window.ItMorph, D = window.ItDrills, LS = window.LESSONS;
  const KEY = 'italiano1500.v1';
  const VERSION = '1.0';
  const store = Store.create(KEY, fix);
  const DAILY_DRILLS = 20, SESSION_MAX = 30, WEAK_N = 12, WEAK_MAX = 0.85;
  const ACC_KEYS = ['à', 'è', 'é', 'ì', 'ò', 'ù', '’'];
  const PACK_BADGE = '<span class="pack-badge"><svg class="ico-laurel" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M12 21.2C7.2 18.2 5.6 13.2 6.8 6.4"/><path d="M12 21.2C16.8 18.2 18.4 13.2 17.2 6.4"/></g><g fill="currentColor"><path d="M8.16 18.31Q7.5 15.96 5.05 16.14Q5.72 18.49 8.16 18.31Z"/><path d="M6.99 14.67Q5.73 12.56 3.42 13.37Q4.67 15.48 6.99 14.67Z"/><path d="M6.6 11.03Q4.93 9.23 2.84 10.5Q4.5 12.3 6.6 11.03Z"/><path d="M7.39 7.55Q5.16 6.54 3.72 8.53Q5.96 9.54 7.39 7.55Z"/><path d="M15.84 18.31Q18.28 18.49 18.95 16.14Q16.5 15.96 15.84 18.31Z"/><path d="M17.01 14.67Q19.33 15.48 20.58 13.37Q18.27 12.56 17.01 14.67Z"/><path d="M17.4 11.03Q19.5 12.3 21.16 10.5Q19.07 9.23 17.4 11.03Z"/><path d="M16.61 7.55Q18.04 9.54 20.28 8.53Q18.84 6.54 16.61 7.55Z"/></g></svg>Dante: Inferno</span>';
  const GATE_ORN = '<div class="gate-orn"><svg class="ico-gate" viewBox="0 0 72 60" aria-hidden="true"><path fill="#2a1610" d="M13 58V32C13 20 22 10 36 4.5 50 10 59 20 59 32v26z"/><path fill="#f07a3a" fill-opacity=".35" d="M13 58V32C13 20 22 10 36 4.5 50 10 59 20 59 32v26z"/><path fill="none" stroke="#7a2410" stroke-width="2.2" d="M8 58V33C8 19 20 8.5 36 2.5 52 8.5 64 19 64 33v25"/><path fill="none" stroke="#7a2410" stroke-width="1.2" d="M14 58V33C14 21.5 23 11.5 36 6.2 49 11.5 58 21.5 58 33v25"/><path fill="none" stroke="#c2410c" stroke-width="1.1" d="M36 5.5V58"/><path fill="none" stroke="#7a2410" stroke-width="1.8" d="M5 58h62"/><path fill="#ffb060" d="M36 51.5c-1.4 0-2.6-2.6-2.3-4.7.2 1.3 1.1 1.7 1.3 1.4C34.8 46.4 35.4 45 36.2 44c1.3 2 3.4 3.6 3.4 5.7 0 1.6-1.5 1.8-3.6 1.8z"/></svg><div class="gate-inscr">Lasciate ogne speranza</div></div>';
  const POS = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', prep: 'preposition', conj: 'conjunction', pron: 'pronoun', det: 'determiner', int: 'interjection', num: 'number', art: 'article' };
  const CONJ = { are: '-are', ere: '-ere', ire: '-ire', isc: '-ire (-isc-)' };
  let W = [], BY = {}, BYIT = {}, CARD = {}, PACKS = [], S, U = {}, UALL = {}, CTX = {}, Q = null, TAB = 'today';
  let TEST = null;   // Test mode: { id, snap }. Nothing is saved while it is on; leaving it restores the snapshot.

  function fix(s) {
    s = s || {};
    s.v = 1; s.cards = s.cards || {}; s.lessons = s.lessons || {}; s.dst = s.dst || {}; s.ds = s.ds || { w: {} }; s.ds.w = s.ds.w || {}; s.dq = s.dq || 0;
    s.set = Object.assign({ newPerDay: 10, strict: true, dlen: 10, dmode: 'type', andMore: true, appearance: 'auto', audio: true }, s.set || {});
    s.set.appearance = s.set.appearance === 'light' || s.set.appearance === 'dark' ? s.set.appearance : 'auto';
    s.set.audio = s.set.audio === false ? false : true;
    const df = s.set.df || {}; s.set.df = {};
    for (const g of Object.keys(D.DF)) s.set.df[g] = Array.isArray(df[g]) ? df[g].filter(x => D.DF[g].includes(x)) : D.DF[g].slice();
    // Sentences in drills. Off until the learner turns them on. Not chip lists: three settings only.
    s.set.df.sent = df.sent === true;
    s.set.df.stype = df.stype === 'tr' || df.stype === 'id' || df.stype === 'both' ? df.stype : 'both';
    s.set.df.sdir = df.sdir === 'ie' || df.sdir === 'ei' || df.sdir === 'both' ? df.sdir : 'ie';
    const pack = Packs.normalize(s.set.pack);
    s.set.pack = pack.id;
    s.packs = pack.packs;
    s.day = SRS.dayState(s.day, SRS.dayNum());
    return s;
  }
  const save = () => { if (TEST) return; store.save(S); };
  const today = () => SRS.dayNum();
  const day = () => (S.day = SRS.dayState(S.day, today()));
  const V = () => $('#view');

  // ---------- word helpers ----------
  const hasArt = w => w.pos === 'n' && (w.g === 'm' || w.g === 'f' || w.g === 'mf');
  function artHead(w) {          // the headword as a card shows it: with its article for nouns
    if (!hasArt(w)) return w.it;
    if (w.g === 'mf') { const m = M.defArt(w.it, 'm', 's'), f = M.defArt(w.it, 'f', 's'); return m === f ? M.withArt(m, w.it) : m + '/' + f + ' ' + w.it; }
    if (w.pltant) return M.withArt(M.defArt(w.it, w.g, 'p'), w.it);
    return M.withArt(M.defArt(w.it, w.g, 's'), w.it);
  }
  function heads(w) {            // typed answers accepted for English -> Italian
    const out = [w.it];
    if (hasArt(w)) {
      const gs = w.g === 'mf' ? ['m', 'f'] : [w.g];
      for (const g of gs) out.push(M.withArt(M.defArt(w.it, g, w.pltant ? 'p' : 's'), w.it));
    }
    if (w.alt) out.push(...[].concat(w.alt));
    return out;
  }
  function info(w) {
    if (w.name) return 'name';
    if (w.pos === 'n') {
      if (w.nodrill) return 'noun' + (w.g === 'f' ? ', f.' : w.g === 'm' ? ', m.' : w.g === 'mf' ? ', m./f.' : '');
      if (w.g === 'mf') return 'noun, m./f.' + (w.pl && w.pl !== w.it ? ', pl. ' + w.pl : '');
      const g = w.g === 'f' ? 'f.' : 'm.';
      if (w.pltant) return 'noun, ' + g + ' pl. (plural only)';
      if (w.sg) return 'noun, ' + g + ' (usually no plural)';
      const p = D.plOf(w);
      if (p.pl === w.it) return 'noun, ' + g + ', invariable (pl. ' + M.withArt(M.defArt(w.it, p.g, 'p'), w.it) + ')';
      return 'noun, ' + g + ', pl. ' + M.withArt(M.defArt(p.pl, p.g, 'p'), p.pl) + (p.g !== w.g ? ' (' + p.g + '.)' : '') + (w.fem ? ' · female: ' + w.fem : '');
    }
    if (w.pos === 'adj' && w.forms) return 'adjective, ' + [...new Set(w.forms)].join(' / ');
    if (w.pos === 'v' && w.conj) return 'verb, ' + CONJ[w.conj] + (w.irr ? ', irregular' : '') + (w.refl ? ', usually reflexive' : '') + ' · aux. ' + ({ a: 'avere', e: 'essere', 'a/e': 'avere or essere' })[w.aux || 'a'];
    if (w.pos === 'v') return 'verb';
    return POS[w.pos] || w.pos;
  }
  const verb = it => BYIT[it] && BYIT[it].pos === 'v' ? BYIT[it] : { it, conj: M.cls(it), aux: 'a' };
  const noun = (it, g) => BYIT[it] && BYIT[it].pos === 'n' ? BYIT[it] : { it, g };
  const adj = it => BYIT[it] && BYIT[it].forms ? BYIT[it] : { it, forms: M.adjForms({ it }) };

  // ---------- tables (all generated by the engine) ----------
  const SUBJ6 = ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'];
  function verbTable(vs, tense, g, hl) {
    const V6 = vs.map(it => { const v = verb(it); return tense === 'pp' ? [0, 1, 2, 3, 4, 5].map(i => M.passato(v, i, g || 'm')) : M.tense(v, tense); });
    return `<div class="forms"><table><tr><th></th>${vs.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${SUBJ6.map((p, i) => `<tr${hl === i ? ' class="hl"' : ''}><th>${p}</th>${V6.map(f => `<td>${esc(f[i])}</td>`).join('')}</tr>`).join('')}</table></div>`;
  }
  function nounTable(list) {
    return `<div class="forms"><table><tr><th>Singular</th><th>Plural</th></tr>${list.map(([it, g]) => {
      const n = noun(it, g), p = M.nounPlural(n);
      return `<tr><td>${esc(M.withArt(M.defArt(it, n.g, 's'), it))}</td><td>${esc(M.withArt(M.defArt(p.pl, p.g, 'p'), p.pl))}${p.g !== n.g ? ' <span class="muted">(' + p.g + '.)</span>' : ''}</td></tr>`; }).join('')}</table></div>`;
  }
  const ART_EX = [['before a consonant', 'libro', 'casa'], ['before s + consonant, z, gn, ps, x, y', 'studente', 'zia'], ['before a vowel', 'amico', 'amica']];
  function artTable() {
    return `<div class="forms"><table><tr><th></th><th>m. sing.</th><th>m. pl.</th><th>f. sing.</th><th>f. pl.</th></tr>${ART_EX.map(([l, m, f]) => {
      const mp = M.nounPlural({ it: m, g: 'm' }).pl, fp = M.nounPlural({ it: f, g: 'f' }).pl;
      return `<tr><th style="white-space:normal">${l}</th><td><b>${esc(M.defArt(m, 'm', 's'))}</b>${/'$/.test(M.defArt(m, 'm', 's')) ? '' : ' '}${esc(m)}</td><td><b>${esc(M.defArt(mp, 'm', 'p'))}</b> ${esc(mp)}</td><td><b>${esc(M.defArt(f, 'f', 's'))}</b>${/'$/.test(M.defArt(f, 'f', 's')) ? '' : ' '}${esc(f)}</td><td><b>le</b> ${esc(fp)}</td></tr>`; }).join('')}</table></div>`;
  }
  function indefTable() {
    return `<div class="forms"><table><tr><th></th><th>masculine</th><th>feminine</th></tr>${ART_EX.map(([l, m, f]) =>
      `<tr><th style="white-space:normal">${l}</th><td><b>${esc(M.indefArt(m, 'm'))}</b> ${esc(m)}</td><td><b>${esc(M.indefArt(f, 'f'))}</b>${/'$/.test(M.indefArt(f, 'f')) ? '' : ' '}${esc(f)}</td></tr>`).join('')}</table></div>`;
  }
  const ARTS7 = ['il', 'lo', "l'", 'la', 'i', 'gli', 'le'];
  const artPrep = (st, a) => a === 'il' ? st + 'l' : a === 'i' ? st + 'i' : a === 'gli' ? st + 'gli' : st + 'l' + a;
  function prepTable() {
    const P = [['di', 'de'], ['a', 'a'], ['da', 'da'], ['in', 'ne'], ['su', 'su']];
    return `<div class="forms"><table><tr><th></th>${ARTS7.map(a => `<th>${esc(a)}</th>`).join('')}</tr>${P.map(([p, st]) => `<tr><th>${p}</th>${ARTS7.map(a => `<td>${esc(artPrep(st, a))}</td>`).join('')}</tr>`).join('')}</table></div>`;
  }
  function adjTable(list) {
    return `<div class="forms"><table><tr><th></th><th>m. sing.</th><th>f. sing.</th><th>m. pl.</th><th>f. pl.</th></tr>${list.map(it => { const f = M.adjForms(adj(it)); return `<tr><th>${esc(it)}</th>${f.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`; }).join('')}</table></div>`;
  }
  function ppTable(list) {
    const rows = list.map(it => { const v = verb(it); return [it, M.pastPart(v), ({ a: 'avere', e: 'essere', 'a/e': 'both' })[v.aux || 'a']]; });
    return `<div class="forms"><table><tr><th>Verb</th><th>Participle</th><th>Aux.</th></tr>${rows.map(r => `<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td>${r[2]}</td></tr>`).join('')}</table></div>`;
  }
  function rowsTable(t) {
    return `<div class="forms"><table><tr>${t.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${t.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  }
  function table(t) {
    const h = t.title ? `<div class="csh">${esc(t.title)}</div>` : '';
    if (t.t === 'verbs') return h + verbTable(t.vs, t.tense, t.g);
    if (t.t === 'nouns') return h + nounTable(t.list);
    if (t.t === 'art') return h + artTable();
    if (t.t === 'indef') return '<div class="csh">Indefinite article</div>' + indefTable();
    if (t.t === 'prep') return '<div class="csh">Preposition + definite article</div>' + prepTable();
    if (t.t === 'adj') return h + adjTable(t.list);
    if (t.t === 'pp') return '<div class="csh">Common irregular participles</div>' + ppTable(t.list);
    if (t.t === 'rows') return h + rowsTable(t);
    return '';
  }

  // ---------- flashcards ----------
  function counts() { return SRS.counts(S.cards, W.map(w => w.id), today(), S.set.newPerDay, day()); }
  function startCards() {
    const q = SRS.session(S.cards, W.map(w => w.id), today(), S.set.newPerDay, day());
    q.items = q.items.slice(0, SESSION_MAX); q.total = q.items.length;
    Q = q; nextCard();
  }
  function nextCard() { const it = Q && Q.items.shift(); if (!it) { Q = null; return TEST ? renderTest() : renderToday(); } renderCard(it); }
  function gradeCard(it, right) {
    if (TEST) { if (Q) Q.done++; return nextCard(); }   // one card, then back; the schedule is not touched
    SRS.answer({ cards: S.cards, day: day(), queue: Q }, it, right, today()); save(); nextCard();
  }
  function sessionHead() {
    if (!Q) return '';
    const pct = Q.total ? 100 * Q.done / Q.total : 0;
    const stop = TEST ? '<span class="pill" style="margin-right:8px">Test mode</span><button class="link" id="stop">Stop</button>' : '<button class="link" id="stop">Stop — progress is saved</button>';
    return `<div class="row small muted"><span class="grow">${Q.done} / ${Q.total}</span>${stop}</div><div class="bar"><i style="width:${pct}%"></i></div>`;
  }
  function bindStop(cb) { const b = $('#stop'); if (b) b.onclick = () => { Q = null; if (TEST) renderTest(); else cb(); }; }
  const goalBar = (n, of) => `<div class="bar"><i style="width:${Math.min(100, 100 * n / of).toFixed(1)}%"></i></div>`;
  const drillGoal = dn => dn + ' / ' + DAILY_DRILLS + (dn >= DAILY_DRILLS ? ' ✓' : '');
  const newGoal = (n, goal) => (n || 0) + ' / ' + goal + ((n || 0) >= goal ? ' ✓' : '');
  function renderToday() {
    $('#sub').textContent = 'Flashcards';
    const c = counts(), d = day(), tot = c.due + c.fresh, run = Math.min(tot, SESSION_MAX);
    const started = W.filter(w => S.cards['r:' + w.id]).length;
    const mins = Math.max(1, Math.round(run * 12 / 60));
    const goal = S.set.newPerDay + (d.extra || 0), dn = d.dn || 0;
    const goals = `<div class="card"><div class="prompt-kind">Today’s goals</div>
      <div class="small" style="margin-top:8px">New words: <b>${newGoal(d.nv, goal)}</b></div>${goalBar(d.nv || 0, goal)}
      <div class="small" style="margin-top:8px">Drill answers: <b>${drillGoal(dn)}</b></div>${goalBar(dn, DAILY_DRILLS)}</div>`;
    const prog = `<div class="card"><div class="small muted">Words started: <b>${started}</b> / ${W.length}</div>${goalBar(started, W.length)}</div>`;
    if (!tot) {
      V().innerHTML = `<div class="card done"><div class="check">✓</div><h2>Flashcards done for today</h2><p class="muted">Nice work. New words and reviews will be waiting tomorrow.</p>
        <div class="row wrap" style="margin-top:14px"><button class="grow" id="more">Learn 5 more words</button><button class="grow" id="goquiz">Quick quiz</button></div></div>${goals}${prog}`;
      $('#more').onclick = () => { d.extra = (d.extra || 0) + 5; save(); startCards(); };
    } else {
      V().innerHTML = `<div class="card"><div class="prompt-kind">Today’s flashcards · about ${mins} min</div>
        <div class="stats two" style="margin:12px 0 14px"><div class="stat"><b>${c.fresh}</b><span>new words</span></div><div class="stat"><b>${c.due}</b><span>reviews</span></div></div>
        <button class="primary big" id="go">${tot > SESSION_MAX ? `Start (${SESSION_MAX} cards)` : 'Start'}</button>
        <p class="small muted center" style="margin:10px 0 0">Stop whenever you like — every answer is saved.</p></div>${goals}
        <div class="card"><div class="small muted">Words started: <b>${started}</b> / ${W.length}</div>${goalBar(started, W.length)}
        <button class="link" id="goquiz">Quick quiz (doesn’t affect your schedule)</button></div>`;
      $('#go').onclick = startCards;
    }
    $('#goquiz').onclick = () => setTab('quiz');
  }
  // The Android app's web view has no speech engine, so audio (setting and speakers) is web-only for now.
  function audioOn() { return S.set.audio !== false && !window.Capacitor && typeof speechSynthesis !== 'undefined'; }
  function say(text) {
    if (!audioOn()) return '';
    const t = String(text || '').replace(/\s+/g, ' ').trim();
    if (!t) return '';
    return `<button type="button" class="say" data-say="${esc(t)}" aria-label="Play pronunciation"><span aria-hidden="true">🔊</span></button>`;
  }
  function sayLine(html, text) { return `<div class="sayline">${html}${say(text)}</div>`; }
  function withSay(html) {
    if (!html || !audioOn()) return html || '';
    return String(html).replace(/<i lang="it">([\s\S]*?)<\/i>/g, (m, inner) => {
      const plain = inner.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      return plain ? `<span class="itbit">${m}${say(plain)}</span>` : m;
    });
  }
  function playItalian(text) {
    const synth = window.speechSynthesis;
    if (!synth || S.set.audio === false) return;
    const start = () => {
      const voice = ItSpeech.pickVoice(synth.getVoices() || []);
      const tip = $('#saytip');
      if (!voice) {
        if (!tip) document.body.insertAdjacentHTML('beforeend', '<p id="saytip" class="saytip" role="status">No Italian voice found on this device. Add one in your device\'s text-to-speech settings.</p>');
        else tip.hidden = false;
        return;
      }
      if (tip) tip.hidden = true;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'it-IT';
      u.rate = 0.9;
      u.voice = voice;
      synth.speak(u);
    };
    if ((synth.getVoices() || []).length) start();
    else {
      const on = () => { synth.removeEventListener('voiceschanged', on); start(); };
      synth.addEventListener('voiceschanged', on);
    }
  }
  function renderCard(it) {
    const [dir, id] = SRS.split(it.k), w = BY[id];
    const pills = `<span class="pill">${esc(POS[w.pos] || w.pos)}</span><span class="pill">#${w.rank}</span>${it.isNew ? '<span class="pill">new</span>' : ''}${w.pack === 'dante' ? PACK_BADGE : ''}`;
    const danteMeta = w.count && w.ref ? `<div class="small muted">Inferno ${w.count}× · first ${esc(w.ref)}</div>` : '';
    const back = `<div class="small muted">${esc(info(w))}</div>${w.note ? `<div class="small muted">${esc(w.note)}</div>` : ''}${danteMeta}`;
    const shownIt = artHead(w);
    const rw = () => { $('#ans').innerHTML = `<div class="answer">${dir === 'r' ? `<div class="english">${esc(w.en)}</div>` : sayLine(`<div class="tl" lang="it">${esc(shownIt)}</div>`, shownIt)}${back}<div class="small muted" style="margin-top:6px">Did you know it?</div>${UI.rwButtons(SRS.nextLabel(S.cards[it.k]))}</div>`; UI.bindRW(r => gradeCard(it, r)); };
    if (dir === 'r') {
      V().innerHTML = `${sessionHead()}<div class="card"><div class="prompt-kind">Italian → English</div>${sayLine(`<div class="tl" lang="it">${esc(shownIt)}</div>`, shownIt)}${pills}
        <div id="ans"><button class="primary big" id="show" style="margin-top:18px">Show answer</button></div></div>`;
      $('#show').onclick = rw;
    } else {
      const hs = heads(w);
      V().innerHTML = `${sessionHead()}<div class="card"><div class="prompt-kind">English → Italian</div><div class="english">${esc(w.en)}</div>${pills}
        <div id="ans"><input type="text" id="typed" lang="it" placeholder="Type Italian (optional)" aria-label="Type Italian (optional)" autocomplete="off" autocapitalize="off" spellcheck="false" style="margin-top:14px">${UI.keyRow(ACC_KEYS)}
        <div class="small muted" style="margin-top:6px">${hasArt(w) ? 'The article is optional. ' : ''}${S.set.strict ? 'Accents count.' : 'Accents optional.'}</div>
        <button class="primary big" id="show" style="margin-top:10px">Show answer</button></div></div>`;
      const go = () => {
        const v = $('#typed').value.trim(); if (!v) return rw();
        const r = D.check(v, hs, S.set.strict);
        $('#ans').innerHTML = `<div class="answer">${r.ok ? '<div class="ok">✓ Right</div>' : wrongMsg(v, r)}${sayLine(`<div class="tl" lang="it">${esc(shownIt)}</div>`, shownIt)}${back}${UI.afterTyped(r.ok)}</div>`;
        UI.bindRW(x => gradeCard(it, x)); UI.focusNext();
      };
      $('#show').onclick = go; UI.bindTyped(go);
      // the button says what it will do: Show answer while the box is empty, Check once something is typed
      const lbl = () => { $('#show').textContent = $('#typed').value.trim() ? 'Check' : 'Show answer'; };
      $('#typed').addEventListener('input', lbl);
    }
    bindStop(renderToday);
  }
  const wrongMsg = (v, r) => `<div class="no">✗ Wrong${v ? ' — you typed “' + esc(v) + '”' : ''}</div>${r && r.accent ? '<div class="small muted">Right letters, but the accents don’t match.</div>' : ''}`;

  // ---------- drills ----------
  const CHIPS = {
    types: [['verb', 'Verbs'], ['art', 'Articles'], ['agr', 'Adjective agreement']],
    tenses: Object.keys(D.TENSES).map(t => [t, D.TENSES[t]]),
    groups: [['are', '-are'], ['ere', '-ere'], ['ire', '-ire'], ['isc', '-isc-'], ['irr', 'Irregular']],
    persons: [['1', '1st (io / noi)'], ['2', '2nd (tu / voi)'], ['3', '3rd (lui, lei / loro)']],
    vnums: [['s', 'Singular'], ['p', 'Plural']],
    arts: [['def', 'the (il, lo…)'], ['ind', 'a (un, uno…)']],
    agen: [['m', 'Masculine'], ['f', 'Feminine']],
    anum: [['s', 'Singular'], ['p', 'Plural (definite only)']],
    onsets: [['c', 'Consonant'], ['z', 's + consonant, z, gn, ps…'], ['v', 'Vowel']],
    acls: [['o', '-o (4 forms)'], ['e', '-e (2 forms)'], ['sp', 'Spelling change'], ['inv', 'Invariable']],
    jgen: [['m', 'Masculine'], ['f', 'Feminine']],
    jnum: [['s', 'Singular'], ['p', 'Plural']],
  };
  const MODES = [['type', 'Type'], ['id', 'Identify'], ['mix', 'Mix']];
  const rebuild = () => { U = D.buildUnits(W, S.set.df); };
  const pct = st => st && st.n > 0 ? Math.round(100 * DrillPick.acc(st)) + '%' : '—';
  const cands = ids => ids.map(i => ({ id: i, r: BY[i].rank, fc: !!S.cards['r:' + i] }));
  function mk(c, id, pool) { const w = BY[id]; return w ? D.makeQ(c, w, Object.assign({}, CTX, { pool })) : null; }
  let sentLoad = null;
  function loadSentences() {
    if (window.ItSentences) { window.ItSentences.bind(W); return Promise.resolve(window.ItSentences); }
    if (sentLoad) return sentLoad;
    const add = src => new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.onload = () => res(); s.onerror = () => rej(new Error(src));
      document.body.appendChild(s);
    });
    sentLoad = add('lang/it/sentences_lexicon.js').then(() => add('lang/it/sentences.js')).then(() => {
      window.ItSentences.bind(W); return window.ItSentences;
    });
    return sentLoad;
  }
  const SRC = {
    pick(only, avoidC, avoidW) {
      if (S.set.df.sent === true && !TEST && window.ItSentences && Q) {
        const m = ItSentences.mixNext(Q.smix, true);
        Q.smix = m.state;
        if (m.take) {
          const allow = new Set(only ? [...only] : Object.keys(U));
          const item = ItSentences.pickDrill({ df: S.set.df, seen: ItSentences.seenIds(S), words: W, allow: allow, stats: S.dst, q: S.dq });
          if (item) return item;
        }
      }
      const src = only ? UALL : U, es = D.entries(src).filter(e => !only || only.has(e.c)); if (!es.length) return null;
      for (let k = 0; k < 6; k++) {
        const c = DrillPick.pickCombo(es, S.dst, { q: S.dq, exclude: avoidC });
        const q = mk(c, DrillPick.pickWord(cands(src[c]), avoidW), Q && Q.pool); if (q) return q;
      }
      return null;
    },
    pickRedo(c, avoid) { const ids = (TEST ? U : UALL)[c]; return ids ? mk(c, DrillPick.pickWord(cands(ids), new Set([avoid])), Q && Q.pool) : null; },
  };
  let drillEnd = null, showSet = false, drillMsg = '';
  function startDrills(only, len, label) {
    const go = () => {
      Q = DrillSession.create(len || S.set.dlen, only); Q.label = label || '';
      Q.pool = D.poolInfo(only ? [...only] : Object.keys(U));   // Identify offers only the choices being drilled
      Q.smix = null;
      nextDrill();
    };
    if (S.set.df.sent === true && !TEST) return loadSentences().then(go).catch(() => go());
    go();
  }
  function nextDrill() {
    const it = DrillSession.next(Q, SRC);
    if (!it) {
      const fin = { n: Q.done, ok: Q.ok, only: Q.only, label: Q.label }; Q = null;
      if (TEST) return renderTest(fin);
      drillEnd = fin; return renderDrills();
    }
    renderDrill(it);
  }
  function gradeSentence(it, right) {
    if (!TEST) {
      const d = day();
      const next = ItSentences.applyGrade({ dst: S.dst, dq: S.dq, dn: d.dn || 0 }, it, right, Date.now());
      S.dst = next.dst; S.dq = next.dq; d.dn = next.dn; save();
    }
    if (Q) { Q.done++; if (right) Q.ok++; }
    nextDrill();
  }
  function gradeDrill(it, right) {
    if (it && it.sent) return gradeSentence(it, right);
    if (!TEST) {
      const d = day();
      S.dq++; S.dst[it.c] = DrillPick.record(S.dst[it.c], right, Date.now(), S.dq);
      S.ds.w[it.id] = (S.ds.w[it.id] || 0) + 1; d.dn = (d.dn || 0) + 1; save();
    }
    DrillSession.answer(Q, it, right); nextDrill();
  }
  const chipRow = (g, title) => `<div class="small muted chiph">${title}</div>${UI.chips(g, CHIPS[g], S.set.df[g])}`;
  function dfSummary() {
    const df = S.set.df, nm = g => CHIPS[g].filter(([v]) => df[g].includes(v)).map(x => x[1].replace(/ \(.*\)$/, ''));
    const lim = gs => gs.filter(g => df[g].length < D.DF[g].length).map(g => nm(g).join('/') || 'none').join(', ');
    const p = [], part = (name, gs) => { const l = lim(gs); p.push(name + (l ? ' (' + l + ')' : '')); };
    if (df.types.includes('verb')) p.push('verbs: ' + (df.tenses.length === 4 ? 'all tenses' : nm('tenses').join(', ') || 'no tense') + (lim(['groups', 'persons', 'vnums']) ? ' (' + lim(['groups', 'persons', 'vnums']) + ')' : ''));
    if (df.types.includes('art')) part('articles', ['arts', 'agen', 'anum', 'onsets']);
    if (df.types.includes('agr')) part('adjective agreement', ['acls', 'jgen', 'jnum']);
    if (df.sent) p.push('sentences on');
    return p.join(' · ') || 'nothing selected';
  }
  function renderDrills() {
    $('#sub').textContent = 'Form drills';
    const d = day(), fin = drillEnd; drillEnd = null;
    const keys = Object.keys(U), allow = new Set(keys), tried = keys.filter(c => S.dst[c]).length, weak = DrillPick.weakest(S.dst, WEAK_N, allow, WEAK_MAX);
    const dn = d.dn || 0;
    const head = !keys.length
      ? `<div class="card"><div class="prompt-kind">Form drills</div><p class="no">Nothing matches your choices.</p><p class="small muted">Turn on at least one option in each row of the settings below.</p></div>`
      : `<div class="card">${fin ? `<div class="prompt-kind">Set done${fin.label ? ' · ' + esc(fin.label) : ''}</div><h2 style="margin:4px 0 0">${fin.ok} of ${fin.n} right</h2>` : '<div class="prompt-kind">Form drills · free practice</div>'}
        <div class="stats two" style="margin:12px 0 10px"><div class="stat"><b>${tried}</b><span>of ${keys.length} forms tried</span></div><div class="stat"><b>${dn}</b><span>answered today</span></div></div>
        <div class="small muted">Daily goal: ${drillGoal(dn)}</div>${goalBar(dn, DAILY_DRILLS)}
        <button class="primary big" id="dgo" style="margin-top:10px">${fin ? 'Keep going' : `Start a set of ${S.set.dlen}`}</button>
        <p class="small muted center" style="margin:10px 0 0">Questions lean toward forms you miss, haven’t tried, or haven’t seen lately. Stop anytime; every answer is saved.</p></div>
        <div class="card"><div class="row"><h2 class="grow" style="margin:0">Weak spots</h2><button class="link" id="gweak">View ›</button></div>
        <div class="small muted" style="margin-top:4px">${weak.length ? weak.slice(0, 3).map(c => esc(D.comboLabel(c)) + ' · ' + pct(S.dst[c])).join('<br>') : (Object.keys(S.dst).length ? 'None right now: every form you’ve tried is at 85% or better.' : 'Your lowest-accuracy forms will show up here once you’ve answered a few.')}</div></div>`;
    const msg = drillMsg ? `<div class="card small">${esc(drillMsg)}</div>` : ''; drillMsg = '';
    const nw = new Set([].concat(...Object.values(U))).size;
    const countWord = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
    V().innerHTML = msg + head + `<div class="card"><div class="small muted chiph" style="margin-top:0">How to answer</div>${UI.seg('dmode', MODES, S.set.dmode)}
      <p class="small muted" style="margin:8px 0 0">${S.set.dmode === 'id' ? 'Tap what each form is: tense and person, or which article / adjective form fits.' : (S.set.dmode === 'mix' ? 'Half typed, half tapped. ' : 'Type the form. ') + (S.set.strict ? 'Accents count.' : 'Accents optional.')}</p>
      <div class="small muted chiph">Identify drills: forms with more than one reading</div>${UI.seg('sand', [['1', 'Ask “And…?”'], ['0', 'Just show them']], S.set.andMore ? '1' : '0')}
      <p class="small muted">Some forms have more than one reading (<i>sono</i>: io or loro). Any one is right. <b>Ask “And…?”</b> then lets you name the others; skipping is free.</p></div>
      <div class="card"><div class="row"><h2 class="grow" style="margin:0">What to drill</h2><button class="link" id="tset">${showSet ? 'Hide' : 'Change'}</button></div>
      <div class="small muted" style="margin-top:4px">${esc(dfSummary())} · <b>${keys.length}</b> forms, <b>${nw}</b> words</div>
      <div class="small muted" style="margin-top:2px">Seen in drills so far: ${countWord(Object.keys(S.ds.w).length, 'word')} · ${countWord(Object.keys(S.dst).length, 'form')}</div>
      ${showSet ? `<div id="dset">${chipRow('types', 'Word types')}<h3>Verbs</h3>${chipRow('tenses', 'Tense')}${chipRow('groups', 'Verb group')}${chipRow('persons', 'Person')}${chipRow('vnums', 'Number')}<h3>Articles</h3>${chipRow('arts', 'Article')}${chipRow('agen', 'Noun gender')}${chipRow('anum', 'Number')}${chipRow('onsets', 'Word starts with')}<h3>Adjective agreement</h3>${chipRow('acls', 'Adjective type')}${chipRow('jgen', 'Noun gender')}${chipRow('jnum', 'Number')}
        <p class="small muted"><b>Irregular</b> covers only the tenses where a verb is irregular. Reflexive verbs aren't drilled yet.</p>
        <h3>Sentences</h3>
        <div class="small muted chiph">Sentences in drills</div>${UI.seg('ssent', [['0', 'Off'], ['1', 'On']], S.set.df.sent ? '1' : '0')}
        <p class="small muted"><b>Sentences in drills</b> stay off until you turn them on. When they're on, about one question in seven is a short Rome-trip sentence made from words you've already seen.</p>
        ${S.set.df.sent ? `<div class="small muted chiph">Sentence question</div>${UI.seg('sstype', [['tr', 'Translate'], ['id', 'Identify'], ['both', 'Both']], S.set.df.stype)}
        <div class="small muted chiph">Translate direction</div>${UI.seg('ssdir', [['ie', 'Italian → English'], ['ei', 'English → Italian'], ['both', 'Both']], S.set.df.sdir)}` : ''}
        <div class="small muted chiph">Questions per set</div>${UI.seg('sdr', [[5, '5'], [10, '10'], [20, '20']], S.set.dlen)}
        <button class="primary big" id="tdone" style="margin-top:16px">Done</button>
        <p class="small muted center" style="margin:8px 0 0">Your choices are saved automatically.</p></div>` : ''}</div>
      <div class="card"><button class="big" id="opencs">📖 Cheat sheet — verb and noun tables</button></div>`;
    if ($('#dgo')) $('#dgo').onclick = () => startDrills(fin && fin.only ? fin.only : null, null, fin && fin.label);
    if ($('#gweak')) $('#gweak').onclick = renderWeak;
    $('#tset').onclick = () => { showSet = !showSet; renderDrills(); };
    if ($('#tdone')) $('#tdone').onclick = () => { showSet = false; renderDrills(); window.scrollTo(0, 0); };
    $('#opencs').onclick = () => setTab('cheat');
    $$('.chips button').forEach(b => b.onclick = () => {
      const g = b.parentNode.dataset.g, v = b.dataset.v, a = S.set.df[g];
      S.set.df[g] = a.includes(v) ? a.filter(x => x !== v) : a.concat(v); save(); rebuild(); renderDrills();
    });
    $$('#sdr button').forEach(b => b.onclick = () => { S.set.dlen = +b.dataset.v; save(); renderDrills(); });
    $$('#ssent button').forEach(b => b.onclick = () => {
      S.set.df.sent = b.dataset.v === '1'; save();
      if (S.set.df.sent) loadSentences().catch(() => {});
      renderDrills();
    });
    $$('#sstype button').forEach(b => b.onclick = () => { S.set.df.stype = b.dataset.v; save(); renderDrills(); });
    $$('#ssdir button').forEach(b => b.onclick = () => { S.set.df.sdir = b.dataset.v; save(); renderDrills(); });
    $$('#sand button').forEach(b => b.onclick = () => { S.set.andMore = b.dataset.v === '1'; save(); renderDrills(); });
    $$('#dmode button').forEach(b => b.onclick = () => { S.set.dmode = b.dataset.v; save(); renderDrills(); });
  }
  function renderWeak() {
    $('#sub').textContent = 'Weak spots';
    const allow = new Set(Object.keys(U)), weak = DrillPick.weakest(S.dst, WEAK_N, allow, WEAK_MAX);
    V().innerHTML = `<div class="row"><button class="link" id="wback">‹ Drills</button></div>
      <div class="card"><h2 style="margin-top:0">Weak spots</h2><p class="small muted" style="margin-top:0">Your lowest-accuracy forms (under 85%) within your current drill choices. Recent answers count more than old ones.</p>
      ${weak.length ? `<div class="forms"><table class="weak"><tr><th>Form</th><th>Recent</th><th>Tries</th></tr>${weak.map(c => { const st = S.dst[c]; return `<tr><td>${esc(D.comboLabel(c))}</td><td>${pct(st)}</td><td>${st.a}<span class="muted"> (${st.ok} ✓)</span></td></tr>`; }).join('')}</table></div>
        <button class="primary big" id="wgo" style="margin-top:12px">Practice weak spots</button>` : `<p>${Object.keys(S.dst).length ? 'No weak spots right now.' : 'Nothing yet. Answer a few drills first.'}</p>`}</div>
      <div class="card"><button class="big" id="wrst">Reset drill stats</button><p class="small muted" style="margin:8px 0 0">Clears drill accuracy and which words and forms you’ve seen. Flashcards are not affected.</p></div>`;
    $('#wback').onclick = renderDrills;
    if ($('#wgo')) $('#wgo').onclick = () => startDrills(new Set(weak), null, 'Weak spots');
    $('#wrst').onclick = () => { if (confirm('Reset all drill stats on this device? Flashcards are not affected.')) { S.dst = {}; S.ds = { w: {} }; S.dq = 0; save(); renderWeak(); } };
  }
  // the forms around the answer: the whole tense for verbs, sg/pl with articles for nouns, the four adjective forms
  function miniTable(q) {
    if (q.kind === 'verb') return verbTable([q.head], q.t, q.g, q.i);
    if (q.kind === 'art') { const n = BY[q.id], p = D.plOf(n);
      const cells = [['the', n.pltant ? '—' : M.withArt(M.defArt(n.it, n.g, 's'), n.it), n.sg ? '—' : M.withArt(M.defArt(p.pl, p.g, 'p'), p.pl)], ['a / an', n.pltant || n.sg ? '—' : M.withArt(M.indefArt(n.it, n.g), n.it), '']];
      return `<div class="forms"><table><tr><th></th><th>singular</th><th>plural</th></tr>${cells.map(r => `<tr><th>${r[0]}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</table></div>`; }
    return adjTable([q.head]);
  }
  function newTags(it) {
    it.nw = !S.ds.w[it.id]; it.nf = !S.dst[it.c];
    return it.nw || it.nf ? `<div class="newtags">${it.nw ? '<span class="pill">New word</span>' : ''}${it.nf ? '<span class="pill">New form</span>' : ''}</div>` : '';
  }
  function newTip(it) {
    if (!it.nf) return '';
    const l = LS.find(x => x.id === D.comboLesson(it.c));
    return `<div class="newtip small">New form for you. Quick refresher: <button class="link" data-tip="cs">📖 Cheat sheet</button>${l ? ` · <button class="link" data-tip="${l.id}">Lesson: ${esc(l.title)}</button> <span class="muted">(${TEST ? 'leaves the drill' : 'leaves the drill; progress is saved'})</span>` : ''}</div>`;
  }
  const bindTip = it => $$('[data-tip]').forEach(b => b.onclick = () => b.dataset.tip === 'cs' ? openSheet(D.comboAnchor(it.c)) : (setTab('learn'), openLesson(b.dataset.tip)));
  function prompt(q) {
    const head = sayLine(`<div class="tl" lang="it">${esc(q.head)}</div>`, q.head);
    if (q.kind === 'verb') return `${head}<div class="small muted">${esc(q.gloss.slice(0, 90))}</div>
      <div class="english" style="margin-top:14px"><b>${esc(q.ask)}</b> · ${esc(D.TENSES[q.t])}?</div>`;
    if (q.kind === 'art') return `${sayLine(`<div class="tl" lang="it">${esc(q.head)} <span class="small muted">(${q.gtag})</span></div>`, q.head)}<div class="small muted">${esc(q.gloss.slice(0, 90))}</div>
      <div class="english" style="margin-top:14px">${/^the/.test(q.ask) ? `Write <b>the</b> + the noun${/plural/.test(q.ask) ? ', <b>in the plural</b>' : ''}` : 'Write <b>a / an</b> + the noun'}</div>`;
    return `${head}<div class="small muted">${esc(q.gloss.slice(0, 90))}</div>
      <div class="english" style="margin-top:14px">Write <b>${esc(q.ask)}</b> <span class="small muted">(${q.noun.g === 'f' ? 'f.' : 'm.'}${q.noun.plg && q.noun.plg !== q.noun.g ? ', pl. ' + q.noun.plg + '.' : ''})</span></div>`;
  }
  const cslink = '<button class="link small" id="cs">📖 Cheat sheet</button>';
  function sentHTML(tokens, hints, hi) {
    const hint = {};
    (hints || []).forEach(h => { hint[h.i] = h.en; });
    let html = '';
    tokens.forEach((t, i) => {
      if (i && !tokens[i - 1].t.endsWith("'")) html += ' ';
      const shown = i === 0 ? t.t.charAt(0).toUpperCase() + t.t.slice(1) : t.t;
      const g = hint[i] ? `<span class="sgloss">${esc(hint[i])}</span>` : '';
      html += `<span class="stok${i === hi ? ' hl' : ''}">${esc(shown)}${g}</span>`;
    });
    return html;
  }
  function renderSentence(it) {
    if (it.ex === 'id') return renderSentId(it);
    const s = it.sentence, enToIt = it.dir === 'ei';
    const itText = s.tokens.map(t => t.t).join(' ');
    const prompt = enToIt ? `<div class="english">${esc(s.en)}</div>` : sayLine(`<div class="tl sentline">${sentHTML(s.tokens, it.hints)}</div>`, itText);
    const note = enToIt
      ? `${s.note ? esc(s.note) + ' ' : ''}${S.set.strict ? 'Accents count.' : 'Accents optional.'}`
      : 'Type the English. A, an, and the are optional.';
    V().innerHTML = `${sessionHead()}<div class="card"><div class="prompt-kind">${esc(it.kicker)}</div>${prompt}
      <div id="ans"><input type="text" id="typed" lang="${enToIt ? 'it' : 'en'}" placeholder="${enToIt ? 'Type the Italian' : 'Type the English'}" autocomplete="off" autocapitalize="off" spellcheck="false" style="margin-top:8px">${enToIt ? UI.keyRow(ACC_KEYS) : ''}
      <div class="small muted" style="margin-top:6px">${note}</div>
      <button class="primary big" id="chk" style="margin-top:10px">Check</button></div></div>`;
    const go = () => {
      const v = $('#typed').value.trim();
      const r = v ? (enToIt ? ItSentences.gradeIt(v, s, S.set.strict) : ItSentences.gradeEn(v, s)) : { ok: false };
      $('#ans').innerHTML = `<div class="answer">${r.ok ? `<div class="ok">✓ Right${r.accent ? ' (watch the accents)' : ''}</div>` : wrongMsg(v, r)}
        ${sayLine(`<div class="tl sentline">${sentHTML(s.tokens, it.hints)}</div>`, itText)}
        <div class="english">${esc(s.en)}</div>
        ${s.note ? `<div class="small muted">${esc(s.note)}</div>` : ''}${UI.afterTyped(r.ok)}</div>`;
      UI.bindRW(x => gradeDrill(it, x)); UI.focusNext();
    };
    $('#chk').onclick = go; bindStop(renderDrills);
    if (enToIt) UI.bindTyped(go);
    else { const t = $('#typed'); t.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } }; t.focus({ preventScroll: true }); }
  }
  function renderSentId(it) {
    const q = { rows: it.rows, valid: it.valid };
    const { sel, fixed } = D.idSetup(q);
    const s = it.sentence, hi = it.target ? it.target.i : -1;
    const answerText = it.target && it.target.kind === 'verb'
      ? D.TENSES[it.target.tense] + ', ' + D.SUBJ[M.PERSONS.indexOf(it.target.person)]
      : D.GN[it.target.g + '.' + it.target.n];
    V().innerHTML = `${sessionHead()}<div class="card"><div class="prompt-kind">${esc(it.kicker)}</div>
      ${sayLine(`<div class="tl sentline">${sentHTML(s.tokens, it.hints, hi)}</div>`, s.tokens.map(t => t.t).join(' '))}
      <div class="small muted">${esc(it.prompt || '')}</div>
      <div id="idrows">${it.rows.map(r => `<div class="idrow${fixed.has(r.key) ? ' fixed' : ''}" data-a="${r.key}"><div class="small muted chiph">${esc(r.title)}${fixed.has(r.key) ? ' <span class="muted">(only one in your drill settings)</span>' : ''}</div><div class="chips idc">${r.opts.map(([v, l]) => `<button type="button" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div></div>`).join('')}</div>
      <div id="ans"><button class="primary big" id="chk" style="margin-top:14px">Check</button></div></div>`;
    const refresh = () => {
      $$('#idrows .idrow').forEach(r => r.querySelectorAll('button').forEach(b => { const on = sel[r.dataset.a] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
      const chk = $('#chk'); if (chk) chk.disabled = !it.rows.every(r => sel[r.key] != null);
    };
    $$('#idrows button').forEach(b => { if (fixed.has(b.closest('.idrow').dataset.a)) b.disabled = true;
      b.onclick = () => { const k = b.closest('.idrow').dataset.a; if (fixed.has(k)) return; sel[k] = b.dataset.v; refresh(); }; });
    const go = () => {
      if (!$('#chk') || $('#chk').disabled) return;
      const right = D.idRight(q, sel);
      $('#ans').innerHTML = `<div class="answer">${right ? '<div class="ok">✓ Right</div>' : '<div class="no">✗ Wrong</div>'}
        <div class="small">${esc(answerText)}</div>
        <div class="small muted">${esc(D.comboLabel(it.combo))}</div>
        ${sayLine(`<div class="tl sentline">${sentHTML(s.tokens, it.hints, hi)}</div>`, s.tokens.map(t => t.t).join(' '))}
        <div class="english">${esc(s.en)}</div>${UI.afterTyped(right)}</div>`;
      $$('#idrows button').forEach(b => { b.disabled = true; });
      UI.bindRW(x => gradeDrill(it, x)); UI.focusNext();
    };
    refresh(); $('#chk').onclick = go; bindStop(renderDrills);
  }
  function renderDrill(it) {
    if (it.sent) return renderSentence(it);
    if ((S.set.dmode === 'id' || (S.set.dmode === 'mix' && Math.random() < 0.5)) && D.idSetup(it).open) return renderIdentify(it);
    V().innerHTML = `${sessionHead()}<div class="card"><div class="row"><div class="prompt-kind grow">${esc(it.kicker)}</div>${cslink}</div>${newTags(it)}${prompt(it)}
      <div id="ans"><input type="text" id="typed" lang="it" placeholder="Type the form" autocomplete="off" autocapitalize="off" spellcheck="false" style="margin-top:8px">${UI.keyRow(ACC_KEYS)}
      <div class="small muted" style="margin-top:6px">${it.kind === 'verb' ? 'The subject pronoun is optional. ' : ''}${S.set.strict ? 'Accents count.' : 'Accents optional.'}</div>
      <button class="primary big" id="chk" style="margin-top:10px">Check</button></div>${newTip(it)}</div>`;
    $('#cs').onclick = () => openSheet(D.comboAnchor(it.c)); bindTip(it);
    const go = () => {
      const v = $('#typed').value.trim(), r = v ? D.check(v, it.answers, S.set.strict) : { ok: false };
      $('#ans').innerHTML = `<div class="answer">${r.ok ? `<div class="ok">✓ Right${r.accent ? ' (watch the accents)' : ''}</div>` : wrongMsg(v, r)}
        ${sayLine(`<div class="tl" lang="it">${esc(it.answers.join(' / '))}</div>`, it.answers.join(', '))}${it.note ? `<div class="small muted">${esc(it.note)}</div>` : ''}${miniTable(it)}${UI.afterTyped(r.ok)}</div>`;
      UI.bindRW(x => gradeDrill(it, x)); UI.focusNext();
    };
    $('#chk').onclick = go; bindStop(renderDrills); UI.bindTyped(go);
  }
  function renderIdentify(it) {
    const { sel, fixed, open } = D.idSetup(it);
    const ps = D.andReadings(it);   // readings the current chips can name
    let done = false, phase = 'ask', firstOk = false, guesses = 0, best = null;
    const found = [];
    const plur = (n, x) => `<b>${n}</b> ${x}${n === 1 ? '' : 's'}`;
    const lbl = p => `<b>${esc(it.show)}</b> = ${esc(D.TENSES[p.t])}, ${esc(SUBJ6[M.PERSONS.indexOf(p.p)])}`;
    const top = it.kind === 'verb'
      ? `${sayLine(`<div class="tl" lang="it">${esc(it.show)}</div>`, it.show)}<div class="small muted">from <b>${esc(it.head)}</b> · ${esc(it.gloss.slice(0, 80))}</div><div class="small muted">Which tense and person?</div>`
      : `${sayLine(`<div class="tl" lang="it">${esc(it.idPrompt)}</div>`, it.show || it.idPrompt)}<div class="small muted"><b>${esc(it.head)}</b> · ${esc(it.gloss.slice(0, 80))}${it.kind === 'agr' ? ' · noun: ' + esc(it.noun.it) + ' (' + (it.noun.g === 'f' ? 'f.' : 'm.') + ')' : ''}</div><div class="small muted">Which ${it.kind === 'art' ? 'article' : 'form'} fills the gap?</div>`;
    V().innerHTML = `${sessionHead()}<div class="card"><div class="prompt-kind">Identify · ${esc(it.kicker)}</div>${newTags(it)}${top}
      <div id="idrows">${it.rows.map(r => `<div class="idrow${fixed.has(r.key) ? ' fixed' : ''}" data-a="${r.key}"><div class="small muted chiph">${esc(r.title)}${fixed.has(r.key) ? ' <span class="muted">(only one selected in your drill settings)</span>' : ''}</div><div class="chips idc">${r.opts.map(([v, l]) => `<button type="button" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div></div>`).join('')}</div>
      <div id="ans"><button class="primary big" id="chk" style="margin-top:14px">Check</button></div>${it.nf ? '<div class="newtip small" id="pretip">New form for you: take your best guess. A refresher link comes with the answer.</div>' : ''}</div>`;
    const refresh = () => {
      $$('#idrows .idrow').forEach(r => r.querySelectorAll('button').forEach(b => { const on = sel[r.dataset.a] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
      const chk = $('#chk'); if (chk) chk.disabled = !it.rows.every(r => sel[r.key] != null);
    };
    $$('#idrows button').forEach(b => { if (fixed.has(b.closest('.idrow').dataset.a)) b.disabled = true;
      b.onclick = () => { const k = b.closest('.idrow').dataset.a; if (done || fixed.has(k)) return; sel[k] = b.dataset.v; refresh(); if (phase === 'ask' && open === 1) go(); }; });
    // After a right answer on an ambiguous form, And…? asks for the other readings. One guess per reading left;
    // repeating a reading already named spends nothing. Skip is free. The score uses only the first answer.
    const andStep = msg => {
      const left = ps.length - found.length;
      $('#ans').innerHTML = `<div class="answer"><div class="ok">✓ Right</div><ul class="parses">${found.map(p => `<li class="got">✓ ${lbl(p)}</li>`).join('')}</ul>
        <div class="andq"><b>And…?</b> This form has ${plur(left, 'more reading')} in your drill settings. Change the chips to name ${left === 1 ? 'it' : 'one'}, or skip (no penalty). <span id="andleft">${plur(guesses, 'guess')} left.</span></div>
        ${msg ? `<div class="small andmsg">${esc(msg)}</div>` : ''}
        <div class="row" style="margin-top:10px"><button class="grow" id="andskip">Skip</button><button class="primary grow" id="chk">Check</button></div></div>`;
      $('#chk').onclick = go; $('#andskip').onclick = () => finish();
      $$('#idrows button').forEach(b => { b.classList.remove('right', 'wrong', 'want'); if (!fixed.has(b.closest('.idrow').dataset.a)) b.disabled = false; });
      done = false; refresh();
    };
    const finish = () => {
      done = true; const ok = firstOk, andDone = phase === 'and'; phase = 'end';
      $$('#idrows .idrow').forEach(r => { const k = r.dataset.a; r.querySelectorAll('button').forEach(b => { b.disabled = true; if (andDone) return; const v = b.dataset.v;
        if (v === sel[k]) b.classList.add(ok || v === best[k] ? 'right' : 'wrong'); else if (!ok && v === best[k]) b.classList.add('want'); }); });
      const shown = andDone ? ps : it.valid;
      const parses = it.kind === 'verb' ? `<div class="small muted chiph">${shown.length > 1 ? shown.length + ' valid answers (any one counts)' : 'The answer'}</div><ul class="parses">${shown.map(p => andDone
        ? `<li class="${found.some(f => f.t === p.t && f.p === p.p) ? 'got' : 'missed'}">${found.some(f => f.t === p.t && f.p === p.p) ? '✓' : '○'} ${lbl(p)}${found.some(f => f.t === p.t && f.p === p.p) ? '' : ' <span class="muted">(missed)</span>'}</li>`
        : `<li>${lbl(p)}</li>`).join('')}</ul>`
        : `<div class="tl" lang="it">${esc(it.show)}</div>`;
      const note = andDone ? (found.length === ps.length ? `<div class="small andall">★ All ${ps.length} readings. Nice!</div>`
        : `<div class="small muted">You named ${found.length} of ${ps.length} readings. The others are below.</div>`) : '';
      $('#ans').innerHTML = `<div class="answer">${ok ? '<div class="ok">✓ Right</div>' : '<div class="no">✗ Wrong</div>'}${note}${parses}${it.note ? `<div class="small muted">${esc(it.note)}</div>` : ''}${miniTable(it)}
        ${it.nf ? '' : `<div class="row" style="margin-top:10px">${cslink}</div>`}${newTip(it)}<div class="row" style="margin-top:10px"><button class="primary big" data-r="${ok ? 1 : 0}">Next</button></div></div>`;
      if ($('#cs')) $('#cs').onclick = () => openSheet(D.comboAnchor(it.c)); bindTip(it);
      UI.bindRW(x => gradeDrill(it, x)); UI.focusNext();
    };
    const go = () => {
      if (done || !$('#chk') || $('#chk').disabled) return;
      if (phase === 'and') {
        const r = D.andGrade(sel, ps, found);
        if (r.kind === 'dup') return andStep('You already named that one.');
        const step = D.andSpend(guesses, r.kind, found.length, ps.length);
        guesses = step.guesses;
        if (r.kind === 'new') found.push(r.p);
        if (step.done) return finish();
        return andStep(r.kind === 'new' ? '✓ Yes, that’s another one.' : '✗ Wrong — that isn’t a reading of this form. Try again, or skip (no penalty).');
      }
      done = true;
      firstOk = D.idRight(it, sel);
      best = it.valid.find(v => Object.keys(v).some(k => v[k] === sel[k])) || it.valid[0];
      if ($('#pretip')) $('#pretip').remove();
      if (firstOk && it.kind === 'verb' && ps.length > 1 && S.set.andMore) {
        const hit = ps.find(p => Object.keys(p).every(k => sel[k] === p[k]));
        if (hit) { phase = 'and'; found.push(hit); guesses = ps.length - 1; return andStep(''); }
      }
      finish();
    };
    refresh(); $('#chk').onclick = go; bindStop(renderDrills);
  }

  // ---------- cheat sheet ----------
  const IRR_V = ['essere', 'avere', 'fare', 'andare', 'venire', 'dire', 'potere', 'volere', 'dovere', 'sapere', 'stare', 'dare', 'uscire', 'bere', 'tenere', 'rimanere', 'vedere', 'vivere', 'morire', 'piacere', 'scegliere', 'porre', 'tradurre'];
  const PP_V = ['fare', 'dire', 'vedere', 'prendere', 'mettere', 'scrivere', 'leggere', 'aprire', 'chiudere', 'chiedere', 'rispondere', 'perdere', 'vincere', 'rompere', 'decidere', 'scegliere', 'correre', 'scendere', 'nascere', 'morire', 'venire', 'rimanere', 'essere', 'stare', 'succedere', 'bere', 'vivere', 'offrire', 'scoprire', 'accendere', 'spendere', 'ridere', 'piangere', 'uccidere', 'muovere', 'spegnere', 'tradurre', 'porre'];
  function sec(id, title, body, open) { return `<details class="cs" id="${id}"${open ? ' open' : ''}><summary><b>${esc(title)}</b></summary>${body}</details>`; }
  function cheatHTML() {
    const tenses = it => ['pres', 'imp', 'fut', 'pp'].map(t => `<div class="csh">${D.TENSES[t]}</div>${verbTable([it], t)}`).join('');
    const reg = (id, it, t) => sec(id, t, `<div class="forms"><table><tr><th></th>${['pres', 'imp', 'fut', 'pp'].map(x => `<th>${D.TENSES[x]}</th>`).join('')}</tr>${SUBJ6.map((p, i) => `<tr><th>${p}</th>${['pres', 'imp', 'fut', 'pp'].map(x => `<td>${esc(x === 'pp' ? M.passato(verb(it), i, 'm') : M.tense(verb(it), x)[i])}</td>`).join('')}</tr>`).join('')}</table></div>`);
    return `<p class="small muted">Tap a heading to open it.</p>
      <div class="jump chips"><a href="#cs-art">Articles</a><a href="#cs-nouns">Plurals</a><a href="#cs-adj">Adjectives</a><a href="#cs-v-are">-are</a><a href="#cs-v-ere">-ere</a><a href="#cs-v-ire">-ire</a><a href="#cs-v-isc">-isc-</a><a href="#cs-v-spell">Spelling</a><a href="#cs-pp">Passato</a><a href="#cs-irr">Irregular</a></div>
      <h2>Nouns and articles</h2>
      ${sec('cs-art', 'Articles', `<div class="csh">Definite (the)</div>${artTable()}<div class="small muted">lo / gli also before ps, pn, x, y and i + vowel (lo yogurt). Feminine plural is always le. Exception: gli dei.</div>${indefTable()}<div class="small muted">un never takes an apostrophe (un amico); un’ is feminine (un’amica).</div>${prepTable()}`)}
      ${sec('cs-nouns', 'Noun plurals', `${nounTable([['libro', 'm'], ['casa', 'f'], ['padre', 'm'], ['notte', 'f'], ['problema', 'm'], ['città', 'f'], ['film', 'm'], ['foto', 'f'], ['amica', 'f'], ['parco', 'm'], ['medico', 'm'], ['amico', 'm'], ['camicia', 'f'], ['spiaggia', 'f'], ['figlio', 'm'], ['zio', 'm'], ['uomo', 'm'], ['mano', 'f'], ['uovo', 'm'], ['braccio', 'm']])}
        <div class="small muted">-co/-go: -chi/-ghi when stressed on the next-to-last syllable, usually -ci/-gi when stressed earlier. -ca/-ga always -che/-ghe. -cia/-gia: -ce/-ge after a consonant, -cie/-gie after a vowel. Invariable: accented, consonant-final, -i, -ie, shortened words.</div>`)}
      ${sec('cs-adj', 'Adjective agreement', `${adjTable(['nuovo', 'grande', 'bianco', 'lungo', 'simpatico', 'vecchio', 'blu', 'rosa'])}
        <div class="small muted">Usually after the noun. stesso, primo, ultimo, prossimo, solito come first, and the article then agrees with the adjective (lo stesso uomo). bello / buono / grande before a noun shorten like the article: bel, bello, bell’, bei, begli; buon, buono, buona, buon’ (not drilled yet). Mixed groups take the masculine plural.</div>`)}
      <h2>Verbs</h2>
      ${reg('cs-v-are', '-are: parlare', 'parlare')}
      ${reg('cs-v-ere', '-ere: credere', 'credere')}
      ${reg('cs-v-ire', '-ire: dormire', 'dormire')}
      ${reg('cs-v-isc', '-ire with -isc-: capire', 'capire')}
      ${sec('cs-v-spell', 'Spelling changes', `${verbTable(['cercare', 'pagare', 'cominciare', 'mangiare', 'studiare'], 'pres')}<div class="csh">Future</div>${verbTable(['cercare', 'pagare', 'cominciare', 'mangiare'], 'fut')}
        <div class="small muted">-care/-gare add h before e, i. -ciare/-giare drop the i before e, i. -iare: one i (studi), except stressed i (invii, scii).</div>`)}
      ${sec('cs-pp', 'Passato prossimo', `<p class="small">present of <b>avere</b> or <b>essere</b> + participle (-ato, -uto, -ito). With essere, the participle agrees with the subject: è andata, siamo andati. Verbs marked “both” take avere with a direct object, essere without.</p>${verbTable(['parlare', 'andare'], 'pp', 'f')}<div class="small muted">(Forms shown for a female subject.)</div>${ppTable(PP_V)}`)}
      ${sec('cs-irr', 'Irregular verbs', IRR_V.map(v => `<details class="cs"><summary>${esc(v)} <span class="small muted">${esc((BYIT[v] || {}).en || '')}</span></summary>${tenses(v)}</details>`).join(''))}`;
  }
  function renderCheat() {
    $('#sub').textContent = 'Cheat sheet';
    V().innerHTML = `<div class="card sheetcard"><div class="sheet">${cheatHTML()}</div></div>`;
    UI.bindJump(V());
  }
  function openSheet(id) { UI.openOverlay('Cheat sheet', cheatHTML(), el => { UI.bindJump(el); UI.gotoAnchor(el, id); }); }

  // ---------- learn ----------
  const lessonDone = id => !!S.lessons[id];
  function lessonList() {
    const extra = (S.packs || []).indexOf('dante') >= 0 && window.DANTE_LESSONS ? window.DANTE_LESSONS : [];
    return extra.length ? LS.concat(extra) : LS;
  }
  function renderLearn() {
    const all = lessonList(), reading = all.length !== LS.length;
    $('#sub').textContent = reading ? 'Lessons' : 'Grammar lessons';
    const n = all.filter(l => lessonDone(l.id)).length, secs = [...new Set(all.map(l => l.sec))];
    V().innerHTML = `<div class="card"><div class="prompt-kind">${reading ? 'Lessons' : 'Lessons · about 5–10 minutes each'}</div>
      <p class="small muted" style="margin:6px 0 10px">${reading ? 'Grammar lessons have tables and a short quick check. The Dante readings are the poem, with plain English under each tercet.' : 'The grammar behind the drills, with tables and a short quick check.'} <b>${n}</b> of ${all.length} done.</p>${goalBar(n, all.length)}</div>
      ${secs.map(s => `<h3>${esc(s)}</h3><div class="card llist">${all.filter(l => l.sec === s).map(l => `<button class="lrow" data-l="${l.id}"><span class="lck${lessonDone(l.id) ? ' on' : ''}" aria-label="${lessonDone(l.id) ? 'done' : 'not done'}">${lessonDone(l.id) ? '✓' : all.indexOf(l) + 1}</span><span class="grow"><b>${esc(l.title)}</b><br><span class="small muted">${esc(l.sum)}</span></span><span class="muted">›</span></button>`).join('')}</div>`).join('')}`;
    $$('.lrow').forEach(b => b.onclick = () => openLesson(b.dataset.l));
  }
  function markLesson(id, score, total) { const o = S.lessons[id] || {}; S.lessons[id] = { d: today(), s: score != null ? Math.max(score, o.s || 0) : o.s, n: total || o.n }; save(); }
  function lessonExamples(l) {
    const re = l.drill && new RegExp(l.drill.re); if (!re) return [];
    const ids = new Set(); for (const c of Object.keys(UALL)) if (re.test(c)) UALL[c].forEach(i => ids.add(i));
    return [...ids].map(i => BY[i]).sort((a, b) => a.rank - b.rank).slice(0, 6);
  }
  function glossHTML(row) {
    return `<div class="gline">${row.map(tok => {
      const w = tok.to && CARD[tok.to];
      const it = w ? `<button type="button" class="wlink" data-card="${esc(w.id)}">${esc(tok.t)}</button>` : `<b lang="it">${esc(tok.t)}</b>`;
      return `<span class="gw">${it}<span>${esc(tok.e)}</span></span>`;
    }).join('')}</div>`;
  }
  function quoteHTML(q) {
    const a = q.start, b = a + q.lines.length - 1;
    const label = a === b ? 'Line ' + a : 'Lines ' + a + '–' + b;
    const where = q.canto ? 'Inferno ' + q.canto + '.' + a : '';
    return `<div class="tercet">${q.kicker ? `<h3>${esc(q.kicker)}</h3>` : ''}<div class="small muted">${where ? esc(where) + ' · ' : ''}${label}</div>
      ${sayLine(`<div class="verse" lang="it">${q.lines.map(esc).join('<br>')}</div>`, q.lines.join(' '))}
      ${(q.gloss || []).map(row => glossHTML(row)).join('')}
      ${q.prose ? `<div class="prose"><div class="prose-label">Prose order</div>${sayLine(`<p lang="it">${esc(q.prose)}</p>`, q.prose)}</div>` : ''}
      <p class="en-line">${esc(q.en)}</p>${q.note ? `<p class="small muted">${esc(q.note)}</p>` : ''}</div>`;
  }
  function openReading(l, all, i) {
    const nx = all[i + 1], st = S.lessons[l.id];
    const tables = (l.tables || []).map(table).join('');
    const quotes = (l.quotes || []).map(quoteHTML).join('');
    $('#sub').textContent = 'Lesson ' + (i + 1) + ' of ' + all.length;
    V().innerHTML = `<div class="row"><button class="link" id="lback">‹ All lessons</button><span class="grow"></span>${st ? '<span class="ok small">✓ Done</span>' : ''}</div>
      <div class="card lesson"><div class="prompt-kind">Dante: Inferno</div>${GATE_ORN}<h2 style="margin:4px 0 8px">${esc(l.title)}</h2>${withSay(l.body || '')}${l.plot ? `<p>${esc(l.plot)}</p>` : ''}${quotes}</div>
      ${tables ? `<div class="card"><h3 style="margin-top:0">Forms</h3>${tables}</div>` : ''}
      <div class="card"><div class="row">${st ? '' : '<button class="grow" id="lmark">Mark as done</button>'}${nx ? `<button class="grow" id="lnext">Next: ${esc(nx.title)} ›</button>` : ''}</div></div>`;
    $('#lback').onclick = renderLearn;
    if ($('#lmark')) $('#lmark').onclick = () => { markLesson(l.id); openLesson(l.id); };
    if ($('#lnext')) $('#lnext').onclick = () => { openLesson(nx.id); window.scrollTo(0, 0); };
    $$('.wlink').forEach(b => b.onclick = () => enterTest(b.dataset.card));
    window.scrollTo(0, 0);
  }
  function openLesson(id) {
    const all = lessonList();
    const i = all.findIndex(l => l.id === id), l = all[i]; if (!l) return renderLearn();
    if (l.read) return openReading(l, all, i);
    const nx = all[i + 1], st = S.lessons[id], ex = lessonExamples(l);
    $('#sub').textContent = 'Lesson ' + (i + 1) + ' of ' + all.length;
    V().innerHTML = `<div class="row"><button class="link" id="lback">‹ All lessons</button><span class="grow"></span>${st ? '<span class="ok small">✓ Done</span>' : ''}</div>
      <div class="card lesson"><div class="prompt-kind">${esc(l.sec)}</div><h2 style="margin:4px 0 8px">${esc(l.title)}</h2>${withSay(l.body)}</div>
      <div class="card"><h3 style="margin-top:0">Tables</h3>${l.tables.map(table).join('')}</div>
      ${ex.length ? `<div class="card"><h3 style="margin-top:0">From your word list</h3>${ex.map(w => `<div class="lex">${sayLine(`<span class="tl" lang="it">${esc(artHead(w))}</span>`, artHead(w))}<div class="small muted">${esc(w.en.length > 80 ? w.en.slice(0, 78) + '…' : w.en)} · ${esc(info(w))}</div></div>`).join('')}</div>` : ''}
      <div class="card"><button class="primary big" id="lq">Quick check · ${quizItems(l).length} questions</button>
        ${l.drill ? '<button class="big" id="ldr" style="margin-top:10px">Practice this in Drills</button>' : ''}
        <div class="row" style="margin-top:10px">${st ? '' : '<button class="grow" id="lmark">Mark as done</button>'}${nx ? `<button class="grow" id="lnext">Next: ${esc(nx.title)} ›</button>` : ''}</div>
        <p class="small muted center" style="margin:8px 0 0">The quick check doesn’t change your flashcards or drill stats.</p></div>`;
    $('#lback').onclick = renderLearn;
    $('#lq').onclick = () => runLessonQuiz(l, quizItems(l));
    if ($('#ldr')) $('#ldr').onclick = () => practiceLesson(l);
    if ($('#lmark')) $('#lmark').onclick = () => { markLesson(id); openLesson(id); };
    if ($('#lnext')) $('#lnext').onclick = () => { openLesson(nx.id); window.scrollTo(0, 0); };
    window.scrollTo(0, 0);
  }
  function focusSet(re) { const r = new RegExp(re); return new Set(Object.keys(UALL).filter(c => r.test(c))); }
  function practiceLesson(l) { setTab('drills'); startDrills(focusSet(l.drill.re), 10, l.drill.title); }
  function quizItems(l) {
    const q = l.quiz, out = [];
    if (q.t === 'mc') out.push(...shuffle(q.qs.map(([p, o, a]) => ({ t: 'mc', prompt: p, opts: o, ans: o[a] }))));
    const re = q.t === 'drill' ? q.re : q.also;
    if (re) {
      const cs = shuffle([...focusSet(re)]), N = (q.t === 'drill' ? 5 : 2), seen = new Set();
      for (let k = 0, got = 0; got < N && k < N * 6 && cs.length; k++) {   // cycle through the combos so small sets still give N questions
        const c = cs[k % cs.length], ids = UALL[c].filter(x => !seen.has(x)); if (!ids.length) continue;
        const id = DrillPick.pickWord(cands(ids), null), x = mk(c, id); if (x) { seen.add(id); out.push({ t: 'form', q: x }); got++; } }
    }
    return out;
  }
  function runLessonQuiz(l, qs) {
    let i = 0, score = 0;
    const head = () => `<div class="row small muted"><span class="grow">${esc(l.title)} · quick check ${Math.min(i + 1, qs.length)} / ${qs.length}</span><button class="link" id="lqstop">Back to lesson</button></div>`;
    const nextBtn = () => `<button class="primary big" style="margin-top:12px" id="qnext">${i + 1 < qs.length ? 'Next' : 'Finish'}</button>`;
    const bindNext = () => { $('#qnext').onclick = () => { i++; ask(); }; UI.focusNext(); };
    const ask = () => {
      if (i >= qs.length) {
        markLesson(l.id, score, qs.length);
        const nx = lessonList()[lessonList().indexOf(l) + 1];
        V().innerHTML = `<div class="card done"><div class="check">✓</div><h2>${score} / ${qs.length}</h2><p class="muted">${esc(l.title)} is marked done.${score < qs.length ? ' Look over the tables once more, then try again.' : ''}</p>
          <button class="big" id="lagain">Try another quick check</button><button class="big" id="lback2" style="margin-top:10px">Back to lesson</button>
          ${l.drill ? '<button class="big" id="ldr" style="margin-top:10px">Practice this in Drills</button>' : ''}
          ${nx ? `<button class="primary big" id="lnext" style="margin-top:10px">Next: ${esc(nx.title)} ›</button>` : '<button class="primary big" id="lall" style="margin-top:10px">All lessons</button>'}</div>`;
        $('#lagain').onclick = () => runLessonQuiz(l, quizItems(l));
        $('#lback2').onclick = () => openLesson(l.id);
        if ($('#ldr')) $('#ldr').onclick = () => practiceLesson(l);
        if ($('#lnext')) $('#lnext').onclick = () => openLesson(nx.id);
        if ($('#lall')) $('#lall').onclick = renderLearn;
        return window.scrollTo(0, 0);
      }
      const it = qs[i];
      if (it.t === 'mc') {
        V().innerHTML = `${head()}<div class="card"><div class="english">${withSay(it.prompt)}</div><div class="opts">${it.opts.map((o, j) => `<button data-o="${j}">${esc(o)}</button>`).join('')}</div><div id="ans"></div></div>`;
        $$('.opts button').forEach(b => b.onclick = () => {
          const right = it.opts[+b.dataset.o] === it.ans; if (right) score++;
          $$('.opts button').forEach(x => { x.disabled = true; if (it.opts[+x.dataset.o] === it.ans) x.classList.add('right'); });
          if (!right) b.classList.add('wrong');
          $('#ans').innerHTML = nextBtn(); bindNext();
        });
      } else {
        const q = it.q;
        V().innerHTML = `${head()}<div class="card"><div class="prompt-kind">${esc(q.kicker)}</div>${prompt(q)}
          <div id="ans"><input type="text" id="typed" lang="it" placeholder="Type the form" autocomplete="off" autocapitalize="off" spellcheck="false" style="margin-top:8px">${UI.keyRow(ACC_KEYS)}
          <button class="primary big" id="chk" style="margin-top:10px">Check</button></div></div>`;
        const go = () => {
          const v = $('#typed').value.trim(), r = v ? D.check(v, q.answers, S.set.strict) : { ok: false }; if (r.ok) score++;
          $('#ans').innerHTML = `<div class="answer">${r.ok ? '<div class="ok">✓ Right</div>' : wrongMsg(v, r)}${sayLine(`<div class="tl" lang="it">${esc(q.answers.join(' / '))}</div>`, q.answers.join(', '))}${q.note ? `<div class="small muted">${esc(q.note)}</div>` : ''}${miniTable(q)}${nextBtn()}</div>`;
          bindNext();
        };
        $('#chk').onclick = go; UI.bindTyped(go);
      }
      $('#lqstop').onclick = () => openLesson(l.id);
    };
    ask();
  }

  // ---------- word list ----------
  let LQ = '', LSORT = 'rank', LPOS = '', LN = 200, LOPEN = null;
  function status(w) {
    const r = S.cards['r:' + w.id], p = S.cards['p:' + w.id], t = today();
    if (!r) return 'not started';
    const due = [r, p].filter(Boolean).map(c => c.due), nx = Math.min(...due);
    return nx <= t ? 'due now' : 'next in ' + (nx - t) + (nx - t === 1 ? ' day' : ' days');
  }
  function detail(w) {
    let f = '';
    if (w.pos === 'v' && D.verbOk(w)) f = `<div class="forms"><table><tr><th></th>${['pres', 'imp', 'fut', 'pp'].map(x => `<th>${D.TENSES[x]}</th>`).join('')}</tr>${SUBJ6.map((p, i) => `<tr><th>${p}</th>${['pres', 'imp', 'fut', 'pp'].map(x => `<td>${esc(x === 'pp' ? D.auxes(w).map(a => M.passato(w, i, 'm', a)).join(' / ') : M.tense(w, x)[i])}</td>`).join('')}</tr>`).join('')}</table></div>`;
    else if (w.pos === 'v' && (w.refl || w.impers)) f = `<div class="small muted">Past participle: ${esc(M.pastPart(w))}. Usually used ${w.refl ? 'reflexively' : 'impersonally'}; not drilled yet.</div>`;
    else if (w.pos === 'v') f = `<div class="small muted">Not in form drills.</div>`;
    else if (w.pos === 'adj' && w.forms) f = adjTable([w.it]);
    else if (D.nounOk(w)) f = miniTable({ kind: 'art', id: w.id });
    return `<div class="det">${sayLine(`<div class="tl-s" lang="it">${esc(artHead(w))}</div>`, artHead(w))}<div class="small">${esc(info(w))}</div>${w.note ? `<div class="small muted">${esc(w.note)}</div>` : ''}${w.count && w.ref ? `<div class="small muted">Inferno ${w.count}× · first ${esc(w.ref)}</div>` : ''}${f}<div class="small muted" style="margin-top:6px">Card: ${status(w)}</div>
      <button class="link small tbtn" data-t="${esc(w.id)}" style="margin-top:6px">Test this word ›</button></div>`;
  }
  // ---------- Test mode: every feature on one word, progress untouched ----------
  function testWhy(w, n) {
    if (w.nodrill) return 'Not in form drills.';
    if (n) return '';
    if (w.pos === 'v' && w.refl) return 'Not in form drills: usually reflexive.';
    if (w.pos === 'v' && w.impers) return 'Not in form drills: usually impersonal.';
    if (w.pos === 'adj' && w.noagr) return 'Not in form drills: this adjective isn’t in the agreement drills.';
    if (w.pos === 'v' || (w.pos === 'n' && D.nounOk(w)) || (w.pos === 'adj' && D.adjOk(w))) return 'No forms of this word match your drill settings (Drills › What to drill).';
    return 'This word isn’t in the form drills (verbs, articles, and adjective agreement).';
  }
  function testUnits(id) {
    const all = D.buildUnits(W, S.set.df), u = {};
    for (const c of Object.keys(all)) if (all[c].includes(id)) u[c] = [id];
    return u;
  }
  function enterTest(id) { if (!TEST) TEST = { id, snap: JSON.stringify(S) }; else TEST.id = id; Q = null; renderTest(); window.scrollTo(0, 0); }
  function exitTest() { if (!TEST) return; S = fix(JSON.parse(TEST.snap)); TEST = null; rebuild(); }
  function renderTest(fin) {
    const w = BY[TEST.id];
    S = fix(JSON.parse(TEST.snap)); U = testUnits(w.id);   // every run starts from the real progress, and only this word is asked
    $('#sub').textContent = 'Test mode';
    const why = testWhy(w, Object.keys(U).length);
    V().innerHTML = `<div class="card"><div class="prompt-kind">Test mode · nothing is saved</div>
      ${sayLine(`<div class="tl" lang="it" style="margin-top:6px">${esc(artHead(w))}</div>`, artHead(w))}<div class="small muted">${esc(w.en.length > 120 ? w.en.slice(0, 118) + '…' : w.en)}</div>
      ${fin ? `<div class="small" id="tfin" style="margin-top:8px">Last set: ${fin.ok} of ${fin.n} right</div>` : ''}</div>
      <div class="card"><div class="small muted chiph" style="margin-top:0">Flashcard</div>
        <div class="row wrap"><button class="grow" id="tf-r">Italian → English</button><button class="grow" id="tf-p">English → Italian</button></div>
        <div class="small muted chiph">Form drills${Object.keys(U).length ? ` (${Object.keys(U).length} forms)` : ''}</div>
        ${why ? `<p class="small muted" id="tnod">${esc(why)}</p>` : `<div class="row wrap">${MODES.map(([m, l]) => `<button class="grow" data-tm="${m}">${l}</button>`).join('')}</div>
        <p class="small muted" style="margin:6px 0 0">Uses your drill settings. Verbs, articles, or adjective agreement, for this word only.</p>`}</div>
      <div class="center"><button class="link" id="texit">Exit test mode</button></div>`;
    $('#tf-r').onclick = () => { Q = { kind: 'vocab', items: [{ k: 'r:' + w.id }], done: 0, total: 1 }; nextCard(); };
    $('#tf-p').onclick = () => { Q = { kind: 'vocab', items: [{ k: 'p:' + w.id }], done: 0, total: 1 }; nextCard(); };
    $$('[data-tm]').forEach(b => b.onclick = () => { S.set.dmode = b.dataset.tm; startDrills(); });
    $('#texit').onclick = () => setTab('list');
  }
  // ---------- quick quiz (does not touch the review schedule) ----------
  let quizPool = 250;
  function renderQuiz() {
    $('#sub').textContent = 'Multiple choice';
    V().innerHTML = `<div class="card"><div class="prompt-kind">Quick quiz · 10 questions</div><p class="muted">Pick the English meaning. Draw words from the most frequent:</p>
      <div class="seg" id="qpool">${[[100, '100'], [250, '250'], [500, '500'], [0, 'All']].map(([n, l]) => `<button data-n="${n}" class="${n === quizPool ? 'on' : ''}">${l}</button>`).join('')}</div>
      <button class="primary big" id="qs" style="margin-top:14px">Start quiz</button><p class="small muted">Quiz results don’t change your review schedule.</p></div>`;
    $$('#qpool button').forEach(b => b.onclick = () => { quizPool = +b.dataset.n; renderQuiz(); });
    $('#qs').onclick = () => {
      const pool = quizPool ? W.slice(0, quizPool) : W;
      runQuiz(shuffle(pool.slice()).slice(0, 10), pool);
    };
  }
  function runQuiz(qs, pool) {
    let i = 0, score = 0;
    const short = s => s.length > 90 ? s.slice(0, 88) + '…' : s;
    const ask = () => {
      if (i >= qs.length) {
        V().innerHTML = `<div class="card done"><div class="check">${score >= 8 ? '★' : '✓'}</div><h2>${score} / ${qs.length}</h2><button class="primary big" id="again">Another quiz</button></div>`;
        $('#again').onclick = renderQuiz; return;
      }
      const w = qs[i];
      let same = pool.filter(x => x.pos === w.pos && x.id !== w.id && x.en !== w.en);
      if (same.length < 3) same = pool.filter(x => x.id !== w.id);
      const opts = shuffle([w].concat(shuffle(same.slice()).slice(0, 3)));
      V().innerHTML = `<div class="row small muted"><span class="grow">Question ${i + 1} / ${qs.length}</span><span>Score ${score}</span></div>
        <div class="card">${sayLine(`<div class="tl" lang="it">${esc(artHead(w))}</div>`, artHead(w))}<span class="pill">${esc(POS[w.pos] || w.pos)}</span>
        <div class="opts">${opts.map(o => `<button data-id="${esc(o.id)}">${esc(short(o.en))}</button>`).join('')}</div><div id="qn"></div></div>`;
      $$('.opts button').forEach(b => b.onclick = () => {
        const right = b.dataset.id === w.id; if (right) score++;
        $$('.opts button').forEach(x => { x.disabled = true; if (x.dataset.id === w.id) x.classList.add('right'); });
        if (!right) b.classList.add('wrong');
        $('#qn').innerHTML = `<button class="primary big" style="margin-top:12px" id="qnext">${i + 1 < qs.length ? 'Next' : 'Finish'}</button>`;
        $('#qnext').onclick = () => { i++; ask(); };
      });
    };
    ask();
  }

  function renderList() {
    $('#sub').textContent = W.length + ' words';
    V().innerHTML = `<div class="lhead"><input type="search" id="lq" placeholder="Search Italian or English" value="${esc(LQ)}">
      <div class="lfilters"><select id="lpos" aria-label="Word type"><option value="">All types</option>${['n', 'v', 'adj', 'adv', 'art', 'pron', 'prep', 'conj', 'det', 'num', 'int'].map(p => `<option value="${p}"${LPOS === p ? ' selected' : ''}>${p === 'art' ? 'Articles' : POS[p] + 's'}</option>`).join('')}</select>
      <select id="lsort" aria-label="Sort"><option value="rank"${LSORT === 'rank' ? ' selected' : ''}>By frequency</option><option value="az"${LSORT === 'az' ? ' selected' : ''}>A–Z</option>${W.some(w => w.pack === 'dante') ? `<option value="canto"${LSORT === 'canto' ? ' selected' : ''}>By canto (first appearance)</option>` : ''}</select></div></div><ul class="list" id="ll"></ul><div id="lmore"></div>`;
    const draw = () => {
      const q = M.deaccent(LQ.trim());
      const match = w => (!LPOS || w.pos === LPOS) && (!q || M.deaccent(w.it).includes(q) || w.en.toLowerCase().includes(q));
      const by = (a, b) => LSORT === 'az' ? a.it.localeCompare(b.it, 'it') : LSORT === 'canto' ? ((a.canto || 999) - (b.canto || 999) || (a.line || 0) - (b.line || 0) || a.rank - b.rank) : a.rank - b.rank;
      const row = w => `<li data-id="${esc(w.id)}"><span class="rk">#${w.rank}</span>${sayLine(`<span class="tl-s" lang="it">${esc(artHead(w))}</span>`, artHead(w))} <span class="pill">${esc(w.name ? 'name' : (POS[w.pos] || w.pos))}</span><div class="en">${esc(w.en)}</div>${LOPEN === w.id ? detail(w) : ''}</li>`;
      const core = W.filter(w => w.pack !== 'dante' && match(w)).sort(by);
      const dante = W.filter(w => w.pack === 'dante' && !w.name && match(w)).sort(by);
      const names = W.filter(w => w.pack === 'dante' && w.name && match(w)).sort(by);
      const chunks = [];
      core.forEach(w => chunks.push(row(w)));
      if (dante.length) { chunks.push('<li class="sec"><span class="sec2">Dante: Inferno</span></li>'); dante.forEach(w => chunks.push(row(w))); }
      if (names.length) { chunks.push('<li class="sec"><span class="sec2">Names</span></li>'); names.forEach(w => chunks.push(row(w))); }
      const shown = chunks.slice(0, LN);
      $('#ll').innerHTML = shown.join('') || '<li class="muted">No matches.</li>';
      $('#lmore').innerHTML = chunks.length > LN ? `<button class="big" id="lmb" style="margin-top:10px">Show more (${chunks.length - LN} left)</button>` : '';
      if ($('#lmb')) $('#lmb').onclick = () => { LN += 200; draw(); };
      $$('#ll li[data-id]').forEach(li => li.onclick = e => { if (e.target.closest('.det') || e.target.closest('.say')) return; LOPEN = LOPEN === li.dataset.id ? null : li.dataset.id; draw(); });
      $$('#ll .tbtn').forEach(b => b.onclick = e => { e.stopPropagation(); enterTest(b.dataset.t); });
    };
    $('#lq').oninput = e => { LQ = e.target.value; LN = 200; draw(); };
    $('#lpos').onchange = e => { LPOS = e.target.value; LN = 200; draw(); };
    $('#lsort').onchange = e => { LSORT = e.target.value; draw(); };
    draw();
  }

  // ---------- about ----------
  function applyAppearance() {
    const choice = S && S.set && (S.set.appearance === 'light' || S.set.appearance === 'dark') ? S.set.appearance : 'auto';
    const dark = Store.resolvedTheme(choice, matchMedia('(prefers-color-scheme: dark)').matches) === 'dark';
    const dante = (S.packs || []).indexOf('dante') >= 0;
    const root = document.documentElement;
    root.dataset.appearance = choice;
    root.dataset.theme = dark ? 'dark' : 'light';
    root.dataset.pack = dante ? 'dante' : 'core';
    root.style.colorScheme = dark ? 'dark' : 'light';
    document.body.classList.toggle('dark-espresso', dark && !dante);
    document.body.classList.toggle('dark-inferno', dark && dante);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', Store.themeColor(dark, dante));
  }
  function backupNote() {
    const line = Store.backupLine(Store.readBackup(localStorage, KEY), Store.isoDay(), Store.hasProgress(S));
    return line ? `<p class="small muted">${esc(line)}</p>` : '';
  }
  function renderAbout() {
    $('#sub').textContent = 'About & settings';
    const packs = PACKS.map(p => `<li><b>${esc((p.manifest && p.manifest.title) || p.id)}</b>${p.loaded ? ` · ${W.filter(w => w.pack === p.id).length} words` : ' · not loaded'}${p.manifest && p.manifest.desc ? `<div class="small muted">${esc(p.manifest.desc)}</div>` : ''}</li>`).join('');
    V().innerHTML = `<div class="card"><h2 style="margin-top:0">Settings</h2>
      <div class="small muted">Pack</div><select id="pack" aria-label="Pack"><option value="core"${S.set.pack === 'core' ? ' selected' : ''}>Modern Italian</option><option value="dante"${S.set.pack === 'dante' ? ' selected' : ''}>Dante: Inferno</option></select>
      <p class="small muted">The core word list is always included. One added pack can be on at a time.</p>
      <div class="small muted chiph">Appearance</div>${UI.seg('slook', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']], S.set.appearance)}
      <div class="small muted chiph">New words per day</div>${UI.seg('snew', [[5, '5'], [10, '10'], [20, '20']], S.set.newPerDay)}
      <div class="small muted chiph">Typed answers</div>${UI.seg('sacc', [['1', 'Accents count'], ['0', 'Accents optional']], S.set.strict ? '1' : '0')}
      <p class="small muted">With <b>Accents count</b>, <i>citta</i> for <i>città</i> is marked wrong. You can still tap Count as correct.</p>
      ${window.Capacitor ? '' : `<div class="small muted chiph">Audio</div>${UI.seg('saud', [['1', 'On'], ['0', 'Off']], S.set.audio === false ? '0' : '1')}`}</div>
      <div class="card"><h2 style="margin-top:0">Your progress</h2><p class="small muted" style="margin-top:0">Progress is stored only on this device. Export a copy to back it up or move it to another device.</p>
      ${backupNote()}
      <div class="row wrap"><button class="grow" id="exp">Export progress</button><button class="grow" id="imp">Import</button><button class="grow" id="rst">Reset</button></div>
      <input type="file" id="impf" accept=".json,.txt,application/json,text/plain" hidden>
      ${Store.homeTip(window.Capacitor) ? `<p class="small muted">${esc(Store.homeTip(window.Capacitor))}</p>` : ''}</div>
      <div class="card"><h2 style="margin-top:0">How it works</h2>
      <p class="small"><b>Cards:</b> learn a few new words a day and review what's due. Mark each one Right or Wrong. Right answers come back later and later; wrong ones come back soon.</p>
      <p class="small"><b>Learn:</b> short grammar lessons.</p>
      <p class="small"><b>Drills:</b> practice verb forms, articles, and adjective endings anytime. The app asks more about the ones you miss.</p>
      <p class="small"><b>Cheat sheet:</b> all the tables in one place.</p>
      <p class="small"><b>Words:</b> search the list, or tap a word to test it.</p>
      <p class="small">Your progress stays on this device. No account needed, and it works offline.</p>
      ${(S.packs || []).indexOf('dante') >= 0 ? '<p class="small">Dante: Inferno adds words from the poem, and a short reading for each canto.</p>' : ''}</div>
      <div class="card"><h2 style="margin-top:0">Word packs</h2><ul class="small" style="padding-left:18px">${packs}</ul><p class="small muted">Rome &amp; travel is planned.</p></div>
      <div class="card"><h2 style="margin-top:0">Sources &amp; credits</h2>
      <p class="small"><b>Word list:</b> frequencies from FrequencyWords by Hermit Dave (OpenSubtitles 2018, CC BY-SA 4.0) and the Leipzig Corpora Collection Italian news 2023–24 (CC BY 4.0). Forms checked with Morph-it! (CC BY-SA 2.0 / LGPL) and English Wiktionary via kaikki.org (CC BY-SA). Glosses written for this app.</p>
      ${(S.packs || []).indexOf('dante') >= 0 ? '<p class="small"><b>Dante: Inferno.</b> Text from Project Gutenberg eBook #997 (public domain in the USA). Lemmas from Morph-it! (CC BY-SA 2.0 / LGPL). Glosses written for this app.</p>' : ''}
      <p class="small">Free to use and share.</p>
      <p class="small muted">Made by Eric Ianni. App code: MIT. Word data: CC BY-SA 4.0. Source: github.com/ericianni/italiano-1500. Version ${VERSION}.</p></div>
      <div class="card"><h2 style="margin-top:0">Your privacy</h2>
      <p class="small">Italiano 1500 has no accounts, ads, or tracking. Your progress is saved only on this device. It leaves the device only if you export or share a copy. The optional feedback form below is run by Google Forms.</p>
      <p class="small"><a href="privacy.html">Privacy policy</a></p>
      <p class="small"><a href="https://docs.google.com/forms/d/e/1FAIpQLScf3Tjl_imDAjzyN4wqziyCnQGW7e4EgbsVOiY2AWA9qiSMqg/viewform" target="_blank" rel="noopener">Send feedback or report a mistake</a></p></div>`;
    $('#pack').onchange = () => { applyPack($('#pack').value); };
    $$('#snew button').forEach(b => b.onclick = () => { S.set.newPerDay = +b.dataset.v; save(); renderAbout(); });
    $$('#sacc button').forEach(b => b.onclick = () => { S.set.strict = b.dataset.v === '1'; save(); renderAbout(); });
    $$('#saud button').forEach(b => b.onclick = () => { S.set.audio = b.dataset.v === '1'; if (!S.set.audio && window.speechSynthesis) speechSynthesis.cancel(); save(); renderAbout(); });
    $$('#slook button').forEach(b => b.onclick = () => { S.set.appearance = b.dataset.v; save(); applyAppearance(); renderAbout(); });
    $('#exp').onclick = () => {
      const name = Store.fileName('italiano1500');
      Store.deliver(store.exportText(S), name, navigator, UI.download).then(() => {
        try { Store.rememberBackup(localStorage, KEY); } catch (e) {}
        if (TAB === 'about') renderAbout();
      });
    };
    $('#imp').onclick = () => $('#impf').click();
    $('#impf').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader();
      r.onload = () => { try { const next = store.importText(r.result); if (!confirm('Replace the progress on this device with the imported file?')) return; S = next; save(); rebuild(); alert('Progress imported.'); renderAbout(); } catch (err) { alert('That file isn’t an Italiano 1500 progress export.'); } };
      r.readAsText(f); };
    $('#rst').onclick = () => { if (confirm('Erase all progress on this device? This can’t be undone (export first to keep a copy).')) { S = fix({}); save(); try { Store.forgetBackup(localStorage, KEY); } catch (e) {} rebuild(); renderAbout(); } };
  }

  // ---------- shell ----------
  const TABS = { today: renderToday, learn: renderLearn, drills: renderDrills, cheat: renderCheat, quiz: renderQuiz, list: renderList, about: renderAbout };
  function setTab(t) {
    if (!TABS[t]) t = 'today'; TAB = t;
    exitTest();
    $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === (t === 'quiz' ? 'today' : t)));
    Q = null; UI.closeOverlay(); TABS[t](); window.scrollTo(0, 0);
    if (location.hash.slice(1) !== t) history.replaceState(null, '', '#' + t);
  }
  let deckGen = 0;
  function indexWords() {
    BY = {}; BYIT = {}; CARD = {};
    W.forEach(w => { BY[w.id] = w; if (w.pack === 'core') BYIT[w.it] = w; if (!CARD[w.it] || w.pack === 'core') CARD[w.it] = w; });
  }
  async function loadDeck() {
    const gen = ++deckGen;
    const r = await Packs.load('data/packs/', u => fetch(u).then(x => { if (!x.ok) throw new Error(u + ' ' + x.status); return x.json(); }), new Set(S.packs || []));
    if (gen !== deckGen) return false;
    PACKS = r.packs; W = r.words.sort((a, b) => (a.pack === 'core' ? 0 : 1) - (b.pack === 'core' ? 0 : 1) || a.rank - b.rank);
    indexWords();
    document.body.classList.toggle('theme-descent', (S.packs || []).indexOf('dante') >= 0);
    applyAppearance();
    CTX = { agrNouns: D.agrNouns(W) }; UALL = D.buildUnits(W, D.DF); rebuild();
    return true;
  }
  async function applyPack(id) {
    const n = Packs.normalize(id);
    if (n.id === S.set.pack) return;
    const prev = { id: S.set.pack, packs: (S.packs || []).slice() };
    S.set.pack = n.id; S.packs = n.packs; save();
    try {
      if (await loadDeck() && TAB === 'about') renderAbout();
    } catch (e) {
      if (S.set.pack !== n.id) return;
      S.set.pack = prev.id; S.packs = prev.packs; save();
      await loadDeck().catch(() => {});
      if (TAB === 'about') renderAbout();
      alert('Couldn’t load that pack.');
    }
  }
  async function boot() {
    S = store.load();
    try { await loadDeck(); }
    catch (e) { V().innerHTML = `<div class="card"><p class="no">Couldn’t load the word list.</p><p class="small muted">${esc(e.message)}</p></div>`; return; }
    $$('#tabs button').forEach(b => b.onclick = () => setTab(b.dataset.tab));
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('.say');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      playItalian(b.getAttribute('data-say'));
    }, true);
    setTab(location.hash.slice(1) || 'today');
    applyAppearance();
    try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if ((S.set.appearance || 'auto') === 'auto') applyAppearance(); }); } catch (e) {}
    Store.askPersist(navigator);
    window.__it1500 = { get S() { return S; }, get test() { return TEST; }, get W() { return W; }, U: () => U, get UALL() { return UALL; }, setTab, startDrills, startCards, openLesson, openSheet, enterTest, loadSentences, applyPack };   // for tests
  }
  // Updates: the new service worker takes over as soon as it is installed (skipWaiting + clients.claim). When it does,
  // reload right away so the new code runs, unless a set is in progress: then offer a one-tap reload instead.
  // Also check for updates whenever the app comes back to the foreground (home-screen apps rarely navigate).
  // No service worker inside the Capacitor WebView: assets are already bundled in the APK.
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && !window.Capacitor) {
    const sw = navigator.serviceWorker; let had = !!sw.controller, reloading = false, lastCheck = Date.now();
    const reload = () => { if (!reloading) { reloading = true; location.reload(); } };
    sw.addEventListener('controllerchange', () => {
      if (!had) { had = true; return; }   // first install: this page already runs the current code
      if (!Q) return reload();
      if (!$('#upd')) document.body.insertAdjacentHTML('beforeend', '<div id="upd" class="upd" role="status">A new version is ready. <button class="link" id="updgo">Reload</button></div>');
      $('#updgo').onclick = reload;
    });
    window.addEventListener('load', () => sw.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - lastCheck > 60000) { lastCheck = Date.now(); reg.update().catch(() => {}); } });
    }).catch(() => {}));
  }
  boot();
})();
