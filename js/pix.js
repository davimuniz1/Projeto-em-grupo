// pix.js - área PIX integrada com o mesmo saldo/extrato do dashboard

function formatMoney(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// carrega estado principal
let balance = parseFloat(localStorage.getItem("balance")) || 0;
let transactions = JSON.parse(localStorage.getItem("transactions") || "[]");

// ELEMENTOS
const pixBalanceEl   = document.getElementById("pix-balance");
const pixHistoryList = document.getElementById("pix-history");

const pixSendForm    = document.getElementById("pix-send-form");
const pixReceiveForm = document.getElementById("pix-receive-form");

const pixSendAmountInput    = document.getElementById("pix-send-amount");
const pixSendDescInput      = document.getElementById("pix-send-desc");
const pixReceiveAmountInput = document.getElementById("pix-receive-amount");
const pixReceiveDescInput   = document.getElementById("pix-receive-desc");

function saveState() {
  localStorage.setItem("balance", balance);
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function updateHeader() {
  pixBalanceEl.textContent = formatMoney(balance);
}

function renderPixHistory() {
  pixHistoryList.innerHTML = "";

  // filtra só transações de PIX (enviado ou recebido)
  const pixTx = transactions.filter(tx =>
    tx.kind &&
    tx.kind.toUpperCase().includes("PIX")
  );

  if (pixTx.length === 0) {
    const li = document.createElement("li");
    li.className = "simple-empty";
    li.textContent = "Nenhum PIX realizado ainda.";
    pixHistoryList.appendChild(li);
    return;
  }

  pixTx.forEach(tx => {
    const li = document.createElement("li");
    li.className = "simple-item";

    const tipo = tx.type === "in" ? "Recebido" : "Enviado";

    li.innerHTML = `
      <div class="simple-main">
        <span class="simple-title">${tx.desc || "PIX"}</span>
        <small class="simple-sub">${tipo} • ${tx.date}</small>
      </div>
      <strong class="simple-amount ${tx.type === "in" ? "in" : "out"}">
        ${tx.type === "in" ? "+" : "-"} ${formatMoney(tx.value)}
      </strong>
    `;

    pixHistoryList.appendChild(li);
  });
}

// ENVIAR PIX
pixSendForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const value = parseFloat(pixSendAmountInput.value);
  const desc  = pixSendDescInput.value.trim() || "PIX enviado";

  if (!value || isNaN(value) || value <= 0) {
    alert("Informe um valor válido.");
    return;
  }

  if (value > balance) {
    alert("Saldo insuficiente para enviar esse PIX.");
    return;
  }

  balance -= value;

  const now = new Date();
  const dateStr = `${now.toLocaleDateString("pt-BR")} • ${now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;

  transactions.unshift({
    desc,
    value,
    date: dateStr,
    type: "out",
    kind: "PIX ENVIADO"
  });

  saveState();
  updateHeader();
  renderPixHistory();

  pixSendForm.reset();
  alert("PIX enviado (simulado) com sucesso!");
});

// RECEBER PIX
pixReceiveForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const value = parseFloat(pixReceiveAmountInput.value);
  const desc  = pixReceiveDescInput.value.trim() || "PIX recebido";

  if (!value || isNaN(value) || value <= 0) {
    alert("Informe um valor válido.");
    return;
  }

  balance += value;

  const now = new Date();
  const dateStr = `${now.toLocaleDateString("pt-BR")} • ${now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;

  transactions.unshift({
    desc,
    value,
    date: dateStr,
    type: "in",
    kind: "PIX RECEBIDO"
  });

  saveState();
  updateHeader();
  renderPixHistory();

  pixReceiveForm.reset();
  alert("PIX recebido (simulado) com sucesso!");
});

// INICIALIZAÇÃO
updateHeader();
renderPixHistory();
