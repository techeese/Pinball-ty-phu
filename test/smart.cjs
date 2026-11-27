/* How far do bots get when they pick upgrades with a plan, and does anything break far past the usual end? */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message + '\n' + e.stack));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#dev');
  const N = +(process.env.N || 16);
  const res = await page.evaluate((N) => {
    const out = {};
    const skills = { mid: { react: 0.85, delay: 0.06 }, high: { react: 0.97, delay: 0.03 } };
    const plans = {
      random: null,
      doubling: ['tier', 'addUp', 'mulUp', 'dunkUp', 'xmul', 'hoopMul', 'maxb', 'gold', 'fire', 'feverUp', 'hoop2', 'cannon', 'dup', 'twin', 'time', 'buyUp', 'xadd', 'hoopW'],
      multiplier: ['mulUp', 'xmul', 'dunkUp', 'tier', 'hoopMul', 'addUp', 'maxb', 'gold', 'feverUp', 'hoop2', 'cannon', 'dup', 'twin', 'time', 'fire', 'buyUp', 'xadd', 'hoopW'],
    };
    for (const sk of Object.keys(skills)) for (const pl of Object.keys(plans)) {
      const lv = [], tm = [];
      let sample = null;
      for (let i = 0; i < N; i++) {
        const r = __pb.simRun({ skill: skills[sk], maxLevel: 80, prio: plans[pl] });
        lv.push(r.level); tm.push(r.time);
        if (!sample || r.level > sample.level) sample = { level: r.level, ups: r.ups.join(' '), total: r.total };
      }
      lv.sort((a, b) => a - b);
      out[sk + '/' + pl] = { median: lv[N >> 1], p10: lv[Math.floor(N * 0.1)], p90: lv[Math.floor(N * 0.9)], max: lv[N - 1], minutes: +(tm.reduce((s, x) => s + x, 0) / N / 60).toFixed(1), best: sample };
    }
    /* soak: a run that is handed each level after 5 seconds, to see that nothing breaks deep in */
    const soak = __pb.simRun({ skill: skills.high, maxLevel: 70, cheat: 5 });
    out.soak = { level: soak.level, total: __pb.fmt(soak.total), over: soak.over, cards: soak.ups.length, t38: __pb.fmt(__pb.targetFor(38)), t50: __pb.fmt(__pb.targetFor(50)), t60: __pb.fmt(__pb.targetFor(60)), t70: __pb.fmt(__pb.targetFor(70)), ball: __pb.fmtS(1.23e21) + ' ' + __pb.fmtS(4.5e35) + ' ' + __pb.fmtS(7e40) };
    __pb.goMenu();
    return out;
  }, N);
  for (const k of Object.keys(res)) console.log(k, JSON.stringify(res[k]));
  console.log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'no page errors');
  await browser.close();
})().catch((e) => { console.error('FAILED', String(e).slice(0, 400)); process.exit(1); });
