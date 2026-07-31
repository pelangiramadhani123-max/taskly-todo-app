// modules/auth.js
import { API_BASE } from "./config.js";

export async function login(email, password) {
  try {
    const res = await fetch(API_BASE + "login/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok && data.token) {
      localStorage.setItem("token", data.token);
      return { success: true, user: data.username, token: data.token };
    } else {
      return { success: false, error: data.error || "Login gagal" };
    }
  } catch (err) {
    return { success: false, error: "Gagal terhubung ke server" };
  }
}

export async function register(username, email, password, password2) {
  try {
    const res = await fetch(API_BASE + "register/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password, password2 }),
    });
    const data = await res.json();
    if (res.ok && data.token) {
      localStorage.setItem("token", data.token);
      return { success: true, user: data.username, token: data.token };
    } else {
      return { success: false, error: data.error || "Registrasi gagal" };
    }
  } catch (err) {
    return { success: false, error: "Gagal terhubung ke server" };
  }
}

export function logout() {
  localStorage.removeItem("token");
}

export function getToken() {
  return localStorage.getItem("token");
}
