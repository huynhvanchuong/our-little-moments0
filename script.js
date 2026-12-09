const cover = document.getElementById('cover');
const memories = document.getElementById('memories');
const openButton = document.getElementById('openButton');
const music = document.getElementById('bgMusic');
const musicButton = document.getElementById('musicButton');
const musicLabel = document.getElementById('musicLabel');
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
    musicLabel.textContent = 'Tắt';
  } catch (_) {
    musicLabel.textContent = 'Bật';
  }
  window.setTimeout(() => {
    cover.style.display = 'none';
    document.getElementById('top').scrollIntoView({behavior: 'smooth', block: 'start'});
    revealObserver.observeAll?.();
  }, 1250);
});

musicButton.addEventListener('click', async () => {
  if (music.paused) {
    try { await music.play(); musicLabel.textContent = 'Tắt'; }
    catch (_) { musicLabel.textContent = 'Tap to play'; }
  } else {
    music.pause();
    musicLabel.textContent = 'Bật';
  }
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, {threshold: 0.35, rootMargin: '0px 0px -60px 0px'});

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// Pause background music while a video is playing, then resume it if it was playing before.
document.querySelectorAll('video').forEach(video => {
  let resumeMusic = false;
  video.addEventListener('play', () => {
    resumeMusic = !music.paused;
    music.pause();
    musicLabel.textContent = 'Bật';
  });
  video.addEventListener('pause', () => {
    if (resumeMusic) music.play().then(() => musicLabel.textContent = 'Tắt').catch(() => {});
    resumeMusic = false;
  });
  video.addEventListener('ended', () => {
    if (resumeMusic) music.play().then(() => musicLabel.textContent = 'Tắt').catch(() => {});
    resumeMusic = false;
  });
});

/*////////////////////////////////////////////edit 09/12/2026 add clock//////////////////////////////////////////////////////////////////////////////////*/
// === ĐỒNG HỒ LẬT THẺ THỜI GIAN THỰC & CẬP NHẬT MỐC BẮT ĐẦU ===
// === ĐỒNG HỒ LẬT THỜI GIAN THỰC ĐỒNG BỘ NỬA TRÊN & DƯỚI ===
(function initLoveCounter() {
  const DEFAULT_START = '2026-09-02T17:00';
  const STORAGE_KEY = 'our_little_moments_start_date';
  let startDateStr = localStorage.getItem(STORAGE_KEY) || DEFAULT_START;

  const timeline = document.querySelector('.timeline');
  if (!timeline) return;

  function createFlipUnit(id, label) {
    return `
      <div class="counter-unit">
        <div class="flip-card" id="${id}" data-val="00">
          <div class="top">00</div>
          <div class="bottom">00</div>
          <div class="flap-top">00</div>
          <div class="flap-bottom">00</div>
        </div>
        <span class="counter-label">${label}</span>
      </div>
    `;
  }

  const box = document.createElement('section');
  box.className = 'love-counter-box reveal in-view';
  box.innerHTML = `
    <div class="love-counter-title">
      <span>Chúng mình đã bên nhau</span>
      <button type="button" class="edit-date-btn" id="toggleEditDate">✎ Đổi mốc ngày</button>
    </div>
    <div class="love-counter-grid">
      ${createFlipUnit('cntYears', 'Năm')}
      ${createFlipUnit('cntMonths', 'Tháng')}
      ${createFlipUnit('cntDays', 'Ngày')}
      ${createFlipUnit('cntHours', 'Giờ')}
      ${createFlipUnit('cntMinutes', 'Phút')}
      ${createFlipUnit('cntSeconds', 'Giây')}
    </div>
    <div class="love-total-days" id="loveTotalDays"></div>
    <div class="date-editor-panel" id="dateEditorPanel">
      <input type="datetime-local" id="startDateInput">
      <button type="button" id="saveStartDate">Lưu mốc mới</button>
    </div>
  `;

  timeline.parentNode.insertBefore(box, timeline);

  const inputEl = document.getElementById('startDateInput');
  const panelEl = document.getElementById('dateEditorPanel');
  inputEl.value = startDateStr;

  document.getElementById('toggleEditDate').addEventListener('click', () => {
    panelEl.classList.toggle('active');
  });

  document.getElementById('saveStartDate').addEventListener('click', () => {
    if (!inputEl.value) return;
    startDateStr = inputEl.value;
    localStorage.setItem(STORAGE_KEY, startDateStr);
    panelEl.classList.remove('active');
    updateClock(true);
  });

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

    // Nếu tab vừa quay lại sau khi ẩn, đồng bộ thẳng không lật chồng
    if (document.hidden) {
      setCardInstant(card, newVal);
      return;
    }

    const topEl = card.querySelector('.top');
    const bottomEl = card.querySelector('.bottom');
    const flapTopEl = card.querySelector('.flap-top');
    const flapBottomEl = card.querySelector('.flap-bottom');

    // Khóa số cũ ở đáy và lá trên; đặt số mới ở đỉnh nền và lá dưới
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

  function updateClock(instant = false) {
    const start = new Date(startDateStr);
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

    const titleSpan = box.querySelector('.love-counter-title span');
    const totalEl = document.getElementById('loveTotalDays');
    if (isFuture) {
      titleSpan.textContent = 'Đếm ngược tới ngày đặc biệt';
      totalEl.textContent = `Còn ${totalDays} ngày nữa (mốc: ${start.toLocaleDateString('vi-VN')})`;
    } else {
      titleSpan.textContent = 'Chúng mình đã bên nhau';
      totalEl.textContent = `Tổng cộng ${totalDays} ngày kể từ ${start.toLocaleDateString('vi-VN')}`;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateClock(true);
  });
  /* ////////////////////////////////////////////////////////////them bang mau/////////////////////////////////////////////////////*/
  // === BỘ CHỌN 10 BẢNG MÀU HÀI HÒA TỐI GIẢN ===
(function initThemeSwitcher() {
  const THEMES = [
    {
      id: 'cream',
      name: '1. Kem Sữa Ấm',
      swatch: 'linear-gradient(135deg, #faf6f2 50%, #b56556 50%)',
      vars: {
        '--th-bg': '#faf6f2',
        '--th-surface': 'rgba(255, 255, 255, 0.84)',
        '--th-card-top': '#fffdfb',
        '--th-card-bot': '#f4ebe4',
        '--th-text': '#4a3b35',
        '--th-muted': '#7a6860',
        '--th-accent': '#b56556',
        '--th-border': 'rgba(180, 140, 120, 0.25)'
      }
    },
    {
      id: 'blush',
      name: '2. Hồng Phấn Pastel',
      swatch: 'linear-gradient(135deg, #fdf4f6 50%, #d4728c 50%)',
      vars: {
        '--th-bg': '#fdf4f6',
        '--th-surface': 'rgba(255, 252, 253, 0.86)',
        '--th-card-top': '#ffffff',
        '--th-card-bot': '#f9e6eb',
        '--th-text': '#4d363d',
        '--th-muted': '#82636c',
        '--th-accent': '#d4728c',
        '--th-border': 'rgba(212, 114, 140, 0.24)'
      }
    },
    {
      id: 'sage',
      name: '3. Xanh Bạc Hà Dịu',
      swatch: 'linear-gradient(135deg, #f3f7f4 50%, #5c8a72 50%)',
      vars: {
        '--th-bg': '#f3f7f4',
        '--th-surface': 'rgba(252, 255, 253, 0.86)',
        '--th-card-top': '#ffffff',
        '--th-card-bot': '#e4ede7',
        '--th-text': '#2f4037',
        '--th-muted': '#5e7368',
        '--th-accent': '#5c8a72',
        '--th-border': 'rgba(92, 138, 114, 0.24)'
      }
    },
    {
      id: 'mist',
      name: '4. Xanh Biển Sương Mù',
      swatch: 'linear-gradient(135deg, #f2f6fa 50%, #567ea6 50%)',
      vars: {
        '--th-bg': '#f2f6fa',
        '--th-surface': 'rgba(252, 254, 255, 0.86)',
        '--th-card-top': '#ffffff',
        '--th-card-bot': '#e3ecf5',
        '--th-text': '#2e3c4a',
        '--th-muted': '#5d6f82',
        '--th-accent': '#567ea6',
        '--th-border': 'rgba(86, 126, 166, 0.24)'
      }
    },
    {
      id: 'lavender',
      name: '5. Tím Oải Hương Nhạt',
      swatch: 'linear-gradient(135deg, #f7f4fa 50%, #866ca8 50%)',
      vars: {
        '--th-bg': '#f7f4fa',
        '--th-surface': 'rgba(254, 252, 255, 0.86)',
        '--th-card-top': '#ffffff',
        '--th-card-bot': '#ebe4f2',
        '--th-text': '#3d334a',
        '--th-muted': '#6f6280',
        '--th-accent': '#866ca8',
        '--th-border': 'rgba(134, 108, 168, 0.24)'
      }
    },
    {
      id: 'butter',
      name: '6. Vàng Bơ & Cà Phê',
      swatch: 'linear-gradient(135deg, #fbf8ee 50%, #b88b4a 50%)',
      vars: {
        '--th-bg': '#fbf8ee',
        '--th-surface': 'rgba(255, 254, 249, 0.86)',
        '--th-card-top': '#ffffff',
        '--th-card-bot': '#f2ebd7',
        '--th-text': '#473d2c',
        '--th-muted': '#7a6e58',
        '--th-accent': '#b88b4a',
        '--th-border': 'rgba(184, 139, 74, 0.25)'
      }
    },
    {
      id: 'peach',
      name: '7. Cam Đào Ấm Áp',
      swatch: 'linear-gradient(135deg, #fcf5f0 50%, #d47a57 50%)',
      vars: {
        '--th-bg': '#fcf5f0',
        '--th-surface': 'rgba(255, 253, 250, 0.86)',
        '--th-card-top': '#ffffff',
        '--th-card-bot': '#f7e7dc',
        '--th-text': '#4a372e',
        '--th-muted': '#7d6559',
        '--th-accent': '#d47a57',
        '--th-border': 'rgba(212, 122, 87, 0.24)'
      }
    },
    {
      id: 'minimal',
      name: '8. Trắng Sứ Tối Giản',
      swatch: 'linear-gradient(135deg, #f5f5f7 50%, #3a3a3c 50%)',
      vars: {
        '--th-bg': '#f5f5f7',
        '--th-surface': 'rgba(255, 255, 255, 0.9)',
        '--th-card-top': '#ffffff',
        '--th-card-bot': '#ebebef',
        '--th-text': '#1d1d1f',
        '--th-muted': '#6e6e73',
        '--th-accent': '#3a3a3c',
        '--th-border': 'rgba(60, 60, 67, 0.18)'
      }
    },
    {
      id: 'mocha',
      name: '9. Cacao Sữa Nhạt',
      swatch: 'linear-gradient(135deg, #f3ece7 50%, #8c6249 50%)',
      vars: {
        '--th-bg': '#f3ece7',
        '--th-surface': 'rgba(252, 249, 246, 0.86)',
        '--th-card-top': '#fffdfb',
        '--th-card-bot': '#e8dcd4',
        '--th-text': '#3e2e25',
        '--th-muted': '#705b4f',
        '--th-accent': '#8c6249',
        '--th-border': 'rgba(140, 98, 73, 0.25)'
      }
    },
    {
      id: 'night',
      name: '10. Đêm Sao Dịu Mắt',
      swatch: 'linear-gradient(135deg, #1e1d24 50%, #e08d79 50%)',
      vars: {
        '--th-bg': '#1e1d24',
        '--th-surface': 'rgba(38, 36, 46, 0.88)',
        '--th-card-top': '#2e2c38',
        '--th-card-bot': '#25232e',
        '--th-text': '#f2ede9',
        '--th-muted': '#b5aeb8',
        '--th-accent': '#e08d79',
        '--th-border': 'rgba(224, 141, 121, 0.25)'
      }
    }
  ];

  const STORAGE_THEME_KEY = 'our_little_moments_theme';
  const widget = document.createElement('div');
  widget.className = 'theme-widget';
  widget.innerHTML = `
    <div class="theme-panel" id="themePanel">
      <div class="theme-panel-header">Chọn bảng màu trang</div>
      <div class="theme-swatches" id="themeSwatches"></div>
      <div class="theme-name-label" id="themeNameLabel">1. Kem Sữa Ấm</div>
    </div>
    <button type="button" class="theme-toggle-btn" id="themeToggleBtn" title="Đổi màu giao diện">🎨</button>
  `;
  document.body.appendChild(widget);

  const panel = document.getElementById('themePanel');
  const swatchesWrap = document.getElementById('themeSwatches');
  const nameLabel = document.getElementById('themeNameLabel');

  function applyTheme(themeId) {
    const theme = THEMES.find(t => t.id === themeId) || THEMES[0];
    Object.entries(theme.vars).forEach(([key, val]) => {
      document.documentElement.style.setProperty(key, val);
    });
    nameLabel.textContent = theme.name;
    document.querySelectorAll('.theme-swatch').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.id === theme.id);
    });
    localStorage.setItem(STORAGE_THEME_KEY, theme.id);
  }

  THEMES.forEach(theme => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-swatch';
    btn.dataset.id = theme.id;
    btn.title = theme.name;
    btn.style.background = theme.swatch;
    btn.addEventListener('click', () => applyTheme(theme.id));
    swatchesWrap.appendChild(btn);
  });

  document.getElementById('themeToggleBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.toggle('open');
  });

  document.addEventListener('click', (e) => {
    if (!widget.contains(e.target)) {
      panel.classList.remove('open');
    }
  });

  const savedTheme = localStorage.getItem(STORAGE_THEME_KEY) || 'cream';
  applyTheme(savedTheme);
})();


  updateClock(true);
  setInterval(() => updateClock(false), 1000);
})();
/*//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////*/
// === TỰ ĐỘNG ĐƯA ĐỒNG HỒ LÊN THANH NGANG KHI CUỘN QUA ===
(function initStickyMiniClock() {
  const bigBox = document.querySelector('.love-counter-box');
  if (!bigBox) return;

  // Tạo thanh đồng hồ thu gọn nằm ngay dưới header
  const miniBar = document.createElement('div');
  miniBar.className = 'mini-sticky-clock';
  miniBar.innerHTML = `
    <span class="mini-label">♥ Bên nhau:</span>
    <span class="mini-time" id="miniClockText">00 năm · 00 tháng · 00 ngày · 00:00:00</span>
  `;
  document.body.appendChild(miniBar);

   // Tự động căn đúng chiều cao thanh header (PC nằm giữa header, Mobile nằm ngay dưới)
  function syncHeaderOffset() {
    const headerEl = document.querySelector('header, .topbar, div:has(> #musicButton)');
    if (!headerEl) return;
    if (window.innerWidth > 768) {
      miniBar.style.top = '0px';
      miniBar.style.height = headerEl.offsetHeight + 'px';
    } else {
      miniBar.style.top = headerEl.offsetHeight + 'px';
      miniBar.style.height = 'auto';
    }
  }
  syncHeaderOffset();
  window.addEventListener('resize', syncHeaderOffset);

  // Đồng bộ số thời gian thực từ đồng hồ lớn sang thanh mini mỗi giây
  function syncMiniTime() {
    const y = document.getElementById('cntYears')?.dataset.val || '00';
    const m = document.getElementById('cntMonths')?.dataset.val || '00';
    const d = document.getElementById('cntDays')?.dataset.val || '00';
    const h = document.getElementById('cntHours')?.dataset.val || '00';
    const min = document.getElementById('cntMinutes')?.dataset.val || '00';
    const s = document.getElementById('cntSeconds')?.dataset.val || '00';

    const miniText = document.getElementById('miniClockText');
    if (miniText) {
      miniText.textContent = `${y} năm · ${m} tháng · ${d} ngày · ${h}:${min}:${s}`;
    }
  }
  syncMiniTime();
  setInterval(syncMiniTime, 500);

   // Theo dõi khi cuộn trang: chỉ hiện khi đã mở vào trong và cuộn qua đồng hồ lớn
  function checkScrollDock() {
    // Nếu đang ở ngoài trang bìa thì ẩn tuyệt đối thanh đồng hồ mini
    if (!document.body.classList.contains('story-open')) {
      miniBar.classList.remove('visible');
      return;
    }

    const headerEl = document.querySelector('header, .topbar, div:has(> #musicButton)');
    const headerBottom = headerEl ? headerEl.getBoundingClientRect().bottom : 52;
    const boxRect = bigBox.getBoundingClientRect();

    // Khi đồng hồ lớn đã cuộn qua khỏi thanh ngang trên cùng
    if (boxRect.bottom <= headerBottom + 10) {
      miniBar.classList.add('visible');
      bigBox.classList.add('docked');
    } else {
      miniBar.classList.remove('visible');
      bigBox.classList.remove('docked');
    }
  }


  window.addEventListener('scroll', checkScrollDock, { passive: true });
  checkScrollDock();
})();
