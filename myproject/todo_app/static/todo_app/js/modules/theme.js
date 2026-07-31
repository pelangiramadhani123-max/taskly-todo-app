// THEME & GREETING
import { state } from "./state.js";

export function loadTheme() {
  return localStorage.getItem("taskly-theme") || "dark";
}

export function saveTheme() {
  localStorage.setItem("taskly-theme", state.theme);
}

export function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  const isDark = state.theme === "dark";
  document.documentElement.style.setProperty(
    "--theme-invert",
    isDark ? "1" : "0",
  );
  const sunPath =
    '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
  const moonPath =
    '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
  const iconPath = isDark ? sunPath : moonPath;
  const themeIcon = document.getElementById("themeIcon");
  if (themeIcon) themeIcon.innerHTML = iconPath;
  const bottomThemeIcon = document.getElementById("bottomThemeIcon");
  if (bottomThemeIcon) bottomThemeIcon.innerHTML = iconPath;
}

export function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveTheme();
  applyTheme();
}

export function updateGreeting() {
  const hour = new Date().getHours();
  let greeting =
    hour < 11
      ? "Selamat Pagi"
      : hour < 15
        ? "Selamat Siang"
        : hour < 18
          ? "Selamat Sore"
          : "Selamat Malam";
  const greetingEl = document.getElementById("greetingText");
  if (greetingEl) greetingEl.textContent = greeting;
  const dateEl = document.getElementById("dateText");
  if (dateEl)
    dateEl.textContent = new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
}
