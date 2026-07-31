// UI RENDER & INTERAKSI

import { state } from "./state.js";
import { escapeHTML, formatDueDate, formatTime, showToast } from "./utils.js";
import { apiToFrontend } from "./api.js";

// RENDER UTAMA
export function render() {
  if (!state.isLoggedIn) return;

  const filtered = getFilteredTodos();
  const progress = getProgress();
  const listEl = document.getElementById("todoList");

  if (listEl) {
    listEl.innerHTML = filtered.map((todo) => createTodoHTML(todo)).join("");
  }

  // Update Progress Ring
  const circumference = 2 * Math.PI * 18;
  const offset = circumference - (progress.pct / 100) * circumference;
  const ringFill = document.getElementById("progressRingFill");
  if (ringFill) ringFill.style.strokeDashoffset = offset;

  // Update Progress Text
  const progressText = document.getElementById("progressText");
  if (progressText) {
    progressText.textContent = `${progress.completed} dari ${progress.total} tugas selesai`;
  }

  const statsPercent = document.getElementById("statsPercentText");
  if (statsPercent) statsPercent.textContent = `${progress.pct}% selesai`;

  const statsBar = document.getElementById("statsBarFill");
  if (statsBar) statsBar.style.width = `${progress.pct}%`;

  const statsDetail = document.getElementById("statsDetail");
  if (statsDetail) {
    statsDetail.textContent = `${progress.completed} dari ${progress.total} tugas`;
  }

  // Update Bottom Nav Counts
  const navAll = document.getElementById("navAllCount");
  if (navAll) navAll.textContent = state.todos.length;

  const navToday = document.getElementById("navTodayCount");
  if (navToday) navToday.textContent = getTodayCount();

  const navImportant = document.getElementById("navImportantCount");
  if (navImportant) navImportant.textContent = getImportantCount();

  const navCompleted = document.getElementById("navCompletedCount");
  if (navCompleted) {
    navCompleted.textContent = state.todos.filter((t) => t.completed).length;
  }

  updateActiveStates();

  // UPDATE CATEGORY COUNTS DI SIDEBAR
  state.categories.forEach((cat) => {
    const el = document.getElementById(`catCount-${cat.id}`);
    if (el) {
      el.textContent = getCategoryCount(cat.id);
    }
  });

  const allCount = document.getElementById("catCount-all");
  if (allCount) {
    allCount.textContent = state.todos.filter((t) => !t.completed).length;
  }

  // Empty State
  const emptyEl = document.getElementById("emptyState");
  if (emptyEl) {
    emptyEl.style.display = filtered.length === 0 ? "flex" : "none";
  }
}

// GET FILTERED TODOS
export function getFilteredTodos() {
  let filtered = [...state.todos];

  if (state.currentFilter === "active") {
    filtered = filtered.filter((t) => !t.completed);
  } else if (state.currentFilter === "completed") {
    filtered = filtered.filter((t) => t.completed);
  }

  if (state.currentCategory !== "all") {
    filtered = filtered.filter(
      (t) => t.category_name === state.currentCategory,
    );
  }

  if (state.searchQuery) {
    const query = state.searchQuery.toLowerCase();
    filtered = filtered.filter((t) => t.title.toLowerCase().includes(query));
  }

  if (state.currentNav === "today") {
    const today = new Date().toDateString();
    filtered = filtered.filter(
      (t) => new Date(t.createdAt).toDateString() === today,
    );
  }

  if (state.currentNav === "important") {
    filtered = filtered.filter((t) => t.priority === "tinggi" && !t.completed);
  }

  if (state.currentNav === "completed") {
    filtered = filtered.filter((t) => t.completed);
  }

  return filtered;
}

//  PROGRESS & COUNTS
export function getProgress() {
  const total = state.todos.length;
  const completed = state.todos.filter((t) => t.completed).length;
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, pct };
}

export function getTodayCount() {
  const today = new Date().toDateString();
  return state.todos.filter(
    (t) => new Date(t.createdAt).toDateString() === today,
  ).length;
}

export function getImportantCount() {
  return state.todos.filter((t) => t.priority === "tinggi" && !t.completed)
    .length;
}

export function getCategoryCount(catId) {
  const targetId = Number(catId);

  return state.todos.filter((t) => {
    // Jangan hitung tugas yang sudah selesai
    if (t.completed) return false;

    // 1. Coba cocokkan berdasarkan ID (menghandle tipe number atau string)
    const matchById = Number(t.category) === targetId;

    // 2. Fallback: Jika ID tidak cocok, coba cocokkan berdasarkan nama kategori
    // (Ini untuk berjaga-jaga jika data dari API sedikit berbeda formatnya)
    const catObj = state.categories.find((c) => Number(c.id) === targetId);
    const matchByName = catObj && t.category_name === catObj.name;

    return matchById || matchByName;
  }).length;
}

//RENDER SIDEBAR, CHIPS, SELECT
export function renderSidebarCategories() {
  const container = document.getElementById("sidebarCategories");
  if (!container) return;

  let html = `
    <div class="sidebar-nav-item ${state.currentCategory === "all" ? "active" : ""}" data-cat="all" onclick="app.setCategory('all')">
      <span class="cat-dot" style="background:var(--text-muted)"></span> 
      Semua Kategori
      <span class="nav-count" id="catCount-all">${state.todos.filter((t) => !t.completed).length}</span>
    </div>`;

  state.categories.forEach((cat) => {
    const safeName = cat.name.replace(/'/g, "\\'");
    html += `
      <div class="sidebar-cat-item-wrapper" data-cat-id="${cat.id}">
        <div class="sidebar-nav-item sidebar-cat-item ${state.currentCategory === cat.name ? "active" : ""}" data-cat-name="${cat.name}">
          <div class="cat-main" onclick="app.setCategory('${cat.name}')">
            <span class="cat-dot" style="background:${cat.color}"></span>
            <span class="cat-name">${escapeHTML(cat.name)}</span>
            <span class="nav-count" id="catCount-${cat.id}">${getCategoryCount(cat.id)}</span>
          </div>
          <button class="cat-menu-btn" onclick="event.stopPropagation(); app.showCategoryMenu(event, {id:${cat.id}, name:'${safeName}', color:'${cat.color}'})">⋮</button>
        </div>
      </div>
    `;
  });
  container.innerHTML = html;
}

export function renderCategoryChips() {
  const container = document.getElementById("categoryChips");
  if (!container) return;

  let html = `<button class="cat-chip ${state.currentCategory === "all" ? "active" : ""}" data-cat="all" onclick="app.setCategory('all')">Semua</button>`;

  state.categories.forEach((cat) => {
    html += `
      <button class="cat-chip ${state.currentCategory === cat.name ? "active" : ""}" data-cat="${cat.name}" onclick="app.setCategory('${cat.name}')">
        <span class="chip-dot" style="background:${cat.color}"></span>${escapeHTML(cat.name)}
      </button>`;
  });
  container.innerHTML = html;
}

export function renderCategorySelect() {
  const select = document.getElementById("todoCategory");
  if (!select) return;

  select.innerHTML = '<option value="">Tanpa Kategori</option>';
  state.categories.forEach((cat) => {
    select.innerHTML += `<option value="${cat.id}" style="color:${cat.color}">${escapeHTML(cat.name)}</option>`;
  });
}

// CREATE TODO HTML
export function createTodoHTML(todo) {
  const cat = state.categories.find(
    (c) => Number(c.id) === Number(todo.category),
  );
  const catName = cat ? cat.name : todo.category_name || "Tanpa Kategori";
  const catColor = cat ? cat.color : todo.category_color || "#aaa";

  const priorityLabels = {
    rendah: "Rendah",
    sedang: "Sedang",
    tinggi: "Tinggi",
  };

  const timeStr = todo.createdAt ? formatTime(todo.createdAt) : "Baru saja";

  // 1. RENDER BADGE TENGAT WAKTU
  let dateBadgeHTML = "";
  if (todo.dueDate && !isNaN(new Date(todo.dueDate).getTime())) {
    const dateObj = new Date(todo.dueDate);
    const isOverdue = !todo.completed && dateObj.getTime() < Date.now();
    const dateStr = formatDueDate(dateObj);

    dateBadgeHTML = `
      <div class="todo-date-info ${isOverdue ? "overdue" : ""}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        <span>${isOverdue ? "Terlewat: " : ""}${dateStr}</span>
        ${todo.alarm ? `<span class="alarm-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></span>` : ""}
      </div>`;
  }

  // 2. RENDER INDIKATOR ATTACHMENT
  let attachmentHTML = "";
  if (todo.attachment && typeof todo.attachment === "string") {
    const fileName = todo.attachment.split("/").pop();
    attachmentHTML = `
      <span class="todo-badge" style="background: var(--accent-soft); color: var(--accent);">
        📎 <a href="${todo.attachment}" target="_blank" style="color: inherit; text-decoration: none;">${escapeHTML(fileName)}</a>
      </span>
    `;
  }

  // 3. RENDER DESKRIPSI
  const descHTML = todo.description
    ? `<div class="todo-description">${escapeHTML(todo.description)}</div>`
    : "";

  // 4. KEMBALIKAN STRING HTML LENGKAP
  return `
    <div class="todo-item priority-${todo.priority} ${todo.completed ? "completed" : ""}" data-id="${todo.id}">
      <div class="todo-check ${todo.completed ? "checked" : ""}" onclick="app.toggleTodo('${todo.id}')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <div class="todo-body">
        <div class="todo-title">${escapeHTML(todo.title)}</div>
        ${descHTML}
        <div class="todo-meta">
          ${dateBadgeHTML}
          ${attachmentHTML}
          <span class="todo-badge" style="background:${catColor}20; color:${catColor};">${escapeHTML(catName)}</span>
          <span class="todo-badge badge-priority-${todo.priority}">${priorityLabels[todo.priority] || "Sedang"}</span>
          <span class="todo-time-created">${timeStr}</span>
        </div>
      </div>
      <div class="todo-actions">
        <button class="todo-action-btn" onclick="app.openEditModal('${todo.id}')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="todo-action-btn delete-btn" onclick="app.openConfirm('${todo.id}')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
      </div>
    </div>`;
}

//  ACTIVE STATES
export function updateActiveStates() {
  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.filter === state.currentFilter);
  });

  document.querySelectorAll(".bottom-nav-item[data-bnav]").forEach((item) => {
    item.classList.toggle("active", item.dataset.bnav === state.currentFilter);
  });

  document.querySelectorAll(".sidebar-nav-item[data-nav]").forEach((item) => {
    item.classList.toggle("active", item.dataset.nav === state.currentNav);
  });

  document.querySelectorAll(".cat-chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.cat === state.currentCategory);
  });

  document.querySelectorAll(".sidebar-cat-item").forEach((item) => {
    item.classList.toggle(
      "active",
      item.dataset.catName === state.currentCategory,
    );
  });
}

//  UI SHOW/HIDE
export function showAppUI() {
  document
    .querySelectorAll(".main-content, .sidebar, .fab, .bottom-nav")
    .forEach((el) => {
      el.style.display = "";
    });
}

export function hideAppUI() {
  document
    .querySelectorAll(".main-content, .sidebar, .fab, .bottom-nav")
    .forEach((el) => {
      el.style.display = "none";
    });
}

//  MODALS
export function openModal() {
  const modal = document.getElementById("todoModal");
  if (modal) modal.classList.add("show");
}

export function closeModal() {
  const modal = document.getElementById("todoModal");
  if (modal) modal.classList.remove("show");
  state.editingId = null;
}

export function openConfirm(id) {
  const modalTitle = document.querySelector("#confirmModal .modal-title");
  const confirmText = document.getElementById("confirmText");
  const confirmBtn = document.querySelector("#confirmModal .btn-submit");
  const iconContainer = document.querySelector(
    "#confirmModal .modal-content > div:first-child",
  );

  if (iconContainer) iconContainer.style.display = "flex";
  if (modalTitle) modalTitle.textContent = "Hapus Tugas?";

  if (confirmBtn) {
    confirmBtn.textContent = "Hapus";
    confirmBtn.style.background = "var(--danger)";
  }

  state.pendingDeleteId = parseInt(id);
  const todo = state.todos.find((t) => t.id == state.pendingDeleteId);

  if (todo) {
    confirmText.textContent = `"${todo.title}" akan dihapus permanen.`;
  }

  const modal = document.getElementById("confirmModal");
  if (modal) modal.classList.add("show");
}

export function closeConfirm() {
  state.pendingDeleteId = null;
  state.pendingLogout = false;
  const modal = document.getElementById("confirmModal");
  if (modal) modal.classList.remove("show");
}
