// ============ 骨架基础模板与工具函数 ============
// 坐标系基于 viewBox "0 0 200 320" 的单人站姿模板
const BASE_HUMAN = {
  head:    { x: 100, y: 28,  r: 16 },
  neck:    { x: 100, y: 46 },
  lShoulder:{ x: 76,  y: 58 },
  rShoulder:{ x: 124, y: 58 },
  lElbow:  { x: 68,  y: 98 },
  rElbow:  { x: 132, y: 98 },
  lWrist:  { x: 64,  y: 142 },
  rWrist:  { x: 136, y: 142 },
  hipC:    { x: 100, y: 175 },
  lHip:    { x: 84,  y: 178 },
  rHip:    { x: 116, y: 178 },
  lKnee:   { x: 82,  y: 240 },
  rKnee:   { x: 118, y: 240 },
  lAnkle:  { x: 80,  y: 300 },
  rAnkle:  { x: 120, y: 300 },
};

const HUMAN_BONES = [
  ['neck', 'head'],
  ['lShoulder', 'rShoulder'],
  ['neck', 'lShoulder'], ['neck', 'rShoulder'],
  ['lShoulder', 'lElbow'], ['lElbow', 'lWrist'],
  ['rShoulder', 'rElbow'], ['rElbow', 'rWrist'],
  ['neck', 'hipC'],
  ['lHip', 'rHip'],
  ['hipC', 'lHip'], ['hipC', 'rHip'],
  ['lHip', 'lKnee'], ['lKnee', 'lAnkle'],
  ['rHip', 'rKnee'], ['rKnee', 'rAnkle'],
];

function cloneBase() {
  return JSON.parse(JSON.stringify(BASE_HUMAN));
}

function human(overrides = {}, transform = {}) {
  const fig = cloneBase();
  for (const key in overrides) {
    if (fig[key]) Object.assign(fig[key], overrides[key]);
  }
  const { dx = 0, dy = 0, scale = 1, mirror = false } = transform;
  const out = {};
  for (const key in fig) {
    const j = fig[key];
    let x = mirror ? 200 - j.x : j.x;
    x = x * scale + dx;
    let y = j.y * scale + dy;
    out[key] = { x, y };
    if (j.r) out[key].r = j.r * scale;
  }
  return out;
}

// 简化四足宠物骨架（侧面视角），viewBox 0 0 200 320
function pet(overrides = {}, transform = {}) {
  const base = {
    head: { x: 150, y: 118, r: 20 },
    neckJoin: { x: 128, y: 138 },
    spineBack: { x: 62, y: 150 },
    tailTip: { x: 34, y: 118 },
    legFrontNear: { x: 122, y: 214 },
    legFrontFar: { x: 138, y: 216 },
    legBackNear: { x: 74, y: 216 },
    legBackFar: { x: 90, y: 218 },
    earTip: { x: 158, y: 92 },
  };
  for (const key in overrides) {
    if (base[key]) Object.assign(base[key], overrides[key]);
  }
  const { dx = 0, dy = 0, scale = 1, mirror = false } = transform;
  const out = {};
  for (const key in base) {
    const j = base[key];
    let x = mirror ? 200 - j.x : j.x;
    x = x * scale + dx;
    let y = j.y * scale + dy;
    out[key] = { x, y };
    if (j.r) out[key].r = j.r * scale;
  }
  return out;
}

const PET_BONES = [
  ['neckJoin', 'head'],
  ['head', 'earTip'],
  ['neckJoin', 'spineBack'],
  ['spineBack', 'tailTip'],
  ['neckJoin', 'legFrontNear'],
  ['neckJoin', 'legFrontFar'],
  ['spineBack', 'legBackNear'],
  ['spineBack', 'legBackFar'],
];

// ============ 姿势数据 ============
// scene: single / couple / friends / family / pet
// location: outdoor / indoor / cafe / beach / city / nature
// style: fresh / art / retro / cool / cute / mood
const POSES = [
  {
    id: 's1', name: '手插兜 · 松弛站姿', scene: ['single'], location: ['city', 'outdoor', 'indoor'], style: ['fresh', 'cool'],
    tips: ['双手轻插口袋，肩膀放松不要端着', '重心压在一条腿上，另一腿微屈显自然', '视线看镜头斜前方45°，别死盯镜头', '下巴微收，脖子拉长不显头大'],
    figures: [{ type: 'human', kp: human({
      lElbow:{x:70,y:100}, rElbow:{x:130,y:100}, lWrist:{x:74,y:152}, rWrist:{x:126,y:152},
      hipC:{x:104,y:176}, rKnee:{x:122,y:236}, rAnkle:{x:126,y:298},
    }) }],
  },
  {
    id: 's2', name: '叉腰站立 · 自信感', scene: ['single'], location: ['city', 'outdoor'], style: ['cool', 'fresh'],
    tips: ['手肘向外撑开，手掌自然扶住腰侧', '双脚略比肩宽，站得稳更有气场', '收腹挺胸，肩胛骨微微后收', '嘴角上扬或抿嘴都可以，表情别僵'],
    figures: [{ type: 'human', kp: human({
      lElbow:{x:54,y:112}, rElbow:{x:146,y:112}, lWrist:{x:82,y:172}, rWrist:{x:118,y:172},
    }) }],
  },
  {
    id: 's3', name: '回眸一笑', scene: ['single'], location: ['outdoor', 'city', 'nature'], style: ['art', 'mood'],
    tips: ['身体先转过去，脖子再回头，动作分两步更自然', '一只手可以轻碰发梢或衣领', '眼神看向镜头，笑容可以小一点更有故事感', '拍摄者稍微蹲低会更有电影感'],
    figures: [{ type: 'human', kp: human({
      head:{x:118,y:24}, neck:{x:112,y:46},
      lShoulder:{x:82,y:62}, rShoulder:{x:118,y:56},
      rElbow:{x:126,y:88}, rWrist:{x:120,y:66},
      hipC:{x:96,y:176},
    }) }],
  },
  {
    id: 's4', name: '街拍走路抓拍', scene: ['single'], location: ['city', 'outdoor'], style: ['fresh', 'cool'],
    tips: ['走路时自然迈开步子，别刻意小碎步', '手臂随步伐自然摆动，别僵硬贴身', '连续走几步让摄影师连拍，选最自然一张', '眼神可以看向前方，不用一直看镜头'],
    figures: [{ type: 'human', kp: human({
      lElbow:{x:56,y:92}, lWrist:{x:48,y:130}, rElbow:{x:140,y:108}, rWrist:{x:150,y:140},
      lKnee:{x:58,y:232}, lAnkle:{x:46,y:296}, rKnee:{x:132,y:226}, rAnkle:{x:148,y:288},
    }) }],
  },
  {
    id: 's5', name: '侧倚墙面', scene: ['single'], location: ['city', 'indoor'], style: ['cool', 'mood'],
    tips: ['肩膀和后背轻靠在墙上，不要整个人贴死', '前腿屈膝，脚掌抵墙，后腿承重', '双手可插兜或环抱，避免自然下垂显僵硬', '身体与墙面呈约15°角，比正靠更修饰身形'],
    figures: [{ type: 'human', kp: human({
      head:{x:106,y:30}, neck:{x:104,y:48},
      lShoulder:{x:80,y:60}, rShoulder:{x:126,y:58},
      lElbow:{x:70,y:100}, rElbow:{x:132,y:100}, lWrist:{x:76,y:150}, rWrist:{x:126,y:150},
      hipC:{x:106,y:176}, lKnee:{x:66,y:238}, lAnkle:{x:98,y:296}, rKnee:{x:118,y:240}, rAnkle:{x:120,y:300},
    }) }],
  },
  {
    id: 's6', name: '托腮而坐', scene: ['single'], location: ['cafe', 'indoor', 'outdoor'], style: ['fresh', 'mood'],
    tips: ['坐在台阶/椅子边缘，后背不要靠死', '一只手肘撑在膝盖上，手托下巴或脸颊', '另一只手自然放在腿上或扶地', '膝盖并拢或交叠，腿部线条更好看'],
    figures: [{ type: 'human', kp: human({
      lElbow:{x:70,y:150}, lWrist:{x:88,y:130}, rElbow:{x:128,y:190}, rWrist:{x:126,y:210},
      hipC:{x:100,y:220}, lHip:{x:86,y:222}, rHip:{x:114,y:222},
      lKnee:{x:70,y:210}, rKnee:{x:128,y:216}, lAnkle:{x:66,y:280}, rAnkle:{x:126,y:282},
    }) }],
  },
  {
    id: 's7', name: '跳跃瞬间', scene: ['single', 'friends'], location: ['outdoor', 'beach', 'nature'], style: ['fresh', 'cute'],
    tips: ['助跑2-3步再起跳，动作更舒展', '起跳最高点是最佳快门时机，建议连拍', '双臂向上打开，表情放开笑出来', '摄影师用连拍/运动模式，成功率更高'],
    figures: [{ type: 'human', kp: human({
      head:{x:100,y:16}, neck:{x:100,y:34},
      lShoulder:{x:74,y:44}, rShoulder:{x:126,y:44},
      lElbow:{x:56,y:20}, rElbow:{x:144,y:20}, lWrist:{x:44,y:0}, rWrist:{x:156,y:0},
      hipC:{x:100,y:150}, lHip:{x:86,y:152}, rHip:{x:114,y:152},
      lKnee:{x:70,y:190}, rKnee:{x:130,y:180}, lAnkle:{x:60,y:230}, rAnkle:{x:140,y:210},
    }) }],
  },
  {
    id: 's8', name: '俏皮蹲姿', scene: ['single'], location: ['outdoor', 'nature', 'city'], style: ['cute', 'fresh'],
    tips: ['蹲下时脚跟可以微微抬起更显轻盈', '手肘搭在膝盖上，或双手抱膝', '背部保持直立，别弓背含胸', '适合花丛、草地等低视角场景'],
    figures: [{ type: 'human', kp: human({
      lElbow:{x:66,y:220}, rElbow:{x:134,y:220}, lWrist:{x:78,y:250}, rWrist:{x:122,y:250},
      hipC:{x:100,y:246}, lHip:{x:78,y:244}, rHip:{x:122,y:244},
      lKnee:{x:66,y:248}, rKnee:{x:134,y:248}, lAnkle:{x:76,y:292}, rAnkle:{x:124,y:292},
    }) }],
  },
  {
    id: 's9', name: '背影回眸', scene: ['single'], location: ['beach', 'nature', 'outdoor'], style: ['mood', 'art'],
    tips: ['先给一张纯背影，再回头看镜头拍第二张', '走远一点，让环境和身影比例更协调', '回头时肩膀跟着转，不只是扭脖子', '这个姿势特别适合裙子/风衣有飘动感的衣服'],
    figures: [{ type: 'human', kp: human({
      head:{x:88,y:26}, neck:{x:96,y:46},
      lElbow:{x:64,y:104}, rElbow:{x:128,y:96}, lWrist:{x:58,y:150}, rWrist:{x:134,y:148},
    }) }],
  },
  {
    id: 's10', name: '仰头望天', scene: ['single'], location: ['outdoor', 'nature', 'beach'], style: ['fresh', 'mood'],
    tips: ['下巴略微上扬，露出脖子线条', '双手可以张开感受微风，或插兜显随性', '找个晴天有云或树荫洒光的地方效果更好', '闭眼或微眯眼都很自然'],
    figures: [{ type: 'human', kp: human({
      head:{x:100,y:20}, neck:{x:100,y:42},
      lElbow:{x:58,y:96}, rElbow:{x:142,y:96}, lWrist:{x:44,y:128}, rWrist:{x:156,y:128},
    }) }],
  },

  // ---------- 情侣 ----------
  {
    id: 'c1', name: '面对面 · 额头相靠', scene: ['couple'], location: ['outdoor', 'nature', 'indoor'], style: ['mood', 'fresh'],
    tips: ['两人额头轻轻相靠，视线可以对视或都闭眼', '外侧的手自然下垂或插兜，别僵硬', '内侧的手可以牵着或扶着对方腰侧', '摄影师从侧后方45°拍摄，避开正脸对镜头'],
    figures: [
      { type: 'human', kp: human({
        head:{x:118,y:30}, rElbow:{x:150,y:96}, rWrist:{x:158,y:60},
      }, { dx:-4, dy:0, scale:0.82 }) },
      { type: 'human', kp: human({
        head:{x:82,y:30}, lElbow:{x:50,y:96}, lWrist:{x:42,y:60},
      }, { dx:36, dy:0, scale:0.82, mirror:true }) },
    ],
  },
  {
    id: 'c2', name: '背靠背', scene: ['couple', 'friends'], location: ['outdoor', 'city', 'nature'], style: ['fresh', 'cool'],
    tips: ['两人后背轻轻相贴，脊背挺直', '手臂可以交叉抱胸，或自然垂放', '头可以各自侧向不同方向，别都看镜头', '拍摄者可以左右各拍一张突出不同的人'],
    figures: [
      { type: 'human', kp: human({
        head:{x:92,y:26}, lElbow:{x:58,y:104}, rElbow:{x:96,y:98}, lWrist:{x:52,y:150}, rWrist:{x:110,y:130},
      }, { dx:-6, scale:0.8 }) },
      { type: 'human', kp: human({
        head:{x:108,y:26}, lElbow:{x:104,y:98}, rElbow:{x:142,y:104}, lWrist:{x:90,y:130}, rWrist:{x:148,y:150},
      }, { dx:40, scale:0.8 }) },
    ],
  },
  {
    id: 'c3', name: '牵手向前走', scene: ['couple', 'family'], location: ['outdoor', 'city', 'nature'], style: ['fresh', 'mood'],
    tips: ['走在前面的人可以回头看后面的人', '牵手的手臂自然摆动，别僵直伸着', '两人步伐尽量同步，看起来更协调', '连拍抓拍效果最好，别摆拍太用力'],
    figures: [
      { type: 'human', kp: human({
        head:{x:104,y:24}, rElbow:{x:60,y:96}, rWrist:{x:40,y:130}, lElbow:{x:132,y:100}, lWrist:{x:150,y:120},
        lKnee:{x:64,y:230}, lAnkle:{x:56,y:294}, rKnee:{x:126,y:226}, rAnkle:{x:142,y:288},
      }, { dx:-14, scale:0.75 }) },
      { type: 'human', kp: human({
        lElbow:{x:60,y:96}, lWrist:{x:40,y:130}, rElbow:{x:132,y:100}, rWrist:{x:150,y:130},
        lKnee:{x:126,y:226}, lAnkle:{x:142,y:288}, rKnee:{x:64,y:230}, rAnkle:{x:56,y:294},
      }, { dx:34, scale:0.75 }) },
    ],
  },
  {
    id: 'c4', name: '公主抱', scene: ['couple'], location: ['outdoor', 'beach', 'indoor'], style: ['cute', 'mood'],
    tips: ['被抱的一方双腿并拢弯曲，重心贴近对方', '抱起的一方腰腹发力，双脚略分开站稳', '被抱者可以搂住对方脖子增加亲密感', '注意安全，选平坦地面，多练习几次找平衡'],
    figures: [
      { type: 'human', kp: human({
        lElbow:{x:60,y:118}, rElbow:{x:150,y:130}, lWrist:{x:120,y:140}, rWrist:{x:140,y:170},
        lKnee:{x:70,y:230}, rKnee:{x:130,y:232}, lAnkle:{x:60,y:296}, rAnkle:{x:140,y:296},
      }, { dx:0, scale:0.85 }) },
      { type: 'human', kp: human({
        head:{x:150,y:70}, neck:{x:150,y:88}, lShoulder:{x:130,y:96}, rShoulder:{x:170,y:100},
        hipC:{x:150,y:130}, lHip:{x:138,y:126}, rHip:{x:162,y:132},
        lElbow:{x:110,y:80}, lWrist:{x:135,y:60}, rElbow:{x:186,y:110}, rWrist:{x:190,y:150},
        lKnee:{x:130,y:110}, rKnee:{x:178,y:130}, lAnkle:{x:118,y:96}, rAnkle:{x:186,y:120},
      }, { dx:0, dy:0, scale:0.85 }) },
    ],
  },
  {
    id: 'c5', name: '侧脸依偎', scene: ['couple'], location: ['cafe', 'indoor', 'outdoor'], style: ['mood', 'art'],
    tips: ['两人肩并肩坐着或站着，头轻轻靠在对方肩上', '外侧手臂自然环绕对方，内侧手可交握', '靠着的一方可以闭眼，另一方看镜头', '灯光偏暖或逆光剪影都很出片'],
    figures: [
      { type: 'human', kp: human({
        head:{x:130,y:70}, neck:{x:118,y:60}, rElbow:{x:150,y:96}, rWrist:{x:160,y:60},
      }, { dx:-10, scale:0.82 }) },
      { type: 'human', kp: human({
        lElbow:{x:60,y:96}, lWrist:{x:50,y:150}, rElbow:{x:96,y:100}, rWrist:{x:104,y:160},
      }, { dx:38, scale:0.82 }) },
    ],
  },

  // ---------- 闺蜜/朋友 ----------
  {
    id: 'f1', name: '并肩搭肩', scene: ['friends'], location: ['outdoor', 'city', 'nature'], style: ['fresh', 'cute'],
    tips: ['手臂搭在彼此肩上或腰上，靠近一点更亲密', '三人以上可以中间的人略靠前形成层次', '统一朝一个方向看或都看镜头都可以', '喊口令一起笑，表情更自然同步'],
    figures: [
      { type: 'human', kp: human({ rElbow:{x:130,y:90}, rWrist:{x:150,y:70} }, { dx:-22, scale:0.72 }) },
      { type: 'human', kp: human({ lElbow:{x:70,y:90}, lWrist:{x:50,y:70}, rElbow:{x:130,y:90}, rWrist:{x:150,y:70} }, { dx:14, scale:0.72 }) },
      { type: 'human', kp: human({ lElbow:{x:70,y:90}, lWrist:{x:50,y:70} }, { dx:50, scale:0.72 }) },
    ],
  },
  {
    id: 'f2', name: '手拉手齐跳', scene: ['friends'], location: ['outdoor', 'beach', 'nature'], style: ['cute', 'fresh'],
    tips: ['两人牵手一起数321同时起跳', '跳跃时空出的手可以自然打开', '选连拍模式，从多张里选最整齐的一张', '落地时膝盖微屈缓冲，注意安全'],
    figures: [
      { type: 'human', kp: human({
        head:{x:100,y:14}, lElbow:{x:56,y:16}, lWrist:{x:44,y:-4}, rElbow:{x:150,y:60}, rWrist:{x:160,y:20},
        hipC:{x:100,y:150}, lKnee:{x:70,y:186}, rKnee:{x:126,y:186}, lAnkle:{x:60,y:224}, rAnkle:{x:138,y:222},
      }, { dx:-16, scale:0.75 }) },
      { type: 'human', kp: human({
        head:{x:100,y:14}, rElbow:{x:144,y:16}, rWrist:{x:156,y:-4}, lElbow:{x:50,y:60}, lWrist:{x:40,y:20},
        hipC:{x:100,y:150}, rKnee:{x:130,y:186}, lKnee:{x:74,y:186}, rAnkle:{x:140,y:222}, lAnkle:{x:62,y:224},
      }, { dx:34, scale:0.75 }) },
    ],
  },
  {
    id: 'f3', name: '围圈欢笑', scene: ['friends', 'family'], location: ['outdoor', 'indoor', 'nature'], style: ['fresh', 'cute'],
    tips: ['三四人头靠头围成一圈，从上往下俯拍', '每个人表情不同（笑/夸张/搞怪）更有趣', '手可以在圈中间比心或碰拳', '手机横拍，尽量让所有人脸都清晰入镜'],
    figures: [
      { type: 'human', kp: human({ head:{x:140,y:10}, hipC:{x:120,y:60} }, { dx:-30, dy:0, scale:0.5 }) },
      { type: 'human', kp: human({ head:{x:60,y:10}, hipC:{x:80,y:60} }, { dx:6, dy:0, scale:0.5, mirror:true }) },
      { type: 'human', kp: human({ head:{x:140,y:10}, hipC:{x:120,y:60} }, { dx:50, dy:26, scale:0.5 }) },
    ],
  },

  // ---------- 家庭 ----------
  {
    id: 'fa1', name: '抱娃亲昵', scene: ['family'], location: ['outdoor', 'indoor', 'nature'], style: ['fresh', 'mood'],
    tips: ['大人稳稳抱住孩子，手臂托住背和腿', '孩子可以看镜头，大人看孩子（视线交错更温情）', '找孩子情绪好的时候抓拍，别硬摆姿势', '可以加一个亲吻脸颊的瞬间动作'],
    figures: [
      { type: 'human', kp: human({
        lElbow:{x:64,y:120}, rElbow:{x:140,y:130}, lWrist:{x:110,y:150}, rWrist:{x:130,y:160},
      }, { dx:0, scale:0.9 }) },
      { type: 'human', kp: human({
        head:{x:112,y:110,r:14}, neck:{x:112,y:126}, lShoulder:{x:98,y:132}, rShoulder:{x:126,y:132},
        hipC:{x:112,y:158}, lHip:{x:102,y:158}, rHip:{x:122,y:158},
        lElbow:{x:88,y:150}, rElbow:{x:136,y:150}, lWrist:{x:96,y:130}, rWrist:{x:128,y:128},
        lKnee:{x:100,y:170}, rKnee:{x:124,y:170}, lAnkle:{x:98,y:190}, rAnkle:{x:126,y:190},
      }, { dx:0, dy:0, scale:0.55 }) },
    ],
  },
  {
    id: 'fa2', name: '全家牵手散步', scene: ['family'], location: ['outdoor', 'nature', 'city'], style: ['fresh', 'mood'],
    tips: ['孩子走在中间，两边大人牵着手', '可以数123一起把孩子荡起来', '自然行走抓拍比摆拍更生动', '选逆光或黄昏时段，剪影效果更温馨'],
    figures: [
      { type: 'human', kp: human({ rElbow:{x:150,y:110}, rWrist:{x:160,y:150} }, { dx:-30, scale:0.7 }) },
      { type: 'human', kp: human({
        head:{x:100,y:60,r:12}, neck:{x:100,y:74}, lShoulder:{x:88,y:80}, rShoulder:{x:112,y:80},
        hipC:{x:100,y:110}, lHip:{x:90,y:110}, rHip:{x:110,y:110},
        lElbow:{x:74,y:92}, rElbow:{x:126,y:92}, lWrist:{x:66,y:70}, rWrist:{x:134,y:70},
        lKnee:{x:90,y:130}, rKnee:{x:110,y:130}, lAnkle:{x:86,y:150}, rAnkle:{x:114,y:150},
      }, { dx:24, dy:120, scale:0.62 }) },
      { type: 'human', kp: human({ lElbow:{x:50,y:110}, lWrist:{x:40,y:150} }, { dx:58, scale:0.7 }) },
    ],
  },

  // ---------- 宠物 ----------
  {
    id: 'p1', name: '宠物趴姿特写', scene: ['pet'], location: ['outdoor', 'indoor', 'nature'], style: ['cute', 'fresh'],
    tips: ['蹲低到和宠物平视的高度拍摄', '用零食或声音吸引它看向镜头方向', '趴着的姿势最自然，别强迫摆造型', '对焦对准眼睛，背景尽量简洁干净'],
    figures: [{ type: 'pet', kp: pet({}) }],
  },
  {
    id: 'p2', name: '人宠互动', scene: ['pet', 'single'], location: ['outdoor', 'nature', 'indoor'], style: ['fresh', 'cute'],
    tips: ['蹲下或坐下与宠物平视高度互动', '手可以轻抚它的头或背，眼神看向宠物', '让宠物感兴趣的东西在镜头方向，引导它看镜头', '多拍几张抓互动瞬间，别等它摆好再拍'],
    figures: [
      { type: 'human', kp: human({
        hipC:{x:100,y:220}, lHip:{x:86,y:220}, rHip:{x:114,y:220},
        lKnee:{x:70,y:216}, rKnee:{x:128,y:222}, lAnkle:{x:64,y:280}, rAnkle:{x:126,y:284},
        lElbow:{x:64,y:200}, lWrist:{x:60,y:230}, rElbow:{x:130,y:190}, rWrist:{x:150,y:210},
      }, { dx:-30, scale:0.75 }) },
      { type: 'pet', kp: pet({}, { dx:20, dy:120, scale:0.5 }) },
    ],
  },
];

const FILTERS = {
  scene: [
    { key: 'single', label: '单人' },
    { key: 'couple', label: '情侣' },
    { key: 'friends', label: '闺蜜/朋友' },
    { key: 'family', label: '家庭' },
    { key: 'pet', label: '宠物' },
  ],
  location: [
    { key: 'outdoor', label: '户外' },
    { key: 'indoor', label: '室内' },
    { key: 'cafe', label: '咖啡馆' },
    { key: 'beach', label: '海边' },
    { key: 'city', label: '城市街拍' },
    { key: 'nature', label: '山野草地' },
  ],
  style: [
    { key: 'fresh', label: '清新' },
    { key: 'art', label: '文艺' },
    { key: 'retro', label: '复古' },
    { key: 'cool', label: '酷飒' },
    { key: 'cute', label: '可爱' },
    { key: 'mood', label: '氛围感' },
  ],
};
