const ADMIN_PIN = '0209'; // Mật khẩu thêm/xóa bài, đổi nhạc, đổi ngày

const CLOUDINARY_CLOUD_NAME = 'r4j878km';
const CLOUDINARY_UPLOAD_PRESET = 'kyniem';

const firebaseConfig = {
  apiKey: "AIzaSyAjjvWJQSGETemNqjMriJZp7x7EHwd9Rl8",
  authDomain: ['kyniem-21bd1', 'firebaseapp', 'com'].join('.'),
  projectId: "kyniem-21bd1",
  storageBucket: "kyniem-21bd1.firebasestorage.app",
  messagingSenderId: "716715878267",
  appId: "1:716715878267:web:a827038cd2f29082eb7fde",
  measurementId: "G-NJED74H3QG"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// === 1. TRANG BÌA & NHẠC NỀN ===
const cover = document.getElementById('cover');
const openButton = document.getElementById('openButton');
const memories = document.getElementById('memories');
const music = document.getElementById('bgMusic');
const musicButton = document.getElementById('musicButton');

const iconSoundOn = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
const iconSoundOff = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>';

function setMusicIcon(isPlaying) {
  musicButton.innerHTML = isPlaying ? iconSoundOn : iconSoundOff;
  musicButton.setAttribute('aria-label', isPlaying ? 'Tắt nhạc' : 'Bật nhạc');
}
setMusicIcon(false);

let opened = false;
openButton.addEventListener('click', async () => {
  if (opened) return;
  opened = true;
  memories.setAttribute('aria-hidden', 'false');
  memories.classList.add('visible');
  cover.classList.add('opened');
  document.body.classList.add('story-open');
  try {
    await music.play();
    setMusicIcon(true);
  } catch (_) {
    setMusicIcon(false);
  }
  window.setTimeout(() => {
    cover.style.display = 'none';
    document.getElementById('top').scrollIntoView({ behavior: 'smooth', block: 'start' });
    observeCards();
  }, 950);
});

musicButton.addEventListener('click', async () => {
  if (music.paused) {
    try {
      await music.play();
      setMusicIcon(true);
    } catch (_) {
      setMusicIcon(false);
    }
  } else {
    music.pause();
    setMusicIcon(false);
  }
});
// === 2. ĐỒNG HỒ LẬT THỜI GIAN THỰC ===
let currentStartDateStr = '2026-09-02T00:00';

(function initLoveCounter() {
  const timeline = document.getElementById('timeline');
  if (!timeline) return;

  function createFlipUnit(id, label) {
    return [
      '<div class="counter-unit">',
        '<div class="flip-card" id="' + id + '" data-val="00">',
          '<div class="top">00</div>',
          '<div class="bottom">00</div>',
          '<div class="flap-top">00</div>',
          '<div class="flap-bottom">00</div>',
        '</div>',
        '<span class="counter-label">' + label + '</span>',
      '</div>'
    ].join('');
  }

  const box = document.createElement('section');
  box.className = 'love-counter-box';
  box.innerHTML = [
    '<div class="love-counter-title"><span>Chúng mình đã bên nhau</span></div>',
    '<div class="love-counter-grid">',
      createFlipUnit('cntYears', 'Năm'),
      createFlipUnit('cntMonths', 'Tháng'),
      createFlipUnit('cntDays', 'Ngày'),
      createFlipUnit('cntHours', 'Giờ'),
      createFlipUnit('cntMinutes', 'Phút'),
      createFlipUnit('cntSeconds', 'Giây'),
    '</div>',
    '<div class="love-total-days" id="loveTotalDays"></div>'
  ].join('');
  timeline.parentNode.insertBefore(box, timeline);

  const miniBar = document.createElement('div');
  miniBar.className = 'mini-sticky-clock';
  miniBar.innerHTML = '<span class="mini-label">♥ Bên nhau:</span><span class="mini-time" id="miniClockText">00 năm · 00 tháng · 00 ngày · 00:00:00</span>';
  document.body.appendChild(miniBar);

  function setCardInstant(card, val) {
    card.classList.remove('is-flipping');
    card.dataset.val = val;
    card.querySelector('.top').textContent = val;
    card.querySelector('.bottom').textContent = val;
    card.querySelector('.flap-top').textContent = val;
    card.querySelector('.flap-bottom').textContent = val;
  }

  function flipTo(id, newVal) {
    const card = document.getElementById(id);
    if (!card) return;
    const oldVal = card.dataset.val;
    if (oldVal === newVal) return;

    if (document.hidden) {
      setCardInstant(card, newVal);
      return;
    }

    const topEl = card.querySelector('.top');
    const bottomEl = card.querySelector('.bottom');
    const flapTopEl = card.querySelector('.flap-top');
    const flapBottomEl = card.querySelector('.flap-bottom');

    bottomEl.textContent = oldVal;
    flapTopEl.textContent = oldVal;
    topEl.textContent = newVal;
    flapBottomEl.textContent = newVal;

    card.classList.remove('is-flipping');
    void card.offsetWidth;
    card.classList.add('is-flipping');
    card.dataset.val = newVal;

    clearTimeout(card._flipTimer);
    card._flipTimer = setTimeout(() => {
      bottomEl.textContent = newVal;
      card.classList.remove('is-flipping');
    }, 510);
  }

  window.updateLoveClock = function(instant) {
    const start = new Date(currentStartDateStr);
    const now = new Date();
    if (isNaN(start.getTime())) return;

    const isFuture = now < start;
    const from = isFuture ? now : start;
    const to = isFuture ? start : now;

    let years = to.getFullYear() - from.getFullYear();
    let months = to.getMonth() - from.getMonth();
    let days = to.getDate() - from.getDate();
    let hours = to.getHours() - from.getHours();
    let minutes = to.getMinutes() - from.getMinutes();
    let seconds = to.getSeconds() - from.getSeconds();

    if (seconds < 0) { seconds += 60; minutes--; }
    if (minutes < 0) { minutes += 60; hours--; }
    if (hours < 0) { hours += 24; days--; }
    if (days < 0) {
      days += new Date(to.getFullYear(), to.getMonth(), 0).getDate();
      months--;
    }
    if (months < 0) { months += 12; years--; }

    const totalDays = Math.floor(Math.abs(now - start) / (1000 * 60 * 60 * 24));
    const values = {
      cntYears: String(years).padStart(2, '0'),
      cntMonths: String(months).padStart(2, '0'),
      cntDays: String(days).padStart(2, '0'),
      cntHours: String(hours).padStart(2, '0'),
      cntMinutes: String(minutes).padStart(2, '0'),
      cntSeconds: String(seconds).padStart(2, '0')
    };

    Object.entries(values).forEach(([id, val]) => {
      const card = document.getElementById(id);
      if (!card) return;
      if (instant) setCardInstant(card, val);
      else flipTo(id, val);
    });

    const miniText = document.getElementById('miniClockText');
    if (miniText) {
      miniText.textContent = values.cntYears + ' năm · ' + values.cntMonths + ' tháng · ' + values.cntDays + ' ngày · ' + values.cntHours + ':' + values.cntMinutes + ':' + values.cntSeconds;
    }

    const titleSpan = box.querySelector('.love-counter-title span');
    const totalEl = document.getElementById('loveTotalDays');
    if (isFuture) {
      titleSpan.textContent = 'Đếm ngược tới ngày đặc biệt';
      totalEl.textContent = 'Còn ' + totalDays + ' ngày nữa (mốc: ' + start.toLocaleDateString('vi-VN') + ')';
    } else {
      titleSpan.textContent = 'Chúng mình đã bên nhau';
      totalEl.textContent = 'Tổng cộng ' + totalDays + ' ngày kể từ ' + start.toLocaleDateString('vi-VN');
    }
  };

  function checkScrollDock() {
    if (!document.body.classList.contains('story-open')) {
      miniBar.classList.remove('visible');
      return;
    }
    const headerEl = document.getElementById('topbar');
    const headerBottom = headerEl ? headerEl.getBoundingClientRect().bottom : 52;
    const boxRect = box.getBoundingClientRect();

    if (boxRect.bottom <= headerBottom + 10) {
      miniBar.classList.add('visible');
      box.classList.add('docked');
    } else {
      miniBar.classList.remove('visible');
      box.classList.remove('docked');
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) window.updateLoveClock(true);
  });
  window.addEventListener('scroll', checkScrollDock, { passive: true });

  window.updateLoveClock(true);
  setInterval(() => window.updateLoveClock(false), 1000);
})();
// === 3. TẢI DỮ LIỆU KỶ NIỆM, NHẠC & MỐC NGÀY TỪ FIREBASE ===
const timelineEl = document.getElementById('timeline');

function observeCards() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.memory-card').forEach((card) => observer.observe(card));
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

db.collection('settings').doc('main').onSnapshot((doc) => {
  if (!doc.exists) return;
  const data = doc.data();
  if (data.startDate && data.startDate !== currentStartDateStr) {
    currentStartDateStr = data.startDate;
    if (window.updateLoveClock) window.updateLoveClock(true);
  }
  if (data.musicUrl && music.src !== data.musicUrl) {
    const wasPlaying = !music.paused;
    music.src = data.musicUrl;
    if (wasPlaying) {
      music.play().then(() => setMusicIcon(true)).catch(() => setMusicIcon(false));
    }
  }
});

db.collection('memories').orderBy('createdAt', 'asc').onSnapshot((snapshot) => {
  timelineEl.innerHTML = '';

  if (snapshot.empty) {
    timelineEl.innerHTML = '<div class="empty-state">Chưa có kỷ niệm nào được đăng.<br>Bấm nút <strong>+</strong> ở góc dưới bên trái để thêm ảnh, video và lời nhắn đầu tiên nhé!</div>';
    return;
  }

  snapshot.forEach((doc) => {
    const item = doc.data();
    const card = document.createElement('article');
    card.className = 'memory-card in-view';

    const mediaList = item.media || [];
    const mediaHtml = mediaList.map((m) => {
      if (m.type === 'video') {
        return '<video src="' + m.url + '" controls playsinline preload="metadata"></video>';
      }
      return '<img src="' + m.url + '" alt="Kỷ niệm" loading="lazy" />';
    }).join('');

    card.innerHTML = [
      '<button type="button" class="delete-post-btn" title="Xóa kỷ niệm này">✕</button>',
      '<div class="memory-media-grid ' + (mediaList.length > 1 ? 'multi' : '') + '">' + mediaHtml + '</div>',
      item.title ? '<p class="memory-caption">' + escapeHtml(item.title) + '</p>' : ''
    ].join('');

    card.querySelector('.delete-post-btn').addEventListener('click', async () => {
      const pin = prompt('Nhập mật khẩu để xóa kỷ niệm này:');
      if (pin === null) return;
      if (pin !== ADMIN_PIN) {
        alert('Sai mật khẩu rồi!');
        return;
      }
      if (confirm('Bạn chắc chắn muốn xóa kỷ niệm này chứ?')) {
        await db.collection('memories').doc(doc.id).delete();
      }
    });

    timelineEl.appendChild(card);
  });

  timelineEl.querySelectorAll('video').forEach((video) => {
    let resumeMusic = false;
    video.addEventListener('play', () => {
      resumeMusic = !music.paused;
      music.pause();
      setMusicIcon(false);
    });
    video.addEventListener('pause', () => {
      if (resumeMusic) {
        music.play().then(() => setMusicIcon(true)).catch(() => {});
      }
      resumeMusic = false;
    });
  });
});
// === 4. BẢNG ĐIỀU KHIỂN THÊM BÀI / ĐỔI NHẠC / ĐỔI NGÀY ===
function checkAdminPin(inputPin) {
  if (sessionStorage.getItem('admin_unlocked') === 'true') return true;
  if (inputPin === ADMIN_PIN) return true;
  return false;
}

(function initAdminModal() {
  const MAX_IMAGE_MB = 10;
  const MAX_VIDEO_AUDIO_MB = 100;

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'admin-fab';
  fab.title = 'Thêm kỷ niệm / Cài đặt';
  fab.textContent = '+';
  document.body.appendChild(fab);

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = [
    '<div class="modal-box">',
      '<div class="modal-header"><h3>Quản lý kỷ niệm</h3><button type="button" class="modal-close" id="closeModalBtn">✕</button></div>',
      '<div class="modal-tabs">',
        '<button type="button" class="modal-tab active" data-tab="post">+ Thêm bài</button>',
        '<button type="button" class="modal-tab" data-tab="music">♫ Đổi nhạc</button>',
        '<button type="button" class="modal-tab" data-tab="date">⏱ Mốc ngày</button>',
      '</div>',
      '<form id="tab-post" class="tab-content">',
        '<div class="form-group"><label>Chọn ảnh (≤10MB/ảnh) hoặc video (≤100MB)</label><input type="file" id="mediaFilesInput" accept="image/*,video/*" multiple required /></div>',
        '<div class="form-group"><label>Lời dẫn kỷ niệm (Title)</label><textarea id="postTitleInput" placeholder="Viết dòng cảm xúc cho khoảnh khắc này..."></textarea></div>',
        '<div class="form-group pin-group"><label>Mật khẩu xác nhận</label><input type="password" id="postPinInput" placeholder="Nhập mật khẩu..." /></div>',
        '<div class="form-group remember-group"><label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:500;"><input type="checkbox" class="remember-pin-chk" checked /> Chỉ nhập mật khẩu 1 lần trong phiên này</label></div>',
        '<button type="submit" class="submit-btn" id="postSubmitBtn">Đăng kỷ niệm</button>',
      '</form>',
      '<form id="tab-music" class="tab-content" style="display:none;">',
        '<div class="form-group"><label>Chọn file nhạc mới (≤100MB)</label><input type="file" id="musicFileInput" accept="audio/*" required /></div>',
        '<div class="form-group pin-group"><label>Mật khẩu xác nhận</label><input type="password" id="musicPinInput" placeholder="Nhập mật khẩu..." /></div>',
        '<div class="form-group remember-group"><label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:500;"><input type="checkbox" class="remember-pin-chk" checked /> Chỉ nhập mật khẩu 1 lần trong phiên này</label></div>',
        '<button type="submit" class="submit-btn" id="musicSubmitBtn">Tải nhạc lên & Áp dụng</button>',
      '</form>',
      '<form id="tab-date" class="tab-content" style="display:none;">',
        '<div class="form-group"><label>Chọn ngày & giờ bắt đầu đếm</label><input type="datetime-local" id="globalDateInput" required /></div>',
        '<div class="form-group pin-group"><label>Mật khẩu xác nhận</label><input type="password" id="datePinInput" placeholder="Nhập mật khẩu..." /></div>',
        '<div class="form-group remember-group"><label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:500;"><input type="checkbox" class="remember-pin-chk" checked /> Chỉ nhập mật khẩu 1 lần trong phiên này</label></div>',
        '<button type="submit" class="submit-btn" id="dateSubmitBtn">Lưu mốc thời gian chung</button>',
      '</form>',
      '<div class="status-msg" id="modalStatusMsg"></div>',
    '</div>'
  ].join('');
  document.body.appendChild(backdrop);

  const statusMsg = document.getElementById('modalStatusMsg');

  function syncPinUI() {
    const unlocked = sessionStorage.getItem('admin_unlocked') === 'true';
    backdrop.querySelectorAll('.pin-group, .remember-group').forEach((el) => {
      el.style.display = unlocked ? 'none' : 'block';
    });
  }

  function handlePinSuccess(formEl) {
    const chk = formEl.querySelector('.remember-pin-chk');
    if (chk && chk.checked) {
      sessionStorage.setItem('admin_unlocked', 'true');
      syncPinUI();
    }
  }

  // Kiểm tra dung lượng ngay khi chọn ảnh/video
  document.getElementById('mediaFilesInput').addEventListener('change', function () {
    statusMsg.textContent = '';
    for (const file of this.files) {
      const sizeMB = file.size / (1024 * 1024);
      const isVideo = file.type.startsWith('video/');
      if (!isVideo && sizeMB > MAX_IMAGE_MB) {
        statusMsg.textContent = '⚠️ Ảnh "' + file.name + '" nặng ' + sizeMB.toFixed(1) + 'MB (vượt quá giới hạn 10MB/ảnh)!';
        this.value = '';
        return;
      }
      if (isVideo && sizeMB > MAX_VIDEO_AUDIO_MB) {
        statusMsg.textContent = '⚠️ Video "' + file.name + '" nặng ' + sizeMB.toFixed(1) + 'MB (vượt quá giới hạn 100MB)!';
        this.value = '';
        return;
      }
    }
  });

  // Kiểm tra dung lượng ngay khi chọn nhạc
  document.getElementById('musicFileInput').addEventListener('change', function () {
    statusMsg.textContent = '';
    const file = this.files;
    if (!file) return;
    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > MAX_VIDEO_AUDIO_MB) {
      statusMsg.textContent = '⚠️ File nhạc "' + file.name + '" nặng ' + sizeMB.toFixed(1) + 'MB (vượt quá giới hạn 100MB)!';
      this.value = '';
    }
  });
  fab.addEventListener('click', () => {
    statusMsg.textContent = '';
    syncPinUI();
    document.getElementById('globalDateInput').value = currentStartDateStr;
    backdrop.classList.add('open');
  });

  document.getElementById('closeModalBtn').addEventListener('click', () => {
    backdrop.classList.remove('open');
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.classList.remove('open');
  });

  backdrop.querySelectorAll('.modal-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      backdrop.querySelectorAll('.modal-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      statusMsg.textContent = '';
      backdrop.querySelectorAll('.tab-content').forEach((c) => (c.style.display = 'none'));
      document.getElementById('tab-' + tab.dataset.tab).style.display = 'block';
    });
  });

  async function uploadToCloudinary(file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

    const cloudHost = ['api', 'cloudinary', 'com'].join('.');
    const uploadUrl = 'https://' + cloudHost + '/v1_1/' + CLOUDINARY_CLOUD_NAME + '/auto/upload';
    const res = await fetch(uploadUrl, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) throw new Error('Lỗi tải file lên Cloudinary');
    const data = await res.json();
    let finalUrl = data.secure_url;
    if (data.resource_type === 'video' && finalUrl.toLowerCase().endsWith('.mov')) {
      finalUrl = finalUrl.replace(/\.mov$/i, '.mp4');
    }
    return {
      url: finalUrl,
      type: data.resource_type === 'video' ? 'video' : 'image'
    };
  }

  document.getElementById('tab-post').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pin = document.getElementById('postPinInput').value;
    if (!checkAdminPin(pin)) {
      statusMsg.textContent = '❌ Sai mật khẩu rồi!';
      return;
    }

    const files = document.getElementById('mediaFilesInput').files;
    const title = document.getElementById('postTitleInput').value.trim();
    const btn = document.getElementById('postSubmitBtn');
    if (!files.length) return;

    try {
      btn.disabled = true;
      statusMsg.textContent = '⏳ Đang tải ' + files.length + ' file lên... vui lòng đợi chút nhé';

      const uploadedMedia = [];
      for (const file of files) {
        const result = await uploadToCloudinary(file);
        uploadedMedia.push(result);
      }

      await db.collection('memories').add({
        media: uploadedMedia,
        title: title,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      handlePinSuccess(e.target);
      e.target.reset();
      statusMsg.textContent = '✅ Đã đăng kỷ niệm thành công!';
      setTimeout(() => backdrop.classList.remove('open'), 800);
    } catch (err) {
      statusMsg.textContent = '❌ Có lỗi xảy ra: ' + err.message;
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('tab-music').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pin = document.getElementById('musicPinInput').value;
    if (!checkAdminPin(pin)) {
      statusMsg.textContent = '❌ Sai mật khẩu rồi!';
      return;
    }

    const file = document.getElementById('musicFileInput').files;
    const btn = document.getElementById('musicSubmitBtn');
    if (!file) return;

    try {
      btn.disabled = true;
      statusMsg.textContent = '⏳ Đang tải bài nhạc mới lên...';
      const uploaded = await uploadToCloudinary(file);

      await db.collection('settings').doc('main').set({
        musicUrl: uploaded.url
      }, { merge: true });

      handlePinSuccess(e.target);
      e.target.reset();
      statusMsg.textContent = '✅ Đã đổi nhạc nền cho toàn bộ trang web!';
      setTimeout(() => backdrop.classList.remove('open'), 800);
    } catch (err) {
      statusMsg.textContent = '❌ Lỗi tải nhạc: ' + err.message;
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('tab-date').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pin = document.getElementById('datePinInput').value;
    if (!checkAdminPin(pin)) {
      statusMsg.textContent = '❌ Sai mật khẩu rồi!';
      return;
    }

    const newDate = document.getElementById('globalDateInput').value;
    const btn = document.getElementById('dateSubmitBtn');
    if (!newDate) return;

    try {
      btn.disabled = true;
      await db.collection('settings').doc('main').set({
        startDate: newDate
      }, { merge: true });

      handlePinSuccess(e.target);
      statusMsg.textContent = '✅ Đã cập nhật mốc thời gian cho mọi thiết bị!';
      setTimeout(() => backdrop.classList.remove('open'), 800);
    } catch (err) {
      statusMsg.textContent = '❌ Lỗi lưu ngày: ' + err.message;
    } finally {
      btn.disabled = false;
    }
  });
})();

// === 5. BỘ CHỌN 10 BẢNG MÀU HÀI HÒA ===
(function initThemeSwitcher() {
  const THEMES = [
    { id: 'cream', name: '1. Kem Sữa Ấm', swatch: 'linear-gradient(135deg, #faf6f2 50%, #b56556 50%)', vars: { '--th-bg': '#faf6f2', '--th-surface': 'rgba(255, 255, 255, 0.85)', '--th-card-top': '#fffdfb', '--th-card-bot': '#f4ebe4', '--th-text': '#4a3b35', '--th-muted': '#7a6860', '--th-accent': '#b56556', '--th-border': 'rgba(180, 140, 120, 0.25)' } },
    { id: 'blush', name: '2. Hồng Phấn Pastel', swatch: 'linear-gradient(135deg, #fdf4f6 50%, #d4728c 50%)', vars: { '--th-bg': '#fdf4f6', '--th-surface': 'rgba(255, 252, 253, 0.86)', '--th-card-top': '#ffffff', '--th-card-bot': '#f9e6eb', '--th-text': '#4d363d', '--th-muted': '#82636c', '--th-accent': '#d4728c', '--th-border': 'rgba(212, 114, 140, 0.24)' } },
    { id: 'sage', name: '3. Xanh Bạc Hà Dịu', swatch: 'linear-gradient(135deg, #f3f7f4 50%, #5c8a72 50%)', vars: { '--th-bg': '#f3f7f4', '--th-surface': 'rgba(252, 255, 253, 0.86)', '--th-card-top': '#ffffff', '--th-card-bot': '#e4ede7', '--th-text': '#2f4037', '--th-muted': '#5e7368', '--th-accent': '#5c8a72', '--th-border': 'rgba(92, 138, 114, 0.24)' } },
    { id: 'mist', name: '4. Xanh Biển Sương Mù', swatch: 'linear-gradient(135deg, #f2f6fa 50%, #567ea6 50%)', vars: { '--th-bg': '#f2f6fa', '--th-surface': 'rgba(252, 254, 255, 0.86)', '--th-card-top': '#ffffff', '--th-card-bot': '#e3ecf5', '--th-text': '#2e3c4a', '--th-muted': '#5d6f82', '--th-accent': '#567ea6', '--th-border': 'rgba(86, 126, 166, 0.24)' } },
    { id: 'lavender', name: '5. Tím Oải Hương Nhạt', swatch: 'linear-gradient(135deg, #f7f4fa 50%, #866ca8 50%)', vars: { '--th-bg': '#f7f4fa', '--th-surface': 'rgba(254, 252, 255, 0.86)', '--th-card-top': '#ffffff', '--th-card-bot': '#ebe4f2', '--th-text': '#3d334a', '--th-muted': '#6f6280', '--th-accent': '#866ca8', '--th-border': 'rgba(134, 108, 168, 0.24)' } },
    { id: 'butter', name: '6. Vàng Bơ & Cà Phê', swatch: 'linear-gradient(135deg, #fbf8ee 50%, #b88b4a 50%)', vars: { '--th-bg': '#fbf8ee', '--th-surface': 'rgba(255, 254, 249, 0.86)', '--th-card-top': '#ffffff', '--th-card-bot': '#f2ebd7', '--th-text': '#473d2c', '--th-muted': '#7a6e58', '--th-accent': '#b88b4a', '--th-border': 'rgba(184, 139, 74, 0.25)' } },
    { id: 'peach', name: '7. Cam Đào Ấm Áp', swatch: 'linear-gradient(135deg, #fcf5f0 50%, #d47a57 50%)', vars: { '--th-bg': '#fcf5f0', '--th-surface': 'rgba(255, 253, 250, 0.86)', '--th-card-top': '#ffffff', '--th-card-bot': '#f7e7dc', '--th-text': '#4a372e', '--th-muted': '#7d6559', '--th-accent': '#d47a57', '--th-border': 'rgba(212, 122, 87, 0.24)' } },
    { id: 'minimal', name: '8. Trắng Sứ Tối Giản', swatch: 'linear-gradient(135deg, #f5f5f7 50%, #3a3a3c 50%)', vars: { '--th-bg': '#f5f5f7', '--th-surface': 'rgba(255, 255, 255, 0.9)', '--th-card-top': '#ffffff', '--th-card-bot': '#ebebef', '--th-text': '#1d1d1f', '--th-muted': '#6e6e73', '--th-accent': '#3a3a3c', '--th-border': 'rgba(60, 60, 67, 0.18)' } },
    { id: 'mocha', name: '9. Cacao Sữa Nhạt', swatch: 'linear-gradient(135deg, #f3ece7 50%, #8c6249 50%)', vars: { '--th-bg': '#f3ece7', '--th-surface': 'rgba(252, 249, 246, 0.86)', '--th-card-top': '#fffdfb', '--th-card-bot': '#e8dcd4', '--th-text': '#3e2e25', '--th-muted': '#705b4f', '--th-accent': '#8c6249', '--th-border': 'rgba(140, 98, 73, 0.25)' } },
    { id: 'night', name: '10. Đêm Sao Dịu Mắt', swatch: 'linear-gradient(135deg, #1e1d24 50%, #e08d79 50%)', vars: { '--th-bg': '#1e1d24', '--th-surface': 'rgba(38, 36, 46, 0.88)', '--th-card-top': '#2e2c38', '--th-card-bot': '#25232e', '--th-text': '#f2ede9', '--th-muted': '#b5aeb8', '--th-accent': '#e08d79', '--th-border': 'rgba(224, 141, 121, 0.25)' } }
  ];

  const STORAGE_THEME_KEY = 'our_little_moments_theme';
  const widget = document.createElement('div');
  widget.className = 'theme-widget';

  const panel = document.createElement('div');
  panel.className = 'theme-panel';

  const header = document.createElement('div');
  header.className = 'theme-panel-header';
  header.textContent = 'Chọn bảng màu trang';

  const swatchesWrap = document.createElement('div');
  swatchesWrap.className = 'theme-swatches';

  const nameLabel = document.createElement('div');
  nameLabel.className = 'theme-name-label';
  nameLabel.textContent = '1. Kem Sữa Ấm';

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'theme-toggle-btn';
  toggleBtn.title = 'Đổi màu giao diện';
  toggleBtn.textContent = '🎨';

  panel.appendChild(header);
  panel.appendChild(swatchesWrap);
  panel.appendChild(nameLabel);
  widget.appendChild(panel);
  widget.appendChild(toggleBtn);
  document.body.appendChild(widget);

  function applyTheme(themeId) {
    const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
    Object.entries(theme.vars).forEach(([key, val]) => {
      document.documentElement.style.setProperty(key, val);
    });
    nameLabel.textContent = theme.name;
    document.querySelectorAll('.theme-swatch').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.id === theme.id);
    });
    localStorage.setItem(STORAGE_THEME_KEY, theme.id);
  }

  THEMES.forEach((theme) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-swatch';
    btn.dataset.id = theme.id;
    btn.title = theme.name;
    btn.style.background = theme.swatch;
    btn.addEventListener('click', () => applyTheme(theme.id));
    swatchesWrap.appendChild(btn);
  });

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.toggle('open');
  });

  document.addEventListener('click', (e) => {
    if (!widget.contains(e.target)) panel.classList.remove('open');
  });

  applyTheme(localStorage.getItem(STORAGE_THEME_KEY) || 'cream');
})();
