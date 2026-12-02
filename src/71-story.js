/* ===================== the story: fifty tables in five chapters =====================
   The story is the timed mode with an end to it. A chapter is ten tables; the tenth is a boss, and each of the five bosses
   of the timed mode has a chapter of his own, with a tale told in comic panels (the panels are in 74-story-data.js, the
   pen that draws them in 73-comic.js) and a court painted for him (72-themes.js).
   What makes it another mode:
   - its targets creep up far more slowly than the endless mode's, so that a player who is no champion gets to the end;
   - where a chapter begins is remembered, and a run that is lost goes back there, with one more card (Rare or better)
     and at least one extra period: every failure makes the next try stronger, so nobody is ever stuck;
   - the table being played is remembered too, so the player can leave and pick the story up where it was left;
   - none of it counts for the endless mode's records or achievements: the story has its own.
   A story run is a run of mode 'normal' that carries run.story; story() is what the rest of the game asks. */
/* creep, cap: a table's target grows by the endless mode's rule, but with this much smaller creep, and the creep stops
   growing after `cap` tables (from there every table is about 1.49 times harder than the last, against 1.7 at level 22
   of the endless mode, where its bots die). ease, slope: what one lost run does to its chapter's targets: all of them
   times `ease`, and each table after the chapter's first times `slope` once more than the one before it, because it is
   the chapter's last tables that are far out of reach of a tray that could not get through its first ones (ten tables
   are 36 times apart). Three lost runs make a chapter's first table eight times easier and its last about sixty times.
   Measured with bots that pick cards at random: see the README. */
/* the number of this release, shown at the foot of the menu so that a player can tell which one is on the screen
   (put up by one with every release) */
const BUILD = 27;
const STORY = { chapters: 5, per: 10, creep: 0.013, cap: 30, ease: 0.5, slope: 0.93,
  /* The story is written to be 50 chapters long (`planned`); CHAPTERS says how many of them there are yet, and sets
     `chapters`. The first `fixed` tables keep the curve above. After them a table's target is paced by the player:
     `flat` times harder than the last if the last was cleared in `aim` seconds, more if it went faster and less if it
     went slower, by the power `beta`, never outside gmin..gmax. (`flat` is how fast a bot that takes cards at random
     grows from one table to the next: with it such a bot settles at about `aim` seconds a table. It was 1.49, the
     curve's own last step, while purchases fed on themselves; see buyVal. gmin is below 1: the tray doubles by
     itself from one table to the next, so after a table that took its extra period the next one is easier outright,
     and no run is left behind by the pacing. At 1.12 clumsier bots lost two runs in fifty paced tables, at 0.85 one
     in five such stories.) A run that is carried
     through two hundred tables can be a thousand times stronger or weaker than any curve written beforehand would
     allow for: the cards that can be taken without end (the tray doubled, the bumpers half as strong again) had bots
     at table 200 with balls of 1e227 against a target of 1e94, and bosses falling in three seconds. A boss's health
     is paced the same way, by how long the boss before him lasted (`bossAim`). `pick`: how often the story lets those
     endless cards be taken, which keeps every number far inside what a number can hold. `lives`: a boss gives an
     extra period only to a run that holds fewer than this many (twenty bosses would otherwise leave a run that
     cannot be lost). */
  planned: 50, fixed: 50, flat: 1.38, aim: 46, beta: 0.8, gmin: 0.85, gmax: 3, bossAim: 18, pick: { tier: 100, addUp: 100, hoopMul: 100 }, lives: 3, top: 1e290,
  /* The written part has a pace too, from its second chapter on (table `from`), but only upwards: a table cleared
     faster than `aim1` (seconds: at table `from`, rising evenly to the second number at table `fixed`) puts the next
     target above the written curve, by the same power `beta` of the ratio, at most `fmax` times at once; a slower one
     brings it back down, by `fmin` at most, and never below the curve. So the curve stays what it was for a run that
     finds it hard, and stops being a walk for one that does not: before this, bots that picked the strongest cards
     cleared four tables in ten of the third chapter in under eight seconds. */
  from: 11, aim1: [15, 35], fmin: 0.5, fmax: 2.5, kmax: 1e9,
  gamma: 0.1, flatMin: 1, flatMax: 2.2 };
/* how many seconds a table is expected to take */
function storyAim(L) { return L > STORY.fixed ? STORY.aim : lerp(STORY.aim1[0], STORY.aim1[1], clamp((L - STORY.from) / (STORY.fixed - STORY.from), 0, 1)); }
/* how far above the written curve the run's own pace has put its targets (1: not at all) */
function storyUp() { const u = run.story.up; return u && u.k > 1 ? u.k : 1; }
/* the target of table L of the story, before it is rounded */
function storyTarget(L) {
  let t = ECON.T1;
  for (let i = 2, n = Math.min(L, STORY.fixed); i <= n; i++) t *= ECON.INFL * (ECON.D + ECON.bump * Math.pow(ECON.bumpK, i - 2) + STORY.creep * Math.min(i - 2, STORY.cap));
  if (L > STORY.fixed) {
    const a = run.story.tg;
    if (a && a.L > STORY.fixed) t = a.v * Math.pow(ECON.INFL * STORY.flat, L - a.L);
    else t *= Math.pow(ECON.INFL * STORY.flat, L - STORY.fixed);
  } else t *= storyUp();
  return t * storyEase(L);
}
/* table L is about to be laid: its target is set by how the table before it went (past the written curve altogether;
   on the written curve, only by how far above it) */
function storyPace(L) {
  const q = run.story, prev = L - 1, last = q.last;
  if (L <= STORY.fixed) {
    const k0 = q.up && q.up.L === prev ? q.up.k : 1;
    let k = k0;
    if (prev >= STORY.from && last && last.L === prev && !last.boss) k = clamp(k * clamp(Math.pow(storyAim(prev) / clamp(last.t, 6, 120), STORY.beta), STORY.fmin, STORY.fmax), 1, STORY.kmax);
    q.up = { L, k, d: k > k0 * 1.02 ? 1 : k < k0 / 1.02 ? -1 : 0 };
    return;
  }
  /* (what the table before asked for, with whatever its chapter's lost runs took off it: a run that needed that help
     to get this far is not met with the full weight again) */
  const pv = storyTarget(prev);
  /* (the run's own `flat`: where its tables keep coming in slower than the aim, the step that counts as "on the aim"
     comes down a little each time, and up where they keep coming in faster. Without this a run whose growth has slowed,
     because its cards have run out hundreds of tables in, would settle at a time past the aim and stay there) */
  let fl = q.fl > 0 ? q.fl : STORY.flat, g = fl;
  if (last && last.L === prev && !last.boss) {
    const k = STORY.aim / clamp(last.t, 6, 120);
    g = clamp(fl * Math.pow(k, STORY.beta), STORY.gmin, STORY.gmax);
    if (STORY.gamma) fl = clamp(fl * Math.pow(k, STORY.gamma), STORY.flatMin, STORY.flatMax);
  }
  q.fl = fl;
  /* (no target is ever let near the end of what a number can hold; bots that take the doubling card first end the 500
     tables at about 1e243) */
  q.tg = { L, v: Math.min(pv * ECON.INFL * g, Math.max(pv, STORY.top)) };
}
/* a word for a table's banner when the run's own pace has put its target up */
function storyPaceNote() { const u = run.story.up; return u && u.L === run.level && run.level <= STORY.fixed && u.d > 0 ? ' (tăng vì bạn qua nhanh)' : ''; }
/* a table of the story has been cleared: how long it took is what the next one is paced by */
function storyCleared() {
  const boss = bossLv(), t = lvl.revived ? ECON.time + ECON.reviveT * 0.5 : run.timeMax - run.timeLeft;
  run.story.last = { L: run.level, t, boss };
  if (boss && run.level >= STORY.fixed) run.story.bq = clamp((run.story.bq || 1) * Math.pow(STORY.bossAim / clamp(t, 3, 90), 0.7), 0.5, 1e12);
}
/* what a table's target is multiplied by, for the runs that have been lost in its chapter */
function storyEase(L) {
  const q = run.story;
  /* (past the written curve a lost run lowers the target the pacing starts from instead: storyRetry) */
  if (L > STORY.fixed || !(q.soft > 0) || q.softCh !== chapterOf(L)) return 1;
  return Math.pow(STORY.ease, q.soft) * Math.pow(STORY.slope, q.soft * ((L - 1) % STORY.per));
}
function story() { return !!run && !!run.story; }
/* the name records are kept under: the story's are not the endless mode's */
function recMode() { return story() ? 'story' : run.mode; }
function chapterOf(L) { return clamp(Math.ceil(Math.max(1, L) / STORY.per), 1, STORY.chapters); }
function storyLast() { return STORY.chapters * STORY.per; }
/* the chapter a lost run goes back to: the one that was begun last */
function storyBack() { const st = storyState(); return chapterOf(st.cp ? st.cp.level : run.level); }
function blankStory() { return { v: 2, ch: 0, cp: null, live: null, wait: null, tries: [0, 0, 0, 0, 0], seen: {}, done: 0, fails: 0 }; }
/* ch: chapters cleared in this telling; cp: the run as it stood when the chapter being played began; live: the run as it
   stood when the table being played began (or its card screen opened); tries: lost runs, chapter by chapter;
   seen: which pages of the comic have been shown; done: how many times the whole story has been finished;
   wait: the run as it stood when the last chapter there is yet was cleared, kept to go on from when more are written */
function storyFromSave(v) {
  const b = blankStory();
  if (!v || typeof v !== 'object') return b;
  const ok = (s) => (s && typeof s === 'object' && s.m && Array.isArray(s.tiles) && s.story && s.level >= 1 ? s : null);
  b.ch = clamp(v.ch | 0, 0, STORY.chapters);
  b.cp = ok(v.cp); b.live = ok(v.live); b.wait = ok(v.wait);
  if (Array.isArray(v.tries)) for (let i = 0; i < v.tries.length && i < 60; i++) b.tries[i] = Math.max(0, v.tries[i] | 0);
  if (v.seen && typeof v.seen === 'object' && !Array.isArray(v.seen)) b.seen = v.seen;
  /* (v: 2 is the story of twenty chapters. A save from when it was five chapters long counted its endings in `done`:
     that was the end of part one, which `ch` still says, and not of the story as it is now) */
  b.done = v.v === 2 ? Math.max(0, v.done | 0) : 0; b.fails = Math.max(0, v.fails | 0); b.owed = v.owed ? 1 : 0;
  return b;
}
/* (a test bot's story is kept apart from the player's) */
function storyState() { return S.sim ? S.simStory || (S.simStory = blankStory()) : S.prof.story; }
function storySnap() { try { return JSON.parse(JSON.stringify(run)); } catch (e) { return null; } }
function storySave() { if (live()) { S.dirty = true; saveBest(); } }
/* remember the run as it stands: what the player comes back to after leaving */
function storyAutoSave() {
  if (!story() || S.demo) return;
  const snap = storySnap();
  if (snap) storyState().live = snap;
  storySave();
}
/* where the story stands, for the menu: the chapter and table a tap would go to */
function storyWhere() {
  const st = S.prof.story, next = { ch: st.ch + 1, L: st.ch * STORY.per + 1 };
  if (st.live) return { ch: chapterOf(st.live.level), L: st.live.level, live: true };
  /* every chapter there is has been cleared: more to come, or (one day) the whole tale told */
  if (st.ch >= STORY.chapters) return { ch: 0, L: 0, done: true, wait: STORY.chapters < STORY.planned };
  /* chapters have been added since the last one was cleared */
  if (st.wait || (!st.cp && st.ch >= 1 && STORY_KITS[st.ch])) return Object.assign(next, { more: true, kit: !st.wait });
  if (st.cp) return { ch: chapterOf(st.cp.level), L: st.cp.level, live: false };
  return { ch: 0, L: 0, done: false };
}

/* ---------- starting, leaving and coming back ---------- */
function storyNew() {
  const st = storyState();
  st.ch = 0; st.cp = null; st.live = null; st.wait = null; st.tries = [0, 0, 0, 0, 0]; st.seen = {}; st.fails = 0; st.owed = 0;
  if (S.sim) { newRun('normal', true); return; }
  S.demo = false; S.paused = false;
  releaseAll(); uiHide();
  newRun('normal', true);
  nowPlaying();
}
/* make a remembered run the run being played, at the start of the table it was remembered on */
function storyResume(snap) {
  let data = null;
  try { data = { v: 1, run: JSON.parse(JSON.stringify(snap)), screen: 'play' }; } catch (e) { return false; }
  if (!data.run || !data.run.story) return false;
  if (!S.sim) return restore(data);
  const ok = resumeRun(data);
  if (ok) run.real = false;
  return ok;
}
/* the menu's button: on with the table that was left, or the chapter that is next, or the whole story from its first page */
function storyEnter() {
  const st = S.prof.story, w = storyWhere();
  /* every chapter there is yet has been cleared: there is nothing to go on to, only the tale to start again */
  if (w.done && !st.live) {
    storyCard({ cap: 'CỐT TRUYỆN', title: w.wait ? 'Còn tiếp…' : 'Đã phá đảo', btn: 'ĐÃ HIỂU', alt: 'Chơi lại từ màn 1', then: goMenu, thenAlt: storyAgain,
      lines: w.wait ? ['Bạn đã qua cả ' + STORY.chapters + ' chương đang có (' + storyLast() + ' màn). Truyện dài ' + STORY.planned + ' chương, các chương sau đang được viết.', st.wait ? 'Lượt chơi của bạn được giữ nguyên: khi có chương mới, bấm vào Cốt truyện là chơi tiếp, với khay và thẻ đang có.' : 'Khi có chương mới, bấm vào Cốt truyện để chơi tiếp.'] : ['Bạn đã qua cả ' + STORY.chapters + ' chương của truyện.'] });
    return;
  }
  /* chapters were added after the last one was cleared, at a time when the run was not kept */
  if (w.more && w.kit) {
    storyCard({ cap: 'CỐT TRUYỆN', title: 'Chương ' + w.ch + ' đã mở', btn: 'VÀO MÀN ' + w.L, alt: 'Chơi lại từ màn 1', then: storyKit, thenAlt: storyNew,
      lines: ['Truyện đã có thêm chương. Lượt chơi mà bạn dùng để qua chương ' + st.ch + ' không còn được lưu, nên có hai cách đi tiếp:', 'Vào thẳng màn ' + w.L + ' với một đội hình mẫu: khay và thẻ của một lượt chơi trung bình tới đó.', 'Hoặc chơi lại từ màn 1 để mang đội hình của chính bạn sang. Từ nay lượt chơi luôn được giữ lại.'] });
    return;
  }
  S.demo = false; S.paused = false;
  releaseAll(); uiHide();
  if (st.live && storyResume(st.live)) { nowPlaying(); return; }
  st.live = null;
  if (st.wait && st.ch < STORY.chapters) { const snap = st.wait; if (storyResume(snap)) { st.wait = null; st.live = snap; storySave(); nowPlaying(); return; } }
  /* (a run that was lost and left: the new try it is owed starts here) */
  if (st.ch < STORY.chapters && st.cp && st.owed) { storyRetry(); return; }
  if (st.ch < STORY.chapters && st.cp && storyResume(st.cp)) { st.live = st.cp; nowPlaying(); return; }
  storyNew();
}

/* the tale from its first page, asked for from a card over the menu: one more tap, because it gives up a kept run */
function storyAgain() {
  storyCard({ cap: 'CỐT TRUYỆN', title: 'Chơi lại từ đầu?', btn: 'QUAY LẠI', alt: 'Chơi lại từ màn 1', then: goMenu, thenAlt: storyNew,
    lines: ['Truyện sẽ bắt đầu lại từ màn 1 với khay ban đầu. Lượt chơi đang được giữ (khay và thẻ bạn có) sẽ mất. Thành tích thì vẫn còn.'] });
}
/* on from the chapters that were there before, with a made-up run: the tray and cards a middling run has by then */
function storyKit() {
  const st = S.prof.story;
  let snap = null;
  try { snap = JSON.parse(JSON.stringify(STORY_KITS[st.ch])); } catch (e) { snap = null; }
  /* (a made-up run sets out against the player's own records, not against a bot's) */
  if (snap) { snap.story.t0 = Date.now(); snap.ballPb = ballRec('story'); }
  S.demo = false; S.paused = false;
  releaseAll(); uiHide();
  if (!snap || !storyResume(snap)) { storyNew(); return; }
  st.live = snap; storySave();
  nowPlaying();
}

/* ---------- the run itself ---------- */
/* a table of the story has been laid and is about to be played */
function storyOnLevel(L) {
  if (S.demo) return;
  const st = storyState(), k = chapterOf(L), opens = (L - 1) % STORY.per === 0;
  const snap = storySnap();
  st.live = snap;
  if (opens) { st.ch = k - 1; st.cp = snap; }
  storySave();
  if (opens && !S.sim) banner('CHƯƠNG ' + k, CHAPTERS[k - 1].name + ' · màn ' + L + ' đến ' + (L + STORY.per - 1), 2.6);
  if (opens) storyTell('c' + k);
}
/* show the pages called `key` if this telling has not shown them yet */
function storyTell(key, then) {
  const st = storyState();
  if (S.sim || st.seen[key] || !STORY_PAGES[key]) { if (then) then(); return; }
  st.seen[key] = 1; storySave();
  comic(STORY_PAGES[key], then);
}
/* the boss's table is about to begin: his page of the tale comes first */
function storyBossIntro() { storyTell('b' + chapterOf(run.level)); }
/* the boss of a chapter is down and the table has been cleared */
function storyBossDown() {
  const st = storyState(), k = chapterOf(run.level);
  st.ch = k;
  if (live()) {
    bump('stBoss');
    award('st' + k);
    if (k >= 3 && !(st.tries[k - 1] > 0)) award('stClean');
    if (k === 5 && st.fails === 0) award('stFlawless');
  }
  if (k >= STORY.chapters) { storyTell('o' + k, () => storyTell(STORY.chapters >= STORY.planned ? 'end' : 'tbc' + k, storyFinish)); return; }
  storyTell('o' + k, openUpgrade);
}
/* the boss of the last chapter there is yet is down. If the story is all written, it is told; if not, the run is kept
   as it stands (its table cleared, its cards still to choose) to go on from when there is more */
function storyFinish() {
  const st = storyState(), all = STORY.chapters >= STORY.planned;
  st.ch = STORY.chapters; st.live = null; st.cp = null;
  if (all) { st.done = (st.done || 0) + 1; st.wait = null; } else st.wait = storySnap();
  run.storyWon = all ? 2 : 1;
  S.screen = 'over'; S.coach = null;
  if (live()) ballSave();
  storySave();
  if (S.sim) return;
  confetti(120); Sfx.ach(true);
  uiShow('over');
}
/* a run of the story is lost: it goes back to where its chapter began */
function storyFail() {
  const st = storyState(), k = storyBack();
  while (st.tries.length < k) st.tries.push(0);
  st.live = null; st.tries[k - 1] = (st.tries[k - 1] || 0) + 1; st.fails = (st.fails || 0) + 1; st.owed = 1;
  if (live()) ballSave();
  storySave();
}
/* try the chapter again: the run as it began it, at least one extra period, and one more card to choose */
function storyRetry() {
  const st = storyState();
  if (!st.cp || !storyResume(st.cp)) { storyNew(); return; }
  run.revives = Math.max(run.revives | 0, 1);
  run.story.boost = 1;
  /* the chapter's targets come down with every run lost in it (the table that is laid already has its old target:
     storyBoosted lays it again) */
  const k = chapterOf(run.level);
  if (run.level > STORY.fixed) run.story.tg = { L: run.level, v: storyTarget(run.level) * STORY.ease };
  else { run.story.softCh = k; run.story.soft = st.tries[k - 1] || 0; }
  run.target = targetFor(run.level);
  S.screen = 'upgrade'; S.rerollN = 0; S.offer = rollOffer(3, true);
  if (S.sim) { chooseUpgrade(Math.floor(Math.random() * S.offer.length)); return; }
  uiShow('up');
}
/* the card of a new try has been chosen: it is part of the chapter's beginning from now on */
function storyBoosted() {
  const st = storyState();
  delete run.story.boost;
  st.owed = 0;
  S.screen = 'play';
  /* (the card may have changed the tray: the table starts from the tray as it is now, and so does what a purchase is worth) */
  run.buyTop = topTile();
  const snap = storySnap();
  st.cp = snap; st.live = snap;
  /* (laid again, so that whatever the card puts on the table is on it) */
  storyResume(snap);
  storySave();
}
