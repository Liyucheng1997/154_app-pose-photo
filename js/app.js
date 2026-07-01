// ============ SVG 渲染 ============
const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
}

function renderFiguresIntoSvg(svg, figures) {
  svg.innerHTML = '';
  figures.forEach(fig => {
    if (fig.type === 'human') {
      const kp = fig.kp;
      HUMAN_BONES.forEach(([a, b]) => {
        if (!kp[a] || !kp[b]) return;
        svg.appendChild(svgEl('line', {
          class: 'bone', x1: kp[a].x, y1: kp[a].y, x2: kp[b].x, y2: kp[b].y,
        }));
      });
      if (kp.head) {
        svg.appendChild(svgEl('circle', {
          class: 'head-circle', cx: kp.head.x, cy: kp.head.y, r: kp.head.r,
        }));
      }
      ['lWrist','rWrist','lAnkle','rAnkle'].forEach(k => {
        if (kp[k]) svg.appendChild(svgEl('circle', { class: 'joint', cx: kp[k].x, cy: kp[k].y, r: 3.5 }));
      });
    } else if (fig.type === 'pet') {
      const kp = fig.kp;
      PET_BONES.forEach(([a, b]) => {
        if (!kp[a] || !kp[b]) return;
        svg.appendChild(svgEl('line', {
          class: 'pet-bone', x1: kp[a].x, y1: kp[a].y, x2: kp[b].x, y2: kp[b].y,
        }));
      });
      if (kp.head) {
        svg.appendChild(svgEl('circle', {
          class: 'pet-head', cx: kp.head.x, cy: kp.head.y, r: kp.head.r,
        }));
      }
    }
  });
}

function makeSkeletonSvg(pose, viewBox = '0 0 200 320') {
  const svg = svgEl('svg', { viewBox, xmlns: SVG_NS });
  renderFiguresIntoSvg(svg, pose.figures);
  return svg;
}

// ============ 状态 ============
const state = {
  filters: { scene: new Set(), location: new Set(), style: new Set() },
  filtered: POSES.slice(),
  currentPose: null,
  cameraStream: null,
  facingMode: 'environment',
  mirrored: false,
};

// ============ 筛选栏 ============
function buildFilterChips() {
  Object.keys(FILTERS).forEach(group => {
    const row = document.getElementById('filter-' + group);
    FILTERS[group].forEach(opt => {
      const chip = document.createElement('div');
      chip.className = 'chip';
      chip.textContent = opt.label;
      chip.dataset.key = opt.key;
      chip.addEventListener('click', () => {
        const set = state.filters[group];
        if (set.has(opt.key)) set.delete(opt.key); else set.add(opt.key);
        chip.classList.toggle('active');
        applyFilters();
      });
      row.appendChild(chip);
    });
  });
}

function applyFilters() {
  const { scene, location, style } = state.filters;
  state.filtered = POSES.filter(p => {
    const okScene = scene.size === 0 || p.scene.some(s => scene.has(s));
    const okLoc = location.size === 0 || p.location.some(s => location.has(s));
    const okStyle = style.size === 0 || p.style.some(s => style.has(s));
    return okScene && okLoc && okStyle;
  });
  renderGallery();
}

// ============ 姿势卡片库 ============
const sceneLabel = key => FILTERS.scene.find(o => o.key === key)?.label || key;

function renderGallery() {
  const gallery = document.getElementById('gallery');
  gallery.innerHTML = '';
  document.getElementById('pose-count').textContent = state.filtered.length;

  if (state.filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = '没有符合条件的姿势，换个筛选试试～';
    gallery.appendChild(empty);
    return;
  }

  state.filtered.forEach(pose => {
    const card = document.createElement('div');
    card.className = 'pose-card';
    card.appendChild(makeSkeletonSvg(pose));
    const name = document.createElement('div');
    name.className = 'pose-name';
    name.textContent = pose.name;
    const tags = document.createElement('div');
    tags.className = 'pose-tags';
    tags.textContent = pose.scene.map(sceneLabel).join(' · ');
    card.appendChild(name);
    card.appendChild(tags);
    card.addEventListener('click', () => openDetail(pose));
    gallery.appendChild(card);
  });
}

// ============ 详情弹层 ============
function openDetail(pose) {
  state.currentPose = pose;
  const skeletonWrap = document.getElementById('detail-skeleton');
  skeletonWrap.innerHTML = '';
  skeletonWrap.appendChild(makeSkeletonSvg(pose));
  document.getElementById('detail-name').textContent = pose.name;
  const tipsList = document.getElementById('detail-tips');
  tipsList.innerHTML = '';
  pose.tips.forEach(tip => {
    const li = document.createElement('li');
    li.textContent = tip;
    tipsList.appendChild(li);
  });
  document.getElementById('detail-view').classList.remove('hidden');
}

function closeDetail() {
  document.getElementById('detail-view').classList.add('hidden');
}

document.getElementById('detail-close').addEventListener('click', closeDetail);
document.getElementById('detail-view').addEventListener('click', e => {
  if (e.target.id === 'detail-view') closeDetail();
});

document.getElementById('random-btn').addEventListener('click', () => {
  const pool = state.filtered.length ? state.filtered : POSES;
  const pose = pool[Math.floor(Math.random() * pool.length)];
  openDetail(pose);
});

// ============ 相机对照视图 ============
const cameraVideo = document.getElementById('camera-video');
const cameraSkeletonSvg = document.getElementById('camera-skeleton');
const cameraView = document.getElementById('camera-view');
const permissionHint = document.getElementById('camera-permission-hint');

async function openCamera(pose) {
  state.currentPose = pose;
  document.getElementById('camera-pose-name').textContent = pose.name;
  renderFiguresIntoSvg(cameraSkeletonSvg, pose.figures);
  cameraSkeletonSvg.style.opacity = document.getElementById('opacity-slider').value / 100;

  document.getElementById('detail-view').classList.add('hidden');
  cameraView.classList.remove('hidden');
  permissionHint.classList.add('hidden');

  await startStream();
}

async function startStream() {
  stopStream();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: state.facingMode },
      audio: false,
    });
    state.cameraStream = stream;
    cameraVideo.srcObject = stream;
    permissionHint.classList.add('hidden');
  } catch (err) {
    permissionHint.textContent = '无法访问摄像头（' + err.message + '）。请检查浏览器权限设置，或改用手机浏览器打开本页面。';
    permissionHint.classList.remove('hidden');
  }
}

function stopStream() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach(t => t.stop());
    state.cameraStream = null;
  }
}

function closeCamera() {
  stopStream();
  cameraView.classList.add('hidden');
}

document.getElementById('detail-camera-btn').addEventListener('click', () => openCamera(state.currentPose));
document.getElementById('camera-close').addEventListener('click', closeCamera);

document.getElementById('camera-flip').addEventListener('click', () => {
  state.facingMode = state.facingMode === 'environment' ? 'user' : 'environment';
  startStream();
});

document.getElementById('opacity-slider').addEventListener('input', e => {
  cameraSkeletonSvg.style.opacity = e.target.value / 100;
});

function switchPose(delta) {
  const pool = state.filtered.length ? state.filtered : POSES;
  const idx = pool.findIndex(p => p.id === state.currentPose.id);
  const nextIdx = (idx + delta + pool.length) % pool.length;
  const pose = pool[nextIdx];
  state.currentPose = pose;
  document.getElementById('camera-pose-name').textContent = pose.name;
  renderFiguresIntoSvg(cameraSkeletonSvg, pose.figures);
}

document.getElementById('pose-prev').addEventListener('click', () => switchPose(-1));
document.getElementById('pose-next').addEventListener('click', () => switchPose(1));

// ---- 拍摄 ----
document.getElementById('shutter-btn').addEventListener('click', () => {
  const vw = cameraVideo.videoWidth || 720;
  const vh = cameraVideo.videoHeight || 1280;
  const canvas = document.createElement('canvas');
  canvas.width = vw;
  canvas.height = vh;
  const ctx = canvas.getContext('2d');

  ctx.save();
  if (cameraVideo.classList.contains('mirrored')) {
    ctx.translate(vw, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(cameraVideo, 0, 0, vw, vh);
  ctx.restore();

  const dataUrl = canvas.toDataURL('image/png');
  document.getElementById('result-image').src = dataUrl;
  document.getElementById('result-save').href = dataUrl;
  document.getElementById('result-view').classList.remove('hidden');
});

document.getElementById('result-retake').addEventListener('click', () => {
  document.getElementById('result-view').classList.add('hidden');
});

// ============ 初始化 ============
buildFilterChips();
renderGallery();
