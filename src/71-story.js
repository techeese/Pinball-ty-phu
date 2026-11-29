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
const STORY = { chapters: 5, per: 10, creep: 0.013, cap: 30, ease: 0.5, slope: 0.93 };
/* what a table's target is multiplied by, for the runs that have been lost in its chapter */
function storyEase(L) {
  const q = run.story;
  if (!(q.soft > 0) || q.softCh !== chapterOf(L)) return 1;
  return Math.pow(STORY.ease, q.soft) * Math.pow(STORY.slope, q.soft * ((L - 1) % STORY.per));
}
function story() { return !!run && !!run.story; }
/* the name records are kept under: the story's are not the endless mode's */
function recMode() { return story() ? 'story' : run.mode; }
function chapterOf(L) { return clamp(Math.ceil(Math.max(1, L) / STORY.per), 1, STORY.chapters); }
function storyLast() { return STORY.chapters * STORY.per; }
/* the chapter a lost run goes back to: the one that was begun last */
function storyBack() { const st = storyState(); return chapterOf(st.cp ? st.cp.level : run.level); }
function blankStory() { return { ch: 0, cp: null, live: null, tries: [0, 0, 0, 0, 0], seen: {}, done: 0, fails: 0 }; }
/* ch: chapters cleared in this telling; cp: the run as it stood when the chapter being played began; live: the run as it
   stood when the table being played began (or its card screen opened); tries: lost runs, chapter by chapter;
   seen: which pages of the comic have been shown; done: how many times the story has been finished */
function storyFromSave(v) {
  const b = blankStory();
  if (!v || typeof v !== 'object') return b;
  const ok = (s) => (s && typeof s === 'object' && s.m && Array.isArray(s.tiles) && s.story && s.level >= 1 ? s : null);
  b.ch = clamp(v.ch | 0, 0, STORY.chapters);
  b.cp = ok(v.cp); b.live = ok(v.live);
  if (Array.isArray(v.tries)) for (let i = 0; i < b.tries.length; i++) b.tries[i] = Math.max(0, v.tries[i] | 0);
  if (v.seen && typeof v.seen === 'object' && !Array.isArray(v.seen)) b.seen = v.seen;
  b.done = Math.max(0, v.done | 0); b.fails = Math.max(0, v.fails | 0); b.owed = v.owed ? 1 : 0;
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
  const st = S.prof.story;
  if (st.live) return { ch: chapterOf(st.live.level), L: st.live.level, live: true };
  if (st.ch >= STORY.chapters) return { ch: 0, L: 0, done: true };
  if (st.cp) return { ch: chapterOf(st.cp.level), L: st.cp.level, live: false };
  return { ch: 0, L: 0, done: false };
}

/* ---------- starting, leaving and coming back ---------- */
function storyNew() {
  const st = storyState();
  st.ch = 0; st.cp = null; st.live = null; st.tries = [0, 0, 0, 0, 0]; st.seen = {}; st.fails = 0; st.owed = 0;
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
  const st = S.prof.story;
  S.demo = false; S.paused = false;
  releaseAll(); uiHide();
  if (st.live && storyResume(st.live)) { nowPlaying(); return; }
  st.live = null;
  /* (a run that was lost and left: the new try it is owed starts here) */
  if (st.ch < STORY.chapters && st.cp && st.owed) { storyRetry(); return; }
  if (st.ch < STORY.chapters && st.cp && storyResume(st.cp)) { st.live = st.cp; nowPlaying(); return; }
  storyNew();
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
  }
  if (k >= STORY.chapters) { storyTell('o' + k, () => storyTell('end', storyFinish)); return; }
  storyTell('o' + k, openUpgrade);
}
/* the last boss is down: the story is told */
function storyFinish() {
  const st = storyState();
  st.done = (st.done || 0) + 1; st.ch = STORY.chapters; st.live = null; st.cp = null;
  run.storyWon = true;
  S.screen = 'over'; S.coach = null;
  if (live()) { ballSave(); if (st.fails === 0) award('stFlawless'); }
  storySave();
  if (S.sim) return;
  confetti(120); Sfx.ach(true);
  uiShow('over');
}
/* a run of the story is lost: it goes back to where its chapter began */
function storyFail() {
  const st = storyState(), k = storyBack();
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
  run.story.softCh = k; run.story.soft = st.tries[k - 1] || 0;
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
  const snap = storySnap();
  st.cp = snap; st.live = snap;
  /* (laid again, so that whatever the card puts on the table is on it) */
  storyResume(snap);
  storySave();
}
