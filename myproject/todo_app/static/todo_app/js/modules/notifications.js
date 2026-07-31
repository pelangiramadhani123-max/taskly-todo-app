// NOTIFIKASI & ALARM
import { state } from "./state.js";
import { showToast } from "./utils.js";

export function initAlarmSystem() {
  setInterval(() => checkAlarms(), 10000);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      console.log("Tab Taskly aktif kembali, mengecek alarm yang tertunda...");
      checkAlarms();
    }
  });

  window.addEventListener("focus", () => {
    checkAlarms();
  });
}

export async function requestNotificationPermission() {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission !== "denied") {
    const permission = await Notification.requestPermission();
    return permission === "granted";
  }
  return false;
}

export function checkAlarms() {
  const now = Date.now();

  state.todos.forEach((todo) => {
    if (
      todo.dueDate &&
      todo.alarm &&
      !todo.notified &&
      !todo.completed &&
      now >= todo.dueDate
    ) {
      sendNotification(todo);
      todo.notified = true;
    }
  });
}

export function sendNotification(todo) {
  const logoUrl = window.TASKLY_LOGO_URL || "";

  const n = new Notification("Pengingat Tugas Taskly ⏰", {
    body: `Saatnya menyelesaikan: "${todo.title}"`,
    icon: logoUrl,
    badge: logoUrl,
    requireInteraction: true,
  });

  n.onclick = () => {
    window.focus();
    n.close();
  };

  playBeep();
}

export function playBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.value = 0.1;

    osc.start();
    setTimeout(() => osc.stop(), 200);
  } catch (e) {
    console.warn("Gagal memutar suara notifikasi:", e);
  }
}
