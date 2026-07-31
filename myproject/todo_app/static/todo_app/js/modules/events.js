// EVENT BINDING
import { state, loadStateFromURL } from "./state.js";
import { render } from "./ui.js";

export function bindEvents(appInstance) {
  // 1. Search input
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value.trim();
      appInstance.updateURL();
      appInstance.render();
    });
  }

  // 2. Form todo
  const todoForm = document.getElementById("todoForm");
  if (todoForm) {
    todoForm.addEventListener("submit", (e) => {
      e.preventDefault();
      appInstance.saveTodo();
    });
  }

  // 3. Alarm & date
  const alarmCheck = document.getElementById("todoAlarm");
  const dateInput = document.getElementById("todoDueDate");
  if (alarmCheck && dateInput) {
    alarmCheck.addEventListener("change", () => {
      if (alarmCheck.checked && !dateInput.value) {
        appInstance.showToast(
          "Harap pilih tenggat waktu terlebih dahulu",
          "info",
        );
        dateInput.focus();
        alarmCheck.checked = false;
      } else if (alarmCheck.checked) {
        appInstance.requestNotificationPermission();
      }
    });
    dateInput.addEventListener("change", () => {
      if (!dateInput.value) alarmCheck.checked = false;
    });
  }

  // 4. Modal clicks (Tutup modal jika klik di luar area konten)
  const todoModal = document.getElementById("todoModal");
  if (todoModal) {
    todoModal.addEventListener("click", (e) => {
      if (e.target === todoModal) appInstance.closeModal();
    });
  }

  const confirmModal = document.getElementById("confirmModal");
  if (confirmModal) {
    confirmModal.addEventListener("click", (e) => {
      if (e.target === confirmModal) appInstance.closeConfirm();
    });
  }

  // Event Listener untuk Tombol Logout
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      appInstance.showLogoutConfirm();
    });
  }

  // 6. Popstate (Menangani tombol Back/Forward browser)
  window.addEventListener("popstate", () => {
    loadStateFromURL();
    render();
  });

  // 7. Escape key (Menutup modal dengan tombol Esc di keyboard)
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      appInstance.closeModal();
      appInstance.closeConfirm();
    }
  });
}
