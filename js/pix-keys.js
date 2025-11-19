// pix-keys.js — gerenciamento de chaves PIX

function generateRandomKey() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 32);
}

let pixKeys = JSON.parse(localStorage.getItem("pixKeys") || "[]");

const keyListEl = document.getElementById("pix-keys-list");
const keyForm = document.getElementById("pix-add-form");
const keyType = document.getElementById("pix-key-type");
const keyValue = document.getElementById("pix-key-value");
const addBtn = document.getElementById("pix-add-btn");

// gerenciar campos automáticos
keyType.addEventListener("change", () => {
  if (keyType.value === "random") {
    keyValue.value = generateRandomKey();
    keyValue.disabled = true;
  } else {
    keyValue.disabled = false;
    keyValue.value = "";
  }
});

// validação
function validateKey(type, value) {
  if (!value.trim()) return false;

  switch (type) {
    case "email":
      return /\S+@\S+\.\S+/.test(value);

    case "cpf":
      return /^\d{11}$/.test(value);

    case "phone":
      return /^\d{11}$/.test(value);

    case "random":
      return value.length >= 16;

    default:
      return false;
  }
}

// render lista
function renderKeys() {
  keyListEl.innerHTML = "";

  if (pixKeys.length === 0) {
    const li = document.createElement("li");
    li.className = "empty-item";
    li.textContent = "Nenhuma chave cadastrada.";
    keyListEl.appendChild(li);
    return;
  }

  pixKeys.forEach((key) => {
    const li = document.createElement("li");
    li.className = "key-item";

    li.innerHTML = `
      <div class="key-main">
        <span class="key-type">${key.type.toUpperCase()}</span>
        <span class="key-value">${key.value}</span>
      </div>

      <button class="key-remove" data-value="${key.value}">
        Remover
      </button>
    `;

    keyListEl.appendChild(li);
  });

  // botão remover
  document.querySelectorAll(".key-remove").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.value;
      pixKeys = pixKeys.filter((k) => k.value !== value);

      localStorage.setItem("pixKeys", JSON.stringify(pixKeys));
      renderKeys();
    });
  });
}

// adicionar chave
keyForm.addEventListener("submit", (e) => {
  e.preventDefault();

  let type = keyType.value;
  let value = keyValue.value.trim();

  if (!validateKey(type, value)) {
    alert("Chave PIX inválida! Verifique os dados.");
    return;
  }

  if (pixKeys.some((k) => k.value === value)) {
    alert("Essa chave já está cadastrada.");
    return;
  }

  pixKeys.push({ type, value });

  localStorage.setItem("pixKeys", JSON.stringify(pixKeys));

  keyForm.reset();
  renderKeys();
  alert("Chave PIX adicionada com sucesso!");
});

// inicializa
renderKeys();
