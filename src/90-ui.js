/* ===================== UI: overlays, input, main loop, boot ===================== */
const $ = (id) => document.getElementById(id);
let acc = 0, lastTs = 0;
const ptrs = new Map(), keyDown = {};

/* ---------- toasts: an achievement, a new rank or a record slides in under the score bar, one at a time ---------- */
const toastQ = [];
let toastBusy = false;
function toast(kind, title, sub, pts) {
  if (S.sim) return;
  toastQ.push({ kind, title, sub, pts: pts || 0 });
  if (!toastBusy) nextToast();
}
function nextToast() {
  let t = toastQ.shift();
  const box = $('toasts');
  if (!t || !box) { toastBusy = false; return; }
  toastBusy = true;
  /* a pile of achievements at once (the end of a run) is one notice, not a parade */
  if (t.kind === 'ach' && toastQ.filter((q) => q.kind === 'ach').length >= 2) {
    const names = [t.title];
    let pts = t.pts;
    for (let i = toastQ.length - 1; i >= 0; i--) if (toastQ[i].kind === 'ach') { names.splice(1, 0, toastQ[i].title); pts += toastQ[i].pts; toastQ.splice(i, 1); }
    t = { kind: 'ach', title: names.length + ' thành tích mới', sub: listShort(names, 4), pts };
  }
  const e = el('div', 'toast ' + t.kind), tx = el('span', 'tx');
  const cap = t.kind === 'tier' ? 'LÊN HẠNG' : t.kind === 'rec' ? 'KỶ LỤC MỚI' : t.kind === 'song' ? 'BÀI HÁT MỚI' : t.kind === 'open' ? 'MỞ KHOÁ' : t.kind === 'lock' ? 'CHƯA MỞ'
    : 'THÀNH TÍCH' + (t.pts ? ' · ' + t.pts + ' SAO' : '');
  tx.append(el('i', '', cap), el('b', '', t.title));
  if (t.sub) tx.append(el('span', 's', t.sub));
  const md = el('span', 'md', t.kind === 'tier' ? '▲' : t.kind === 'rec' ? '1' : t.kind === 'song' ? '♪' : '★');
  /* a padlock, shut or swung open */
  if (t.kind === 'open' || t.kind === 'lock') md.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="' + (t.kind === 'lock' ? 'M7.2 10.5V7.6a4.8 4.8 0 0 1 9.6 0v2.9' : 'M7.2 10.5V7.6a4.8 4.8 0 0 1 9.4-1.4')
    + '" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><rect x="4.5" y="10.2" width="15" height="11" rx="2.6" fill="currentColor"/></svg>';
  e.append(md, tx);
  box.textContent = '';
  box.append(e);
  if (t.kind === 'lock') Sfx.deny(); else Sfx.ach(t.kind !== 'ach');
  /* several at once (the end of a run) go by a little quicker */
  const stay = toastQ.length ? 1700 : t.sub && t.sub.length > 60 ? 3600 : 2400;
  setTimeout(() => { e.classList.add('out'); }, stay);
  setTimeout(() => { if (e.parentNode) e.parentNode.removeChild(e); nextToast(); }, stay + 330);
}

/* the first few of a list of names, and how many more there are */
function listShort(names, n) { return names.length > n ? names.slice(0, n).join(', ') + ' và ' + (names.length - n) + ' thành tích khác' : names.join(', '); }

/* ---------- rank ---------- */
function tierInfo() {
  const n = stars(), ix = tierIx(n), cur = TIERS[ix], next = TIERS[ix + 1] || null;
  return { n, ix, cur, next, frac: next ? (n - cur.at) / (next.at - cur.at) : 1 };
}
function tierLine(t) { return t.next ? t.n + ' sao · còn ' + (t.next.at - t.n) + ' sao nữa lên ' + t.next.n : t.n + '/' + STAR_MAX + ' sao · hạng cao nhất'; }
function fillEmb(emb, t) {
  emb.style.setProperty('--tc', t.cur.col);
  emb.textContent = '';
  const box = el('span', '', String(t.n));
  box.append(el('small', '', 'SAO'));
  emb.append(box);
}
function fmtTime(sec) {
  const m = Math.floor((sec || 0) / 60), h = Math.floor(m / 60);
  return h > 0 ? h + ' giờ ' + (m % 60) + ' phút' : m + ' phút';
}
function bestOf(mode) {
  let m = 0;
  for (const x of hsList(mode)) if (x.l > m) m = x.l;
  return Math.max(m, mode === 'joy' ? S.best.joy : S.best.level);
}
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function iconCanvas(ic, px, plain) {
  const cvs = document.createElement('canvas');
  const d = Math.min(3, (window.devicePixelRatio || 1) * Math.max(1, view.s));
  cvs.width = cvs.height = Math.round(px * d);
  cvs.style.width = cvs.style.height = px + 'px';
  cvs.className = 'ic';
  cvs.setAttribute('aria-hidden', 'true');
  const c = cvs.getContext('2d');
  c.setTransform((d * px) / 60, 0, 0, (d * px) / 60, 0, 0);
  c.translate(30, 30);
  if (!plain) {
    /* every card icon sits on its own little patch of court, so white pieces read on the pale card */
    rr(c, -27, -27, 54, 54, 13); c.fillStyle = COURT; c.fill();
    c.save(); rr(c, -27, -27, 54, 54, 13); c.clip();
    c.fillStyle = COURT_D; circ(c, 0, 44, 40); c.fill();
    c.restore();
    rr(c, -27, -27, 54, 54, 13); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    c.scale(0.84, 0.84);
  }
  drawIcon(c, ic);
  return cvs;
}

function uiHide() {
  const els = document.querySelectorAll('.ov.on');
  for (let i = 0; i < els.length; i++) els[i].classList.remove('on');
  $('toasts').classList.remove('ovl');
}
function uiShow(kind) {
  if (S.sim) return;
  uiHide();
  let id = 'ovMenu';
  if (kind === 'menu') renderMenu();
  else if (kind === 'prof') { id = 'ovProf'; renderProf(S.profTab || 'ach'); }
  else if (kind === 'set') { id = 'ovSet'; renderSet(); }
  else if (kind === 'arena') { id = 'ovArena'; renderArena(); }
  else if (kind === 'story') id = 'ovStory';
  else if (kind === 'comic') id = 'ovComic';
  else if (kind === 'up') { id = 'ovUp'; renderUp(); }
  else if (kind === 'pause') { id = 'ovPause'; renderPause(); }
  else if (kind === 'revive' || kind === 'over') { id = 'ovEnd'; renderEnd(kind); }
  else if (kind === 'help') { id = 'ovHelp'; renderHelp(); }
  S.uiLock = performance.now() + 400;
  $(id).classList.add('on');
  $('toasts').classList.add('ovl');
}

function renderMenu() {
  const t = tierInfo(), bn = bestOf('normal'), bj = bestOf('joy'), ar = S.prof.arena, bossOn = !!(ar && (ar.kills > 0 || ar.court > 0));
  fillEmb($('mEmb'), t);
  $('mTier').textContent = 'Hạng ' + t.cur.n;
  $('mBar').style.width = Math.round(t.frac * 100) + '%';
  $('mBar').style.setProperty('--tc', t.cur.col);
  $('mStars').textContent = tierLine(t) + ' · ' + achCount() + '/' + ACH.length + ' thành tích';
  /* the story says where it stands; the endless mode, how far it has been taken */
  const w = storyWhere(), sd = S.prof.story.done;
  $('taleSub').textContent = w.live ? 'chơi tiếp · chương ' + w.ch + ', màn ' + w.L : w.more ? 'chương ' + w.ch + ' đã mở · màn ' + w.L : w.ch ? 'chương ' + w.ch + '/' + STORY.chapters + ' · ' + CHAPTERS[w.ch - 1].name
    : w.done ? (w.wait ? 'đã qua ' + STORY.chapters + '/' + STORY.planned + ' chương · còn tiếp' : 'đã phá đảo · chơi lại từ đầu') : STORY.chapters + ' chương · ' + storyLast() + ' màn';
  $('playSub').textContent = 'VÔ TẬN · ' + (bn > 1 ? 'kỷ lục: màn ' + bn : 'tính giờ, chơi tới khi thua');
  $('taleNew').hidden = !!(w.live || w.more || w.ch || w.done || S.prof.story.ch > 0 || sd > 0);
  $('howFlip').innerHTML = oneHand() ? 'Chạm <b>vào sân</b> để gạt cả hai tay' : 'Chạm <b>trái</b> hoặc <b>phải</b> màn hình để gạt';
  $('mVer').textContent = 'bản ' + BUILD;
  const parts = [];
  if (bn > 1) parts.push('Vô tận màn ' + bn);
  if (bj > 1) parts.push('Sảng khoái màn ' + bj);
  if (bossOn) parts.push('Đấu Trùm sân ' + (ar.court + 1));
  $('mBest').textContent = parts.length ? 'Kỷ lục: ' + parts.join(' · ') : 'Chưa có kỷ lục: chơi một lượt là có';
  /* the five-line how-to is for a first visit; after that the room goes to the profile */
  const back = (S.prof.st.runs || 0) > 0 || bn > 1 || bj > 1 || t.n > 0 || achCount() > 0 || bossOn || !!w.L || sd > 0;
  $('mHow').hidden = back; $('bProf').hidden = !back;
  /* the self-playing mode shows as locked until the timed mode has been taken far enough */
  const open = joyOpen(), jb = $('bJoy');
  jb.classList.toggle('locked', !open);
  jb.setAttribute('aria-disabled', open ? 'false' : 'true');
  $('jLock').hidden = open;
  $('jSub').textContent = !open ? 'mở ở hạng ' + joyTier().n + ' (' + joyTier().at + ' sao)' : stars() < joyTier().at ? 'chơi thử · bóng không rơi, tay gạt tự đánh' : 'bóng không rơi, tay gạt tự đánh';
  /* Đấu Trùm says where the player left off */
  $('bossSub').textContent = bossOn ? 'sân ' + (ar.court + 1) + ' · đã hạ ' + ar.kills + ' trùm' : 'xếp đồ, gộp đồ, hạ trùm';
}
/* a tap on the locked mode says what opens it, and how far the player has come */
function joyLocked() {
  const jb = $('bJoy'), jt = joyTier();
  jb.classList.remove('nope'); void jb.offsetWidth; jb.classList.add('nope');
  if (performance.now() < S.lockT) { Sfx.deny(); return; }
  S.lockT = performance.now() + 2900;
  toast('lock', 'Sảng khoái còn khoá', 'Lên hạng ' + jt.n + ' là mở: cần ' + jt.at + ' sao, bạn đang có ' + stars());
}
function renderProf(tab) {
  S.profTab = tab;
  const t = tierInfo(), head = $('pfTier'), st = S.prof.st;
  head.textContent = '';
  const emb = el('span', 'emb'), pt = el('span', 'pt'), bar = el('span', 'bar'), fill = el('i'), lad = el('span', 'ladder');
  fillEmb(emb, t);
  fill.style.width = Math.round(t.frac * 100) + '%'; fill.style.setProperty('--tc', t.cur.col); bar.append(fill);
  TIERS.forEach((x, i) => { const d = el('i', i <= t.ix ? 'on' : ''); d.style.setProperty('--c', x.col); lad.append(d); });
  pt.append(el('b', '', 'Hạng ' + t.cur.n), bar, el('span', 'ln', tierLine(t)), lad);
  head.append(emb, pt);
  const tabs = document.querySelectorAll('#ovProf .tab');
  for (let i = 0; i < tabs.length; i++) { tabs[i].classList.toggle('on', tabs[i].dataset.t === tab); tabs[i].setAttribute('aria-selected', tabs[i].dataset.t === tab ? 'true' : 'false'); }
  const body = $('pfBody');
  body.textContent = ''; body.scrollTop = 0;
  if (tab === 'ach') {
    const rh = el('h3', '', 'Các hạng');
    rh.append(el('small', '', 'hạng ' + (t.ix + 1) + '/' + TIERS.length));
    body.append(rh);
    const all = !!S.tiersOpen, from = all ? 0 : Math.max(0, Math.min(t.ix - 1, TIERS.length - 5)), to = all ? TIERS.length - 1 : Math.min(TIERS.length - 1, from + 4);
    for (let i = from; i <= to; i++) {
      const x = TIERS[i], row = el('div', 'tl' + (i === t.ix ? ' cur' : i > t.ix ? ' off' : '')), dot = el('i');
      dot.style.setProperty('--c', x.col);
      row.append(dot, el('span', '', x.n + (i === t.ix ? ' (bạn đang ở đây)' : '')), el('span', '', i > t.ix ? 'còn ' + (x.at - t.n) + ' sao' : 'từ ' + x.at + ' sao'));
      body.append(row);
    }
    const more = el('button', 'opt', all ? 'Thu gọn danh sách hạng' : 'Xem cả ' + TIERS.length + ' hạng');
    more.type = 'button'; more.id = 'tiersAll';
    more.addEventListener('click', () => { S.tiersOpen = !all; Sfx.ui(); renderProf('ach'); });
    body.append(more);
    ACH_GROUP.forEach((gn, g) => {
      const list = ACH.filter((a) => a.g === g), h = el('h3', '', gn);
      h.append(el('small', '', list.filter((a) => S.prof.ach[a.id]).length + '/' + list.length));
      body.append(h);
      for (const a of list) {
        const on = !!S.prof.ach[a.id], row = el('div', 'ach ' + (on ? 'on' : 'off')), tx = el('span', 'tx');
        tx.append(el('b', '', a.name), el('span', '', a.desc));
        if (!on && a.stat && a.goal > 1) {
          const have = Math.min(a.goal, Math.floor(st[a.stat] || 0)), pg = el('span', 'pg'), f = el('i'), ln = el('div', '');
          f.style.width = Math.round((have / a.goal) * 100) + '%'; pg.append(f);
          ln.append(pg, document.createTextNode(have.toLocaleString('vi-VN') + '/' + a.goal.toLocaleString('vi-VN')));
          tx.append(ln);
        }
        row.append(el('span', 'st', a.pts + ' sao'), tx);
        body.append(row);
      }
    });
  } else if (tab === 'hs') {
    const q = S.prof.story, w = storyWhere();
    body.append(el('h3', '', 'Cốt truyện'));
    body.append(el('p', 'empty', (q.done ? 'Đã phá đảo ' + q.done + ' lần. ' : '') + (w.L ? 'Đang ở chương ' + w.ch + ': ' + CHAPTERS[w.ch - 1].name + ', màn ' + w.L + '.' : w.wait ? 'Đã qua cả ' + STORY.chapters + ' chương đang có trong ' + STORY.planned + ' chương của truyện. Còn tiếp.' : q.done ? '' : 'Chưa bắt đầu: ' + STORY.chapters + ' chương, ' + storyLast() + ' màn.')));
    if (ballRec('story') > 0) body.append(el('p', 'empty', 'Bóng to nhất: ' + fmt(ballRec('story'))));
    for (const mode of ['normal', 'joy']) {
      body.append(el('h3', '', mode === 'joy' ? 'Chế độ Sảng khoái' : 'Chế độ Vô tận'));
      if (ballRec(mode) > 0) body.append(el('p', 'empty', 'Bóng to nhất: ' + fmt(ballRec(mode))));
      const list = hsList(mode);
      if (!list.length) { body.append(el('p', 'empty', 'Chưa có lượt nào. Lượt chơi được ghi lại từ khi tới màn 2.')); continue; }
      list.forEach((x, i) => {
        const me = !!run && !S.demo && run.rid === x.id, row = el('div', 'hs' + (me ? ' me' : '')), lv = el('span', '');
        lv.append(el('b', '', 'Màn ' + x.l));
        if (me) lv.append(el('em', '', S.screen === 'over' ? 'lượt vừa rồi' : 'lượt này'));
        else if (x.old) lv.append(el('em', '', 'bản cũ'));
        row.append(el('span', 'n', '#' + (i + 1)), lv, el('span', '', x.t > 0 ? '$' + fmt(x.t) : ''), el('span', 'd', hsDate(x.d)));
        body.append(row);
      });
    }
    const AA = S.prof.arena;
    if (AA || ballRec('boss') > 0) {
      body.append(el('h3', '', 'Đấu Trùm'));
      if (ballRec('boss') > 0) body.append(el('p', 'empty', 'Bóng to nhất: ' + fmt(ballRec('boss'))));
      if (AA) body.append(el('p', 'empty', 'Đang ở sân ' + ((AA.court | 0) + 1) + ' · đã hạ ' + (AA.kills | 0) + ' trùm · ' + (AA.cups | 0) + ' cúp'));
    }
    body.append(el('p', 'empty', 'Kỷ lục được lưu trên máy này. Xếp theo màn tới được, rồi tới tổng tiền.'));
  } else if (tab === 'song') {
    const sst = songState(), open = songsOpen(), next = open < SONGS.length ? SONGS[open] : null, have = bounces(), songsOn = sst.on !== false;
    const left = (n) => (n >= 1e5 ? fmt(n) : n.toLocaleString('vi-VN'));
    const head = el('p', 'empty', 'Mỗi cú nảy ghi điểm phát nốt kế tiếp của bài đang chọn. Bài mới mở theo số cú nảy ở Cốt truyện và Vô tận; Sảng khoái không tính.');
    const tally = el('p', 'empty', 'Đã nảy ' + left(have) + ' cú · mở ' + open + '/' + SONGS.length + ' bài'
      + (next ? ' · còn ' + left(songNeed(open) - have) + ' cú nữa là mở «' + next.name + '».' : '.'));
    tally.id = 'sgTally';
    body.append(head, tally);
    if (next) {
      const pg = el('span', 'bar'), f = el('i'), lo = songNeed(open - 1);
      f.style.width = Math.round(clamp((have - lo) / (songNeed(open) - lo), 0, 1) * 100) + '%'; pg.append(f); body.append(pg);
    }
    const sw = el('button', 'opt' + (songsOn ? ' on' : ''), 'Bài hát theo cú nảy: ' + (songsOn ? 'BẬT' : 'TẮT (tiếng nảy như cũ)'));
    sw.type = 'button'; sw.id = 'sOn';
    sw.addEventListener('click', () => { sst.on = !songsOn; S.melPos = 0; saveBest(); Sfx.ui(); renderProf('song'); });
    body.append(sw);
    const auto = el('button', 'opt' + (sst.auto !== false ? ' on' : ''), 'Hết bài thì tự sang bài kế: ' + (sst.auto !== false ? 'BẬT' : 'TẮT'));
    auto.type = 'button'; auto.id = 'sAuto';
    auto.addEventListener('click', () => { sst.auto = sst.auto === false; saveBest(); Sfx.ui(); renderProf('song'); });
    body.append(auto);
    const curIx = sst.cur < open ? sst.cur : 0;
    const pickRow = (i, title, by, lockNote) => {
      const cur = curIx === i, locked = !!lockNote, row = el(locked ? 'div' : 'button', 'sg' + (cur ? ' me' : '') + (locked ? ' off' : '') + (SONGS[i].vn ? ' vn' : '')), tx = el('span', 'tx');
      tx.append(el('b', '', title), el('span', '', by));
      row.append(el('span', 'no', locked ? 'khoá' : '' + (i + 1)), tx, el('span', 'tg', cur ? (songsOn ? 'đang chọn' : 'đã chọn') : locked ? lockNote : 'chọn'));
      if (!locked) {
        row.type = 'button'; row.id = 'sg' + i;
        /* picking a tune is also asking to hear tunes */
        row.addEventListener('click', () => { const keep = body.scrollTop; songPick(i); sst.on = true; S.melPos = 0; saveBest(); renderProf('song'); $('pfBody').scrollTop = keep; previewSong(i); });
      }
      body.append(row);
    };
    for (let i = 0; i < SONGS.length; i++) pickRow(i, SONGS[i].name, SONGS[i].by, i < open ? '' : 'còn ' + left(songNeed(i) - have) + ' cú nảy');
    body.append(el('p', 'empty', 'Toàn bộ là dân ca và nhạc cổ điển đã thuộc về công chúng; số đỏ sao vàng là dân ca Việt Nam. Mấy bài cuối cần hàng triệu cú nảy: dành cho ai chơi thật lâu.'));
  } else {
    const dl = el('dl'), row = (k, v) => { dl.append(el('dt', '', k), el('dd', '', v)); };
    const n = (k) => Math.floor(st[k] || 0).toLocaleString('vi-VN');
    row('Lượt đã chơi', n('runs'));
    row('Thời gian trên sân', fmtTime(st.time));
    row('Màn đã qua', n('clears'));
    row('Cốt truyện', S.prof.story.done ? 'đã phá đảo ' + S.prof.story.done + ' lần' : S.prof.story.ch ? 'xong ' + S.prof.story.ch + '/' + STORY.planned + ' chương' : 'chưa xong chương nào');
    row('Màn xa nhất, Vô tận', bestOf('normal') > 0 ? '' + bestOf('normal') : 'chưa có');
    row('Màn xa nhất, Sảng khoái', bestOf('joy') > 0 ? '' + bestOf('joy') : 'chưa có');
    row('Số lần vào rổ', n('dunks'));
    row('Cú chốt', n('clutch'));
    row('Cú vào rổ lớn nhất', '$' + fmt(st.maxDunk || 0));
    if (st.maxBall_story > 0) row('Bóng to nhất, Cốt truyện', fmt(st.maxBall_story));
    row('Bóng to nhất, Vô tận', st.maxBall_normal > 0 ? fmt(st.maxBall_normal) : 'chưa có');
    row('Bóng to nhất, Sảng khoái', st.maxBall_joy > 0 ? fmt(st.maxBall_joy) : 'chưa có');
    row('Bóng to nhất, Đấu Trùm', st.maxBall_boss > 0 ? fmt(st.maxBall_boss) : 'chưa có');
    /* (the one best there was before each mode kept its own is shown for as long as it is still the biggest) */
    if ((st.maxBall || 0) > Math.max(st.maxBall_normal || 0, st.maxBall_joy || 0, st.maxBall_boss || 0, st.maxBall_story || 0)) row('Bóng to nhất trước đây (chung các chế độ)', fmt(st.maxBall));
    row('Combo dài nhất', '×' + n('maxCombo'));
    row('Lần lên Fever', n('fevers'));
    row('Bóng đã mua', n('buys'));
    row('Lần gộp số', n('merges'));
    row('Thẻ đã chọn', n('cards'));
    row('Heo đất đã đập', n('pigs'));
    row('Bàn thưởng đã chơi', n('bonus'));
    row('Rương đã mở', n('chests'));
    row('Trùm đã hạ ở Cốt truyện và Vô tận', n('lvBoss'));
    if (st.jBoss) row('Trùm đã hạ ở Sảng khoái', n('jBoss'));
    row('Cú nảy ghi điểm, Cốt truyện và Vô tận', bounces().toLocaleString('vi-VN'));
    row('Bài hát đã mở', songsOpen() + '/' + SONGS.length);
    row('Thành tích', achCount() + '/' + ACH.length);
    body.append(dl);
  }
}
/* a tune played back at an even pace, so it can be picked by ear (the first bars only) */
let previewTok = 0;
function previewSong(i, max, ov) {
  const tok = ++previewTok;
  if (i < 0) { Sfx.ui(); return; }
  const notes = SONGS[i].notes, n = Math.min(notes.length, max || 16), box = $(ov || 'ovProf');
  for (let k = 0; k < n; k++) setTimeout(() => { if (tok === previewTok && box.classList.contains('on')) Sfx.mel(notes[k], false, false, true); }, 120 + k * 190);
}
/* the bounce sound from before there were tunes: one tone, a step higher with each hit of a combo */
function previewPlain() {
  const tok = ++previewTok, box = $('ovSet');
  for (let k = 0; k < 5; k++) setTimeout(() => { if (tok === previewTok && box.classList.contains('on')) Sfx.hit(k * 2, true); }, 90 + k * 150);
}
/* under a card: how many of it the run holds, out of how many there can be (a card with no limit says "cộng dồn") */
function cardHeld(u) {
  const n = cnt(u.id);
  /* (a ball card makes one more ball of its kind each time: what counts is how many the tray holds) */
  if (BALL_NAME[u.id]) { const k = run.tiles.filter((t) => t && fxHas(t.type, u.id)).length; return k ? ' · khay có ' + k + ' quả' : ''; }
  if (u.max === 1) return '';
  if (u.max > 1) return ' · đang có ' + n + '/' + u.max;
  return n ? ' · đang có ' + n + ', cộng dồn' : ' · cộng dồn';
}
function renderUp() {
  const rare = offerRare(), next = bonusAfter(run.level) ? 'bonus' : staged() && isBossLevel(run.level + 1) ? 'boss' : '';
  $('upT1').textContent = rare ? 'HẠ TRÙM · MÀN ' + run.level : 'QUA MÀN ' + run.level;
  $('upT2').textContent = (rare ? 'Thưởng hạ trùm: cả 3 thẻ đều từ Hiếm trở lên. ' : 'Chọn 1 nâng cấp. ')
    + (next === 'bonus' ? 'Tiếp theo là BÀN THƯỞNG.' : (next === 'boss' ? 'Màn sau là MÀN TRÙM: mọi số và bumper nhân đôi' : 'Màn sau: mọi số và bumper nhân đôi') + (joy() ? ', tiền tính lại từ $0.' : '.'));
  const box = $('cards');
  box.textContent = '';
  S.offer.forEach((u, i) => {
    const b = el('button', 'card r' + u.rar);
    b.type = 'button'; b.id = 'card' + i;
    const tx = el('span', 'tx');
    tx.append(el('b', '', u.name), el('span', 'd', upDesc(u)));
    b.append(iconCanvas(u.ic, 60), tx, el('em', '', RAR[u.rar] + cardHeld(u)));
    b.style.animationDelay = i * 70 + 'ms';
    b.addEventListener('click', () => { if (performance.now() > S.uiLock) chooseUpgrade(i); });
    box.append(b);
  });
  const rb = $('bReroll'), rc = rerollCost(), again = story() && !!run.story.boost;
  rb.textContent = 'Đổi 3 thẻ khác · $' + fmt(rc) + ' (đang có $' + fmt(run.money) + ')';
  rb.disabled = run.money < rc;
  /* the story's card for a new try at a chapter */
  rb.hidden = again;
  if (again) {
    $('upT1').textContent = 'TIẾP SỨC';
    /* (past the written curve it is the table the pacing starts from that comes down) */
    $('upT2').textContent = 'Chơi lại chương ' + chapterOf(run.level) + ' từ màn ' + run.level + ': chọn thêm 1 thẻ (cả 3 đều từ Hiếm trở lên). ' + (run.level > STORY.fixed
      ? 'Chỉ tiêu màn này giảm thêm ' + Math.round((1 - STORY.ease) * 100) + '%; các màn sau tính theo nhịp chơi của bạn.'
      : 'Chỉ tiêu của chương đã giảm ' + Math.round((1 - storyEase(run.level)) * 100) + '% ở màn này, tới ' + Math.round((1 - storyEase(run.level + STORY.per - 1)) * 100) + '% ở màn cuối chương.');
  }
}
/* settings: reached from the menu and from pause; the switch for automatic flippers only means something inside a joy run */
function renderSet() {
  const on = songState().on !== false, inJoy = !S.demo && (joy() || arena());
  $('bSound').textContent = 'Âm thanh: ' + (Sfx.isMuted() ? 'TẮT' : 'BẬT');
  $('bSound').classList.toggle('on', !Sfx.isMuted());
  const st = Sfx.status();
  $('pSnd').textContent = st === 'none' ? 'Trình duyệt này không phát được âm thanh của game.'
    : st === 'muted' ? 'Game đang tắt tiếng.'
    : st === 'running' ? 'Không nghe thấy gì? Tăng âm lượng máy. Trên iPhone, thử gạt nút im lặng ở cạnh máy.'
    : 'Trình duyệt chưa cho phát tiếng. Bấm Phát thử tiếng để bật.';
  $('bSong').textContent = 'Bài hát theo cú nảy: ' + (on ? 'BẬT' : 'TẮT');
  $('bSong').classList.toggle('on', on);
  $('pSong').textContent = on ? 'Mỗi cú nảy phát một nốt của bài «' + songCur().name + '». Đổi bài ở Hồ sơ, mục Bài hát.'
    : 'Cú nảy kêu như trước, cao dần theo combo. Cú nảy ở Cốt truyện và Vô tận vẫn được đếm để mở bài mới.';
  const one = oneHand();
  $('bOne').textContent = 'Chơi một tay: ' + (one ? 'BẬT' : 'TẮT');
  $('bOne').classList.toggle('on', one);
  $('pOne').textContent = one ? 'Chạm chỗ nào trên sân cũng gạt cả hai tay gạt cùng lúc.' : 'Bật lên thì chạm chỗ nào trên sân cũng gạt cả hai tay: hợp khi cầm máy một tay.';
  $('bAuto').hidden = !inJoy;
  if (inJoy) { $('bAuto').textContent = 'Tay gạt tự động: ' + (run.m.auto ? 'BẬT' : arena() ? 'TẮT (tự gạt, đòn ×' + trimNum(AE.handK) + ')' : 'TẮT'); $('bAuto').classList.toggle('on', !!run.m.auto); }
  $('bTut').textContent = 'Bật lại chỉ dẫn lúc chơi';
}
/* the run's biggest ball in words, beside the record of the mode: what the little gauge in the top bar shows */
function ballLine() {
  const v = run.maxBall || 0, pb = run.ballPb || 0;
  return 'Bóng to nhất ' + (arena() ? 'sân này' : 'lượt này') + ': ' + (v > 0 ? fmt(v) : 'chưa có') + (v > pb && pb > 0 ? ' · kỷ lục mới' : pb > 0 ? ' · kỷ lục ' + fmt(pb) : '');
}
function renderPause() {
  const box = $('pBuild');
  box.textContent = '';
  if (arena()) {
    box.append(el('p', 'sub', 'Sân ' + (AR().court + 1) + ': ' + courtDef().name + ' · đã hạ ' + AR().kills + ' trùm · ' + AR().cups + ' cúp'));
    box.append(el('p', 'sub', ballLine()));
    return;
  }
  if (story()) box.append(el('p', 'sub', 'Cốt truyện · chương ' + chapterOf(run.level) + ': ' + CHAPTERS[chapterOf(run.level) - 1].name + '. Về menu thì màn này được giữ lại để chơi tiếp.'));
  box.append(el('p', 'sub', 'Màn ' + run.level + ' · tổng thu $' + fmt(run.total) + ' · Hạng ' + tierInfo().cur.n));
  box.append(el('p', 'sub', ballLine()));
  const ids = Object.keys(run.up);
  if (ids.length) {
    const wrap = el('div', 'chips');
    for (const id of ids) wrap.append(el('span', 'chip', (UP_BY_ID[id] ? UP_BY_ID[id].name : id) + (run.up[id] > 1 ? ' ×' + run.up[id] : '')));
    box.append(wrap);
  }
}
function renderEnd(kind) {
  const st = $('eStats');
  st.textContent = '';
  const row = (k, v) => { st.append(el('dt', '', k), el('dd', '', v)); };
  $('eNew').textContent = ''; $('eAlt').hidden = false; $('eProf').hidden = kind === 'revive';
  if (kind === 'revive') {
    $('eT1').textContent = 'HẾT GIỜ';
    $('eT2').textContent = (lvl.boss ? 'Màn ' + run.level + ': ' + lvl.boss.def.name + ' còn ' + fmt(Math.max(0, lvl.boss.hp)) + ' máu' : 'Màn ' + run.level + ' còn thiếu $' + fmt(Math.max(0, run.target - run.earned))) + '. Bạn còn ' + run.revives + ' lần hiệp phụ.';
    $('eMain').textContent = 'HIỆP PHỤ';
    $('eAlt').textContent = 'Kết thúc lượt chơi';
    row('Hiệp phụ', 'thêm ' + ECON.reviveT + ' giây');
    if (ECON.reviveKeep > 0 && lvl.left && lvl.left.length) row('Bóng lúc còi vang', 'trở lại với ' + Math.round(ECON.reviveKeep * 100) + '% số của nó');
    row(lvl.boss ? 'Máu trùm đã mất' : 'Tiền đã kiếm ở màn này', 'được giữ nguyên');
  } else if (story()) {
    const q = storyState(), k = run.storyWon ? STORY.chapters : storyBack(), got = run.newAch || [];
    if (run.storyWon) {
      const all = run.storyWon === 2;
      $('eT1').textContent = all ? 'PHÁ ĐẢO!' : 'CÒN TIẾP…';
      $('eT2').textContent = all ? 'Bạn đã đi hết cả ' + STORY.chapters + ' chương của truyện. Truyện thì hết, Vô tận thì còn mãi.' : 'Bạn đã qua cả ' + STORY.chapters + ' chương đang có. Truyện dài ' + STORY.planned + ' chương, các chương sau đang được viết; lượt chơi này được giữ nguyên để chơi tiếp.';
      $('eMain').textContent = 'VỀ MENU';
      $('eAlt').textContent = 'Chơi lại cốt truyện từ đầu'; $('eAlt').hidden = !all;
      row('Đã qua', storyLast() + ' màn, ' + STORY.chapters + ' ông trùm');
      row('Số lần phải chơi lại chương', '' + (q.fails || 0));
      row('Tổng thu', '$' + fmt(run.total));
      row('Bóng to nhất', fmt(run.maxBall || 0));
      row('Thẻ đã lấy', '' + run.upList.length);
      if (all) row('Số lần phá đảo', '' + (q.done || 1));
    } else {
      $('eT1').textContent = 'HẾT GIỜ';
      $('eT2').textContent = 'Chương ' + k + ' · ' + CHAPTERS[k - 1].name + ': dừng ở màn ' + run.level + ', ' + (lvl.boss ? lvl.boss.def.name + ' còn ' + fmt(Math.max(0, lvl.boss.hp)) + ' máu.' : 'còn thiếu $' + fmt(Math.max(0, run.target - run.earned)) + '.');
      $('eMain').textContent = 'THỬ LẠI CHƯƠNG ' + k;
      $('eAlt').textContent = 'Về menu';
      row('Bắt đầu lại', 'màn ' + ((k - 1) * STORY.per + 1) + ' (đầu chương ' + k + ')');
      row('Tiếp sức', '+1 thẻ từ Hiếm trở lên');
      row('Chỉ tiêu', k * STORY.per > STORY.fixed ? 'màn đầu chương giảm ' + Math.round((1 - STORY.ease) * 100) + '%' : 'giảm từ ' + Math.round((1 - STORY.ease) * 100) + '% cho cả chương');
      row('Hiệp phụ', 'ít nhất 1 lần');
      row('Đã thua', (q.tries[k - 1] || 1) + ' lần ở chương này');
    }
    if (got.length) $('eNew').textContent = 'Thành tích mới trong lượt này: ' + listShort(got.map((id) => ACH_BY_ID[id].name), 5) + '.';
  } else {
    const rank = hsRank(), list = hsList(run.mode), t = tierInfo(), got = run.newAch || [];
    $('eT1').textContent = rank === 1 && list.length > 1 ? 'KỶ LỤC MỚI' : run.total >= 1e9 ? 'TỶ PHÚ' : 'HẾT GIỜ';
    $('eT2').textContent = 'Hạng ' + t.cur.n + ' · ' + tierLine(t);
    $('eMain').textContent = 'CHƠI LẠI';
    $('eAlt').textContent = 'Về menu';
    row('Tới màn', '' + run.level);
    row('Tổng thu', '$' + fmt(run.total));
    row('Cú vào rổ lớn nhất', '$' + fmt(run.bestDunk));
    row('Bóng to nhất', fmt(run.maxBall || 0) + (run.maxBall > 0 && run.maxBall > run.ballPb ? ' · kỷ lục mới' : run.ballPb > 0 ? ' · kỷ lục ' + fmt(run.ballPb) : ''));
    row('Combo dài nhất', '×' + run.maxCombo);
    row('Số lần vào rổ', '' + run.dunks);
    row('Cú chốt', '' + (run.clutches || 0));
    row('Xếp hạng lượt này', rank ? '#' + rank + ' trong ' + list.length + ' lượt tốt nhất' : run.level < 2 ? 'chưa qua màn 1' : 'ngoài ' + HS_MAX + ' lượt tốt nhất');
    if (got.length) $('eNew').textContent = 'Thành tích mới trong lượt này: ' + listShort(got.map((id) => ACH_BY_ID[id].name), 5) + '.';
  }
}
function renderHelp() {
  const box = $('helpBalls');
  $('bTutReset').textContent = 'Xem lại các chỉ dẫn đó';
  $('hJoyAt').textContent = joyTier().at; $('hJoyTier').textContent = joyTier().n; $('hJoyQ').textContent = LVB.jq;
  $('hEase').textContent = Math.round((1 - STORY.ease) * 100); $('hRevT').textContent = ECON.reviveT;
  $('hStN').textContent = storyLast(); $('hStC').textContent = STORY.chapters; $('hStP').textContent = STORY.planned; $('hStMore').hidden = STORY.chapters >= STORY.planned; $('hStF').textContent = STORY.fixed + 1; $('hStK').textContent = STORY.pick.tier; $('hStL').textContent = STORY.lives; $('hBuyDiv').textContent = ECON.buyDiv; $('hBuyMin').textContent = ECON.buyDivMin; $('hStA1').textContent = STORY.aim1[0]; $('hStA2').textContent = STORY.aim1[1];
  $('hTiers').textContent = TIERS.length; $('hTop').textContent = TIERS[TIERS.length - 1].n;
  if (box.childNodes.length) return;
  /* three little pictures of what the tray can do */
  const tray = $('helpTray'), ic = (a) => iconCanvas(a, 30, true), sign = (s) => el('span', '', s);
  const demo = (parts, text) => {
    const li = el('li'), rowEl = el('span', 'row');
    for (const p of parts) rowEl.append(p);
    li.append(rowEl, el('span', '', text));
    tray.append(li);
  };
  demo([ic(['buybtn']), sign('→'), ic(['num', 'norm', '1'])], 'Mua: bấm nút vàng khi đủ tiền. Thêm một số là thêm một quả bóng.');
  demo([ic(['num', 'norm', '1']), sign('+'), ic(['num', 'norm', '1']), sign('→'), ic(['num', 'norm', '2'])], 'Gộp: kéo một số vào số giống nó. Thành một quả lớn gấp đôi, khay trống ra một ô.');
  demo([ic(['num', 'norm', '1']), sign('→'), ic(['buybtn'])], 'Bán: kéo một số vào nút vàng, khi khay đầy mà không gộp được.');
  const what = { fire: 'bumper cộng và chốt tính 2 lần', gold: 'vào rổ nhận gấp đôi', ghost: 'rơi lần đầu sẽ hồi sinh', zap: 'giật sét sang bumper bên cạnh', bomb: 'cứ 6 cú chạm lại nổ', twin: 'thả ra thành 2 quả', mag: 'bị hút về phía rổ' };
  for (const k of Object.keys(what)) {
    const li = el('li');
    li.append(iconCanvas(['ball', k], 26, true), el('span', '', BALL_NAME[k] + ': ' + what[k]));
    box.append(li);
  }
}

/* ---------- flow ---------- */
function goMenu() {
  /* a run that is left is still a run: it stays on the record table */
  if (run && lvl && live()) ballSave();
  if (run && run.rid && lvl && live() && S.screen !== 'over') { if (!joy()) peak('maxCombo', run.maxCombo); hsUpsert(); }
  if (S.prof) saveBest();
  S.demo = true; S.sim = false; S.bot = null; S.paused = false;
  releaseAll();
  cardQ.length = 0;
  newRun('joy');
  uiShow('menu');
}
function startGame(mode) {
  S.demo = false; S.paused = false;
  releaseAll(); uiHide();
  newRun(mode);
  nowPlaying();
}
function setPaused(v) {
  if (S.demo) return;
  S.paused = v;
  releaseAll();
  if (v && S.dirty) saveBest();
  if (v) uiShow('pause'); else uiHide();
}
function toggleMute() {
  const m = !Sfx.isMuted();
  Sfx.setMuted(m);
  if (!m) Sfx.chime();
  saveBest();
}
function releaseAll() {
  flips[0].press = 0; flips[1].press = 0;
  for (const k in keyDown) keyDown[k] = false;
  ptrs.clear(); S.drag = null;
}

/* ---------- pointer and keyboard ---------- */
function toL(e) {
  const r = cv.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * LW, y: ((e.clientY - r.top) / r.height) * LH };
}
function hitRect(r, p, pad) {
  pad = pad || 0;
  return p.x >= r.x - pad && p.x <= r.x + r.w + pad && p.y >= r.y - pad && p.y <= r.y + r.h + pad;
}
function onDown(e) {
  if (e.button !== undefined && e.button > 0) return;
  e.preventDefault();
  Sfx.init();
  if (S.demo || S.paused || S.screen !== 'play') return;
  const p = toL(e);
  if (hitRect(BTN_PAUSE, p, 5)) { setPaused(true); return; }
  if (hitRect(BTN_SND, p, 3)) { toggleMute(); return; }
  if (arena() && arenaDown(e, p)) return;
  if (p.y >= HUD_H + FH) {
    const g = trayGeom();
    for (let i = 0; i < g.n; i++) {
      const t = run.tiles[i];
      if (t && t.st !== 'play' && hitRect(slotRect(i, g), p, 2)) {
        ptrs.set(e.pointerId, { kind: 'tile', i, sx: p.x, sy: p.y });
        S.drag = { i, x: p.x, y: p.y, drag: false };
        try { cv.setPointerCapture(e.pointerId); } catch (err) { /* not fatal */ }
        return;
      }
    }
    if (hitRect(g.buy, p, 3)) { doBuy(); return; }
  }
  const side = oneHand() ? 2 : p.x < LW / 2 ? 0 : 1;
  if (soft() && !bossLv() && p.y < HUD_H + FH) nudgeAt(p.x, p.y - HUD_H);
  /* a boss level of the timed mode plays like Đấu Trùm on AUTO: the flippers work themselves, and a tap anywhere on the
     court throws a quick ball at the boss */
  if (bossLv() && p.y < HUD_H + FH) { courtTap(p.x, p.y - HUD_H); return; }
  if (side !== 1) flips[0].press++;
  if (side !== 0) flips[1].press++;
  if (balls.length) run.tut.flipped = true;
  ptrs.set(e.pointerId, { kind: 'flip', side });
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* not fatal */ }
}
function onMove(e) {
  const q = ptrs.get(e.pointerId);
  if (!q || (q.kind !== 'tile' && q.kind !== 'gear') || !S.drag) return;
  const p = toL(e);
  S.drag.x = p.x; S.drag.y = p.y;
  if (!S.drag.drag && Math.hypot(p.x - q.sx, p.y - q.sy) > 10) S.drag.drag = true;
}
function onUp(e, cancel) {
  const q = ptrs.get(e.pointerId);
  if (!q) return;
  ptrs.delete(e.pointerId);
  if (q.kind === 'flip') { for (const f of [0, 1]) if (q.side !== 1 - f) flips[f].press = Math.max(0, flips[f].press - 1); return; }
  const d = S.drag;
  S.drag = null;
  if (!d || cancel || S.screen !== 'play' || S.paused) return;
  if (q.kind === 'gear') { arenaDrop(q.i, d, toL(e)); return; }
  if (!d.drag) { launchTile(q.i); return; }
  dropTile(q.i, toL(e));
}
function dropTile(i, p) {
  const g = trayGeom(), t = run.tiles[i];
  if (!t) return;
  if (p.y < HUD_H + FH - 6) { launchTile(i); return; }
  if (hitRect(g.buy, p, 6)) { doSell(i); return; }
  for (let j = 0; j < g.n; j++) {
    if (j === i || !hitRect(slotRect(j, g), p, 3)) continue;
    const o = run.tiles[j];
    if (!o) { run.tiles[j] = t; run.tiles[i] = null; Sfx.ui(); return; }
    if (canMerge(t, o)) { doMerge(i, j); return; }
    if (o.st === 'play') return;
    run.tiles[j] = t; run.tiles[i] = o; o.shk = 1; Sfx.ui();
    if (t.st === 'ready' && o.st === 'ready') setHint('Chỉ gộp được hai số giống nhau', 1.6);
    return;
  }
}
function onKey(e, down) {
  const k = e.key;
  let side = -1;
  if (k === 'ArrowLeft' || k === 'a' || k === 'A' || k === 'z' || k === 'Z') side = 0;
  else if (k === 'ArrowRight' || k === 'd' || k === 'D' || k === 'm' || k === 'M' || k === '/') side = 1;
  else if (k === ' ') side = 2;
  if (side >= 0 && oneHand()) side = 2;
  const playing = !S.demo && !S.paused && S.screen === 'play';
  if (side >= 0) {
    if (down && !playing) return;
    e.preventDefault();
    if (down === !!keyDown[k]) return;
    keyDown[k] = down;
    const d = down ? 1 : -1;
    if (side !== 1) flips[0].press = Math.max(0, flips[0].press + d);
    if (side !== 0) flips[1].press = Math.max(0, flips[1].press + d);
    if (down && balls.length) run.tut.flipped = true;
    return;
  }
  if (!down || e.repeat) return;
  if (k === 'p' || k === 'P' || k === 'Escape') {
    if (!down) return;
    /* a story card must be answered, not skipped: what follows it hangs on its button */
    if ($('ovStory').classList.contains('on')) { cardOk(); return; }
    if ($('ovArena').classList.contains('on')) { closeSheet(); return; }
    if (S.screen === 'play' && !S.demo) setPaused(!S.paused);
    return;
  }
  if (!playing) return;
  if (k >= '1' && k <= '8') launchTile(+k - 1);
  else if (k === 'b' || k === 'B') { if (arena()) arenaDraw(); else doBuy(); }
  else if (arena() && (k === 'q' || k === 'Q')) useSkill('dunk');
  else if (arena() && (k === 'w' || k === 'W')) useSkill('timeout');
  else if (arena() && (k === 'e' || k === 'E')) useSkill('fast');
  else if (arena() && (k === 'u' || k === 'U')) openSheet();
  else if ((arena() || bossLv()) && (k === 'f' || k === 'F') && lvl.boss && S.screen === 'play' && !S.paused) bossTap(lvl.boss.x, lvl.boss.y + 8);
  else if (k === 'Enter') {
    let bi = -1;
    for (let i = 0; i < run.slots; i++) { const t = run.tiles[i]; if (t && t.st === 'ready' && (bi < 0 || t.v > run.tiles[bi].v)) bi = i; }
    if (bi >= 0) launchTile(bi);
  }
}

function bindUi() {
  const lockOk = () => performance.now() > (S.uiLock || 0);
  $('bPlay').addEventListener('click', () => { Sfx.init(); Sfx.ui(); startGame('normal'); });
  $('bTale').addEventListener('click', () => { Sfx.init(); Sfx.ui(); storyEnter(); });
  $('bJoy').addEventListener('click', () => { Sfx.init(); if (!joyOpen()) { joyLocked(); return; } Sfx.ui(); startGame('joy'); });
  $('bAuto').addEventListener('click', () => {
    /* Đấu Trùm remembers the choice with the court, and it is the same switch as the button in the corner of the court */
    if (arena()) setHand(run.m.auto, true); else run.m.auto = !run.m.auto;
    Sfx.ui(); renderSet();
  });
  $('bSetM').addEventListener('click', () => { Sfx.init(); Sfx.ui(); S.setFrom = 'menu'; uiShow('set'); });
  $('bSetP').addEventListener('click', () => { Sfx.ui(); S.setFrom = 'pause'; uiShow('set'); });
  $('bSetBack').addEventListener('click', () => { previewTok++; Sfx.ui(); uiShow(S.setFrom || 'menu'); });
  /* the switch answers by ear: a few notes of the tune when it goes on, the old rising bounce when it goes off */
  $('bSong').addEventListener('click', () => {
    const st = songState();
    st.on = st.on === false; S.melPos = 0; saveBest();
    if (st.on) previewSong(SONGS.indexOf(songCur()), 7, 'ovSet'); else previewPlain();
    renderSet();
  });
  $('bTut').addEventListener('click', () => { S.prof.tut = {}; saveBest(); Sfx.step(); $('bTut').textContent = 'Đã bật lại, các chỉ dẫn sẽ hiện từ đầu'; });
  $('bRules').addEventListener('click', () => { Sfx.init(); Sfx.ui(); S.helpFrom = 'menu'; uiShow('help'); });
  $('bReroll').addEventListener('click', () => { if (lockOk()) doReroll(); });
  $('bResume').addEventListener('click', () => { Sfx.ui(); setPaused(false); });
  $('bSound').addEventListener('click', () => { toggleMute(); renderSet(); });
  /* one hand or two: whatever is held down at the moment is let go, so that no flipper is left up by a press counted
     under the other rule */
  $('bOne').addEventListener('click', () => {
    S.prof.one = !S.prof.one; saveBest(); Sfx.step();
    flips[0].press = flips[1].press = 0; for (const k of Object.keys(keyDown)) delete keyDown[k]; for (const [id, q] of ptrs) if (q.kind === 'flip') ptrs.delete(id);
    renderSet(); renderMenu();
  });
  $('bSndTest').addEventListener('click', () => {
    if (Sfx.isMuted()) Sfx.setMuted(false);
    Sfx.init(); Sfx.chime(); saveBest();
    renderSet(); setTimeout(() => { if ($('ovSet').classList.contains('on')) renderSet(); }, 400);
  });
  $('bHelp').addEventListener('click', () => { Sfx.ui(); S.helpFrom = 'pause'; uiShow('help'); });
  $('bProf').addEventListener('click', () => { Sfx.init(); Sfx.ui(); S.profFrom = 'menu'; uiShow('prof'); });
  /* the plain way in from the home screen, there on a first visit too: straight to the achievements */
  $('bAchM').addEventListener('click', () => { Sfx.init(); Sfx.ui(); S.profFrom = 'menu'; S.profTab = 'ach'; uiShow('prof'); });
  $('bProfP').addEventListener('click', () => { Sfx.ui(); S.profFrom = 'pause'; uiShow('prof'); });
  $('eProf').addEventListener('click', () => { if (!lockOk()) return; Sfx.ui(); S.profFrom = 'over'; uiShow('prof'); });
  $('bProfBack').addEventListener('click', () => { previewTok++; Sfx.ui(); uiShow(S.profFrom || 'menu'); });
  const tabs = document.querySelectorAll('#ovProf .tab');
  for (let i = 0; i < tabs.length; i++) tabs[i].addEventListener('click', () => { Sfx.ui(); renderProf(tabs[i].dataset.t); });
  $('bTutReset').addEventListener('click', () => { S.prof.tut = {}; saveBest(); Sfx.step(); $('bTutReset').textContent = 'Đã bật lại, các chỉ dẫn sẽ hiện từ đầu'; });
  $('bHelpBack').addEventListener('click', () => { Sfx.ui(); uiShow(S.helpFrom || 'menu'); });
  $('bQuit').addEventListener('click', () => { Sfx.ui(); goMenu(); });
  $('bBoss').addEventListener('click', () => { Sfx.init(); Sfx.ui(); startGame('boss'); });
  $('bArBack').addEventListener('click', () => { Sfx.ui(); closeSheet(); });
  for (const b of document.querySelectorAll('#ovArena .tab')) b.addEventListener('click', () => { Sfx.ui(); $('arBody').scrollTop = 0; renderArena(b.dataset.t); });
  $('bStory').addEventListener('click', () => { Sfx.ui(); cardOk(); });
  $('bStoryAlt').addEventListener('click', () => { Sfx.ui(); cardOk(true); });
  /* the comic: a tap anywhere on the page brings the next panel */
  $('ovComic').addEventListener('click', () => { if (performance.now() > S.uiLock) comicNext(); });
  $('bComicSkip').addEventListener('click', (e) => { e.stopPropagation(); if (performance.now() > S.uiLock) { Sfx.ui(); comicEnd(); } });
  $('eMain').addEventListener('click', () => { if (!lockOk()) return; if (S.screen === 'revive') doRevive(); else if (story()) { Sfx.ui(); if (run.storyWon) goMenu(); else storyRetry(); } else { Sfx.ui(); startGame(run.mode); } });
  $('eAlt').addEventListener('click', () => { if (!lockOk()) return; Sfx.ui(); if (S.screen === 'revive') gameOver(); else if (story() && run.storyWon === 2) storyNew(); else goMenu(); });
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', (e) => onUp(e, false));
  cv.addEventListener('pointercancel', (e) => onUp(e, true));
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));
  window.addEventListener('blur', releaseAll);
  window.addEventListener('resize', resize);
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  /* sound may only start inside a real tap, click or key press, so every one of them tries */
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(ev, () => Sfx.init(), { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && run && lvl && live()) ballSave();
    if (document.hidden && S.dirty) saveBest();
    if (document.hidden && !S.demo && S.screen === 'play' && !S.paused) setPaused(true);
  });
}

function resize() {
  const de = document.documentElement;
  const vw = de.clientWidth || window.innerWidth, vh = de.clientHeight || window.innerHeight;
  const s = Math.max(0.1, Math.min(vw / LW, vh / LH));
  $('stage').style.transform = 'translate(' + Math.round((vw - LW * s) / 2) + 'px,' + Math.round((vh - LH * s) / 2) + 'px) scale(' + s + ')';
  const k = clamp(s * Math.min(window.devicePixelRatio || 1, 3), 1, 2.5);
  cv.width = Math.round(LW * k); cv.height = Math.round(LH * k);
  view.k = cv.width / LW; view.s = s;
}

/* ---------- main loop: fixed 240 Hz physics, one render per frame ---------- */
function frame(ts) {
  requestAnimationFrame(frame);
  const now = ts / 1000;
  let rdt = lastTs ? now - lastTs : 0;
  lastTs = now;
  if (rdt > 0.1) rdt = 0.1; else if (rdt < 0) rdt = 0;
  S.rt += rdt;
  if (!S.paused && (S.screen === 'play' || S.screen === 'clear')) {
    if (S.slowT > 0) { S.slowT -= rdt; if (S.slowT <= 0) S.ts = 1; }
    const dt = rdt * S.ts;
    acc += dt;
    let n = 0;
    while (acc >= STEP && n < 40) { tick(STEP); acc -= STEP; n++; }
    if (n >= 40) acc = 0;
    updateGame(dt, rdt);
  }
  updateFx(rdt);
  render();
  if (S.dirty && S.rt - S.saveT > 5) { S.saveT = S.rt; saveBest(); }
}

/* ---------- keep a run across a republish of the page ---------- */
function snapshot() {
  if (!run || S.demo || S.sim || S.screen === 'over') return {};
  if (lvl) ballSave();
  /* Đấu Trùm keeps itself in the save; all a reload needs to know is to go back there */
  if (arena()) { if (S.prof) saveBest(); return { v: 1, run: { mode: 'boss', m: {}, tiles: [] }, screen: 'play' }; }
  try { return { v: 1, run: JSON.parse(JSON.stringify(run)), screen: S.screen }; } catch (e) { return {}; }
}
function restore(data) {
  if (!data || data.v !== 1 || !data.run || !data.run.m || !Array.isArray(data.run.tiles)) return false;
  S.demo = false; S.sim = false; S.bot = null; S.paused = false;
  return resumeRun(data);
}
/* (the part of it a test bot's story run uses too: it leaves the bot in charge) */
function resumeRun(data) {
  try {
    if (data.run.mode === 'boss') { uiHide(); newRun('boss'); return true; }
    /* fill in anything a snapshot from an older version of the page does not have yet */
    const mode = data.run.mode === 'normal' ? 'normal' : 'joy';
    const blank = blankRun(mode);
    run = Object.assign({}, blank, data.run);
    run.m = Object.assign(blank.m, data.run.m);
    /* the old untimed mode has become joy mode: flippers play themselves there */
    if (data.run.mode !== mode) { run.mode = mode; run.m.auto = true; run.level = Math.max(1, run.level | 0); run.target = targetFor(run.level); run.earned = 0; run.money = 0; run.feverNeed = blank.feverNeed; }
    for (const t of run.tiles) if (t && t.st !== 'ready') { t.st = 'ready'; t.cool = 0; }
    if (!run.rid) { run.rid = Date.now(); run.pb = hsBestLevel(mode, run.rid); }
    ballResume();
    S.coach = null; S.hintLock = 0; S.prevShown = 0;
    balls.length = 0; pend.length = 0; clearFx();
    run.clockOn = false; run.lastSec = -1;
    buildLevel(run.level);
    lvl.t0 = run.time;
    S.moneyShown = run.money; S.screen = 'play'; S.failT = 0; S.ts = 1;
    uiHide();
    /* the card of that level was already chosen: the bonus table starts over, it is not dealt again;
       one whose chests were already opened is over, and the next level begins */
    if (run.inBonus === 2 && staged()) startLevel(run.level + 1);
    else if (run.inBonus && staged()) startBonus();
    else if (data.screen === 'upgrade' || run.earned >= run.target) openUpgrade();
    else banner('MÀN ' + run.level, 'Chơi tiếp · ' + (lvl.boss ? lvl.boss.def.name : 'chỉ tiêu $' + fmt(run.target)), 2);
    return true;
  } catch (e) { return false; }
}

/* ---------- balance simulation: a bot plays whole runs with no rendering (used by tests only) ---------- */
function simShop() {
  for (let guard = 0; guard < 30; guard++) {
    const mode = buyMode();
    if ((mode === 1 || mode === 2 || mode === 5) && run.money >= buyCost()) { doBuy(); continue; }
    if (freeSlot() < 0 && run.money >= buyCost()) { const pr = hasPair(); if (pr) { doMerge(pr[0], pr[1]); continue; } }
    break;
  }
}
function simLaunch() {
  if (inPlay() >= run.m.maxBalls) return;
  let bi = -1;
  for (let i = 0; i < run.slots; i++) { const t = run.tiles[i]; if (t && t.st === 'ready' && (bi < 0 || t.v > run.tiles[bi].v)) bi = i; }
  if (bi >= 0) launchTile(bi);
}
function simRun(opt) {
  opt = opt || {};
  const keep = { fx: S.fxOn };
  S.sim = true; S.fxOn = false; S.demo = false; S.paused = false;
  const jm = opt.mode === 'joy';
  S.bot = jm ? null : opt.skill || { react: 0.85, delay: 0.05 };
  if (opt.econ) Object.assign(ECON, opt.econ);
  /* each extra period: the level, and how much of its target had been made when it began and when it ended */
  const lost = [], revs = [];
  let revAt = null;
  /* (opt.from: the story is taken up from a remembered run instead of from its first table) */
  if (opt.story && opt.from) { S.simStory = blankStory(); S.simStory.ch = Math.floor(opt.from.level / STORY.per); if (!storyResume(opt.from)) { S.sim = false; S.fxOn = keep.fx; S.bot = null; return null; } }
  else if (opt.story) { S.simStory = blankStory(); newRun('normal', true); } else newRun(opt.mode || 'normal');
  const levels = [], maxL = opt.maxLevel || (opt.story ? 9999 : 40), trace = {};
  let wait = 0, lvLaunch = 0, lvDrain = 0, lvDunk = 0, stall = false, tapAcc = 0;
  for (let guard = 0; guard < 6e6; guard++) {
    if (S.screen === 'play' || S.screen === 'clear') {
      if (S.screen === 'play') {
        wait += 4 * STEP;
        if (wait > (opt.tap || 0.45)) {
          wait = 0;
          if (jm) { if (!opt.nobuy) for (let g = 0; g < 12 && canBuy(); g++) doBuy(); }
          else { simShop(); simLaunch(); }
        }
        /* a boss level: the hand that is not needed for the flippers throws at the boss */
        if (bossLv() && lvl.boss) { tapAcc += 4 * STEP * (opt.taps === undefined ? LVB.taps : opt.taps); while (tapAcc >= 1) { tapAcc--; bossTap(lvl.boss.x, lvl.boss.y + 8); } }
      }
      for (let k = 0; k < 4; k++) tick(STEP);
      updateGame(4 * STEP, 4 * STEP);
      if (opt.trace && S.screen === 'play' && opt.trace.indexOf(run.level) >= 0) {
        const lt = run.time - lvl.t0, tr = (trace[run.level] = trace[run.level] || []);
        if (lt >= tr.length * 5) tr.push({ t: Math.round(lt), $: fmt(run.earned), buys: run.buys, fv: run.feverT > 0 ? 1 : 0, b: balls.map((b) => b.v).sort((p, q) => q - p).map(fmtS).join(' ') });
      }
      if (opt.cheat && S.screen === 'play' && run.time - lvl.t0 > opt.cheat) bank(run.target, 200, 300);
      if (run.time - lvl.t0 > (opt.maxTime || 900)) {
        stall = { L: run.level, name: lvl.name, earned: run.earned, target: run.target, ups: run.upList.join(','), hoops: lvl.hoops.map((h) => [h.bx, h.dir, Math.round(h.y), Math.round(h.w)]),
          balls: balls.map((b) => ({ x: Math.round(b.x), y: Math.round(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), v: b.v, type: b.type, age: Math.round(b.age), hits: b.hits, dunks: b.dunks, held: !!b.held, flight: b.flight, launch: b.launch })),
          objs: lvl.objs.map((o) => o.kind + '@' + Math.round(o.x) + ',' + Math.round(o.y) + (o.off ? '(off)' : '')), tiles: run.tiles.map((t) => t && (t.v + t.type[0] + ':' + t.st)) };
        break;
      }
    } else if (S.screen === 'upgrade') {
      levels.push({ L: run.level, t: +(lvl.clearTime || 0).toFixed(1), n: run.launches - lvLaunch, d: run.drains - lvDrain, fv: run.fevers,
        gf: S.gift ? (S.gift.slot ? 's' : '') + (S.gift.fuse ? 'f' : '') + (S.gift.cash ? 'c' : '') : '', mx: lvl.maxV, mb: run.maxBall, gr: run.maxGrow, fold: run.maxFold, lob: run.maxLob, tr: lvl.maxTier, lf: lvl.fevers || 0, nod: run.drains === lvl.drain0 ? 1 : 0,
        tb: Math.max.apply(null, run.tiles.filter(Boolean).map((t) => t.v)), nb: run.tiles.filter(Boolean).length, buys: run.buys, cl: run.clashN || 0,
        dk: run.dunks - lvDunk, boss: bossLv() ? 1 : 0, tg: run.target, un: unit(run.level) });
      lvLaunch = run.launches; lvDrain = run.drains; lvDunk = run.dunks;
      if (revAt) { revAt.push(1); revAt = null; }
      if (run.level >= maxL) break;
      let pickI = Math.floor(Math.random() * S.offer.length);
      /* a fixed list of cards, whatever was offered: for comparing two set-ups on the same build */
      if (opt.cards) { const u = UP_BY_ID[opt.cards[(run.level - 1) % opt.cards.length]]; if (u) { S.offer[0] = u; pickI = 0; } }
      if (opt.prio) {
        let bestR = 1e9;
        S.offer.forEach((u, i) => { const r = opt.prio.indexOf(u.id); if (r >= 0 && r < bestR) { bestR = r; pickI = i; } });
      }
      chooseUpgrade(pickI);
    } else if (S.screen === 'revive') { if (revAt) revAt.push(run.earned / run.target); revAt = [run.level, run.earned / run.target]; revs.push(revAt); doRevive(); }
    else if (S.screen === 'over' && opt.story && !run.storyWon && lost.length < (opt.maxTries || 80)) { lost.push(run.level); storyRetry(); lvLaunch = run.launches; lvDrain = run.drains; lvDunk = run.dunks; }
    else break;
  }
  if (revAt) revAt.push(run.earned / run.target);
  const res = { lost, revs, won: !!run.storyWon, level: run.level, total: run.total, time: Math.round(run.time), stall, over: S.screen === 'over', dunks: run.dunks, fevers: run.fevers, nudges: run.nudges, hits: run.hitN, feeds: run.feeds || 0, fedDunks: run.fedDunks || 0, padHits: run.padHits || 0, age: run.ageSum, drains: run.drains, launches: run.launches, ups: run.upList.slice(), levels, trace };
  S.sim = false; S.fxOn = keep.fx; S.bot = null;
  return res;
}

/* one table of the timed mode played by a bot for `seconds`, with the level never ending: for the heat map.
   opt: level, up (cards by id), seconds, skill, balls */
function heatRun(opt) {
  opt = opt || {};
  const keep = { fx: S.fxOn };
  S.sim = true; S.fxOn = false; S.demo = false; S.paused = false;
  S.bot = opt.skill || { react: 0.85, delay: 0.06 };
  run = blankRun('normal');
  balls.length = 0; pend.length = 0;
  run.level = opt.level || 3;
  for (const id in opt.up || {}) for (let i = 0; i < opt.up[id]; i++) applyUp(UP_BY_ID[id]);
  if (opt.maxBalls) run.m.maxBalls = opt.maxBalls;
  for (let i = 0; i < 3; i++) addTile(unit(run.level));
  buildLevel(run.level);
  run.target = Infinity; run.timeLeft = 1e9; run.timeMax = 1e9; run.clockOn = false;
  if (lvl.boss) { lvl.boss.hpMax = 1e300; lvl.boss.hp = 1e300; }
  S.screen = 'play';
  HEAT.lv = {}; HEAT.on = true;
  const T = opt.seconds || 120;
  let wait = 0, t = 0, d0 = run.dunks;
  while (t < T) {
    wait += 4 * STEP; t += 4 * STEP;
    if (wait > 0.45) { wait = 0; simLaunch(); }
    for (let k = 0; k < 4; k++) tick(STEP);
    updateGame(4 * STEP, 4 * STEP);
    run.timeLeft = 1e9; run.feverT = 0; run.fever = 0;
    if (S.screen !== 'play') break;
  }
  HEAT.on = false;
  const r = HEAT.lv[run.level] || { g: [], t: 0, shots: [], hitHi: 0, hitLo: 0 };
  let vsum = 0, vn = 0;
  for (const b of balls) { vsum += b.v / unit(run.level); vn++; }
  const res = { earned: run.total / unit(run.level), stacked: lvl.stacked || 0, level: run.level, name: lvl.name, t: +r.t.toFixed(1), grid: Array.from(r.g, (v) => +v.toFixed(3)), cell: HEAT.cell, cols: Math.ceil(FW / HEAT.cell), shots: r.shots, hitHi: r.hitHi, hitLo: r.hitLo,
    dunks: run.dunks - d0, drains: run.drains, launches: run.launches, nudges: run.nudges,
    objs: lvl.objs.map((o) => [o.kind, Math.round(o.x0), Math.round(o.y0), o.r, o.mv ? 1 : 0]), hoops: lvl.hoops.map((h) => [h.bx, h.dir, Math.round(h.y0), Math.round(h.w)]), miss: lvl.miss.slice() };
  S.sim = false; S.fxOn = keep.fx; S.bot = null;
  return res;
}

/* The automatic flippers at work, as a player gets them (no test bot), for `seconds`: how many balls come down to the
   flippers, how many are flipped, how many get past and why. opt.where: 'card' (the timed mode with the auto-flipper
   card), 'boss' (its boss level), 'bonus' (a bonus table), 'joy', 'arena'. opt.sk tries another skill set. */
function autoProbe(opt) {
  opt = opt || {};
  const keep = { fx: S.fxOn, arena: S.prof.arena, pick: S.bonusPick }, where = opt.where || 'card', T = opt.seconds || 120;
  S.sim = true; S.fxOn = false; S.demo = false; S.paused = false; S.bot = null; S.autoSk = opt.sk || null;
  balls.length = 0; pend.length = 0;
  if (where === 'arena') { S.prof.arena = blankArena(); S.prof.arena.c.up.ball = (opt.balls || 3) - 1; S.prof.arena.flags.v2 = 1; newRun('boss'); }
  else {
    run = blankRun(where === 'joy' ? 'joy' : 'normal');
    run.level = opt.level || (where === 'boss' ? 10 : 6);
    for (const id in opt.up || {}) for (let i = 0; i < opt.up[id]; i++) applyUp(UP_BY_ID[id]);
    run.m.auto = true;
    for (let i = 0; i < (opt.balls || 3); i++) addTile(unit(run.level));
    run.target = targetFor(run.level);
    if (where === 'bonus') { S.bonusPick = opt.table || 0; startBonus(); lvl.bonus.t = T + 1; }
    else { buildLevel(run.level); run.target = Infinity; if (lvl.boss) { lvl.boss.hpMax = 1e300; lvl.boss.hp = 1e300; } }
    run.timeLeft = 1e9; run.timeMax = 1e9; run.clockOn = false;
  }
  S.screen = 'play';
  HEAT.lv = {}; HEAT.auto = null; HEAT.on = true;
  let wait = 0, t = 0, maxGap = 0, lastShot = 0, shots0 = 0;
  const d0 = run.drains;
  while (t < T) {
    wait += 4 * STEP; t += 4 * STEP;
    if (wait > 0.45 && !soft() && !arena()) { wait = 0; simLaunch(); }
    for (let k = 0; k < 4; k++) tick(STEP);
    updateGame(4 * STEP, 4 * STEP);
    if (where !== 'bonus' && where !== 'arena') { run.timeLeft = 1e9; if (!joy()) { run.feverT = 0; run.fever = 0; } }
    if (where === 'arena' && lvl.boss) { lvl.boss.hp = lvl.boss.hpMax; AR().c.hp = lvl.boss.hp; run.earned = 0; }
    if (where === 'joy') run.earned = 0;
    if (S.screen !== 'play') break;
  }
  HEAT.on = false;
  const A = HEAT.auto || { arr: 0, shots: 0, pass: 0, why: {} };
  const res = { where, sk: opt.sk ? 'try' : arena() ? 'ARENA_SK' : 'AUTO_SK', level: run.level, name: lvl.name, min: +(t / 60).toFixed(2), arrivals: A.arr, shots: A.shots, pass: A.pass, why: A.why, drains: run.drains - d0, ended: S.screen };
  S.sim = false; S.fxOn = keep.fx; S.autoSk = null; S.bonusPick = keep.pick;
  if (where === 'arena') S.prof.arena = keep.arena;
  return res;
}

/* ---------- boot ---------- */
function start(data) {
  cv = $('cv'); ctx = cv.getContext('2d');
  buildWalls(); loadBest(); bindUi(); resize();
  if (document.fonts && document.fonts.load) {
    try { document.fonts.load('400 20px "Bungee"'); document.fonts.load('800 16px "Baloo 2"'); } catch (e) { /* fallback fonts are fine */ }
  }
  /* a link ending in #thu-sang-khoai lets the joy mode be tried without the rank, for this visit only
     (read before the menu is drawn, which is where the lock shows) */
  if (/thu-sang-khoai/i.test(location.hash)) S.joyFree = true;
  if (!restore(data)) goMenu();
  if (location.hash === '#dev') {
    window.__pb = { S, Sfx, fmt, fmtS, targetFor, ECON, LAYOUTS, UPS, balls, flips, get run() { return run; }, get lvl() { return lvl; }, startGame, goMenu, simRun, layoutReport, tick, updateGame, updateFx, render, chooseUpgrade, award, bump, peak, stars, tierIx, doDunk, scanLead, hsList, SONGS, songState, songsOpen, songCur, songNeed, bounceNote, bounceSfx, bounces, joyOpen, JOY_STARS, joyTier, staged, joyLadderCash, joyRatio, renderMenu, arena, AR, AE, GEAR, COURTS, SKILLS, AUPS, ATREE, MOVES, courtDef, arenaSim, arenaDraw, moveGear, sellGear, putGear, takeGear, buyUp, buyTree, useSkill, skillLeft, skillOpen, bossTouch, bossHurt, bossTap, flurryN, streakK, tapV, guardN, cutNeed, guardBreak, arenaFever, BOSS_AT, bossMove, bossHp, drawCost, upCost, treeCost, emptySlots, slotsOpen, ballBase, arenaAway, arenaLoad, blankArena, cardQ, cardOk, openSheet, closeSheet, arenaTrayGeom, SKILL_POS, SLOT_SETS, genCourt, canMergeGear, gearRefund, dmgK, gearHit, gearTell, baseAt, awayHours, drawBoss, drawGear, mkObj, storyCard, hsUpsert, hsRank, TIERS, ACH, toastQ, doMerge, doSell, payOf, saveBest, loadBest, applyUp, launchTile, doBuy, doBuy0: () => (canBuy() ? doBuy() : false), canBuy0: () => canBuy(), getLvl: () => lvl, getRun: () => run, slackAt, placePortals, rollOffer, NET_Y, feedShot, getBest: () => S.best, doMerge, bank, iconCanvas, snapshot, restore, trayGeom, slotRect, uiShow, setPaused, startLevel, openUpgrade, gameOver, failLevel, STEP, setHand, handOn, upLv, NET_CD, SONG_OLD, songFromSave, songPick, cu, flurryStep, bossBusy, P_FX: () => ({ pop: POP.length, fly: FLY.length, p: P.length }),
      BON, BONUS_TABLES, CHEST_AT, LVB, LV_BOSSES, BOSS_TABLES, bonusSim, bonusReport, startBonus, bonusFrac, bonusU, bonusEnd, bonusFinish, bonusPrizes, bonusAfter, isBossLevel, bossLv, bonus, soft,
      lvBossHp, lvBossDef, buildBossLevel, lvBossDown, lvBossBuzzer, dmgK, rollOffer, offerRare, timeUp, doRevive, chooseUpgrade, levelClear, pocket, lvCash, buyBase, cardOk, timed, heat: HEAT, heatRun, autoProbe, lvBossSim, lvBossPower, courtTap, AUTO_SK, ARENA_SK, lobStart, LOB, OPEN_Y, spawnBall, drainBall, launchTile, doBuy, hasBall, mkObj, lobPass, hitFlip, bonusChests, bonusUp, payOf, magnetPull, explode, buildLevel, applyUp, blankRun, addTile, simLaunch, UP_BY_ID, unit, setRun: (r) => { run = r; },
      get STAR_MAX() { return STAR_MAX; }, ACH_GROUP, ACH_BY_ID, BALL_ACH, MODE_NAME, CHIP_W, ballRec, ballBegin, ballResume, ballSave, onBall, onCard, onLevel, onMoney, tierInfo, renderProf, newRun, live, trayFeats,
      retroAwards, arenaSyncStats, startFever, doMerge, tierUp, drawBallChip, ballGauge, tierLine, ballLine, renderPause,
      oneHand, STORY, STORY_PAGES, CHAPTERS, CM, comicNext, comicEnd, drawPanel, storyTell, THEMES, themeIx, storyFromSave, storyEase, storyLast, storyTarget, storyPace, storyCleared, storySnap, storyKit, storyAgain, STORY_KITS, BUILD, buyTop, storyAim, storyUp, storyPaceNote, fxList, fxHas, fxMain, fxJoin, fxName, newBall, baseVal, topTile, swapSlot, buyDiv, buyMode, freeSlot, canMerge, hasPair, sellValue, doSell, canBuy, launchTile, tileById, simShop, storyOnLevel, storyBoosted, panelText, loadBest, saveBest, renderMenu, renderEnd, renderUp, hsList, storyBossIntro, story, recMode, chapterOf, blankStory, storyState, storyNew, storyEnter, storyResume, storyRetry, storyFail, storyFinish, storyBossDown, storyWhere, storyAutoSave, comic, snapshot, restore, gameOver,
      hitObject, triggerObj, comboK, feverK, gravity, netCooldown, buyCost, buyVal, addBase, giftTile, stackObj, stackPeg, settlePegs, cardHeld, inPlay, cnt, upDesc, RAR, COOL_T, pend };
  }
  requestAnimationFrame(frame);
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) { try { hot.snapshot(snapshot); } catch (e) { /* viewer feature, optional */ } }
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
