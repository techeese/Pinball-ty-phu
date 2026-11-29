/* Makes the "sample line-up" (src/75-story-kit.js): the run the story hands to a player who cleared its earlier
   chapters at a time when runs were not yet kept at the end of the last chapter. Bots play the first K chapters; the run
   of the middling one, by the size of its tray, is the kit. Its records are wiped, so that nothing a bot did is put down
   as the player's.
     node storykit.cjs [K=5] [N=9] > ../src/75-story-kit.js      (then ./build.sh; look at what it prints to stderr) */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const K = +(process.argv[2] || 5), N = +(process.argv[3] || 9);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('PAGEERROR', e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  const runs = [];
  for (let i = 0; i < N; i++) {
    const r = await page.evaluate((K) => {
      const P = __pb, keep = P.STORY.chapters;
      P.STORY.chapters = K;
      const res = P.simRun({ story: true, maxTime: 900 });
      P.STORY.chapters = keep;
      const w = P.S.simStory.wait;
      if (!res.won || !w) return null;
      let sum = 0; for (const t of w.tiles) if (t) sum += t.v;
      return { snap: w, sum, lost: res.lost.length, cards: w.upList.length, revives: w.revives, top: P.fmt(Math.max.apply(null, w.tiles.filter(Boolean).map((t) => t.v))) };
    }, K);
    if (r) { runs.push(r); console.error('run ' + (i + 1) + ': tray sum ' + r.sum.toPrecision(3) + ', biggest ' + r.top + ', ' + r.cards + ' cards, ' + r.revives + ' extra periods, lost ' + r.lost + ' runs'); }
    else console.error('run ' + (i + 1) + ': not finished, left out');
  }
  await browser.close();
  if (!runs.length) throw new Error('no bot finished');
  runs.sort((a, b) => a.sum - b.sum);
  const pick = runs[Math.floor((runs.length - 1) / 2)], s = pick.snap;
  /* nothing of the bot's goes on record, and nothing of its lost runs is carried on */
  s.maxBall = 0; s.ballPb = 0; s.ballAch = 0; s.ballBeat = false; s.ballNext = 0; s.maxCombo = 0; s.bestDunk = 0; s.combo = 0; s.comboT = 0; s.maxGrow = 1; s.maxFold = 1; s.maxLob = 0;
  delete s.rid; delete s.pb; delete s.real; delete s.rank;
  /* (what is kept of the story's own state: how the last table went, how tough the bosses have become, and how far the
     last chapter's targets had come down for this run, since the tables that follow are paced from them) */
  const q = s.story;
  s.story = { t0: 0, kit: K, last: q.last, bq: +(q.bq || 1).toPrecision(4) };
  if (q.soft > 0 && q.softCh === K) { s.story.softCh = q.softCh; s.story.soft = q.soft; }
  if (q.tg && q.tg.L >= s.level) s.story.tg = q.tg;
  for (const t of s.tiles) if (t) { t.st = 'ready'; t.cool = 0; t.pop = 0; t.shk = 0; }
  console.error('picked: tray sum ' + pick.sum.toPrecision(3) + ', biggest ' + pick.top + ', ' + pick.cards + ' cards, ' + pick.revives + ' extra periods (the middle one of ' + runs.length + ')');
  const file = (kits) => '/* The sample line-ups of the story (made by test/storykit.cjs, not written by hand): STORY_KITS[k] is the run of a\n' +
    '   middling bot as it stood with the boss of chapter k down, its records wiped. It is offered to a player who cleared\n' +
    '   chapter k before the story kept runs at the end of its last chapter, and so has no run of their own to go on with. */\n' +
    'const STORY_KITS = {\n' + kits.map((q) => '  ' + q[0] + ': ' + JSON.stringify(q[1]) + ',\n').join('') + '};\n';
  process.stdout.write(file([[K, s]]));
})().catch((e) => { console.error('FAILED', String(e).slice(0, 900)); process.exit(1); });
