// STATE & HELPER FUNCTIONS
export const state = {
  token: localStorage.getItem("token"),
  user: null,
  todos: [],
  categories: [],
  currentFilter: "all",
  currentCategory: "all",
  currentNav: "all",
  searchQuery: "",
  editingId: null,
  pendingDeleteId: null,
  pendingLogout: false,
  theme: localStorage.getItem("taskly-theme") || "dark",
  isLoggedIn: !!localStorage.getItem("token"),
};

export function updateURL() {
  const params = new URLSearchParams();
  if (state.currentFilter !== "all") params.set("filter", state.currentFilter);
  if (state.currentCategory !== "all")
    params.set("category", state.currentCategory);
  if (state.currentNav !== "all") params.set("nav", state.currentNav);
  if (state.searchQuery) params.set("search", state.searchQuery);
  const newUrl = params.toString()
    ? `?${params.toString()}`
    : window.location.pathname;
  window.history.pushState({}, "", newUrl);
}

export function loadStateFromURL() {
  const params = new URLSearchParams(window.location.search);
  state.currentFilter = params.get("filter") || "all";
  state.currentCategory = params.get("category") || "all";
  state.currentNav = params.get("nav") || "all";
  state.searchQuery = params.get("search") || "";
  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.value = state.searchQuery;
}
