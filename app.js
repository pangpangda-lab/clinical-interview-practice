/* ============================================================
 * 病例01 · 学习版 · 界面逻辑
 * 不打分：只显示"问到 / 没问到底 / 没问"三态
 * ============================================================ */

(function () {
  'use strict';

  var DATA = window.CASE01;
  var engine = new window.Engine(DATA);
  var SAVE_KEY = 'case01-consult-v1';

  var el = {};
  var busy = false;
  var state = {
    chapter: 'ch1',
    log: [],
    revealed: {},
    expanded: {}
  };

  /* ---------- 工具 ---------- */
  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function subLabel(key) {
    var s = DATA.slots.filter(function (x) { return x.key === key; })[0];
    return s ? s.sub : '';
  }
  function chapterOf(id) {
    return DATA.chapters.filter(function (c) { return c.id === id; })[0];
  }
  function stateMark(st) {
    return st === 'done' ? '✓' : st === 'partial' ? '!' : '';
  }

  /* ---------- 初始化 ---------- */
  function init() {
    ['brandTitle', 'brandSub', 'chapterNav', 'condition', 'btnDemo', 'btnHint', 'btnReview',
      'btnReset', 'goal', 'tree', 'patientName', 'patientBrief', 'chapterProgress',
      'messages', 'input', 'btnSend', 'items', 'tech', 'modal', 'modalTitle', 'modalBody',
      'modalClose'].forEach(function (id) { el[id] = document.getElementById(id); });

    el.brandTitle.textContent = DATA.meta.title + ' · 学习版';
    el.brandSub.textContent = DATA.meta.edition;
    el.condition.textContent = DATA.meta.condition;
    el.patientName.textContent = DATA.patient.name;
    el.patientBrief.textContent = DATA.patient.brief;

    bind();
    if (!load()) {
      newSession();
    }
    renderAll();
    scrollBottom();
    el.input.focus();
  }

  function bind() {
    el.btnSend.addEventListener('click', send);
    el.input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        send();
      }
    });
    el.btnDemo.addEventListener('click', showDemo);
    el.btnHint.addEventListener('click', showHint);
    el.btnReview.addEventListener('click', showReview);
    el.btnReset.addEventListener('click', reset);
    el.modalClose.addEventListener('click', closeModal);
    el.modal.addEventListener('click', function (e) {
      if (e.target === el.modal) closeModal();
    });
  }

  function newSession() {
    engine.reset();
    state.chapter = 'ch1';
    state.log = [];
    state.revealed = {};
    state.expanded = {};
    engine.setChapter('ch1');
    pushLog({ who: 'divider', text: '第 1 章 · 开场与主诉' });
    pushLog({ who: 'patient', text: DATA.patient.opening });
    pushLog({
      who: 'notice', info: true,
      text: '学习阶段不打分：你每问一句，右侧条目会更新"问到 / 没问到底 / 没问"。问不出来就点「我不确定问什么」。'
    });
  }

  function pushLog(entry) {
    state.log.push(entry);
  }

  /* ---------- 发送 ---------- */
  function send() {
    if (busy) return;
    var text = el.input.value.trim();
    if (!text) return;
    el.input.value = '';
    pushLog({ who: 'student', text: text });
    renderMessages();
    scrollBottom();
    setBusy(true);

    var res = engine.handle(text);
    if (!res.patient) {
      if (res.system) pushLog({ who: 'notice', text: res.system });
      finishTurn();
      return;
    }
    speak(res.patient, res, finishTurn);
  }

  function finishTurn() {
    renderAll();
    save();
    scrollBottom();
    setBusy(false);
  }

  function setBusy(b) {
    busy = b;
    el.input.disabled = b;
    el.btnSend.disabled = b;
    if (b) el.input.blur(); else el.input.focus();
  }

  /* 病人回复：先显示"正在输入"，再逐字打出；打完才更新三态 */
  function speak(text, res, done) {
    var think = text.length <= 8 ? 420 : text.length <= 20 ? 560 : 720;
    var speed = 40;
    var wrap = h('div', 'msg patient typing');
    var bubble = h('div', 'bubble dots');
    for (var d = 0; d < 3; d++) bubble.appendChild(h('span', 'dot'));
    wrap.appendChild(bubble);
    el.messages.appendChild(wrap);
    scrollBottom();

    var committed = false;
    function commit() {
      if (committed) return;
      committed = true;
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      pushLog({
        who: 'patient', text: text,
        item: res.item || null,
        sub: res.slotKey ? subLabel(res.slotKey) : '',
        preset: !!res.preset,
        hearsay: !!res.hearsay
      });
      // 【预设】与转述用徽章表示，不再重复提示
      if (res.system && !res.preset && !res.hearsay) {
        pushLog({ who: 'notice', text: res.system });
      }
      if (res.events && res.events.some(function (e) { return e.type === 'interrupted'; })) {
        pushLog({ who: 'notice', text: '你把病人的话截断了——这一项记为"没问到底"。' });
      }
      done && done();
    }

    setTimeout(function () {
      if (!wrap.parentNode) { commit(); return; }
      bubble.className = 'bubble';
      bubble.textContent = '';
      var i = 0;
      var timer = setInterval(function () {
        if (!wrap.parentNode) { clearInterval(timer); commit(); return; }
        i++;
        bubble.textContent = text.slice(0, i);
        scrollBottom();
        if (i >= text.length) {
          clearInterval(timer);
          commit();
        }
      }, speed);
    }, think);
  }

  /* ---------- 渲染 ---------- */
  function renderAll() {
    renderChapters();
    renderGoal();
    renderTree();
    renderItems();
    renderTech();
    renderProgress();
    renderMessages();
  }

  function renderChapters() {
    el.chapterNav.innerHTML = '';
    DATA.chapters.forEach(function (c) {
      var b = h('button', state.chapter === c.id ? 'active' : '');
      b.innerHTML = '<span class="n">第 ' + c.no + ' 章</span> ' + c.title;
      b.addEventListener('click', function () { switchChapter(c.id); });
      el.chapterNav.appendChild(b);
    });
    var locked = h('button', 'locked', '第 4~7 章（未开放）');
    locked.disabled = true;
    locked.title = DATA.meta.notice;
    el.chapterNav.appendChild(locked);
  }

  function switchChapter(id) {
    if (busy || id === state.chapter) return;
    state.chapter = id;
    engine.setChapter(id);
    var c = chapterOf(id);
    pushLog({ who: 'divider', text: '第 ' + c.no + ' 章 · ' + c.title });
    pushLog({ who: 'notice', info: true, text: '目标：' + c.goal });
    renderAll();
    save();
    scrollBottom();
  }

  function renderGoal() {
    el.goal.textContent = chapterOf(state.chapter).goal;
  }

  function renderProgress() {
    var p = engine.chapterProgress(state.chapter);
    el.chapterProgress.textContent = '本章 ' + (p.done + p.partial) + '/' + p.total +
      ' 条已触及 · 问到 ' + p.done + ' · 没问到底 ' + p.partial;
  }

  function renderTree() {
    el.tree.innerHTML = '';
    var slots = DATA.slots.filter(function (s) {
      return s.ch === state.chapter && s.tree;
    });
    if (!slots.length) {
      el.tree.appendChild(h('p', 'muted tiny', '本章是流程条目，右侧「本章条目」就是清单。'));
      return;
    }
    var groups = [];
    slots.forEach(function (s) {
      var g = s.item && DATA.items[s.item] ? DATA.items[s.item].title : '其他';
      var found = groups.filter(function (x) { return x.g === g; })[0];
      if (!found) { found = { g: g, list: [] }; groups.push(found); }
      found.list.push(s);
    });

    groups.forEach(function (grp) {
      el.tree.appendChild(h('div', 'group-title', grp.g));
      grp.list.forEach(function (s) {
        var st = engine.state.slots[s.key].state;
        var hidden = s.tree === 'hidden' && st === 'todo' && !state.revealed[s.key];
        var node = h('div', 'node ' + (hidden ? 'hidden' : 'open') + ' ' + st);
        var mk = h('span', 'mark', stateMark(st));
        node.appendChild(mk);
        var label = hidden ? '还有没问到的方向' : s.sub;
        node.appendChild(h('span', 'label', label));
        if (hidden) {
          node.appendChild(h('span', 'tag', '？'));
          node.addEventListener('click', function () {
            state.revealed[s.key] = true;
            renderTree();
          });
        } else if (st === 'done') {
          node.appendChild(h('span', 'tag', '已问'));
        } else if (st === 'partial') {
          node.appendChild(h('span', 'tag', '没问到底'));
        }
        node.title = s.preset ? '【预设】录音未采集，剧本补' : '';
        el.tree.appendChild(node);
      });
    });
  }

  function renderItems() {
    el.items.innerHTML = '';
    var ch = chapterOf(state.chapter);
    ch.items.forEach(function (key) {
      var item = DATA.items[key];
      if (!item) return;
      var slots = engine.itemSlots(key);
      var st = engine.itemState(key);
      var done = slots.filter(function (s) { return engine.state.slots[s.key].state === 'done'; }).length;

      var row = h('div', 'item ' + st);
      row.appendChild(h('span', 'mark', stateMark(st) || '○'));
      row.appendChild(h('span', 'name', key + ' ' + item.title));
      if (slots.length) row.appendChild(h('span', 'cnt', done + '/' + slots.length));
      var arrow = h('span', 'arrow', state.expanded[key] ? '▾' : '▸');
      row.appendChild(arrow);
      row.addEventListener('click', function () {
        state.expanded[key] = !state.expanded[key];
        renderItems();
      });
      el.items.appendChild(row);

      if (state.expanded[key]) {
        var box = h('div', 'subs show');
        if (slots.length) {
          slots.forEach(function (s) {
            var ss = engine.state.slots[s.key].state;
            var line = h('div', 'sub ' + ss);
            line.appendChild(h('span', 'dot2'));
            line.appendChild(h('span', null, s.sub));
            if (s.preset) line.appendChild(h('span', 'src', '预设'));
            box.appendChild(line);
          });
        } else {
          box.appendChild(h('div', 'sub', '（无子项）'));
        }
        var why = h('div', 'sub', '为什么问：' + item.why);
        why.style.color = 'var(--ink-3)';
        box.appendChild(why);
        el.items.appendChild(box);
      }
    });
  }

  function renderTech() {
    el.tech.innerHTML = '';
    if (!engine.state.tech.length) {
      el.tech.appendChild(h('p', 'muted tiny', '暂无记录'));
      return;
    }
    engine.state.tech.forEach(function (t) {
      var box = h('div', 't');
      box.appendChild(h('b', null, t.type));
      box.appendChild(document.createTextNode(t.detail));
      el.tech.appendChild(box);
    });
  }

  function renderMessages() {
    var msgEl = el.messages;
    msgEl.innerHTML = '';
    state.log.forEach(function (m) {
      if (m.who === 'divider') {
        msgEl.appendChild(h('div', 'divider', m.text));
        return;
      }
      if (m.who === 'notice') {
        msgEl.appendChild(h('div', 'notice' + (m.info ? ' info' : ''), m.text));
        return;
      }
      var wrap = h('div', 'msg ' + (m.who === 'student' ? 'student' : 'patient'));
      wrap.appendChild(h('div', 'bubble', m.text));
      if (m.who === 'patient' && (m.item || m.preset || m.hearsay)) {
        var meta = h('div', 'meta');
        if (m.item) meta.appendChild(h('span', null, m.item + (m.sub ? ' · ' + m.sub : '')));
        if (m.preset) meta.appendChild(h('span', 'badge preset', '【预设】'));
        if (m.hearsay) meta.appendChild(h('span', 'badge hearsay', '转述证据'));
        wrap.appendChild(meta);
      }
      msgEl.appendChild(wrap);
    });
  }

  function scrollBottom() {
    el.messages.scrollTop = el.messages.scrollHeight;
  }

  /* ---------- 弹窗 ---------- */
  function openModal(title, build) {
    el.modalTitle.textContent = title;
    el.modalBody.innerHTML = '';
    build(el.modalBody);
    el.modal.hidden = false;
  }
  function closeModal() {
    el.modal.hidden = true;
  }

  function showDemo() {
    var c = chapterOf(state.chapter);
    openModal('规范示范 · 第 ' + c.no + ' 章 ' + c.title, function (box) {
      box.appendChild(h('p', 'muted tiny', '这是"应该怎么问"，不是唯一问法。看完请关掉，自己问一遍。'));
      var demo = h('div', 'demo');
      c.demo.forEach(function (line) {
        demo.appendChild(h('p', line[0] === 's' ? 's' : 'p',
          (line[0] === 's' ? '学生：' : '病人：') + line[1]));
      });
      box.appendChild(demo);
    });
  }

  function showHint() {
    var c = chapterOf(state.chapter);
    openModal('这个病例，本章还能往哪儿问', function (box) {
      box.appendChild(h('p', null, c.hint));
      var rem = engine.remaining(state.chapter);
      box.appendChild(h('h4', null, '还没问到的（只给方向，不给答案）'));
      if (!rem.length) {
        box.appendChild(h('p', null, '本章条目都问到了。可以进入下一章。'));
      } else {
        var ul = h('ul');
        rem.forEach(function (r) {
          var li = h('li');
          li.appendChild(h('b', null, r.key + ' ' + r.title + '：'));
          li.appendChild(document.createTextNode(r.pending.join('、')));
          ul.appendChild(li);
        });
        box.appendChild(ul);
      }
      box.appendChild(h('h4', null, '不会问？可以用这些句式'));
      var ul2 = h('ul');
      [
        '“从什么时候开始的？突然的还是慢慢来的？”',
        '“什么情况下会厉害一点？什么情况下好一点？”',
        '“走路、上楼、说话、躺下，哪一种会让您咳得更厉害？”（病人说不清时给具体选项）',
        '“还有别的不舒服吗？”（问完再问一次“还有呢？”）',
        '“有没有痰里带血 / 喘不上气 / 胸口痛？”（阴性症状要自己点名）',
        '“吃饭、睡觉、大小便、体重有没有变化？”（一次问一项）'
      ].forEach(function (t) { ul2.appendChild(h('li', null, t)); });
      box.appendChild(ul2);
    });
  }

  function showReview() {
    if (busy) return;
    var rv = engine.review();
    openModal('复盘 · 病例01（第 1~3 章）', function (box) {
      box.appendChild(h('p', 'muted tiny',
        '学习阶段不打分。下面是你问到了什么、漏了什么，以及漏的那条为什么重要。'));

      box.appendChild(h('h4', null, '条目三态'));
      var table = h('table');
      var thead = h('tr');
      ['条目', '状态', '子项'].forEach(function (t) { thead.appendChild(h('th', null, t)); });
      table.appendChild(thead);
      rv.rows.forEach(function (r) {
        var tr = h('tr');
        tr.appendChild(h('td', null, r.key + ' ' + r.title));
        tr.appendChild(h('td', null, r.state === 'done' ? '✓ 问到' : r.state === 'partial' ? '! 没问到底' : '○ 没问'));
        var td = h('td');
        td.textContent = r.subs.map(function (s) {
          return (s.state === 'done' ? '✓' : s.state === 'partial' ? '!' : '○') + s.sub;
        }).join('　');
        tr.appendChild(td);
        table.appendChild(tr);
      });
      box.appendChild(table);

      box.appendChild(h('h4', null, '红旗漏项'));
      if (!rv.redflags.length) {
        box.appendChild(h('p', null, '没有漏掉红旗项。'));
      } else {
        var ul = h('ul');
        rv.redflags.forEach(function (x) {
          ul.appendChild(h('li', null, x.name + '（' + x.sub + '）——漏问红旗比漏问鉴别更严重，因为它决定"能不能等"。'));
        });
        box.appendChild(ul);
      }

      box.appendChild(h('h4', null, '问诊技巧'));
      if (!rv.tech.length) {
        box.appendChild(h('p', null, '没有触发技巧问题。'));
      } else {
        var ul2 = h('ul');
        rv.tech.forEach(function (t) {
          ul2.appendChild(h('li', null, t.type + '：' + t.detail));
        });
        box.appendChild(ul2);
      }

      box.appendChild(h('h4', null, '下一步'));
      var tips = [];
      if (rv.redflags.length) tips.push('先把红旗项补问一遍（咯血、气短、最高体温、寒战）。');
      if (engine.itemState('A10') !== 'done') tips.push('伴随症状要连续追问 3 轮，一次只能拿到一个。');
      if (engine.state.slots.cough_trigger && engine.state.slots.cough_trigger.state === 'partial') {
        tips.push('病人对"什么情况下厉害"说不清时，要给他具体选项（走路、上楼、说话、躺下），而不是放过。');
      }
      if (engine.itemState('A12') !== 'done') tips.push('一般情况一次问一项，别把四问并成一句。');
      if (!tips.length) tips.push('本章问得比较完整，可以进入下一章或再练一遍。');
      var ul3 = h('ul');
      tips.forEach(function (t) { ul3.appendChild(h('li', null, t)); });
      box.appendChild(ul3);
    });
  }

  function reset() {
    if (busy) return;
    if (!confirm('确定清空这次练习的进度和对话吗？此操作不可撤销。')) return;
    localStorage.removeItem(SAVE_KEY);
    newSession();
    renderAll();
    scrollBottom();
    el.input.focus();
  }

  /* ---------- 存档 ---------- */
  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        v: 1,
        chapter: state.chapter,
        state: engine.state,
        log: state.log,
        revealed: state.revealed,
        expanded: state.expanded
      }));
    } catch (e) { /* 隐私模式下忽略 */ }
  }

  function load() {
    var raw;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { return false; }
    if (!raw) return false;
    var obj;
    try { obj = JSON.parse(raw); } catch (e) { return false; }
    if (!obj || obj.v !== 1) return false;
    if (!engine.restore(obj.state)) return false;
    state.chapter = obj.chapter || 'ch1';
    state.log = Array.isArray(obj.log) ? obj.log : [];
    state.revealed = obj.revealed || {};
    state.expanded = obj.expanded || {};
    engine.setChapter(state.chapter);
    if (!state.log.length) newSession();
    return true;
  }

  document.addEventListener('DOMContentLoaded', init);
})();
