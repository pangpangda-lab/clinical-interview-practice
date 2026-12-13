/* ============================================================
 * 病例01 · 学习版 · 规则引擎
 * 职责：把学生的一句话变成"命中哪个信息点 / 病人怎么答 / 条目状态"
 * 设计原则：规则优先，模型只做兜底；任何判定都要能说明理由。
 * ============================================================ */

(function (global) {
  'use strict';

  var DATA = global.CASE01;

  function Engine(data) {
    this.data = data || DATA;
    this.reset();
  }

  Engine.prototype.reset = function () {
    var self = this;
    this.state = {
      chapter: 'ch1',
      slots: {},
      flags: {
        pendingTrigger: false,   // 病人"嗯——"后等学生反应
        triggerHinted: false,    // 已鼓励过，但病人仍说不清（更钝设定）
        triggerAnswered: false,  // 旧存档兼容：已给过完整答案
        accompRound: 0,
        saidThroat: false,
        saidHeadache: false,
        saidFever: false
      },
      tech: [],      // 问诊技巧记录
      transcript: [] // 完整对话
    };
    this.data.slots.forEach(function (s) {
      self.state.slots[s.key] = { state: 'todo', asked: 0 };
    });
  };

  Engine.prototype.slot = function (key) {
    return this.state.slots[key];
  };

  Engine.prototype.setSlot = function (key, st) {
    var cur = this.state.slots[key];
    if (!cur) return;
    if (cur.state === 'done' && st !== 'done') return;
    if (cur.state === 'partial' && st === 'todo') return;
    cur.state = st;
  };

  Engine.prototype.tech = function (code, type, detail) {
    // 同类只记一次，避免刷屏
    var exists = this.state.tech.some(function (t) { return t.code === code && t.detail === detail; });
    if (!exists) {
      this.state.tech.push({ code: code, type: type, detail: detail });
    }
  };

  Engine.prototype.itemSlots = function (itemKey) {
    return this.data.slots.filter(function (s) {
      return s.item === itemKey && !s.optional;
    });
  };

  Engine.prototype.itemState = function (itemKey) {
    var self = this;
    var slots = this.itemSlots(itemKey);
    if (!slots.length) return 'todo';
    var sts = slots.map(function (s) { return self.state.slots[s.key].state; });
    if (sts.every(function (x) { return x === 'done'; })) return 'done';
    if (sts.some(function (x) { return x === 'done' || x === 'partial'; })) return 'partial';
    return 'todo';
  };

  Engine.prototype.chapterProgress = function (chId) {
    var self = this;
    var ch = this.data.chapters.filter(function (c) { return c.id === chId; })[0];
    if (!ch) return { done: 0, partial: 0, todo: 0, total: 0, items: [] };
    var res = { done: 0, partial: 0, todo: 0, total: ch.items.length, items: [] };
    ch.items.forEach(function (k) {
      var st = self.itemState(k);
      res.items.push({ key: k, state: st });
      if (st === 'done') res.done++;
      else if (st === 'partial') res.partial++;
      else res.todo++;
    });
    return res;
  };

  Engine.prototype.match = function (text) {
    var hits = [];
    this.data.slots.forEach(function (s) {
      var best = -1;
      for (var i = 0; i < s.probe.length; i++) {
        var m = text.match(s.probe[i]);
        if (m && (best < 0 || m.index < best)) best = m.index;
      }
      if (best >= 0) hits.push({ slot: s, index: best });
    });
    hits.sort(function (a, b) {
      // strong 标记（特异症状词）优先于普通词，避免"晚上睡觉出汗"被"睡觉"抢走
      if (!!a.slot.strong !== !!b.slot.strong) return a.slot.strong ? -1 : 1;
      return a.index - b.index;
    });
    return hits;
  };

  /* 返回 {patient, system, events, item} */
  Engine.prototype.handle = function (rawText) {
    var text = String(rawText || '').trim();
    var self = this;
    var out = { student: text, patient: null, system: null, events: [], item: null };

    if (!text) {
      out.system = '请输入一句话。';
      return out;
    }

    /* 1. 越界（第 1~3 章不开放的内容） */
    for (var i = 0; i < this.data.outOfScope.length; i++) {
      var o = this.data.outOfScope[i];
      if (o.probe.some(function (r) { return r.test(text); })) {
        out.patient = o.reply;
        out.system = o.notice;
        this.pushTranscript(text, o.reply);
        return out;
      }
    }

    /* 2. 打断状态：学生上一句把病人截断了 */
    if (this.state.flags.pendingTrigger) {
      this.state.flags.pendingTrigger = false;
      if (/慢慢|不着急|别急|您说|接着说|继续说|然后呢|想想|想一下/.test(text)) {
        this.setSlot('cough_trigger', 'partial');
        this.state.flags.triggerHinted = true;
        out.patient = '嗯……（想了一下）说不太清楚，就是咳起来一阵一阵的。';
        out.system = '病人自己说不清诱因。给他具体选项：走路、上楼、说话、躺下，哪一种会咳？';
        out.events.push({ type: 'resume', key: 'cough_trigger' });
        this.pushTranscript(text, out.patient);
        return out;
      }
      // 学生没等，直接换话题：记为打断；病人之后仍说不清
      this.state.flags.triggerHinted = true;
      this.tech('D02', '打断病人',
        '病人说"嗯——"时被打断。正确做法是等他说完，或说"您慢慢说"。');
      out.events.push({ type: 'interrupted' });
      // 不 return，继续处理这一句
    }

    /* 3. 关键词命中 */
    var hits = this.match(text);

    // 泛问"痰怎么样"（如"你的这个痰是怎么样的"）兜底到痰的性状
    if (!hits.length && /痰/.test(text) && !/血|多少|多不多|气味|味道|臭/.test(text)) {
      var sp = this.data.slots.filter(function (s) { return s.key === 'sputum_nature'; })[0];
      if (sp) hits.push({ slot: sp, index: 0 });
    }

    if (!hits.length) {
      var fb = this.data.fallbacks;
      if (fb.greeting.probe.some(function (r) { return r.test(text); })) {
        out.patient = fb.greeting.reply;
      } else if (/[？?]|吗$|呢$|怎么|什么|哪|多少|有没有|是否|会不会|咋/.test(text)) {
        out.patient = fb.unknown;
        out.system = '这句话没有命中条目表里的信息点。可以从右侧"本章线索"里挑一项。';
      } else {
        out.patient = fb.statement;
      }
      this.pushTranscript(text, out.patient);
      return out;
    }

    /* 4. 连续提问：跨 3 个以上主题才记 D01 */
    var topics = [];
    hits.forEach(function (h) { if (topics.indexOf(h.slot.topic) < 0) topics.push(h.slot.topic); });
    if (topics.length >= 3) {
      this.tech('D01', '连续性提问',
        '一句话问了 ' + topics.length + ' 个主题，病人只能答第一个（' + hits[0].slot.sub + '）。一次一问。');
    }

    var slot = hits[0].slot;

    /* 5. 同一症状的"细节问法"优先于笼统问法 */
    var detailPair = {
      sore_throat: 'sore_throat_detail',
      headache: 'headache_detail'
    };
    if (detailPair[slot.key]) {
      var pairKey = detailPair[slot.key];
      var pairHit = hits.filter(function (h) { return h.slot.key === pairKey; })[0];
      if (pairHit) slot = pairHit.slot;
    }
    if (slot.key === 'fever') {
      var tempHit = hits.filter(function (h) { return ['no_temp', 'chill', 'night_sweat'].indexOf(h.slot.key) >= 0; })[0];
      if (tempHit) slot = tempHit.slot;
    }

    /* 6. 重复提问 */
    var cur = this.state.slots[slot.key];
    if (cur && cur.state === 'done' && cur.asked >= 1) {
      this.tech('D07', '重复提问', '「' + slot.sub + '」已经问过并得到答案，又问了一次。');
    }

    /* 7. 特殊处理 */
    if (slot.special === 'trigger_trap') {
      out.item = 'B01';
      out.slotKey = slot.key;
      this.state.slots.cough_trigger.asked++;
      var specific = /走动|上楼|爬楼|走路|活动时|活动后|一动|说话.{0,4}(咳|疼)|躺下.{0,4}咳|站着.{0,4}咳/.test(text);
      if (specific || this.state.flags.triggerAnswered) {
        this.setSlot('cough_trigger', 'done');
        out.patient = '对，走动、上楼这种，一动就咳得厉害。';
      } else if (this.state.flags.triggerHinted) {
        this.setSlot('cough_trigger', 'partial');
        out.patient = '就是……咳得厉害嘛，我也说不太清。';
        out.system = '病人说不清。试给他具体选项：走路、上楼、说话、躺下。';
      } else {
        this.setSlot('cough_trigger', 'partial');
        this.state.flags.pendingTrigger = true;
        out.patient = '嗯——（停住）';
        out.system = '病人好像还有话没说完。';
        out.events.push({ type: 'pause' });
      }
      this.pushTranscript(text, out.patient);
      return out;
    }

    if (slot.special === 'accompany_loop') {
      out.item = 'A10';
      out.slotKey = slot.key;
      this.setSlot('accompany', 'done');
      var f = this.state.flags;
      if (!f.saidThroat) {
        out.patient = '喉咙不太舒服。';
        this.setSlot('sore_throat', 'done');
        f.saidThroat = true;
        out.system = '伴随症状一次只吐一个。再追问一次，看还有没有。';
      } else if (!f.saidHeadache) {
        out.patient = '头有点痛。';
        this.setSlot('headache', 'done');
        f.saidHeadache = true;
        out.system = '还有吗？';
      } else if (!f.saidFever) {
        out.patient = '两天前觉得身上发烫。';
        this.setSlot('fever', 'done');
        f.saidFever = true;
        out.system = '还有吗？';
      } else {
        out.patient = '没有了。';
      }
      this.pushTranscript(text, out.patient);
      return out;
    }

    if (slot.special === 'detail') {
      out.item = slot.item;
      out.slotKey = slot.key;
      // 笼统问到某个伴随症状：先说一句，标 partial，等细节追问
      if (slot.key === 'sore_throat') {
        if (!this.state.flags.saidThroat) {
          this.state.flags.saidThroat = true;
          this.setSlot('sore_throat', 'done');
          out.patient = '喉咙不太舒服。';
          out.system = '只答了一句。再问性质、时间、咽口水疼不疼。';
        } else {
          this.setSlot('sore_throat', 'done');
          out.patient = '就是不舒服，具体也说不上来。';
        }
      } else if (slot.key === 'headache') {
        if (!this.state.flags.saidHeadache) {
          this.state.flags.saidHeadache = true;
          this.setSlot('headache', 'done');
          out.patient = '头有点痛。';
          out.system = '再问部位、性质、和咳嗽有没有关系。';
        } else {
          this.setSlot('headache', 'done');
          out.patient = '就是头有点痛。';
        }
      } else if (slot.key === 'fever') {
        if (!this.state.flags.saidFever) {
          this.state.flags.saidFever = true;
          this.setSlot('fever', 'done');
          out.patient = '两天前觉得身上发烫。';
          out.system = '发热要问最高体温、寒战、出汗。';
        } else {
          this.setSlot('fever', 'done');
          out.patient = '就是觉得烫。';
        }
      }
      this.pushTranscript(text, out.patient);
      return out;
    }

    /* 8. 普通槽位 */
    this.state.slots[slot.key].asked++;
    this.setSlot(slot.key, 'done');

    // 一句自我介绍可以同时完成 A01 与 A02
    if (slot.key === 'greet_name') {
      var roleHit = hits.filter(function (h) { return h.slot.key === 'greet_role'; })[0];
      if (roleHit) this.setSlot('greet_role', 'done');
    }
    // 直接问细节（如"头痛是哪儿痛"）也视为回答了"有没有这个症状"
    var baseMap = { sore_throat_detail: 'sore_throat', headache_detail: 'headache' };
    if (baseMap[slot.key]) {
      this.setSlot(baseMap[slot.key], 'done');
      if (slot.key === 'sore_throat_detail') this.state.flags.saidThroat = true;
      if (slot.key === 'headache_detail') this.state.flags.saidHeadache = true;
    }

    out.patient = slot.reply;
    out.item = slot.item;
    out.slotKey = slot.key;
    out.preset = !!slot.preset;
    out.hearsay = !!slot.hearsay;
    out.src = slot.src || '';
    if (slot.preset) {
      out.system = '【预设】录音里没有问到这一项，回答是剧本补的合理值。';
    }
    if (slot.hearsay) {
      out.system = '这是患者转述外院医生的说法，不是你的发现。病历里只能写"患者自述…"。';
    }
    this.pushTranscript(text, out.patient);
    return out;
  };

  Engine.prototype.pushTranscript = function (s, p) {
    this.state.transcript.push({ who: 'student', text: s });
    if (p) this.state.transcript.push({ who: 'patient', text: p });
  };

  /* 复盘数据 */
  Engine.prototype.review = function () {
    var self = this;
    var rows = [];
    var order = ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A09', 'A10', 'A11', 'A12',
      'B01', 'B02', 'B03', 'B04', 'B05', 'B06'];
    order.forEach(function (k) {
      if (!self.data.items[k]) return;
      var itemSubs = self.itemSlots(k);
      if (!itemSubs.length) return; // 无独立子项（如 B06 归在 A12），不参与三态，避免误报「没问」
      var st = self.itemState(k);
      var subs = itemSubs.map(function (s) {
        return { sub: s.sub, state: self.state.slots[s.key].state, preset: !!s.preset };
      });
      rows.push({ key: k, title: self.data.items[k].title, state: st, subs: subs });
    });

    var redflags = [];
    this.data.slots.forEach(function (s) {
      if (!s.redflag) return;
      if (self.state.slots[s.key].state === 'todo') {
        redflags.push({ name: s.redflag, sub: s.sub });
      }
    });

    return { rows: rows, redflags: redflags, tech: this.state.tech.slice(), transcript: this.state.transcript.slice() };
  };

  /* 本章还剩什么（不给答案，只给方向） */
  Engine.prototype.remaining = function (chId) {
    var self = this;
    var ch = this.data.chapters.filter(function (c) { return c.id === chId; })[0];
    if (!ch) return [];
    var res = [];
    ch.items.forEach(function (k) {
      var st = self.itemState(k);
      if (st !== 'done') {
        var pending = self.itemSlots(k)
          .filter(function (s) { return self.state.slots[s.key].state !== 'done'; })
          .map(function (s) { return s.sub; });
        res.push({ key: k, title: self.data.items[k].title, state: st, pending: pending });
      }
    });
    return res;
  };

  Engine.prototype.setChapter = function (id) {
    this.state.chapter = id;
  };

  Engine.prototype.serialize = function () {
    return JSON.parse(JSON.stringify(this.state));
  };

  Engine.prototype.restore = function (obj) {
    if (!obj || !obj.slots) return false;
    var flags = obj.flags || {};
    ['pendingTrigger', 'triggerHinted', 'triggerAnswered', 'saidThroat', 'saidHeadache', 'saidFever'].forEach(function (k) {
      if (typeof flags[k] === 'undefined') flags[k] = false;
    });
    if (typeof flags.accompRound === 'undefined') flags.accompRound = 0;
    obj.flags = flags;
    if (!Array.isArray(obj.tech)) obj.tech = [];
    if (!Array.isArray(obj.transcript)) obj.transcript = [];
    if (!obj.chapter) obj.chapter = 'ch1';
    var self = this;
    this.data.slots.forEach(function (s) {
      if (!obj.slots[s.key]) obj.slots[s.key] = { state: 'todo', asked: 0 };
    });
    this.state = obj;
    return true;
  };

  global.Engine = Engine;
})(window);
