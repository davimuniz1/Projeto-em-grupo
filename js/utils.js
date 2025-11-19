// utils.js

(function () {
  const USERS_KEY = "neobank_users";
  const CURRENT_USER_KEY = "neobank_current_user";

  function loadUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function findUserByEmail(email) {
    const users = loadUsers();
    return users.find(u => u.email === email) || null;
  }

  function createUser(data) {
    const users = loadUsers();
    users.push(data);
    saveUsers(users);
  }

  function setCurrentUser(email) {
    localStorage.setItem(CURRENT_USER_KEY, email);
  }

  function getCurrentUserEmail() {
    return localStorage.getItem(CURRENT_USER_KEY);
  }

  function getCurrentUser() {
    const email = getCurrentUserEmail();
    if (!email) return null;
    return findUserByEmail(email);
  }

  function updateUser(userToUpdate) {
    const users = loadUsers();
    const idx = users.findIndex(u => u.email === userToUpdate.email);
    if (idx === -1) return;
    users[idx] = userToUpdate;
    saveUsers(users);
  }

  function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
  }

  function formatBRL(value) {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function randomLast4() {
    return String(Math.floor(Math.random() * 9000) + 1000);
  }

  function getFirstName(name) {
    return name.split(" ")[0];
  }

  window.NeoBankUtils = {
    USERS_KEY,
    CURRENT_USER_KEY,
    loadUsers,
    saveUsers,
    findUserByEmail,
    createUser,
    setCurrentUser,
    getCurrentUser,
    updateUser,
    logout,
    formatBRL,
    randomLast4,
    getFirstName
  };
})();
(function () {
  const USERS_KEY = "neobank_users";
  const CURRENT_USER_KEY = "neobank_current_user";

  function loadUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function findUserByEmail(email) {
    const users = loadUsers();
    return users.find(u => u.email === email) || null;
  }

  function createUser(data) {
    const users = loadUsers();
    users.push(data);
    saveUsers(users);
  }

  function setCurrentUser(email) {
    localStorage.setItem(CURRENT_USER_KEY, email);
  }

  function getCurrentUserEmail() {
    return localStorage.getItem(CURRENT_USER_KEY);
  }

  function getCurrentUser() {
    const email = getCurrentUserEmail();
    if (!email) return null;
    return findUserByEmail(email);
  }

  function updateUser(userToUpdate) {
    const users = loadUsers();
    const idx = users.findIndex(u => u.email === userToUpdate.email);
    if (idx === -1) return;
    users[idx = idx] = userToUpdate;
    saveUsers(users);
  }

  function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
  }

  function formatBRL(value) {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function randomLast4() {
    return String(Math.floor(Math.random() * 9000) + 1000);
  }

  function getFirstName(name) {
    return name.split(" ")[0];
  }

  // ---------- NOVO: notificação simples ----------
  function pushNotification(user, message, type = "info") {
    if (!user.notifications) user.notifications = [];
    user.notifications.push({
      id: crypto.randomUUID(),
      message,
      type,          // "info" | "success" | "danger"
      date: new Date().toISOString(),
      read: false
    });
    updateUser(user);
  }

  // ---------- NOVO: categorias ----------
  const CATEGORY_OPTIONS = [
    "Alimentação",
    "Mercado",
    "Transporte",
    "Lazer",
    "Serviços",
    "PIX",
    "Outros"
  ];

  window.NeoBankUtils = {
    USERS_KEY,
    CURRENT_USER_KEY,
    loadUsers,
    saveUsers,
    findUserByEmail,
    createUser,
    setCurrentUser,
    getCurrentUser,
    updateUser,
    logout,
    formatBRL,
    randomLast4,
    getFirstName,
    pushNotification,
    CATEGORY_OPTIONS
  };
})();

