/* ============================================================
 * 病例01 · 学习版（第 1~3 章）数据
 * 来源：workspace/study-consult/问诊条目表-病例01-v1.md
 *       workspace/study-consult/剧本-病例01-学习版-第1-3章.md
 * 约定：id 不改；标 preset 的内容必须显示【预设】；
 *       src 为空表示"非库内验证"。
 * ============================================================ */

window.CASE01 = {
  meta: {
    id: 'case01',
    title: '病例01 · 急性咳嗽',
    edition: '学习版 · 第 1~3 章',
    condition: '线上问诊 · 不可查体 · 不可开检查',
    notice: '第 4 章以后（既往史 → 结束语）尚未开放；现在问到既往史，病人只会给一句不完整回答。'
  },

  patient: {
    name: '吴先生',
    brief: '男 · 银行职员 · 青石巷 12 号',
    persona: '配合但不主动，话不多，习惯说"好像""我觉得"；问到说不清的地方会答"说不太清楚"，要给他具体选项才答得出',
    opening: '（吴先生坐在对面，等你先开口）'
  },

  /* ---------- 条目定义（第 1~3 章涉及的部分） ---------- */
  items: {
    A01: { g: 'A', title: '自我介绍（姓名）', required: true,
      why: '让病人知道是谁在问、能不能信任。',
      std: '您好，我是本院见习医师××，今天由我来了解您的情况。' },
    A02: { g: 'A', title: '说明身份与任务', required: true,
      why: '不说清角色与边界，病人后面可能不愿多说。',
      std: '我是在学习阶段，需要把您这次的情况了解清楚，大概十几分钟。' },
    A03: { g: 'A', title: '确认患者身份（姓、年龄）', required: true,
      why: '年龄是初步诊断的第一把筛子。',
      std: '请问您贵姓？今年多大？' },
    A04: { g: 'A', title: '开放提问取主诉', required: true,
      why: '开放提问只用在这里，让病人自己说。',
      std: '您今天来，主要是哪里不舒服？' },
    A05: { g: 'A', title: '提炼并复述主诉', required: true,
      why: '主诉＝症状＋时间，≤21 字；不复述等于没提炼。',
      std: '所以是咳嗽 5 天，对吗？' },
    A06: { g: 'A', title: '现病史① 病因与诱因', required: true,
      why: '受凉、接触感冒的人、换环境，往往一击命中。',
      std: '这次咳嗽前有没有受凉、接触感冒的人、换环境？' },
    A07: { g: 'A', title: '现病史② 起病情况与时间', required: true,
      why: '急缓决定鉴别方向。',
      std: '5 天前是怎么开始的？突然的还是慢慢加重？' },
    A09: { g: 'A', title: '现病史④ 发展与演变', required: true,
      why: '判断加重/缓解，是"是否需住院"的依据。',
      std: '这 5 天是越来越重，还是好一些了？' },
    A10: { g: 'A', title: '现病史⑤ 伴随症状＋阴性症状', required: true,
      why: '老师扣分最重处：病人不会主动说全，必须主动排查。',
      std: '有没有胸痛、气短、咯血、夜里咳醒、盗汗？' },
    A11: { g: 'A', title: '现病史⑥ 诊治经过', required: true,
      why: '治疗反应是诊断线索。',
      std: '去医院做了什么？医生怎么说？用了什么药、怎么用、有没有效？' },
    A12: { g: 'A', title: '现病史⑦ 一般情况', required: true,
      why: '消瘦＋大便改变→警惕肿瘤；一次一问，不要连珠炮。',
      std: '吃饭、睡觉、大小便、体重有没有变化？（逐项问）' },

    B01: { g: 'B', title: '咳嗽（主诉症状）', required: true,
      why: '六要素＋频度＋演变，只挖这一个症状。', std: '见各子项' },
    B02: { g: 'B', title: '咳痰', required: true,
      why: '痰的性质、量、颜色、气味、是否带血。', std: '见各子项' },
    B03: { g: 'B', title: '发热', required: true,
      why: '最高体温是发热问诊的起点；寒战是老师第 16 条扣分项。', std: '见各子项' },
    B04: { g: 'B', title: '咽痛（非库内验证）', required: true,
      why: '库内无专页，依据本例录音＋通行问诊规范。', std: '见各子项' },
    B05: { g: 'B', title: '头痛（非库内验证）', required: true,
      why: '库内无专页，依据本例录音＋通行问诊规范。', std: '见各子项' },
    B06: { g: 'B', title: '食欲减退（一般情况）', required: false,
      why: '本例重要阳性：减少约 1/3。', std: '见各子项' }
  },

  /* ---------- 章节 ---------- */
  chapters: [
    {
      id: 'ch1', no: 1, title: '开场与主诉',
      goal: '开场不是寒暄：说清"我是谁、我为什么问"；主诉是提炼，不是复述。',
      items: ['A01', 'A02', 'A03', 'A04', 'A05'],
      hint: '先自报姓名与身份，再问姓和年龄，然后用一句开放提问让病人自己说，最后把"症状＋时间"复述回去确认。',
      demo: [
        ['s', '吴先生您好，我是本院见习医师，姓李。今天由我来了解您这次不舒服的情况，主要是为了把病史记清楚、帮您判断下一步怎么办，大概需要十几分钟，可以吗？'],
        ['s', '先确认一下，您贵姓？今年多大？'],
        ['p', '姓吴，三十多。'],
        ['s', '您今天来，主要是哪里不舒服？'],
        ['p', '主要是咳嗽。'],
        ['s', '所以是咳嗽 5 天了，对吗？']
      ]
    },
    {
      id: 'ch2', no: 2, title: '现病史六要素',
      goal: '把一个症状挖到底：起病时间 → 起病方式 → 性质 → 频度 → 程度 → 诱因 → 缓解 → 演变。这一章只挖咳嗽。',
      items: ['A06', 'A07', 'B01', 'B02'],
      hint: '顺着咳嗽往下问，不要跳到别的症状。问"什么情况下咳得厉害"时，病人会停顿——等他说完。',
      demo: [
        ['s', '5 天前是怎么开始的？突然的还是慢慢来的？'],
        ['p', '突然的，上班的时候就开始咳。'],
        ['s', '是一直咳，还是一阵一阵？'],
        ['p', '一直咳。'],
        ['s', '有痰吗？'],
        ['p', '一开始干咳，两天以后就有痰了。'],
        ['s', '痰什么样？'],
        ['p', '白的，泡沫那种。'],
        ['s', '什么情况下咳得厉害？'],
        ['p', '嗯……（停住）'],
        ['s', '您慢慢说，不着急。'],
        ['p', '嗯……（想了一下）说不太清楚，就是咳起来一阵一阵的。'],
        ['s', '那走路、上楼的时候，会不会更厉害？'],
        ['p', '对，走动、上楼这种，一动就咳得厉害。'],
        ['s', '什么情况下好一点？'],
        ['p', '坐着不动好点；把痰咳出来也舒服些。'],
        ['s', '这 5 天是越来越重还是好些了？'],
        ['p', '越来越厉害。']
      ]
    },
    {
      id: 'ch3', no: 3, title: '演变、伴随与一般情况',
      goal: '主动排查伴随症状，不等病人自己说；阴性症状必须点名问；一般情况一次一问。',
      items: ['A09', 'A10', 'A11', 'A12', 'B03', 'B04', 'B05'],
      hint: '伴随症状要连着追问 3~4 轮（"还有呢？"），一次只拿到一个。阴性症状（咯血、气短、胸痛、寒战、盗汗）要自己点名问。',
      demo: [
        ['s', '这几天有没有新出现别的不舒服？'],
        ['p', '喉咙不太舒服。'],
        ['s', '从哪天开始的？是疼还是干、痒？咽口水疼不疼？'],
        ['p', '三天前吧，就是不舒服，咽东西有点疼。'],
        ['s', '还有呢？'],
        ['p', '头有点痛。'],
        ['s', '什么时候开始的？哪儿痛？是不是咳得厉害的时候更痛？'],
        ['p', '两天前，就是整个头胀胀的，咳得凶的时候更明显。'],
        ['s', '还有吗？'],
        ['p', '两天前觉得身上发烫。'],
        ['s', '量过体温吗？多少度？'],
        ['p', '没量过。'],
        ['s', '那有没有发冷、打哆嗦？'],
        ['p', '没有。'],
        ['s', '有没有痰里带血？'],
        ['p', '没有。'],
        ['s', '有没有觉得喘不上气、胸口痛？'],
        ['p', '没有。'],
        ['s', '晚上睡觉会不会出一身汗？'],
        ['p', '不会。'],
        ['s', '这 5 天吃饭怎么样？'],
        ['p', '吃得少，大概少三分之一。'],
        ['s', '睡眠呢？'],
        ['p', '睡觉还行，夜里咳醒过。'],
        ['s', '大小便正常吗？'],
        ['p', '正常。'],
        ['s', '体重有变化吗？'],
        ['p', '没变。']
      ]
    }
  ],

  /* ---------- 可问到的信息点（槽位） ----------
   * item     归属条目
   * sub      子项名（界面显示）
   * probe    触发正则（按特异性排序，见 engine 的排序策略）
   * reply    病人回答
   * preset   录音未采集、剧本补的合理值
   * topic    连续提问判定用；同一 topic 不算连问
   * tree     线索树：'open' 明节点 / 'hidden' 暗节点 / null 不显示
   * optional N/A 或可问可不问，不计漏项
   */
  slots: [
    /* ----- 第 1 章 ----- */
    { key: 'greet_name', item: 'A01', sub: '自我介绍（姓名）', ch: 'ch1', tree: null,
      probe: [/我姓|我叫|我是.{0,10}(医师|医生|学生|见习|实习)/],
      reply: '哎，你好。', once: true, topic: 'flow' },

    { key: 'greet_role', item: 'A02', sub: '说明身份与任务', ch: 'ch1', tree: null,
      probe: [/见习|实习|本院|学生.{0,10}(医师|医生)|今天.{0,8}(了解|问一下).{0,10}(情况|病情)|了解.{0,6}(这次|您)的?情况/],
      reply: '哦，好，你问吧。', once: true, topic: 'flow' },

    { key: 'pt_name', item: 'A03', sub: '患者姓氏', ch: 'ch1', tree: null,
      probe: [/贵姓|怎么称呼|您姓|叫什么/],
      reply: '姓吴。', once: true, topic: 'identity' },

    { key: 'pt_age', item: 'A03', sub: '患者年龄', ch: 'ch1', tree: null,
      probe: [/多大|几岁|多少岁|年龄|岁数|高龄/],
      reply: '三十多吧。', once: true, topic: 'identity' },

    { key: 'pt_addr', item: null, sub: '住址（一般项目）', ch: 'ch1', tree: null, optional: true,
      probe: [/住哪|家住|地址|哪个区/],
      reply: '青石巷 12 号。', once: true, topic: 'identity' },

    { key: 'pt_job', item: null, sub: '职业（一般项目）', ch: 'ch1', tree: null, optional: true,
      probe: [/在哪工作|做什么工作|职业是什么/],
      reply: '银行。', once: true, topic: 'identity' },

    { key: 'chief_open', item: 'A04', sub: '开放提问取主诉', ch: 'ch1', tree: null,
      probe: [/哪儿不舒服|哪里不舒服|哪里难受|哪不舒服|什么不舒服|怎么回事|怎么了/],
      reply: '主要是咳嗽。', once: true, topic: 'chief' },

    { key: 'chief_repeat', item: 'A05', sub: '复述主诉', ch: 'ch1', tree: null,
      probe: [/咳嗽.{0,4}(五天|5\s*天)|(五天|5\s*天).{0,4}咳嗽|所以是|是咳嗽吗/],
      reply: '对，五天。', once: true, topic: 'chief' },

    /* ----- 第 2 章：咳嗽六要素 ----- */
    { key: 'cough_onset', item: 'B01', sub: '① 起病时间', ch: 'ch2', tree: 'open',
      probe: [/什么时候(开始|咳)|几天前|五天前|多久了|啥时候开始|咳了多久|多长时间了/],
      reply: '五天前开始的。', topic: 'cough' },

    { key: 'cough_mode', item: 'A07', sub: '② 起病方式', ch: 'ch2', tree: 'open',
      probe: [/突然|慢慢|怎么开始的|起病方式/],
      reply: '突然的，上班的时候就开始咳。', topic: 'cough' },

    { key: 'cough_char', item: 'B01', sub: '③ 性质（干咳/有痰）', ch: 'ch2', tree: 'open', strong: true,
      probe: [/干咳|有痰吗|有没有痰|有痰没|咳嗽有痰|干咳还是|痰(有没有|有吗)|咳嗽.{0,8}(怎么样|什么样|啥样)/],
      reply: '一开始干咳，两天以后就有痰了。', topic: 'cough' },

    { key: 'sputum_nature', item: 'B02', sub: '痰的性质与颜色', ch: 'ch2', tree: 'open',
      probe: [/痰.{0,8}(什么样|什么样子|怎么样的|怎么样|啥样|什么颜色|颜色|性状|稀|稠|黏|泡沫|白|黄|绿)|什么样的痰/],
      reply: '白的，泡沫那种。', topic: 'sputum' },

    { key: 'sputum_amount', item: 'B02', sub: '痰量', ch: 'ch2', tree: 'hidden', preset: true,
      probe: [/痰.{0,4}(多少|多不多|几口|量大)/],
      reply: '不多，几口吧。', topic: 'sputum' },

    { key: 'sputum_smell', item: 'B02', sub: '痰的气味', ch: 'ch2', tree: 'hidden', preset: true,
      probe: [/痰.{0,4}(气味|味道|臭|怪味)/],
      reply: '没觉得有什么味。', topic: 'sputum' },

    { key: 'cough_freq', item: 'B01', sub: '⑦ 频度（持续/阵发）', ch: 'ch2', tree: 'open',
      probe: [/一直咳|一阵一阵|持续|频度|连着咳/],
      reply: '一直咳，没停过那种。', topic: 'cough' },

    { key: 'cough_degree', item: 'B01', sub: '④ 程度', ch: 'ch2', tree: 'open', preset: true,
      probe: [/影响.{0,8}(上班|工作|睡觉|生活)|耽误|严重吗|厉害吗|程度/],
      reply: '上班不太能专心，晚上也咳醒过。', topic: 'cough' },

    { key: 'cough_trigger', item: 'B01', sub: '⑤ 诱因/加重', ch: 'ch2', tree: 'open',
      probe: [/什么情况.{0,8}(厉害|重|咳)|什么时候.{0,8}(厉害|重)|诱因|加重因素|怎么会咳|走动|上楼|爬楼|走路|活动时|活动后|一动|说话.{0,4}咳|躺下.{0,4}咳/],
      reply: '', special: 'trigger_trap', topic: 'cough' },

    { key: 'cough_relief', item: 'B01', sub: '⑥ 缓解方式', ch: 'ch2', tree: 'open',
      probe: [/什么情况.{0,8}(好|轻|缓解)|怎么(能|会)好|缓解方式|舒服些/],
      reply: '坐着不动好点；把痰咳出来也舒服些。', topic: 'cough' },

    { key: 'cough_course', item: 'A09', sub: '⑧ 演变（加重/缓解）', ch: 'ch2', tree: 'open',
      probe: [/比刚开始|越来越|好些了吗|(轻|重)了|进展|演变|有没有好转/],
      reply: '越来越厉害。', topic: 'cough' },

    { key: 'cough_site', item: 'B01', sub: '② 部位（本例 N/A）', ch: 'ch2', tree: 'open', optional: true,
      probe: [/哪儿.{0,4}(咳|疼|痛)|哪个位置|部位|哪里咳/],
      reply: '就是嗓子这儿，胸口中间也有点。', topic: 'cough' },

    { key: 'cause', item: 'A06', sub: '① 病因与诱因', ch: 'ch2', tree: 'open', preset: true,
      probe: [/受凉|着凉|感冒的人|接触过|换环境|吹空调|身边有人感冒|传染/],
      reply: '没觉得受凉。办公室有同事感冒，但我不确定是不是被传的。', topic: 'cause' },

    /* ----- 第 3 章：伴随、阴性、诊治、一般情况 ----- */
    { key: 'accompany', item: 'A10', sub: '伴随症状（连续追问）', ch: 'ch3', tree: 'hidden',
      probe: [/别的不舒服|还有(什么|别的|哪里|哪|呢|吗)|其他症状|伴随|有没有别|还有没有/],
      reply: '', special: 'accompany_loop', topic: 'accompany' },

    { key: 'sore_throat', item: 'B04', sub: '咽痛', ch: 'ch3', tree: 'hidden',
      probe: [/喉咙|嗓子|咽痛|咽部|吞口水/],
      reply: '', special: 'detail', topic: 'throat' },

    { key: 'sore_throat_detail', item: 'B04', sub: '咽痛性质与程度', ch: 'ch3', tree: null,
      probe: [/咽口水|吞咽.{0,4}疼|是疼还是|疼不疼|干还是|痒不痒|干痒|(嗓子|喉咙|咽部|咽).{0,4}痒|声音.{0,4}(哑|变)/],
      reply: '三天前开始的，就是不舒服，咽东西有点疼。', topic: 'throat' },

    { key: 'headache', item: 'B05', sub: '头痛', ch: 'ch3', tree: 'hidden',
      probe: [/头痛|头疼/],
      reply: '', special: 'detail', topic: 'headache' },

    { key: 'headache_detail', item: 'B05', sub: '头痛部位/性质/与咳嗽关系', ch: 'ch3', tree: null,
      probe: [/哪儿痛|哪里痛|怎么痛|胀痛|跳痛|什么时候.{0,4}痛|咳.{0,4}更痛|箍/],
      reply: '两天前，整个头胀胀的，咳得凶的时候更明显。', topic: 'headache' },

    { key: 'fever', item: 'B03', sub: '发热', ch: 'ch3', tree: 'hidden',
      probe: [/发烧|发热|身上烫|体温高|烧不烧/],
      reply: '', special: 'detail', topic: 'fever' },

    { key: 'no_temp', item: 'B03', sub: '最高体温（本例问不到数字）', ch: 'ch3', tree: null,
      probe: [/多少度|量过|测过|体温计|几度/],
      reply: '没量过，就是自己觉得烫。', topic: 'fever', redflag: '最高体温' },

    { key: 'chill', item: 'B03', sub: '寒战', ch: 'ch3', tree: 'hidden', preset: true,
      probe: [/发冷|打颤|哆嗦|寒战|打冷战/],
      reply: '没有。', topic: 'screen', redflag: null },
    { key: 'night_sweat', item: 'B03', sub: '盗汗', ch: 'ch3', tree: 'hidden', preset: true, strong: true,
      probe: [/盗汗|夜里.{0,6}汗|出汗|一身汗|汗湿|衣服.{0,4}湿/],
      reply: '不会。', topic: 'screen' },
    { key: 'hemoptysis', item: 'A10', sub: '咯血（红旗）', ch: 'ch3', tree: 'hidden', preset: true,
      probe: [/咯血|咳血|痰里.{0,3}血|带血/],
      reply: '没有。', topic: 'screen', redflag: '咯血' },
    { key: 'dyspnea', item: 'A10', sub: '气短/呼吸困难（红旗）', ch: 'ch3', tree: 'hidden', preset: true,
      probe: [/喘|气短|憋气|呼吸困难|上不来气|胸闷气急/],
      reply: '没有。', topic: 'screen', redflag: '气短/呼吸困难' },
    { key: 'chest_pain', item: 'A10', sub: '胸痛', ch: 'ch3', tree: 'hidden', preset: true,
      probe: [/胸痛|胸口疼|胸口痛|胸骨后/],
      reply: '没有。', topic: 'screen' },

    { key: 'visit_exam', item: 'A11', sub: '就诊与检查', ch: 'ch3', tree: 'hidden',
      probe: [/去医院|做了什么检查|医生.{0,6}(看|检查)|看了什么|检查过/],
      reply: '就看了一下喉咙，听了听心脏。', topic: 'visit' },
    { key: 'visit_dx', item: 'A11', sub: '外院诊断（转述）', ch: 'ch3', tree: null,
      probe: [/医生怎么说|诊断|说什么了|怎么讲的/],
      reply: '说咽喉部有点红肿。', topic: 'visit', hearsay: true },
    { key: 'treat_drug', item: 'A11', sub: '用药名称', ch: 'ch3', tree: null,
      probe: [/打了什么|用什么药|什么药|青霉素|开了什么药/],
      reply: '打了青霉素。', topic: 'visit' },
    { key: 'treat_route', item: 'A11', sub: '用法与疗程', ch: 'ch3', tree: null,
      probe: [/怎么打|打多久|一天几次|输液还是|打了几次/],
      reply: '输液，一天两次，打了两天。', topic: 'visit' },
    { key: 'treat_effect', item: 'A11', sub: '治疗反应', ch: 'ch3', tree: 'hidden', preset: true,
      probe: [/有效|管用|好点没|有没有用|见效/],
      reply: '好像打完第二天咳得没那么凶了。', topic: 'visit' },
    { key: 'self_med', item: 'A11', sub: '自行用药', ch: 'ch3', tree: 'hidden',
      probe: [/自己.{0,4}药|买.{0,4}药|药店|感冒清|吃过什么药/],
      reply: '买了感冒清，从第一天吃到现在，五天了。', topic: 'visit' },

    { key: 'appetite', item: 'A12', sub: '食欲', ch: 'ch3', tree: 'hidden',
      probe: [/食欲|吃饭|胃口|饭量/],
      reply: '吃得少，大概少三分之一。', topic: 'appetite' },
    { key: 'sleep', item: 'A12', sub: '睡眠', ch: 'ch3', tree: 'hidden',
      probe: [/睡|失眠|咳醒/],
      reply: '睡觉还行，就是夜里咳醒过。', topic: 'sleep' },
    { key: 'bowel', item: 'A12', sub: '大小便', ch: 'ch3', tree: 'hidden',
      probe: [/大小便|大便|小便|排便|拉肚子|便秘/],
      reply: '大小便正常。', topic: 'bowel' },
    { key: 'weight', item: 'A12', sub: '体重', ch: 'ch3', tree: 'hidden',
      probe: [/体重|瘦了|胖了|掉秤/],
      reply: '体重没变。', topic: 'weight' }
  ],

  /* ---------- 越界处理（第 1~3 章不开放） ---------- */
  outOfScope: [
    { probe: [/既往|过去.{0,6}(身体|病|健康状况)|以前.{0,4}(身体|病|健康)|以前得过|手术|过敏|输血|肝炎|结核史|打过疫苗/],
      reply: '以前身体还行。',
      notice: '既往史属于第 4 章，尚未开放。本次练习只到现病史。' },
    { probe: [/抽烟|吸烟|烟龄|喝酒|饮酒/],
      reply: '抽，抽了二十来年。',
      notice: '吸烟的完整量化（年包数）在第 4 章个人史，尚未开放。' },
    { probe: [/我这是什么病|是什么病|是不是肺炎|严重吗|要不要住院/],
      reply: '我哪知道，你们医生才懂。',
      notice: '病人不会给诊断。诊断与处置放在训练阶段，由你自己下结论。' },
    { probe: [/听诊|叩诊|查体|听一下|量血压|看一下喉咙|触诊/],
      reply: '……',
      notice: '本工具是线上问诊，不可查体。请改为问可获得的等价信息（如活动耐量、夜间能否平躺、咳痰性质）。' }
  ],

  /* ---------- 兜底 ---------- */
  fallbacks: {
    greeting: { probe: [/^(您好|你好|hi|hello)/i], reply: '哎，你好。' },
    unknown: '……（病人看着你，没太明白你想问什么）',
    statement: '嗯。'
  }
};
