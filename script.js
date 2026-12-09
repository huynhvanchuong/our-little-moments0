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

  updateClock(true);
  setInterval(() => updateClock(false), 1000);
})();
