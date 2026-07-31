// API LAYER
import { API_BASE } from "./config.js";

export async function fetchWithAuth(endpoint, token, options = {}) {
  const headers = {
    Authorization: `Token ${token}`,
    ...options.headers,
  };

  // Hanya set Content-Type: application/json jika BUKAN FormData
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  // Jika FormData, browser akan otomatis set Content-Type dengan boundary
  const response = await fetch(API_BASE + endpoint, { ...options, headers });
  if (response.status === 401 || response.status === 403) {
    throw new Error("Unauthorized");
  }
  return response;
}

// CATEGORIES
export async function fetchCategories(token) {
  const res = await fetchWithAuth("categories/", token);
  return res.json();
}

export async function createCategory(token, name, color) {
  const res = await fetchWithAuth("categories/", token, {
    method: "POST",
    body: JSON.stringify({ name, color }),
  });
  return res.json();
}

export async function updateCategory(token, id, name, color) {
  const res = await fetchWithAuth(`categories/${id}/`, token, {
    method: "PUT",
    body: JSON.stringify({ name, color }),
  });
  return res.json();
}

export async function deleteCategory(token, id) {
  await fetchWithAuth(`categories/${id}/`, token, { method: "DELETE" });
}

//  TASKS
export async function fetchTasks(token, params = {}) {
  const query = new URLSearchParams(params).toString();
  const endpoint = `tasks/${query ? `?${query}` : ""}`;
  const res = await fetchWithAuth(endpoint, token);
  return res.json();
}

export async function createTask(token, taskData) {
  // Cek apakah taskData adalah FormData atau object biasa
  const isFormData = taskData instanceof FormData;

  const res = await fetchWithAuth("tasks/", token, {
    method: "POST",
    body: isFormData ? taskData : JSON.stringify(taskData),
  });
  return res.json();
}

export async function updateTask(token, id, taskData) {
  // Cek apakah taskData adalah FormData atau object biasa
  const isFormData = taskData instanceof FormData;

  const res = await fetchWithAuth(`tasks/${id}/`, token, {
    method: "PUT",
    body: isFormData ? taskData : JSON.stringify(taskData),
  });
  return res.json();
}

export async function deleteTask(token, id) {
  try {
    const res = await fetchWithAuth(`tasks/${id}/`, token, {
      method: "DELETE",
    });
    return res.ok || res.status === 204;
  } catch (error) {
    console.error("Delete API error:", error);
    return false;
  }
}

//  CONVERTERS
export function apiToFrontend(task) {
  return {
    id: task.id,
    title: task.title || "Untitled",
    description: task.description || "",
    priority: task.priority || "sedang",
    category: task.category ?? null,
    category_name: task.category_detail?.name || "Tanpa Kategori",
    category_color: task.category_detail?.color || "#aaa",
    completed: task.is_completed ?? false,
    createdAt: task.created_at
      ? new Date(task.created_at).getTime()
      : Date.now(),
    dueDate: task.due_date ? new Date(task.due_date).getTime() : null,
    alarm: task.is_alarm ?? false,
    attachment: task.attachment || null,
    notified: false,
  };
}

export function frontendToApi(todo) {
  return {
    title: todo.title,
    description: todo.description || "",
    priority: todo.priority,
    category_id: todo.category || null,
    due_date: todo.dueDate ? new Date(todo.dueDate).toISOString() : null,
    is_completed: todo.completed || false,
    is_alarm: todo.alarm || false,
  };
}
