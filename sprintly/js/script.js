lucide.createIcons();

const STORAGE_KEYS = {
  USERS: 'sprintly_users_v1',
  SESSION: 'sprintly_session_v1',
  STATE: 'sprintly_state_v1'
};

const defaultState = {
  username: 'Celin',
  focusDuration: 25,
  breakDuration: 5,
  focusMinutesToday: 25,
  totalFocusMinutesAllTime: 300,
  theme: 'system',
  currentFilter: 'semua',
  tasks: [
    { id: 1, title: 'Latihan soal integral', subject: 'Matematika', priority: 'Tinggi', dueLabel: 'Hari ini', completed: false },
    { id: 2, title: 'Ringkas bab 4 Sistem Pencernaan', subject: 'Biologi', priority: 'Sedang', dueLabel: 'Besok', completed: false },
    { id: 3, title: 'Esai tentang globalisasi', subject: 'Sosiologi', priority: 'Rendah', dueLabel: '30 Des 2026', completed: false },
    { id: 4, title: 'Membaca modul Sejarah Indonesia', subject: 'Sejarah', priority: 'Sedang', dueLabel: 'Selesai', completed: true }
  ]
};

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.STATE));
    return { ...defaultState, ...(saved || {}), tasks: saved?.tasks || defaultState.tasks };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(state));
}

let state = loadState();

function applyTheme() {
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldBeDark = state.theme === 'dark' || (state.theme === 'system' && prefersDark);
  document.body.classList.toggle('dark-mode', shouldBeDark);
}

function handleLogout() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  window.location.href = 'login.html';
}

function getPriorityClass(priority) {
  if (priority === 'Tinggi') return 'badge-tinggi';
  if (priority === 'Sedang') return 'badge-sedang';
  return 'badge-rendah';
}

function toggleTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveState();
    renderPageData();
  }
}

function deleteTask(id) {
  state.tasks = state.tasks.filter(t => t.id !== id);
  saveState();
  renderPageData();
}

function startFocusWithTask(id) {
  localStorage.setItem('sprintly_selected_focus_task', id);
  window.location.href = 'fokus.html';
}

/* ==================== HALAMAN LOGIN ==================== */
const loginForm = document.getElementById('login-form');
if (loginForm) {
  let authMode = 'masuk';
  const authTabs = document.querySelectorAll('.auth-tab');
  const btnAuthSubmit = document.getElementById('btn-auth-submit');
  const registerNameGroup = document.getElementById('register-name-group');
  const registerNameInput = document.getElementById('register-name');
  const loginEmailInput = document.getElementById('login-email');
  const loginPasswordInput = document.getElementById('login-password');
  const authFeedback = document.getElementById('auth-feedback');
  const authFooterText = document.getElementById('auth-footer-text');

  function setFeedback(message, isSuccess = false) {
    authFeedback.textContent = message;
    authFeedback.classList.toggle('success', isSuccess);
  }

  function enterDashboard(userDisplayName) {
    if (userDisplayName) {
      state.username = userDisplayName;
      saveState();
    }
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({ loggedIn: true, username: state.username }));
    window.location.href = 'index.html';
  }

  function bindFooterToggle() {
    const link = document.getElementById('toggle-auth-link');
    if (!link) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      setAuthMode(authMode === 'masuk' ? 'daftar' : 'masuk');
    });
  }

  function setAuthMode(mode) {
    authMode = mode;
    setFeedback('');
    authTabs.forEach(t => t.classList.toggle('active', t.dataset.auth === mode));
    registerNameGroup.classList.toggle('hidden', mode !== 'daftar');
    btnAuthSubmit.textContent = mode === 'masuk' ? 'Masuk' : 'Daftar';

    if (mode === 'masuk') {
      authFooterText.innerHTML = 'Belum punya akun? <a href="#" id="toggle-auth-link">Daftar sekarang</a>';
    } else {
      authFooterText.innerHTML = 'Sudah punya akun? <a href="#" id="toggle-auth-link">Masuk di sini</a>';
    }
    bindFooterToggle();
  }

  authTabs.forEach(tab => {
    tab.addEventListener('click', () => setAuthMode(tab.dataset.auth));
  });
  bindFooterToggle();

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = loginEmailInput.value.trim().toLowerCase();
    const password = loginPasswordInput.value;
    const users = loadUsers();

    if (!email || !password) {
      setFeedback('Email dan kata sandi wajib diisi.');
      return;
    }

    if (authMode === 'daftar') {
      const rawName = registerNameInput.value.trim();
      const fallbackName = email.split('@')[0] || 'Celin';
      const displayName = rawName || (fallbackName.charAt(0).toUpperCase() + fallbackName.slice(1));

      if (password.length < 4) {
        setFeedback('Kata sandi minimal 4 karakter.');
        return;
      }
      if (users.some(u => u.email === email)) {
        setFeedback('Email ini sudah terdaftar. Silakan pindah ke tab Masuk.');
        return;
      }

      users.push({ name: displayName, email, password });
      saveUsers(users);
      setFeedback('Akun berhasil dibuat! Mengalihkan ke Dashboard...', true);
      setTimeout(() => enterDashboard(displayName), 300);
    } else {
      const matchedUser = users.find(u => u.email === email);
      if (!matchedUser) {
        setFeedback('Akun belum terdaftar. Klik tab Daftar atau gunakan Lanjut dengan Google.');
        return;
      }
      if (matchedUser.password !== password) {
        setFeedback('Kata sandi salah. Coba periksa kembali.');
        return;
      }
      setFeedback('Berhasil masuk!', true);
      enterDashboard(matchedUser.name);
    }
  });

  document.getElementById('btn-google-login').addEventListener('click', () => {
    const typedEmail = loginEmailInput.value.trim();
    let googleName = state.username || 'Celin';
    if (typedEmail.includes('@')) {
      const prefix = typedEmail.split('@')[0];
      googleName = prefix.charAt(0).toUpperCase() + prefix.slice(1);
    }
    enterDashboard(googleName);
  });
}

/* ==================== RENDER TIAP HALAMAN ==================== */
function renderPageData() {
  const total = state.tasks.length;
  const completedCount = state.tasks.filter(t => t.completed).length;
  const activeCount = total - completedCount;
  const percent = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  // Dashboard
  if (document.getElementById('display-username')) {
    document.getElementById('display-username').textContent = state.username;
    document.getElementById('dash-active-tasks').textContent = activeCount;
    document.getElementById('dash-focus-mins').textContent = state.focusMinutesToday;
    document.getElementById('dash-progress-text').textContent = `${completedCount} dari ${total} tugas selesai (${percent}%)`;
    document.getElementById('dash-progress-fill').style.width = `${percent}%`;

    const dashList = document.getElementById('dashboard-task-list');
    const activeTasks = state.tasks.filter(t => !t.completed).slice(0, 3);
    dashList.innerHTML = activeTasks.length === 0
      ? '<p style="font-size:13px;color:#7C7A92;">Semua tugas selesai! Kerja bagus 🎉</p>'
      : activeTasks.map(task => `
        <div class="task-item">
          <div class="task-left">
            <div class="task-checkbox" onclick="toggleTask(${task.id})"></div>
            <div class="task-info">
              <h4>${task.title}</h4>
              <div class="task-meta">
                <span class="badge badge-subject">${task.subject}</span>
                <span class="badge ${getPriorityClass(task.priority)}">${task.priority}</span>
                <span class="task-date">${task.dueLabel}</span>
              </div>
            </div>
          </div>
          <button class="btn-action-text btn-kerjakan" onclick="startFocusWithTask(${task.id})">Kerjakan</button>
        </div>
      `).join('');
  }

  // Tugas
  if (document.getElementById('full-task-list')) {
    document.querySelectorAll('.pill').forEach(p => {
      p.classList.toggle('active', p.dataset.filter === state.currentFilter);
    });

    let filtered = state.tasks;
    if (state.currentFilter === 'aktif') filtered = state.tasks.filter(t => !t.completed);
    if (state.currentFilter === 'selesai') filtered = state.tasks.filter(t => t.completed);

    document.getElementById('full-task-list').innerHTML = filtered.length === 0
      ? '<p style="font-size:13px;color:#7C7A92;">Tidak ada tugas di kategori ini.</p>'
      : filtered.map(task => `
        <div class="task-item">
          <div class="task-left">
            <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask(${task.id})">
              ${task.completed ? '✓' : ''}
            </div>
            <div class="task-info">
              <h4 class="${task.completed ? 'done' : ''}">${task.title}</h4>
              <div class="task-meta">
                <span class="badge badge-subject">${task.subject}</span>
                <span class="badge ${getPriorityClass(task.priority)}">${task.priority}</span>
                <span class="task-date">${task.dueLabel}</span>
              </div>
            </div>
          </div>
          <button class="btn-action-text btn-hapus" onclick="deleteTask(${task.id})">Hapus</button>
        </div>
      `).join('');
  }

  // Fokus dropdown
  const focusSelect = document.getElementById('focus-task-select');
  if (focusSelect) {
    const preselected = localStorage.getItem('sprintly_selected_focus_task') || focusSelect.value;
    focusSelect.innerHTML = '<option value="">Tanpa tugas tertentu</option>' +
      state.tasks.filter(t => !t.completed).map(t => `<option value="${t.id}">${t.title}</option>`).join('');
    if (preselected) {
      focusSelect.value = preselected;
      localStorage.removeItem('sprintly_selected_focus_task');
    }
  }

  // Statistik
  if (document.getElementById('stat-total-time')) {
    const hrs = Math.floor(state.totalFocusMinutesAllTime / 60);
    const mins = state.totalFocusMinutesAllTime % 60;
    document.getElementById('stat-total-time').textContent = `${hrs}j ${mins}m`;
    document.getElementById('stat-completed-tasks').textContent = completedCount;
  }

  // Pengaturan
  if (document.getElementById('set-username')) {
    document.getElementById('set-username').value = state.username;
    document.getElementById('set-focus-dur').value = state.focusDuration;
    document.getElementById('set-break-dur').value = state.breakDuration;
    document.getElementById('set-theme').value = state.theme;
  }
}

/* ==================== EVENT HALAMAN TUGAS ==================== */
const btnAddTask = document.getElementById('btn-add-task');
if (btnAddTask) {
  btnAddTask.addEventListener('click', () => {
    const titleInput = document.getElementById('input-task-title');
    const subjectInput = document.getElementById('input-task-subject');
    const dateInput = document.getElementById('input-task-date');
    const priorityInput = document.getElementById('input-task-priority');

    if (!titleInput.value.trim()) {
      alert('Masukkan judul tugas terlebih dahulu.');
      return;
    }

    let formattedDate = 'Hari ini';
    if (dateInput.value) {
      const d = new Date(dateInput.value);
      formattedDate = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    state.tasks.unshift({
      id: Date.now(),
      title: titleInput.value.trim(),
      subject: subjectInput.value.trim() || 'Umum',
      priority: priorityInput.value,
      dueLabel: formattedDate,
      completed: false
    });

    titleInput.value = '';
    subjectInput.value = '';
    saveState();
    renderPageData();
  });

  document.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', () => {
      state.currentFilter = pill.dataset.filter;
      saveState();
      renderPageData();
    });
  });
}

/* ==================== EVENT HALAMAN FOKUS ==================== */
const timerText = document.getElementById('timer-text');
if (timerText) {
  let timerMode = 'fokus';
  let totalSeconds = state.focusDuration * 60;
  let remainingSeconds = totalSeconds;
  let timerInterval = null;
  let isRunning = false;

  const timerRing = document.getElementById('timer-ring');
  const btnStart = document.getElementById('btn-timer-start');
  const FULL_DASH_ARRAY = 615.75;

  function updateTimerDisplay() {
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    timerText.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    const progressRatio = totalSeconds === 0 ? 0 : remainingSeconds / totalSeconds;
    timerRing.style.strokeDashoffset = FULL_DASH_ARRAY * (1 - progressRatio);
  }

  function setTimerMode(mode) {
    clearInterval(timerInterval);
    isRunning = false;
    btnStart.textContent = 'Mulai';
    timerMode = mode;

    document.getElementById('mode-fokus').classList.toggle('active', mode === 'fokus');
    document.getElementById('mode-istirahat').classList.toggle('active', mode === 'istirahat');

    totalSeconds = (mode === 'fokus' ? state.focusDuration : state.breakDuration) * 60;
    remainingSeconds = totalSeconds;
    updateTimerDisplay();
  }

  document.getElementById('mode-fokus').addEventListener('click', () => setTimerMode('fokus'));
  document.getElementById('mode-istirahat').addEventListener('click', () => setTimerMode('istirahat'));
  document.getElementById('btn-timer-reset').addEventListener('click', () => setTimerMode(timerMode));

  btnStart.addEventListener('click', () => {
    if (isRunning) {
      clearInterval(timerInterval);
      isRunning = false;
      btnStart.textContent = 'Lanjut';
    } else {
      isRunning = true;
      btnStart.textContent = 'Jeda';
      timerInterval = setInterval(() => {
        if (remainingSeconds > 0) {
          remainingSeconds--;
          updateTimerDisplay();
        } else {
          clearInterval(timerInterval);
          isRunning = false;
          btnStart.textContent = 'Mulai';
          if (timerMode === 'fokus') {
            state.focusMinutesToday += state.focusDuration;
            state.totalFocusMinutesAllTime += state.focusDuration;
            saveState();
            alert('Sesi fokus selesai! Waktunya istirahat sejenak.');
          } else {
            alert('Waktu istirahat selesai! Siap fokus lagi?');
          }
        }
      }, 1000);
    }
  });

  updateTimerDisplay();
}

/* ==================== EVENT HALAMAN PENGATURAN ==================== */
const setUsernameInput = document.getElementById('set-username');
if (setUsernameInput) {
  setUsernameInput.addEventListener('input', (e) => {
    state.username = e.target.value || 'Celin';
    saveState();
  });

  document.getElementById('set-focus-dur').addEventListener('change', (e) => {
    const val = parseInt(e.target.value);
    if (val > 0) {
      state.focusDuration = val;
      saveState();
    }
  });

  document.getElementById('set-break-dur').addEventListener('change', (e) => {
    const val = parseInt(e.target.value);
    if (val > 0) {
      state.breakDuration = val;
      saveState();
    }
  });

  document.getElementById('set-theme').addEventListener('change', (e) => {
    state.theme = e.target.value;
    saveState();
    applyTheme();
  });
}

applyTheme();
renderPageData();