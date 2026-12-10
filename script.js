// === 1. CẤU HÌNH FIREBASE & CLOUDINARY ===
const firebaseConfig = {
  apiKey: "AIzaSyAjjvWJQSGETmNqJMriJZp7x7EHwd9R18",
  authDomain: "https://firebaseapp.com",
  projectId: "kyniem-21bd1",
  storageBucket: "kyniem-21bd1.firebasestorage.app",
  messagingSenderId: "716715878267",
  appId: "1:716715878267:web:a827038cd2f29082eb7fde",
  measurementId: "G-NJED74H3QG"
};

const CLOUDINARY_CLOUD_NAME = "r4j878km";
const CLOUDINARY_UPLOAD_PRESET = "kyniem";
let activeAdminPin = "";
const DELETE_WORKER_URL = "https://xoa-anh-kyniem.vanvanchuongchuong.workers.dev";

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();


// === 2. TRANG BÌA & NHẠC NỀN ===
const cover = document.getElementById('cover');
const openButton = document.getElementById('openButton');
const memories = document.getElementById('memories');
const bgMusic = document.getElementById('bgMusic');
const musicButton = document.getElementById('musicButton');

let currentMusicUrl = 'audio/music.mp3';
let isMusicPlaying = false;

function setMusicIcon(isPlaying) {
  musicButton.textContent = isPlaying ? '🔊' : '🔇';
  musicButton.setAttribute('aria-label', isPlaying ? 'Tắt nhạc' : 'Bật nhạc');
}

function playBackgroundMusic() {
  if (!bgMusic.src) bgMusic.src = currentMusicUrl;
  bgMusic.play().then(() => {
    isMusicPlaying = true;
    setMusicIcon(true);
  }).catch(() => {
    isMusicPlaying = false;
    setMusicIcon(false);
  });
}

function toggleMusic() {
  if (isMusicPlaying) {
    bgMusic.pause();
    isMusicPlaying = false;
    setMusicIcon(false);
  } else {
    playBackgroundMusic();
  }
}

let savedCoupleNames = null;

function applyCoupleNames(name1, name2) {
  const topbarNamesEl = document.querySelector('.topbar-names');
  if (topbarNamesEl && name1 && name2) {
    topbarNamesEl.innerHTML = '';
    topbarNamesEl.appendChild(document.createTextNode(name1 + ' '));
    const heart = document.createElement('span');
    heart.textContent = '♥';
    topbarNamesEl.appendChild(heart);
    topbarNamesEl.appendChild(document.createTextNode(' ' + name2));
  }
}

function enterStoryScreen() {
  cover.classList.add('opened');
  document.body.classList.add('story-open');
  memories.classList.add('visible');
  memories.setAttribute('aria-hidden', 'false');
  playBackgroundMusic();
  setTimeout(() => {
    cover.style.display = 'none';
  }, 950);
}

openButton.addEventListener('click', async () => {
  if (savedCoupleNames && savedCoupleNames.name1 && savedCoupleNames.name2) {
    enterStoryScreen();
    return;
  }

  const name1 = prompt('Lần đầu thiết lập: Nhập tên người thứ nhất:');
  if (!name1 || !name1.trim()) return;

  const name2 = prompt('Nhập tên người thứ hai:');
  if (!name2 || !name2.trim()) return;

  const newPin = prompt('Tạo mật khẩu quản trị (dùng để thêm/xóa bài, đổi nhạc & ngày sau này):');
  if (!newPin || !newPin.trim()) {
    alert('Bạn cần nhập mật khẩu để bảo vệ trang kỷ niệm!');
    return;
  }

  const clean1 = name1.trim();
  const clean2 = name2.trim();
  const cleanPin = newPin.trim();

  await db.collection('settings').doc('main').set({
    name1: clean1,
    name2: clean2,
    adminPin: cleanPin
  }, { merge: true });

  savedCoupleNames = { name1: clean1, name2: clean2 };
  activeAdminPin = cleanPin;
  sessionStorage.setItem('admin_unlocked', 'true');
  sessionStorage.setItem('activeAdminPin_val', cleanPin);

  applyCoupleNames(clean1, clean2);
  enterStoryScreen();
});


musicButton.addEventListener('click', toggleMusic);
setMusicIcon(false);

// === 3. ĐỒNG HỒ LẬT ĐẾM NGÀY YÊU & DÒNG THỜI GIAN ===
let currentStartDateStr = '2026-09-02T00:00';
const heroSection = document.querySelector('.hero');
const timelineEl = document.getElementById('timeline');

const counterBox = document.createElement('div');
counterBox.className = 'love-counter-box';
counterBox.innerHTML = [
  '<div class="love-counter-title">♥ Chúng mình đã bên nhau ♥</div>',
  '<div class="love-counter-grid">',
    '<div class="counter-unit"><div class="flip-card" id="fc-years"><div class="top">00</div><div class="bottom">00</div><div class="flap-top">00</div><div class="flap-bottom">00</div></div><span class="counter-label">Năm</span></div>',
    '<div class="counter-unit"><div class="flip-card" id="fc-months"><div class="top">00</div><div class="bottom">00</div><div class="flap-top">00</div><div class="flap-bottom">00</div></div><span class="counter-label">Tháng</span></div>',
    '<div class="counter-unit"><div class="flip-card" id="fc-days"><div class="top">00</div><div class="bottom">00</div><div class="flap-top">00</div><div class="flap-bottom">00</div></div><span class="counter-label">Ngày</span></div>',
    '<div class="counter-unit"><div class="flip-card" id="fc-hours"><div class="top">00</div><div class="bottom">00</div><div class="flap-top">00</div><div class="flap-bottom">00</div></div><span class="counter-label">Giờ</span></div>',
    '<div class="counter-unit"><div class="flip-card" id="fc-mins"><div class="top">00</div><div class="bottom">00</div><div class="flap-top">00</div><div class="flap-bottom">00</div></div><span class="counter-label">Phút</span></div>',
    '<div class="counter-unit"><div class="flip-card" id="fc-secs"><div class="top">00</div><div class="bottom">00</div><div class="flap-top">00</div><div class="flap-bottom">00</div></div><span class="counter-label">Giây</span></div>',
  '</div>',
  '<div class="love-total-days" id="loveTotalDays">Tổng cộng: 0 ngày</div>'
].join('');
heroSection.insertAdjacentElement('afterend', counterBox);

const miniClock = document.createElement('div');
miniClock.className = 'mini-sticky-clock';
miniClock.innerHTML = '<span class="mini-label">♥ Bên nhau:</span><span class="mini-time" id="miniClockText">00 năm · 00 tháng · 00 ngày · 00:00:00</span>';
document.body.appendChild(miniClock);

function updateFlipCard(id, newVal) {
  const card = document.getElementById(id);
  if (!card) return;
  const top = card.querySelector('.top');
  const bottom = card.querySelector('.bottom');
  const flapTop = card.querySelector('.flap-top');
  const flapBottom = card.querySelector('.flap-bottom');
  const oldVal = top.textContent;
  if (oldVal === newVal) return;

  flapTop.textContent = oldVal;
  flapBottom.textContent = newVal;
  top.textContent = newVal;

  card.classList.remove('is-flipping');
  void card.offsetWidth;
  card.classList.add('is-flipping');

  setTimeout(() => {
    bottom.textContent = newVal;
    card.classList.remove('is-flipping');
  }, 480);
}

function pad2(n) {
  return String(Math.max(0, n)).padStart(2, '0');
}

function tickLoveCounter() {
  const start = new Date(currentStartDateStr);
  const now = new Date();
  if (isNaN(start.getTime())) return;

  let diffMs = now - start;
  if (diffMs < 0) diffMs = 0;

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();
  let hours = now.getHours() - start.getHours();
  let mins = now.getMinutes() - start.getMinutes();
  let secs = now.getSeconds() - start.getSeconds();

  if (secs < 0) { secs += 60; mins--; }
  if (mins < 0) { mins += 60; hours--; }
  if (hours < 0) { hours += 24; days--; }
  if (days < 0) {
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
    months--;
  }
  if (months < 0) { months += 12; years--; }
  if (years < 0) { years = 0; months = 0; days = 0; hours = 0; mins = 0; secs = 0; }

  const yStr = pad2(years);
  const moStr = pad2(months);
  const dStr = pad2(days);
  const hStr = pad2(hours);
  const miStr = pad2(mins);
  const sStr = pad2(secs);

  updateFlipCard('fc-years', yStr);
  updateFlipCard('fc-months', moStr);
  updateFlipCard('fc-days', dStr);
  updateFlipCard('fc-hours', hStr);
  updateFlipCard('fc-mins', miStr);
  updateFlipCard('fc-secs', sStr);

  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const totalEl = document.getElementById('loveTotalDays');
  if (totalEl) totalEl.textContent = 'Tổng cộng: ' + totalDays.toLocaleString('vi-VN') + ' ngày bên nhau';

  const miniText = document.getElementById('miniClockText');
  if (miniText) {
    miniText.textContent = yStr + ' năm · ' + moStr + ' tháng · ' + dStr + ' ngày · ' + hStr + ':' + miStr + ':' + sStr;
  }
}

setInterval(tickLoveCounter, 1000);
tickLoveCounter();

window.addEventListener('scroll', () => {
  const rect = counterBox.getBoundingClientRect();
  if (rect.bottom < 70) {
    counterBox.classList.add('docked');
    miniClock.classList.add('visible');
  } else {
    counterBox.classList.remove('docked');
    miniClock.classList.remove('visible');
  }
});
// === 4. ĐỒNG BỘ DỮ LIỆU FIREBASE REALTIME ===
db.collection('settings').doc('main').onSnapshot((doc) => {
  if (!doc.exists) return;
  const data = doc.data();
  if (data.startDate) {
    currentStartDateStr = data.startDate;
    tickLoveCounter();
  }
  if (data.musicUrl && data.musicUrl !== currentMusicUrl) {
    currentMusicUrl = data.musicUrl;
    const wasPlaying = isMusicPlaying;
    bgMusic.src = currentMusicUrl;
    if (wasPlaying) playBackgroundMusic();
  }
});

const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
    }
  });
}, { threshold: 0.12 });

function checkAdminPin(inputPin) {
  if (sessionStorage.getItem('admin_unlocked') === 'true') return true;
  if (inputPin === activeAdminPin) return true;
  return false;
}

db.collection('memories').orderBy('createdAt', 'asc').onSnapshot((snapshot) => {
  timelineEl.innerHTML = '';
  if (snapshot.empty) {
    timelineEl.innerHTML = '<div class="empty-state">Chưa có kỷ niệm nào. Bấm nút <strong>+</strong> ở góc trái dưới để thêm khoảnh khắc đầu tiên nhé!</div>';
    return;
  }

  snapshot.forEach((doc) => {
    const item = doc.data();
    const card = document.createElement('article');
    card.className = 'memory-card';

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'delete-post-btn';
    delBtn.title = 'Xóa bài này';
    delBtn.textContent = '✕';
           delBtn.addEventListener('click', async () => {
      let pin = sessionStorage.getItem('activeAdminPin_val');
      if (!pin) {
        pin = prompt('Nhập mật khẩu để xóa vĩnh viễn bài kỷ niệm này:');
        if (pin === null) return;
        if (pin !== activeAdminPin) {
          alert('Sai mật khẩu!');
          return;
        }
        sessionStorage.setItem('admin_unlocked', 'true');
        sessionStorage.setItem('activeAdminPin_val', pin);
      } else if (!confirm('Bạn chắc chắn muốn xóa vĩnh viễn bài kỷ niệm này (cả trên web lẫn Cloudinary)?')) {
        return;
      }

      delBtn.disabled = true;
      delBtn.textContent = '⏳';
      try {
        if (Array.isArray(item.media) && item.media.some(m => m.publicId)) {
          const res = await fetch(DELETE_WORKER_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pin: pin, items: item.media })
          });
          if (!res.ok) throw new Error('Không thể xóa file trên Cloudinary');
        }
        await db.collection('memories').doc(doc.id).delete();
      } catch (err) {
        alert('Lỗi khi xóa: ' + err.message);
        delBtn.disabled = false;
        delBtn.textContent = '✕';
      }
    });
    card.appendChild(delBtn);

    if (Array.isArray(item.media) && item.media.length > 0) {
      const grid = document.createElement('div');
      grid.className = 'memory-media-grid' + (item.media.length > 1 ? ' multi' : '');

      item.media.forEach((m) => {
        if (m.type === 'video') {
          const video = document.createElement('video');
          video.src = m.url;
          video.controls = true;
          video.playsInline = true;
          video.preload = 'metadata';
          grid.appendChild(video);
        } else {
          const img = document.createElement('img');
          img.src = m.url;
          img.alt = item.title || 'Kỷ niệm';
          img.loading = 'lazy';
          grid.appendChild(img);
        }
      });
      card.appendChild(grid);
    }

    if (item.title) {
      const caption = document.createElement('p');
      caption.className = 'memory-caption';
      caption.textContent = item.title;
      card.appendChild(caption);
    }

    timelineEl.appendChild(card);
    cardObserver.observe(card);
  });
});

// === 5. BẢNG ĐIỀU KHIỂN THÊM BÀI / ĐỔI NHẠC / ĐỔI NGÀY ===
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

  document.getElementById('musicFileInput').addEventListener('change', function () {
    statusMsg.textContent = '';
    const file = this.files[0];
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
      publicId: data.public_id,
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

    const file = document.getElementById('musicFileInput').files[0];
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

// === 6. BỘ CHỌN 10 BẢNG MÀU HÀI HÒA ===
(function initThemeSwitcher() {
  const THEMES = [
    { id: 'warm-terracotta', name: 'Đất nung ấm áp', swatch: '#b97867', vars: { '--th-bg': '#f7f1eb', '--th-surface': 'rgba(255,250,245,0.86)', '--th-card-top': '#fffdfb', '--th-card-bot': '#f4ebe4', '--th-text': '#302b28', '--th-muted': '#8d8178', '--th-accent': '#b97867', '--th-border': '#e6dcd3' } },
    { id: 'blush-rose', name: 'Hồng phấn lãng mạn', swatch: '#c96b82', vars: { '--th-bg': '#fdf6f8', '--th-surface': 'rgba(255,255,255,0.85)', '--th-card-top': '#ffffff', '--th-card-bot': '#f9e8ed', '--th-text': '#422c33', '--th-muted': '#8a6872', '--th-accent': '#c96b82', '--th-border': 'rgba(201,107,130,0.22)' } },
    { id: 'sage-garden', name: 'Xanh lá xô thơm', swatch: '#5f826b', vars: { '--th-bg': '#f4f7f4', '--th-surface': 'rgba(255,255,255,0.86)', '--th-card-top': '#ffffff', '--th-card-bot': '#e6ede7', '--th-text': '#2c3830', '--th-muted': '#64756a', '--th-accent': '#5f826b', '--th-border': 'rgba(95,130,107,0.22)' } },
    { id: 'lavender-mist', name: 'Tím oải hương dịu', swatch: '#7e6ca8', vars: { '--th-bg': '#f7f5fa', '--th-surface': 'rgba(255,255,255,0.86)', '--th-card-top': '#ffffff', '--th-card-bot': '#ede8f5', '--th-text': '#322b40', '--th-muted': '#6e6582', '--th-accent': '#7e6ca8', '--th-border': 'rgba(126,108,168,0.22)' } },
    { id: 'ocean-breeze', name: 'Xanh biển tĩnh lặng', swatch: '#4f7c96', vars: { '--th-bg': '#f3f7fa', '--th-surface': 'rgba(255,255,255,0.86)', '--th-card-top': '#ffffff', '--th-card-bot': '#e3edf4', '--th-text': '#263640', '--th-muted': '#5e7380', '--th-accent': '#4f7c96', '--th-border': 'rgba(79,124,150,0.22)' } },
    { id: 'honey-cream', name: 'Kem mật ong nắng', swatch: '#b8833e', vars: { '--th-bg': '#fbf8f1', '--th-surface': 'rgba(255,255,255,0.86)', '--th-card-top': '#fffef9', '--th-card-bot': '#f4ebd9', '--th-text': '#3d3324', '--th-muted': '#7d705c', '--th-accent': '#b8833e', '--th-border': 'rgba(184,131,62,0.24)' } },
    { id: 'mocha-latte', name: 'Nâu cà phê sữa', swatch: '#8c6249', vars: { '--th-bg': '#f7f3ef', '--th-surface': 'rgba(255,255,255,0.85)', '--th-card-top': '#fcfaf8', '--th-card-bot': '#ebe1d8', '--th-text': '#362921', '--th-muted': '#736055', '--th-accent': '#8c6249', '--th-border': 'rgba(140,98,73,0.24)' } },
    { id: 'sunset-peach', name: 'Cam đào hoàng hôn', swatch: '#cc7152', vars: { '--th-bg': '#fcf6f2', '--th-surface': 'rgba(255,255,255,0.86)', '--th-card-top': '#fffdfb', '--th-card-bot': '#f7e6dc', '--th-text': '#402c25', '--th-muted': '#82675d', '--th-accent': '#cc7152', '--th-border': 'rgba(204,113,82,0.23)' } },
    { id: 'nordic-slate', name: 'Xám xanh Bắc Âu', swatch: '#5c6e7e', vars: { '--th-bg': '#f4f6f8', '--th-surface': 'rgba(255,255,255,0.88)', '--th-card-top': '#ffffff', '--th-card-bot': '#e5e9ee', '--th-text': '#293038', '--th-muted': '#616b75', '--th-accent': '#5c6e7e', '--th-border': 'rgba(92,110,126,0.22)' } },
    { id: 'midnight-velvet', name: 'Đêm sao lãng mạn', swatch: '#2b2938', vars: { '--th-bg': '#191822', '--th-surface': 'rgba(36,34,48,0.88)', '--th-card-top': '#2a2838', '--th-card-bot': '#1f1d2b', '--th-text': '#f2eff7', '--th-muted': '#a39eb5', '--th-accent': '#e08a7b', '--th-border': 'rgba(224,138,123,0.25)' } }
  ];

  const widget = document.createElement('div');
  widget.className = 'theme-widget';
  widget.innerHTML = [
    '<div class="theme-panel" id="themePanel">',
      '<div class="theme-panel-header">Chọn bảng màu trang web</div>',
      '<div class="theme-swatches" id="themeSwatches"></div>',
      '<div class="theme-name-label" id="themeNameLabel">Đất nung ấm áp</div>',
    '</div>',
    '<button type="button" class="theme-toggle-btn" id="themeToggleBtn" title="Đổi màu giao diện">🎨</button>'
  ].join('');
  document.body.appendChild(widget);

  const panel = document.getElementById('themePanel');
  const toggleBtn = document.getElementById('themeToggleBtn');
  const swatchesBox = document.getElementById('themeSwatches');
  const nameLabel = document.getElementById('themeNameLabel');

  function applyTheme(themeId) {
    const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
    Object.entries(theme.vars).forEach(([key, val]) => {
      document.documentElement.style.setProperty(key, val);
    });
    nameLabel.textContent = theme.name;
    localStorage.setItem('memories_theme_id', theme.id);
    swatchesBox.querySelectorAll('.theme-swatch').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.id === theme.id);
    });
  }

  THEMES.forEach((t) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-swatch';
    btn.dataset.id = t.id;
    btn.style.backgroundColor = t.swatch;
    btn.title = t.name;
    btn.addEventListener('click', () => applyTheme(t.id));
    swatchesBox.appendChild(btn);
  });

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!widget.contains(e.target)) panel.classList.remove('open');
  });

  const savedTheme = localStorage.getItem('memories_theme_id') || 'warm-terracotta';
  applyTheme(savedTheme);
})();
