/* Checks that no upgrade card comes to nothing: every copy of every card that can be taken changes something the game
   really uses, in both modes, on every table and whatever else the run already holds.
   node cards.cjs */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(d); });
});
let pass = 0, fail = 0;
function check(name, ok, info) { if (ok) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + ' -> ' + JSON.stringify(info)); } }
(async () => {
  const PORT = +(process.env.PORT || 8802);
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 420, height: 800 }, hasTouch: true })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message + ' | ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:' + PORT + '/dist/index.html#dev');
  await page.waitForTimeout(400);
  const ev = (fn, arg) => page.evaluate(fn, arg);
  await ev(() => {
    const P = __pb;
    const FURN = ['bar', 'bar2', 'portal', 'rotor'];      /* the joy table's own furniture: not the player's */
    window.T = {
      quiet(on) { P.S.sim = !!on; P.S.fxOn = !on; },
      /* a run at level L of a mode, holding these cards, with this tray (numbers in units of the level before; types beside them) */
      begin(mode, L, cards, tiles, types) {
        P.startGame(mode);
        P.S.paused = true;
        const run = P.run;
        run.level = L - 1; run.tiles.fill(null);
        (tiles || [8, 4, 4, 2, 1]).forEach((k, i) => { const t = P.addTile(k * P.unit(L - 1)); if (t && types && types[i]) t.type = types[i]; });
        /* (the cards are taken with this tray in hand, as they would be: a ball card needs a plain number to change) */
        for (const id in cards || {}) for (let i = 0; i < cards[id]; i++) P.applyUp(P.UP_BY_ID[id]);
        run.money = 0;
        P.startLevel(L);
        P.S.paused = true;
        return run;
      },
      /* what a table holds of everything a card can add to it */
      table(L) {
        P.buildLevel(L);
        const lvl = P.getLvl(), c = { addK: 0, mulM: 0, pegK: 0, pegs: 0, pig: 0, spin: 0, dup: 0, cannon: 0, hoops: lvl.hoops.length, w: lvl.hoops.length ? Math.round(lvl.hoops[0].w * 10) : 0 };
        for (const o of lvl.objs) {
          if (o.kind === 'add') c.addK += o.k; else if (o.kind === 'mul') c.mulM += Math.round((o.m - 1) * 10);
          else if (o.kind === 'peg') { c.pegK += o.k; c.pegs++; } else if (c[o.kind] !== undefined) c[o.kind]++;
        }
        c.pegV = c.pegK + 3 * c.addK;       /* (pegs that could stand nowhere are made up for in "+" bumpers, three for one) */
        c.miss = lvl.miss.filter((x) => FURN.indexOf(x) < 0);
        c.owed = lvl.pegOwed || 0;
        return c;
      },
      /* the tables ahead of level L: one whole lap of the eight layouts and whatever boss table falls among them */
      tables(L, key) { const out = []; for (let k = 1; k <= 9; k++) out.push(this.table(L + k)[key]); return out; },
      /* one real touch of a ball worth a million on the first piece of a kind: what the ball is worth afterwards */
      hit(kind, type) {
        /* (a piece that stands still if there is one; on a table whose pieces of this kind all move, one of those) */
        const run = P.run, lvl = P.getLvl(), o = lvl.objs.find((q) => q.kind === kind && !q.mv) || lvl.objs.find((q) => q.kind === kind);
        if (!o) throw new Error('no ' + kind + ' on the table of level ' + run.level + ' (' + run.mode + ', ' + lvl.name + (P.bonus() ? ', bonus' : '') + (lvl.boss ? ', boss' : '') + '): ' + lvl.objs.map((q) => q.kind + (q.mv ? '~' : '')).join(' '));
        const b = P.spawnBall(run.tiles.find(Boolean)); b.launch = false; b.v = 1e6; b.base = 1e6; b.type = type || 'norm';
        run.combo = 0; run.feverT = 0; o.cd = 0; o.cdHit = 0;
        for (const q of lvl.objs) q.flash = 0;
        P.hitObject(o, b, 0, -1);
        const res = { v: b.v, lit: lvl.objs.filter((q) => q.flash > 0).length };
        P.balls.length = 0;
        return res;
      },
      dunk(type) {
        const run = P.run, b = P.spawnBall(run.tiles.find(Boolean)); b.launch = false; b.v = 1e6; b.type = type || 'norm';
        run.feverT = 0; const m0 = run.money;
        P.doDunk(b, P.getLvl().hoops[0]);
        const res = { pay: run.money - m0, v: b.v };
        P.balls.length = 0;
        return res;
      },
      drain() {
        const run = P.run; P.launchTile(0);
        const t = run.tiles[0], b = P.balls.find((q) => q.tile === t.id) || P.spawnBall(t);
        b.saveT = 0; b.ghost = 0; b.v = 1e6; t.st = 'play';
        const m0 = run.money; P.drainBall(b);
        const res = { pay: run.money - m0, cool: t.coolMax };
        P.balls.length = 0; P.pend.length = 0;
        return res;
      },
      /* the free numbers of a level's start, handed to the tray as it stands: what they were worth */
      gift() {
        const run = P.run, v = P.buyVal(), m0 = run.money, sum = () => run.tiles.reduce((s, t) => s + (t ? t.v : 0), 0), s0 = sum();
        P.S.gift = null;
        for (let i = 0; i < run.m.free; i++) P.giftTile();
        const G = P.S.gift || { n: 0, slot: 0, fuse: 0, cash: 0 };
        return { n: G.n, slot: G.slot, fuse: G.fuse, cash: run.money - m0, tray: (sum() - s0) / v, worth: (sum() - s0) / v + (run.money - m0) / P.buyBase() };
      },
      /* what each card is for, measured where the game uses it */
      probe(id) {
        const run = P.run, L = run.level, tiles = (ty) => run.tiles.filter((t) => t && t.type === ty).length;
        switch (id) {
          case 'fire': case 'gold': case 'ghost': case 'zap': case 'bomb': case 'twin': case 'mag': return tiles(id);
          case 'xadd': return this.tables(L, 'addK');
          case 'xmul': return this.tables(L, 'mulM');
          case 'spin': case 'dup': case 'pig': case 'cannon': return this.tables(L, id);
          case 'pegs': return this.tables(L, 'pegK');
          case 'addUp': return this.hit('add').v;
          case 'mulUp': return this.hit('mul').v;
          case 'hoopW': return this.tables(L, 'w');
          case 'hoopMul': return this.dunk().pay;
          case 'hoop2': return this.tables(L, 'hoops');
          case 'tier': return run.tiles.reduce((s, t) => s + (t ? t.v : 0), 0);
          case 'buyUp': return P.buyVal();
          case 'slot': return run.slots + ':' + run.tiles.length;
          case 'cheap': return P.buyCost();
          case 'free': return this.gift().worth;
          case 'maxb': { for (let i = 0; i < run.slots; i++) P.launchTile(i); const n = P.inPlay(); P.balls.length = 0; P.pend.length = 0; return n; }
          case 'cool': return this.drain().cool;
          case 'dunkUp': return this.dunk().v;
          case 'time': P.startLevel(L); return run.timeMax;
          case 'net': return P.netCooldown();
          case 'insure': return this.drain().pay;
          case 'feverUp': { run.feverT = 0; P.startFever(); const r = P.feverK() * 1000 + run.feverT; run.feverT = 0; return r; }
          case 'revive': return run.revives;
          case 'comboAdd': { run.combo = 10; const r = P.comboK(); run.combo = 0; return r; }
          case 'lowG': return P.gravity();
          case 'bonus': return run.m.bonus;
          case 'zapUp': return this.hit('add', 'zap').lit;
          case 'fireUp': return this.hit('add', 'fire').v;
          case 'goldUp': return this.dunk('gold').pay;
          case 'ghostUp': { const b = P.spawnBall(run.tiles.find((t) => t && t.type === 'ghost')); const g = b.ghost; P.balls.length = 0; return g; }
          case 'bombUp': return run.m.bombN;
          case 'twinUp': { P.balls.length = 0; P.spawnBall(run.tiles.find((t) => t && t.type === 'twin')); const n = P.balls.length; P.balls.length = 0; return n; }
          case 'magUp': return run.m.mag;
          case 'auto': return run.m.auto;
          case 'toy': return run.m.toy;
          case 'clash': return run.m.clash;
        }
        return undefined;
      },
      /* which ball a card needs in the tray before it is dealt */
      need(id) { const m = /^(zap|fire|gold|ghost|bomb|twin|mag)Up$/.exec(id); return m ? m[1] : ''; },
      /* does the k-th copy of a card change what it is for? The same run is laid out twice, with k - 1 and with k copies */
      nth(mode, L, id, k, others) {
        const ty = this.need(id), vals = [];
        for (const n of [k - 1, k]) {
          const cards = Object.assign({}, others || {}); cards[id] = n;
          this.begin(mode, L, cards, null, ty ? [ty] : null);
          vals.push(JSON.stringify(this.probe(id)));
        }
        return vals[0] !== vals[1];
      },
    };
    T.quiet(true);
  });

  /* ---------- 1. every card, every copy, both modes ---------- */
  let r = await ev(() => {
    const P = __pb, out = { noProbe: [], dead: [], n: 0, cards: 0 };
    for (const mode of ['normal', 'joy']) {
      T.begin(mode, 12);
      const ok = P.UPS.filter((u) => !u.ok || u.ok() || T.need(u.id));
      for (const u of ok) {
        if (T.need(u.id) === 'ghost' && mode === 'joy') continue;
        T.begin(mode, 12, null, null, T.need(u.id) ? [T.need(u.id)] : null);
        if (u.ok && !u.ok()) continue;
        if (T.probe(u.id) === undefined) { out.noProbe.push(u.id); continue; }
        out.cards++;
        for (let k = 1; k <= (u.max || 5); k++) { out.n++; if (!T.nth(mode, 12, u.id, k)) out.dead.push(mode + ':' + u.id + '#' + k); }
      }
    }
    return out;
  });
  check('the test knows what every card is for', r.noProbe.length === 0 && r.cards >= 70, r);
  check('every copy of every card changes what it is for, in both modes (' + r.n + ' copies tried)', r.dead.length === 0 && r.n > 150, r.dead);

  /* ---------- 2. the cards that add to the table: on every table, in a bare run and in a crowded one ---------- */
  r = await ev(() => {
    const P = __pb, bad = [], CARDS = [['xadd', 'addK', 3, 1], ['xmul', 'mulM', 2, 1], ['pig', 'pig', 2, 1], ['spin', 'spin', 1, 1], ['dup', 'dup', 1, 1], ['cannon', 'cannon', 1, 1], ['pegs', 'pegK', 2, 5]];
    const CTX = { bare: {}, usual: { xadd: 2, xmul: 1, spin: 1, pig: 1, pegs: 1, hoopW: 2 }, full: { xadd: 3, xmul: 2, spin: 1, dup: 1, pig: 2, cannon: 1, pegs: 2, hoopW: 3, hoop2: 1 } };
    let n = 0, missed = 0, owed = 0;
    for (const mode of ['normal', 'joy']) for (const cn in CTX) for (const [id, key, max, want] of CARDS) for (let k = 1; k <= max; k++) {
      const vals = [];
      for (const c of [k - 1, k]) {
        const cards = Object.assign({}, CTX[cn]); cards[id] = c;
        T.begin(mode, 1, cards);
        const row = [];
        for (let L = 2; L <= 41; L++) { const t = T.table(L); row.push(t[key]); if (c === k) { missed += t.miss.length; owed += t.owed; } }
        vals.push(row);
      }
      for (let i = 0; i < vals[0].length; i++) { n++; const d = vals[1][i] - vals[0][i]; if (d !== want) bad.push(mode + ' ' + cn + ' ' + id + '#' + k + ' L' + (i + 2) + ': ' + d); }
    }
    return { n, bad: bad.slice(0, 12), nbad: bad.length, missed, owed };
  });
  check('one more bumper, pig, spinner, gate or cannon card adds exactly one to every table; one more peg card adds five pegs\' worth (' + r.n + ' tables laid)', r.nbad === 0 && r.n >= 2800, r);
  check('no piece a card puts on the table is ever left out, and no peg is left over', r.missed === 0 && r.owed === 0, r);

  r = await ev(() => {
    const P = __pb, a = {};
    /* the timed mode, a table with no room left up top: the pegs fold */
    T.begin('normal', 2, { xadd: 3, xmul: 2, pig: 2, pegs: 2 });
    P.buildLevel(3); let lvl = P.getLvl(), pegs = lvl.objs.filter((o) => o.kind === 'peg');
    a.folded = pegs.filter((o) => o.k > 1).length; a.maxK = Math.max.apply(null, pegs.map((o) => o.k)); a.count = lvl.pegStacked; a.low = lvl.objs.filter((o) => o.stack && o.kind !== 'peg' && o.y0 + o.r > P.OPEN_Y).length;
    a.grown = pegs.filter((o) => o.k > 1 && o.r > 6).length; a.big = pegs.every((o) => o.r <= 10);
    /* a folded peg pays as many times as it counts */
    T.begin('normal', 12); lvl = P.getLvl();
    const one = T.hit('peg').v - 1e6; lvl.objs.find((o) => o.kind === 'peg' && !o.mv).k = 3; const three = T.hit('peg').v - 1e6;
    a.pay = [one, three];
    /* a bumper folded past the usual limit when there is nowhere else: the card still counts */
    T.begin('joy', 12); P.buildLevel(12); lvl = P.getLvl();
    for (const o of lvl.objs) if (o.kind === 'add') o.k = 4;
    const k0 = lvl.objs.reduce((s, o) => s + (o.kind === 'add' ? o.k : 0), 0);
    a.capped = P.stackObj('add') === null; a.any = !!P.stackObj('add', true); a.k1 = lvl.objs.reduce((s, o) => s + (o.kind === 'add' ? o.k : 0), 0) - k0;
    return a;
  });
  check('pegs with no room of their own are folded into standing pegs, which grow where they can and stay small', r.folded >= 3 && r.maxK >= 2 && r.count >= 5 && r.grown >= 1 && r.big && r.low === 0, r);
  check('a peg that counts three times pays three times', Math.abs(r.pay[1] / r.pay[0] - 3) < 0.01 && r.pay[0] > 0, r.pay);
  check('a bumper takes only so many folds, unless there is nowhere else for a card\'s bumper to go', r.capped && r.any && r.k1 === 1, r);

  /* ---------- 3. the free number of a level ---------- */
  r = await ev(() => {
    const P = __pb, a = {};
    /* room in the tray: a new number */
    let run = T.begin('normal', 12, { free: 1 }, [8, 4, 4, 2, 1]); a.room = [run.tiles.filter(Boolean).length, P.S.gift && P.S.gift.slot, run.money];
    /* full tray holding a number equal to the gift: it goes into that one */
    run = T.begin('normal', 12, { free: 1 }, [8, 4, 4, 2, 2, 1]);
    a.fuse = [run.tiles.filter(Boolean).length, P.S.gift && P.S.gift.fuse, run.tiles.filter(Boolean).map((t) => t.v / P.unit(12)), run.money];
    /* full tray, none equal: paid what the number costs */
    run = T.begin('normal', 12, { free: 1 }, [16, 8, 8, 4, 4, 2]);
    a.cash = [run.tiles.filter(Boolean).length, P.S.gift && P.S.gift.cash, run.money, P.buyBase(), run.tiles.filter(Boolean).map((t) => t.v / P.unit(12))];
    /* two cards, full tray, one equal number: one goes in, one is paid */
    run = T.begin('normal', 12, { free: 2 }, [16, 8, 8, 4, 4, 1]);
    a.two = [P.S.gift && P.S.gift.n, P.S.gift && P.S.gift.fuse, run.money === P.buyBase(), run.tiles.filter(Boolean).map((t) => t.v / P.unit(12))];
    /* a boss level is priced like any other */
    run = T.begin('normal', 20, { free: 1 }, [16, 8, 8, 4, 4, 2]);
    a.boss = [P.bossLv(), run.money, Math.max(1, Math.ceil(P.targetFor(20) * P.ECON.costK))];
    /* the cheap card lowers what a gift is paid at, as it lowers the price */
    run = T.begin('normal', 12, { free: 1, cheap: 2 }, [16, 8, 8, 4, 4, 2]); a.cheap = [run.money, P.buyBase()];
    /* joy: into an equal number, else into the smallest; never money */
    run = T.begin('joy', 12, { free: 1 }, [16, 8, 8, 4, 4, 2]); a.joy = [run.tiles.filter(Boolean).map((t) => t.v / P.unit(12)), run.money, P.S.gift && P.S.gift.fuse];
    run = T.begin('joy', 12, { free: 1 }, [16, 8, 8, 4, 4, 1]); a.joyEq = [run.tiles.filter(Boolean).map((t) => t.v / P.unit(12)), run.money];
    /* none without the card */
    run = T.begin('normal', 12, {}, [16, 8, 8, 4, 4, 2]); a.none = [P.S.gift, run.money];
    return a;
  });
  check('a free number goes to a free slot when there is one', r.room[0] === 6 && r.room[1] === 1 && r.room[2] === 0, r.room);
  check('with a full tray it goes into a number equal to it', r.fuse[0] === 6 && r.fuse[1] === 1 && JSON.stringify(r.fuse[2]) === '[8,4,4,2,2,2]' && r.fuse[3] === 0, r.fuse);
  check('with a full tray and no equal number, the timed mode pays what the number would have cost', r.cash[0] === 6 && r.cash[1] === r.cash[3] && r.cash[2] === r.cash[3] && r.cash[3] > 0 && JSON.stringify(r.cash[4]) === '[16,8,8,4,4,2]', r.cash);
  check('two cards give two numbers: here one finds its equal and one is paid', r.two[0] === 2 && r.two[1] === 1 && r.two[2] === true && JSON.stringify(r.two[3]) === '[16,8,8,4,4,2]', r.two);
  check('on a boss level the price is that of the level, as for a bought number', r.boss[0] === true && r.boss[1] === r.boss[2], r.boss);
  check('a cheaper price means a smaller payment', r.cheap[0] === r.cheap[1] && r.cheap[0] > 0, r.cheap);
  check('in the joy mode it goes into an equal number, else into the smallest, and never into money', JSON.stringify(r.joy[0]) === '[16,8,8,4,4,3]' && r.joy[1] === 0 && r.joy[2] === 1 && JSON.stringify(r.joyEq[0]) === '[16,8,8,4,4,2]' && r.joyEq[1] === 0, r);
  check('nothing is given without the card', r.none[0] === null && r.none[1] === 0, r.none);

  /* ---------- 4. whatever a card screen offers, in runs put together at random ---------- */
  r = await ev(() => {
    const P = __pb, out = { screens: 0, offered: 0, dead: [], wrong: [], seen: {} };
    let seed = 20261129;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const real = Math.random; Math.random = rnd;
    try {
      for (let trial = 0; trial < 70; trial++) {
        /* (not a boss level: the probes measure a card at a hoop, and a boss's table has none) */
        let L = 2 + Math.floor(rnd() * 34); if (L % 10 === 0) L++;
        const mode = trial % 2 ? 'joy' : 'normal', picks = Math.floor(rnd() * 30);
        const tiles = []; for (let i = 0, n = 2 + Math.floor(rnd() * 5); i < n; i++) tiles.push(Math.pow(2, Math.floor(rnd() * 5)));
        const run = T.begin(mode, L, null, tiles);
        /* the run so far: cards taken off real offers, a slot filled now and then */
        for (let i = 0; i < picks; i++) { const off = P.rollOffer(3, rnd() < 0.1); P.applyUp(off[Math.floor(rnd() * off.length)]); if (rnd() < 0.4) P.addTile(P.unit(L) * Math.pow(2, Math.floor(rnd() * 4))); }
        const snap = JSON.stringify(run), offer = P.rollOffer(3, rnd() < 0.15);
        out.screens++;
        for (const u of offer) {
          out.offered++; out.seen[u.id] = 1;
          if ((u.max !== undefined && P.cnt(u.id) >= u.max) || (u.ok && !u.ok())) out.wrong.push(u.id);
          const vals = [];
          for (const take of [false, true]) {
            P.setRun(JSON.parse(snap)); P.balls.length = 0; P.pend.length = 0;
            if (take) P.applyUp(u);
            P.startLevel(P.run.level); P.S.paused = true;
            vals.push(JSON.stringify(T.probe(u.id)));
          }
          if (vals[0] === vals[1]) out.dead.push(mode + ' L' + L + ' ' + u.id + ' (held ' + JSON.parse(snap).up[u.id] + ') ' + vals[0].slice(0, 60));
          else if (/^\[/.test(vals[0])) {
            /* a card for the table must count on every table ahead, not only on some */
            const a = JSON.parse(vals[0]), b = JSON.parse(vals[1]);
            if (u.id !== 'hoopW' && u.id !== 'hoop2' && a.some((x, i) => !(b[i] > x))) out.dead.push(mode + ' L' + L + ' ' + u.id + ' not on every table ' + vals[0] + ' ' + vals[1]);
          }
          P.setRun(JSON.parse(snap));
        }
      }
    } finally { Math.random = real; }
    out.kinds = Object.keys(out.seen).length; delete out.seen;
    return out;
  });
  check('no card screen offers a card that is used up or cannot apply (' + r.offered + ' cards on ' + r.screens + ' screens)', r.wrong.length === 0 && r.offered >= 200, r.wrong);
  check('and every card offered would change what it is for, on every table ahead (' + r.kinds + ' different cards came up)', r.dead.length === 0 && r.kinds >= 40, r.dead.slice(0, 8));

  /* ---------- 5. what the player is told ---------- */
  await ev(() => { T.quiet(false); });
  r = await ev(() => {
    const P = __pb, a = {};
    P.S.prof.tut = { bonus: 1, bossLv: 1, bossLv2: 1, lob: 1, buy: 9, merge: 9, sell: 9, clutch: 9, fold: 9, stack: 9, chip: 9, chip2: 9 };
    const run = T.begin('normal', 6, { xadd: 1, addUp: 2, fire: 1, pegs: 2, free: 1 }, [8, 4, 4, 2, 1], ['fire']);
    P.S.screen = 'upgrade'; P.S.rerollN = 0; P.S.offer = ['xadd', 'spin', 'addUp'].map((id) => P.UP_BY_ID[id]); P.uiShow('up');
    a.foot = [...document.querySelectorAll('#cards .card em')].map((e) => e.textContent);
    P.S.offer = ['fire', 'gold', 'pegs'].map((id) => P.UP_BY_ID[id]); P.uiShow('up');
    a.foot2 = [...document.querySelectorAll('#cards .card em')].map((e) => e.textContent);
    a.desc = ['pegs', 'free', 'xadd', 'xmul'].map((id) => P.upDesc(P.UP_BY_ID[id]));
    P.startGame('joy'); a.descJoy = ['pegs', 'free', 'xadd', 'xmul'].map((id) => P.upDesc(P.UP_BY_ID[id]));
    /* the first table where pegs were folded says so, once */
    delete P.S.prof.tut.pegStack;
    T.begin('normal', 3, { xadd: 3, xmul: 2, pig: 2, pegs: 2 }); a.hint = (P.S.hint || {}).text || ''; a.pegStacked = P.getLvl().pegStacked;
    P.S.hint = null; T.begin('normal', 3, { xadd: 3, xmul: 2, pig: 2, pegs: 2 }); a.hint2 = (P.S.hint || {}).text || '';
    return a;
  });
  check('a card says how many of it are held and how many there can be', JSON.stringify(r.foot) === JSON.stringify(['Thường · đang có 1/3', 'Hiếm', 'Thường · đang có 2, cộng dồn']), r.foot);
  check('a ball card says how many such balls the tray holds', JSON.stringify(r.foot2) === JSON.stringify(['Hiếm · khay có 2 quả', 'Hiếm', 'Thường · đang có 2/2']), r.foot2);
  check('the cards that may find no room say what happens then', /gộp vào chốt có sẵn/.test(r.desc[0]) && /Khay đầy thì nó gộp vào số bằng nó; không có số nào bằng thì đổi ra tiền/.test(r.desc[1]) && /gộp vào một bumper có sẵn/.test(r.desc[2]) && /gộp vào một bumper có sẵn/.test(r.desc[3])
    && /gộp vào chốt có sẵn/.test(r.descJoy[0]) && /số nhỏ nhất/.test(r.descJoy[1]) && /gộp vào một bumper có sẵn/.test(r.descJoy[2]) && /gộp vào một bumper có sẵn/.test(r.descJoy[3]), r);
  check('the first table with folded pegs explains them, once', r.pegStacked > 0 && /Chốt có số là chốt tính nhiều lần/.test(r.hint) && r.hint.length <= 105 && r.hint2 === '', r);

  r = await ev(() => {
    const P = __pb, ids = ['free', 'insure', 'cool', 'bonus'];
    T.begin('normal', 6); const first = ids.map((id) => P.upDesc(P.UP_BY_ID[id]));
    T.begin('normal', 6, { free: 1, insure: 1, cool: 1, bonus: 1 }); const second = ids.map((id) => P.upDesc(P.UP_BY_ID[id]));
    return { first, second };
  });
  check('a second copy of a card says what the two add up to', /tặng 1 số mới\./.test(r.first[0]) && /trả 35% số trên bóng\.$/.test(r.first[1]) && /sau 1\.25 giây thay vì 2\.5\./.test(r.first[2]) && /tăng gấp đôi\.$/.test(r.first[3])
    && /tặng 2 số mới thay vì 1\./.test(r.second[0]) && /trả 70% số trên bóng, thay vì 35%\./.test(r.second[1]) && /sau 0\.63 giây thay vì 1\.25\./.test(r.second[2]) && /gấp 4 thay vì gấp 2\./.test(r.second[3]), r);

  /* a folded table still draws, and a real level start with a gift shows where it went */
  r = await ev(() => {
    const P = __pb, a = {};
    T.begin('normal', 3, { xadd: 3, xmul: 2, pig: 2, pegs: 2, free: 2 }, [16, 8, 8, 4, 4, 1]);
    const p0 = P.P_FX().pop;
    try { P.render(); a.draw = 'ok'; } catch (e) { a.draw = e.message; }
    a.gift = P.S.gift; a.pop = p0;
    P.startGame('joy'); P.S.paused = true; try { P.render(); a.drawJoy = 'ok'; } catch (e) { a.drawJoy = e.message; }
    return a;
  });
  check('tables with folded pieces draw, and a gift that found the tray full is announced', r.draw === 'ok' && r.drawJoy === 'ok' && r.gift && r.gift.fuse === 1 && r.gift.cash > 0 && r.pop >= 1, r);
  check('no page errors', errors.length === 0, errors);
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  await browser.close(); server.close();
  process.exit(fail ? 1 : 0);
})();
