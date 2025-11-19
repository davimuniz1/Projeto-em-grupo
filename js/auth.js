// auth.js

document.addEventListener("DOMContentLoaded", () => {
  const {
    loadUsers,
    createUser,
    setCurrentUser,
    findUserByEmail
  } = window.NeoBankUtils;

  const loginForm = document.querySelector("#login-form");
  const registerForm = document.querySelector("#register-form");

  // LOGIN
  if (loginForm) {
    const emailEl = document.querySelector("#login-email");
    const passEl = document.querySelector("#login-password");
    const errorEl = document.querySelector("#login-error");

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const email = emailEl.value.trim().toLowerCase();
      const pass = passEl.value;

      const user = findUserByEmail(email);

      if (!user || user.password !== pass) {
        errorEl.textContent = "E-mail ou senha inválidos.";
        errorEl.classList.remove("hidden");
        return;
      }

      setCurrentUser(email);
      window.location.href = "index.html";
    });
  }

  // REGISTRO
  if (registerForm) {
    const nameEl = document.querySelector("#reg-name");
    const emailEl = document.querySelector("#reg-email");
    const passEl = document.querySelector("#reg-password");
    const pass2El = document.querySelector("#reg-password-confirm");
    const errorEl = document.querySelector("#register-error");

    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = nameEl.value.trim();
      const email = emailEl.value.trim().toLowerCase();
      const password = passEl.value;
      const password2 = pass2El.value;

      if (password !== password2) {
        errorEl.textContent = "As senhas não conferem.";
        errorEl.classList.remove("hidden");
        return;
      }

      const users = loadUsers();
      if (users.some(u => u.email === email)) {
        errorEl.textContent = "Já existe uma conta com esse e-mail.";
        errorEl.classList.remove("hidden");
        return;
      }

      const last4 = window.NeoBankUtils.randomLast4();

      const newUser = {
        name,
        email,
        password,
        balance: 1500,
        invested: 500,
        investments: {
          rendaFixa: 300,
          fundos: 150,
          cripto: 50
        },
        transactions: [],
        cards: [
          {
            last4,
            holder: name.toUpperCase(),
            brand: "VISA",
            limit: 5000
          }
        ],
        pixKeys: [
          { type: "email", key: email }
        ]
      };

      createUser(newUser);
      alert("Conta criada com sucesso! Agora faça login.");
      window.location.href = "login.html";
    });
  }
});
const last4 = window.NeoBankUtils.randomLast4();

const newUser = {
  name,
  email,
  password,
  pin: "1234",             // PIN inicial simples (pode trocar depois em Configurações)
  balance: 1500,
  invested: 500,
  investments: {
    rendaFixa: 300,
    fundos: 150,
    cripto: 5000,
  },
  transactions: [],
  cards: [
    {
      last4,
      holder: name.toUpperCase(),
      brand: "VISA",
      limit: 5000,
      blocked: false
    }
  ],
  pixKeys: [
    { type: "email", key: email }
  ],
  notifications: []
};
