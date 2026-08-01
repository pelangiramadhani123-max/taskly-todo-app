// TASKLY - ENTRY POINT
import { state, updateURL, loadStateFromURL } from "./modules/state.js";
import { DEFAULT_CATEGORIES } from "./modules/config.js";
import { showToast } from "./modules/utils.js";
import {
  fetchWithAuth,
  fetchCategories as apiFetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
  apiToFrontend,
  frontendToApi,
} from "./modules/api.js";
import { login, register, logout, getToken } from "./modules/auth.js";
import {
  render,
  renderSidebarCategories,
  renderCategoryChips,
  renderCategorySelect,
  createTodoHTML,
  updateActiveStates,
  getFilteredTodos,
  getProgress,
  getTodayCount,
  getImportantCount,
  getCategoryCount,
  openModal,
  closeModal,
  openConfirm,
  closeConfirm,
  showAppUI,
  hideAppUI,
} from "./modules/ui.js";
import {
  applyTheme,
  toggleTheme,
  updateGreeting,
  loadTheme,
  saveTheme,
} from "./modules/theme.js";
import {
  initAlarmSystem,
  requestNotificationPermission,
} from "./modules/notifications.js";
import { bindEvents } from "./modules/events.js";

window.state = state;

// GLOBAL FUNCTIONS (untuk attachment)
window.removeAttachment = function () {
  const fileInput = document.getElementById("todoAttachment");
  const currentDiv = document.getElementById("currentAttachment");
  const flag = document.getElementById("removeAttachmentFlag");

  if (fileInput) fileInput.value = "";
  if (currentDiv) currentDiv.style.display = "none";
  if (flag) flag.value = "true";
};

// CLASS TODOAPP

class TodoApp {
  constructor() {
    if (typeof window.djangoToken !== "undefined" && window.djangoToken) {
      localStorage.setItem("token", window.djangoToken);
      console.log(" Token dari Django Session disinkronkan ke localStorage");
    }

    this.token = getToken();
    state.token = this.token;
    state.isLoggedIn = !!this.token;

    if (window.location.pathname === "/dashboard/") {
      if (!this.token) {
        console.warn(" Tidak ada token, redirect ke landing page");
        window.location.href = "/";
        return;
      }
    } else {
      if (!this.token) {
        console.log("No token, showing auth modal");
        this.applyTheme();
        this.showAuthModal();
        return;
      }
    }

    console.log("Token exists, initializing app");
    try {
      this.init()
        .then(() => console.log(" init completed successfully"))
        .catch((err) => console.error(" init error:", err));
    } catch (err) {
      console.error(" CRITICAL ERROR calling init:", err);
    }
  }

  //  DELEGASI KE MODUL
  showAppUI() {
    showAppUI();
  }
  hideAppUI() {
    hideAppUI();
  }
  applyTheme() {
    applyTheme();
  }
  toggleTheme() {
    toggleTheme();
  }
  updateGreeting() {
    updateGreeting();
  }
  showToast(msg, type) {
    showToast(msg, type);
  }
  openModal() {
    openModal();
  }
  closeModal() {
    closeModal();
  }
  openConfirm(id) {
    openConfirm(id);
  }
  closeConfirm() {
    closeConfirm();
  }
  render() {
    render();
  }
  renderSidebarCategories() {
    renderSidebarCategories();
  }
  renderCategoryChips() {
    renderCategoryChips();
  }
  renderCategorySelect() {
    renderCategorySelect();
  }
  createTodoHTML(todo) {
    return createTodoHTML(todo);
  }
  updateActiveStates() {
    updateActiveStates();
  }
  getFilteredTodos() {
    return getFilteredTodos();
  }
  getProgress() {
    return getProgress();
  }
  getTodayCount() {
    return getTodayCount();
  }
  getImportantCount() {
    return getImportantCount();
  }
  getCategoryCount(catId) {
    return getCategoryCount(catId);
  }
  initAlarmSystem() {
    initAlarmSystem();
  }
  requestNotificationPermission() {
    return requestNotificationPermission();
  }
  bindEvents() {
    bindEvents(this);
  }

  //  AUTH MODAL (LENGKAP)
  showAuthModal() {
    try {
      console.log(" showAuthModal started");
      this.hideAppUI();

      const oldModal = document.getElementById("authModal");
      if (oldModal) oldModal.remove();

      const authModal = document.createElement("div");
      authModal.id = "authModal";
      authModal.className = "modal-overlay";
      authModal.innerHTML = `
        <div class="modal-content" style="max-width: 420px; position: relative;">
          <button id="closeAuthModalBtn" style="position: absolute; top: 12px; right: 16px; background: none; border: none; font-size: 24px; cursor: pointer; color: var(--text-muted);">&times;</button>
          <h2 class="modal-title" id="authModalTitle">Login</h2>
          <form id="authForm">
            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="email" id="authEmail" class="form-input" required>
            </div>
            <div id="registerFields" style="display:none;">
              <div class="form-group">
                <label class="form-label">Username</label>
                <input type="text" id="authUsername" class="form-input">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Password</label>
              <div class="password-wrapper" style="position: relative;">
                <input type="password" id="authPassword" class="form-input" style="padding-right: 40px; width: 100%;" required>
                <button type="button" class="toggle-password-btn" data-target="authPassword" style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; padding: 0; cursor: pointer; color: var(--text-muted);">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="3"></circle>
                    <path d="M3 12c4-8 14-8 18 0"></path>
                  </svg>
                </button>
              </div>
            </div>
            <div id="registerPasswordConfirmField" style="display:none;">
              <div class="form-group">
                <label class="form-label">Konfirmasi Password</label>
                <div class="password-wrapper" style="position: relative;">
                  <input type="password" id="authPassword2" class="form-input" style="padding-right: 40px; width: 100%;">
                  <button type="button" class="toggle-password-btn" data-target="authPassword2" style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; padding: 0; cursor: pointer; color: var(--text-muted);">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="3"></circle>
                      <path d="M3 12c4-8 14-8 18 0"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" id="switchAuthBtn" class="btn-cancel">Daftar</button>
              <button type="submit" class="btn-submit">Login</button>
            </div>
            <p style="text-align:center; margin-top:12px;">
              <a href="#" id="forgotPasswordLink" style="color:var(--accent);">Lupa password?</a>
            </p>
          </form>
        </div>
      `;
      document.body.appendChild(authModal);

      authModal.querySelectorAll(".toggle-password-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          const targetId = btn.dataset.target;
          const input = document.getElementById(targetId);
          if (!input) return;
          const isPassword = input.type === "password";
          input.type = isPassword ? "text" : "password";
          const svg = btn.querySelector("svg");
          if (isPassword) {
            svg.innerHTML =
              '<circle cx="12" cy="12" r="3"></circle><path d="M3 12c4-8 14-8 18 0"></path><line x1="3" y1="3" x2="21" y2="21" stroke="currentColor" stroke-width="2"/>';
          } else {
            svg.innerHTML =
              '<circle cx="12" cy="12" r="3"></circle><path d="M3 12c4-8 14-8 18 0"></path>';
          }
        });
      });

      authModal.classList.add("show");

      document.getElementById("closeAuthModalBtn").onclick = () =>
        authModal.classList.remove("show");

      let isLogin = true;

      const titleEl = document.getElementById("authModalTitle");
      const submitBtn = authModal.querySelector(".btn-submit");
      const switchBtn = document.getElementById("switchAuthBtn");
      const form = document.getElementById("authForm");
      const registerFields = document.getElementById("registerFields");
      const registerPasswordField = document.getElementById(
        "registerPasswordConfirmField",
      );
      const emailInput = document.getElementById("authEmail");
      const passInput = document.getElementById("authPassword");
      const usernameInput = document.getElementById("authUsername");
      const pass2Input = document.getElementById("authPassword2");

      const switchMode = () => {
        isLogin = !isLogin;
        titleEl.textContent = isLogin ? "Login" : "Daftar";
        submitBtn.textContent = isLogin ? "Login" : "Daftar";
        switchBtn.textContent = isLogin ? "Daftar" : "Login";
        registerFields.style.display = isLogin ? "none" : "block";
        registerPasswordField.style.display = isLogin ? "none" : "block";
        if (!isLogin) {
          usernameInput.required = true;
          pass2Input.required = true;
        } else {
          usernameInput.required = false;
          pass2Input.required = false;
        }
      };
      switchBtn.onclick = switchMode;

      document.getElementById("forgotPasswordLink").onclick = (e) => {
        e.preventDefault();
        this.showToast("Fitur lupa password akan segera hadir", "info");
      };

      form.onsubmit = async (e) => {
        e.preventDefault();
        const email = emailInput.value.trim();
        const password = passInput.value.trim();
        if (isLogin) {
          if (!email || !password) {
            this.showToast("Email dan password wajib diisi", "error");
            return;
          }
          try {
            const res = await fetch(window.location.origin + "/api/login/", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email, password }),
            });
            const data = await res.json();
            if (res.ok && data.token) {
              localStorage.setItem("token", data.token);
              this.token = data.token;
              this.user = data.username;
              authModal.classList.remove("show");
              state.isLoggedIn = true;
              this.showAppUI();
              this.init();
            } else {
              this.showToast(data.error || "Login gagal", "error");
            }
          } catch (err) {
            this.showToast("Gagal terhubung ke server", "error");
          }
        } else {
          const username = usernameInput.value.trim();
          const password2 = pass2Input.value.trim();
          if (!email || !password || !username || !password2) {
            this.showToast("Semua field harus diisi", "error");
            return;
          }
          if (password !== password2) {
            this.showToast("Password tidak cocok", "error");
            return;
          }
          try {
            const res = await fetch(window.location.origin + "/api/register/", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ username, email, password, password2 }),
            });
            const data = await res.json();
            if (res.ok && data.token) {
              localStorage.setItem("token", data.token);
              this.token = data.token;
              this.user = data.username;
              authModal.classList.remove("show");
              state.isLoggedIn = true;
              this.showAppUI();
              this.init();
            } else {
              this.showToast(data.error || "Registrasi gagal", "error");
            }
          } catch (err) {
            this.showToast("Gagal terhubung ke server", "error");
          }
        }
      };

      console.log("showAuthModal finished successfully");
    } catch (e) {
      console.error("ERROR in showAuthModal:", e);
    }
  }

  //  LOGOUT
  showLogoutConfirm() {
    if (window.confirm("Apakah Anda yakin ingin logout?")) {
      this.doLogout();
    }
  }

  logout() {
    this.showLogoutConfirm();
  }

  async doLogout() {
    try {
      const response = await fetch(window.location.origin + "/api/logout/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        cache: "no-store", // PENTING: Jangan gunakan cache
      });
      console.log(" Backend logout status:", response.status);
    } catch (error) {
      console.error("Gagal logout di backend:", error);
    } finally {
      // 1. Hapus semua data di frontend
      localStorage.removeItem("token");
      this.token = null;
      state.token = null;
      state.isLoggedIn = false;
      state.todos = [];
      state.categories = [];
      window.djangoToken = "";

      // 2. PENTING: Gunakan href dengan timestamp untuk memaksa browser memuat ulang halaman dari server (bypass bfcache)
      window.location.href = "/?logged_out=" + Date.now();
    }
  }
  //  API WRAPPER
  async fetchWithAuth(endpoint, options = {}) {
    return fetchWithAuth(endpoint, this.token, options);
  }

  //  CATEGORIES
  async fetchCategories() {
    const data = await apiFetchCategories(this.token);
    state.categories = data;
    if (state.categories.length === 0) {
      await this.createDefaultCategories();
      const data2 = await apiFetchCategories(this.token);
      state.categories = data2;
    }
    this.renderSidebarCategories();
    this.renderCategoryChips();
    this.renderCategorySelect();
  }

  async createDefaultCategories() {
    const defaults = DEFAULT_CATEGORIES;
    for (const cat of defaults) {
      try {
        await createCategory(this.token, cat.name, cat.color);
      } catch (e) {}
    }
  }

  //  TASKS
  async fetchTodos() {
    const tasks = await fetchTasks(this.token);
    state.todos = tasks.map(apiToFrontend);
    return state.todos;
  }

  async createTodo(todoData) {
    const newTask = await createTask(this.token, frontendToApi(todoData));
    const newTodo = apiToFrontend(newTask);
    state.todos.unshift(newTodo);
    return newTodo;
  }

  async updateTodo(id, todoData) {
    const updatedTask = await updateTask(
      this.token,
      id,
      frontendToApi(todoData),
    );
    const updatedTodo = apiToFrontend(updatedTask);
    const index = state.todos.findIndex((t) => t.id == id);
    if (index !== -1) state.todos[index] = updatedTodo;
    return updatedTodo;
  }

  async deleteTodo(id) {
    try {
      const ok = await deleteTask(this.token, id);
      if (ok) {
        state.todos = state.todos.filter((t) => t.id != id);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Delete error:", error);
      this.showToast("Gagal menghapus tugas", "error");
      return false;
    }
  }

  //  CATEGORY CRUD
  async addCategory(name, color) {
    const newCat = await createCategory(this.token, name, color);
    state.categories.push(newCat);
    this.renderSidebarCategories();
    this.renderCategoryChips();
    this.renderCategorySelect();
    this.showToast(`Kategori "${name}" ditambahkan`, "success");
  }

  async updateCategory(id, name, color) {
    const updated = await updateCategory(this.token, id, name, color);
    const index = state.categories.findIndex((c) => c.id === id);
    if (index !== -1) state.categories[index] = updated;
    this.renderSidebarCategories();
    this.renderCategoryChips();
    this.renderCategorySelect();
    this.showToast(`Kategori "${name}" diperbarui`, "success");
  }

  async deleteCategory(id) {
    if (
      !confirm(
        "Hapus kategori ini? Tugas dengan kategori ini akan menjadi tanpa kategori.",
      )
    )
      return;
    await deleteCategory(this.token, id);
    state.categories = state.categories.filter((c) => c.id !== id);
    if (state.currentCategory == id) this.setCategory("all");
    this.renderSidebarCategories();
    this.renderCategoryChips();
    this.renderCategorySelect();
    this.render();
    this.showToast("Kategori dihapus", "info");
  }

  //  FILTERS & NAV
  setFilter(filter) {
    state.currentFilter = filter;
    this.updateURL();
    this.render();
  }
  setNav(nav) {
    state.currentNav = nav;
    this.updateURL();
    this.render();
  }
  setCategory(catName) {
    state.currentCategory = catName;
    this.updateURL();
    this.render();
  }

  //  UI ACTIONS (CRUD)
  async toggleTodo(id) {
    try {
      const todo = state.todos.find((t) => t.id == id);
      if (!todo) return;
      const updated = { ...todo, completed: !todo.completed };
      await this.updateTodo(id, updated);
      this.render();
      if (updated.completed) this.showToast("Tugas selesai!", "success");
    } catch (error) {
      console.error("Toggle error:", error);
      this.showToast("Gagal mengubah status tugas", "error");
    }
  }

  async saveTodo() {
    const title = document.getElementById("todoTitleInput").value.trim();
    if (!title) return;

    const description =
      document.getElementById("todoDescription")?.value.trim() || "";
    const priority = document.getElementById("todoPriority").value;
    let catId = document.getElementById("todoCategory").value;
    catId = catId ? parseInt(catId) : null;
    const dateVal = document.getElementById("todoDueDate").value;
    const alarmVal = document.getElementById("todoAlarm").checked;
    let dueDate = dateVal ? new Date(dateVal).getTime() : null;

    // === AMBIL FILE & FLAG HAPUS ===
    const fileInput = document.getElementById("todoAttachment");
    const file = fileInput?.files[0] || null;
    const removeFlag =
      document.getElementById("removeAttachmentFlag")?.value === "true";

    // === BUAT FORMDATA ===
    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("priority", priority);
    if (catId) formData.append("category_id", catId);
    if (dueDate) formData.append("due_date", new Date(dueDate).toISOString());
    formData.append("is_completed", "false");
    formData.append("is_alarm", alarmVal ? "true" : "false");

    if (file) {
      formData.append("attachment", file);
    }
    if (removeFlag) {
      formData.append("remove_attachment", "true");
    }

    try {
      let response;
      if (state.editingId) {
        // === UPDATE ===
        response = await this.fetchWithAuth(`tasks/${state.editingId}/`, {
          method: "PUT",
          body: formData, // <-- Kirim FormData, bukan JSON
        });
        const updatedTask = await response.json();
        const updatedTodo = apiToFrontend(updatedTask);
        const index = state.todos.findIndex((t) => t.id == state.editingId);
        if (index !== -1) state.todos[index] = updatedTodo;
        this.showToast("Tugas diperbarui", "success");
      } else {
        // === CREATE ===
        response = await this.fetchWithAuth("tasks/", {
          method: "POST",
          body: formData, // <-- Kirim FormData, bukan JSON
        });
        const newTask = await response.json();
        const newTodo = apiToFrontend(newTask);
        state.todos.unshift(newTodo);
        this.showToast("Tugas ditambahkan", "success");
      }

      this.closeModal();
      this.renderSidebarCategories();
      this.renderCategoryChips();
      this.render();
    } catch (error) {
      console.error("Save error:", error);
      this.showToast("Gagal menyimpan tugas", "error");
    }
  }

  async confirmDelete() {
    const id = state.pendingDeleteId;

    if (state.pendingLogout) {
      state.pendingLogout = false;
      this.closeConfirm();
      this.doLogout();
      return;
    }

    if (!id) return;

    this.closeConfirm();

    const el = document.querySelector(`[data-id="${id}"]`);
    if (el) {
      el.classList.add("todo-exit");
      setTimeout(async () => {
        const success = await this.deleteTodo(id);
        if (success) {
          this.renderSidebarCategories();
          this.renderCategoryChips();
          this.render();
          this.showToast("Tugas dihapus", "info");
        } else {
          el.classList.remove("todo-exit");
        }
      }, 300);
    } else {
      // Elemen tidak ada di DOM, langsung hapus dari state
      const success = await this.deleteTodo(id);
      if (success) {
        this.render();
        this.showToast("Tugas dihapus", "info");
      }
    }
  }

  //  MODALS
  openAddModal() {
    state.editingId = null;
    document.getElementById("modalTitle").textContent = "Tambah Tugas Baru";
    document.getElementById("modalSubmitBtn").textContent = "Simpan Tugas";
    document.getElementById("todoTitleInput").value = "";
    const descField = document.getElementById("todoDescription");
    if (descField) descField.value = "";
    document.getElementById("todoPriority").value = "sedang";
    this.renderCategorySelect();
    document.getElementById("todoCategory").value = "";
    document.getElementById("todoDueDate").value = "";
    document.getElementById("todoAlarm").checked = false;

    // Reset attachment
    const fileInput = document.getElementById("todoAttachment");
    if (fileInput) fileInput.value = "";
    const currentDiv = document.getElementById("currentAttachment");
    if (currentDiv) currentDiv.style.display = "none";
    const flag = document.getElementById("removeAttachmentFlag");
    if (flag) flag.value = "false";

    this.openModal();
  }

  openEditModal(id) {
    try {
      const todo = state.todos.find((t) => t.id == id);
      if (!todo) {
        this.showToast("Tugas tidak ditemukan", "error");
        return;
      }
      state.editingId = id;
      document.getElementById("modalTitle").textContent = "Edit Tugas";
      document.getElementById("modalSubmitBtn").textContent = "Perbarui Tugas";
      document.getElementById("todoTitleInput").value = todo.title;
      const descField = document.getElementById("todoDescription");
      if (descField) descField.value = todo.description || "";
      document.getElementById("todoPriority").value = todo.priority;
      this.renderCategorySelect();
      document.getElementById("todoCategory").value = todo.category || "";
      if (todo.dueDate) {
        const d = new Date(todo.dueDate);
        d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
        document.getElementById("todoDueDate").value = d
          .toISOString()
          .slice(0, 16);
      } else {
        document.getElementById("todoDueDate").value = "";
      }
      document.getElementById("todoAlarm").checked = todo.alarm || false;

      // === TAMPILKAN ATTACHMENT JIKA ADA ===
      const currentDiv = document.getElementById("currentAttachment");
      const flag = document.getElementById("removeAttachmentFlag");
      const link = document.getElementById("attachmentLink");

      if (todo.attachment) {
        currentDiv.style.display = "block";
        if (link) {
          link.href = todo.attachment;
          link.textContent = todo.attachment.split("/").pop();
        }
        if (flag) flag.value = "false";
      } else {
        currentDiv.style.display = "none";
        if (flag) flag.value = "false";
      }

      this.openModal();
    } catch (error) {
      console.error("Open edit modal error:", error);
      this.showToast("Gagal membuka form edit", "error");
    }
  }

  //  CATEGORY MENU
  showCategoryMenu(event, cat) {
    const existing = document.querySelector(".category-context-menu");
    if (existing) existing.remove();
    const menu = document.createElement("div");
    menu.className = "category-context-menu";
    menu.innerHTML = `<div class="context-menu-item" data-action="edit">✏️ Edit</div><div class="context-menu-item" data-action="delete">🗑️ Hapus</div>`;
    const btn = event.target.closest(".cat-menu-btn");
    const rect = btn.getBoundingClientRect();
    menu.style.position = "absolute";
    menu.style.left = rect.left - 100 + "px";
    menu.style.top = rect.bottom + 5 + "px";
    menu.style.backgroundColor = "var(--card)";
    menu.style.border = "1px solid var(--border)";
    menu.style.borderRadius = "8px";
    menu.style.boxShadow = "0 4px 12px rgba(0,0,0,0.3)";
    menu.style.zIndex = "1000";
    menu.style.minWidth = "100px";
    document.body.appendChild(menu);
    const handle = (e) => {
      const action = e.target.closest(".context-menu-item")?.dataset.action;
      if (action === "edit") this.showEditCategoryModal(cat);
      else if (action === "delete") this.deleteCategory(cat.id);
      menu.remove();
      document.removeEventListener("click", outside);
    };
    const outside = (e) => {
      if (!menu.contains(e.target) && e.target !== btn) {
        menu.remove();
        document.removeEventListener("click", outside);
      }
    };
    menu.addEventListener("click", handle);
    setTimeout(() => document.addEventListener("click", outside), 0);
  }

  showEditCategoryModal(cat) {
    let modal = document.getElementById("editCatModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "editCatModal";
      modal.className = "modal-overlay";
      modal.innerHTML = `
        <div class="modal-content" style="max-width: 360px;">
          <h2 class="modal-title">Edit Kategori</h2>
          <form id="editCatForm">
            <div class="form-group"><label class="form-label">Nama Kategori</label><input type="text" id="editCatName" class="form-input" maxlength="50" required></div>
            <div class="form-group"><label class="form-label">Warna (hex)</label><input type="color" id="editCatColor" class="form-input"></div>
            <div class="modal-actions"><button type="button" class="btn-cancel" onclick="app.closeEditCategoryModal()">Batal</button><button type="submit" class="btn-submit">Simpan</button></div>
          </form>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) this.closeEditCategoryModal();
      });
      const form = document.getElementById("editCatForm");
      form.onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById("editCatName").value.trim();
        const color = document.getElementById("editCatColor").value;
        if (!name) return;
        await this.updateCategory(this.editingCategoryId, name, color);
        this.closeEditCategoryModal();
      };
    }
    document.getElementById("editCatName").value = cat.name;
    document.getElementById("editCatColor").value = cat.color;
    this.editingCategoryId = cat.id;
    modal.classList.add("show");
  }

  closeEditCategoryModal() {
    const modal = document.getElementById("editCatModal");
    if (modal) modal.classList.remove("show");
    this.editingCategoryId = null;
  }

  showAddCategoryModal() {
    let modal = document.getElementById("addCatModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "addCatModal";
      modal.className = "modal-overlay";
      modal.innerHTML = `
        <div class="modal-content" style="max-width: 360px;">
          <h2 class="modal-title">Tambah Kategori</h2>
          <form id="addCatForm">
            <div class="form-group"><label class="form-label">Nama Kategori</label><input type="text" id="catName" class="form-input" maxlength="50" required></div>
            <div class="form-group"><label class="form-label">Warna (hex)</label><input type="color" id="catColor" class="form-input" value="#4DA6FF"></div>
            <div class="modal-actions"><button type="button" class="btn-cancel" onclick="app.closeAddCategoryModal()">Batal</button><button type="submit" class="btn-submit">Simpan</button></div>
          </form>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) this.closeAddCategoryModal();
      });
      const form = document.getElementById("addCatForm");
      form.onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById("catName").value.trim();
        const color = document.getElementById("catColor").value;
        if (!name) return;
        await this.addCategory(name, color);
        this.closeAddCategoryModal();
      };
    }
    modal.classList.add("show");
  }

  closeAddCategoryModal() {
    const modal = document.getElementById("addCatModal");
    if (modal) modal.classList.remove("show");
  }

  addAddCategoryButton() {
    setTimeout(() => {
      if (document.getElementById("addCategoryBtn")) return;
      const sidebar = document.querySelector(".sidebar");
      if (!sidebar) return;
      const target = document.getElementById("sidebarCategories");
      const btn = document.createElement("button");
      btn.id = "addCategoryBtn";
      btn.className = "btn-primary";
      btn.style.marginTop = "16px";
      btn.style.width = "100%";
      btn.innerHTML = "+ Tambah Kategori";
      btn.onclick = () => this.showAddCategoryModal();
      if (target && target.parentNode)
        target.insertAdjacentElement("afterend", btn);
      else sidebar.appendChild(btn);
    }, 200);
  }

  //  INIT
  async init() {
    console.log(" init() STARTED");
    try {
      this.showAppUI();
      this.applyTheme();
      this.updateGreeting();
      this.loadStateFromURL();
      await this.fetchCategories();
      await this.fetchTodos();
      this.renderSidebarCategories();
      this.renderCategoryChips();
      this.renderCategorySelect();
      this.render();
      this.bindEvents();
      this.initAlarmSystem();
      this.addAddCategoryButton();
      console.log(" init() COMPLETED");
    } catch (error) {
      console.error(" ERROR in init():", error);
    }
  }

  //  STATE HELPERS
  updateURL() {
    updateURL();
  }
  loadStateFromURL() {
    loadStateFromURL();
  }
}

// INSTANTIATE
let app;
window.addEventListener("DOMContentLoaded", () => {
  app = new TodoApp();
  window.app = app;
});

// GLOBAL ERROR HANDLERS

window.addEventListener("error", (e) => {
  console.error(" GLOBAL ERROR:", e.error);
  console.error("Stack:", e.error.stack);
});

window.addEventListener("unhandledrejection", (e) => {
  console.error(" UNHANDLED PROMISE REJECTION:", e.reason);
});
