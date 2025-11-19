// app.js - versão com conta + cartão de crédito/fatura

// ===============================
//  ESTADO GLOBAL (LOCALSTORAGE)
// ===============================

// saldo e investimentos
let balance = parseFloat(localStorage.getItem("balance")) || 0;
let invested = parseFloat(localStorage.getItem("invested")) || 0;

// carteira de investimentos simplificada
let invRF     = parseFloat(localStorage.getItem("invRF"))     || 0;
let invFundo  = parseFloat(localStorage.getItem("invFundo"))  || 0;
let invCripto = parseFloat(localStorage.getItem("invCripto")) || 0;

// extrato da conta corrente
let transactions = JSON.parse(localStorage.getItem("transactions") || "[]");

// cartão de crédito
let cardLimit = parseFloat(localStorage.getItem("cardLimit"));
if (isNaN(cardLimit)) {
  cardLimit = 2000; // limite padrão de R$ 2.000
}
let creditPurchases = JSON.parse(localStorage.getItem("creditPurchases") || "[]");


// ===============================
//  FUNÇÕES UTILITÁRIAS
// ===============================

function formatMoney(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function getOpenInvoiceTotal() {
  return creditPurchases
    .filter(p => !p.paid)
    .reduce((sum, p) => sum + p.value, 0);
}

function getUsedLimit() {
  return creditPurchases
    .filter(p => !p.paid)
    .reduce((sum, p) => sum + p.value, 0);
}

function saveAll() {
  localStorage.setItem("balance", balance);
  localStorage.setItem("invested", invested);
  localStorage.setItem("invRF", invRF);
  localStorage.setItem("invFundo", invFundo);
  localStorage.setItem("invCripto", invCripto);
  localStorage.setItem("transactions", JSON.stringify(transactions));
  localStorage.setItem("cardLimit", cardLimit);
  localStorage.setItem("creditPurchases", JSON.stringify(creditPurchases));
}


// ===============================
//  ATUALIZAR UI DO DASHBOARD
// ===============================

function updateUI() {
  // saldo e investimentos
  document.getElementById("balance-amount").textContent  = formatMoney(balance);
  document.getElementById("invested-amount").textContent = formatMoney(invested);

  document.getElementById("inv-rendafixa").textContent = formatMoney(invRF);
  document.getElementById("inv-fundos").textContent     = formatMoney(invFundo);
  document.getElementById("inv-cripto").textContent     = formatMoney(invCripto);

  // cartão de crédito (se os elementos existirem)
  const cardLimitEl   = document.getElementById("card-limit");
  const invoiceEl     = document.getElementById("card-invoice-amount");
  const availLimitEl  = document.getElementById("card-limit-available");

  const used       = getUsedLimit();
  const openInvoice = getOpenInvoiceTotal();
  const available  = cardLimit - used;

  if (cardLimitEl)  cardLimitEl.textContent  = formatMoney(cardLimit);
  if (invoiceEl)    invoiceEl.textContent    = formatMoney(openInvoice);
  if (availLimitEl) availLimitEl.textContent = formatMoney(available);

  renderTransactions();
}

function renderTransactions() {
  const list = document.getElementById("transactions-list");
  if (!list) return;

  list.innerHTML = "";

  if (transactions.length === 0) {
    const p = document.createElement("p");
    p.className = "transactions-empty";
    p.textContent = "Nenhuma movimentação registrada.";
    list.appendChild(p);
    return;
  }

  transactions.forEach(tx => {
    const li = document.createElement("li");
    li.className = "tx-item";

    li.innerHTML = `
      <div class="tx-main">
        <span class="tx-desc">${tx.desc}</span>
        <span class="tx-date">${tx.date}</span>
      </div>

      <div class="tx-meta ${tx.type === "in" ? "tx-meta--in" : "tx-meta--out"}">
        <span class="tx-amount">${formatMoney(tx.value)}</span>
        <span class="tx-kind">${tx.kind}</span>
      </div>
    `;

    list.appendChild(li);
  });
}


// ===============================
//  FORMULÁRIO DE AÇÕES
// ===============================

const actionForm      = document.getElementById("action-form");
const actionTitle     = document.getElementById("action-form-title");
const actionTypeInput = document.getElementById("action-type");

const amountInput = document.getElementById("action-amount");
const descInput   = document.getElementById("action-description");

// abrir formulário com base no botão
document.querySelectorAll("[data-action]").forEach(btn => {
  btn.addEventListener("click", () => {
    const type = btn.getAttribute("data-action");
    actionTypeInput.value = type;

    const titles = {
      deposit: "Depósito",
      withdraw: "Saque",
      pix: "Transferência PIX",
      invest: "Novo investimento",
      credit: "Compra no cartão de crédito"
    };

    actionTitle.textContent = titles[type] || "Operação";
    actionForm.classList.remove("hidden");
    amountInput.value = "";
    descInput.value = "";
  });
});

// fechar formulário
document.getElementById("action-form-close").addEventListener("click", () => {
  actionForm.classList.add("hidden");
});


// ===============================
//  PROCESSAR AÇÃO
// ===============================

actionForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const value = parseFloat(amountInput.value);
  const desc  = descInput.value.trim() || "Transação";
  const type  = actionTypeInput.value;

  if (!value || isNaN(value) || value <= 0) {
    alert("Digite um valor válido.");
    return;
  }

  const now = new Date();
  const dateStr = `${now.toLocaleDateString("pt-BR")} • ${now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;

  let tx = {
    desc,
    value,
    date: dateStr,
    type: "",   // "in" ou "out"
    kind: ""    // rótulo da operação
  };

  // ===== CONTA CORRENTE =====

  if (type === "deposit") {
    balance += value;
    tx.type = "in";
    tx.kind = "Depósito";
  }

  if (type === "withdraw") {
    if (value > balance) {
      alert("Saldo insuficiente.");
      return;
    }
    balance -= value;
    tx.type = "out";
    tx.kind = "Saque";
  }

  if (type === "pix") {
    if (value > balance) {
      alert("Saldo insuficiente.");
      return;
    }
    balance -= value;
    tx.type = "out";
    tx.kind = "PIX";
  }

  if (type === "invest") {
    if (value > balance) {
      alert("Saldo insuficiente.");
      return;
    }
    balance -= value;
    invested += value;
    invRF += value; // tudo entra como renda fixa por enquanto
    tx.type = "out";
    tx.kind = "Investimento";
  }

  // ===== CARTÃO DE CRÉDITO =====

  if (type === "credit") {
    const used      = getUsedLimit();
    const available = cardLimit - used;

    if (value > available) {
      alert("Limite do cartão insuficiente.");
      return;
    }
    

    // compra vai para a fatura (não mexe no saldo agora)
    creditPurchases.unshift({
      desc,
      value,
      date: dateStr,
      paid: false
    });

    tx.type = "out";
    tx.kind = "Crédito (pendente)";
  }

  // se nenhuma operação setou kind, não adiciona
  if (!tx.kind) {
    return;
  }

  // adiciona no extrato principal
  transactions.unshift(tx);

  saveAll();
  updateUI();

  actionForm.classList.add("hidden");
  actionForm.reset();
});


// ===============================
//  LIMPAR EXTRATO
// ===============================

const clearBtn = document.getElementById("clear-transactions");
if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    if (!confirm("Tem certeza que deseja limpar TODO o extrato?")) return;
    transactions = [];
    saveAll();
    updateUI();
  });
}


// ===============================
//  MENU DO USUÁRIO (SE EXISTIR)
// ===============================

const userMenu        = document.querySelector("#user-menu");
const userMenuTrigger = document.querySelector("#user-menu-trigger");

if (userMenu && userMenuTrigger) {
  userMenuTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    userMenu.classList.toggle("show");
    userMenu.classList.toggle("hidden");
  });

  document.addEventListener("click", () => {
    userMenu.classList.remove("show");
    userMenu.classList.add("hidden");
  });
}


// ===============================
//  INICIALIZAÇÃO
// ===============================

updateUI();
// =====================================
//      FUNÇÃO: PAGAR FATURA
// =====================================

function payInvoice() {
  const total = getOpenInvoiceTotal();

  if (total <= 0) {
    alert("Nenhuma fatura pendente.");
    return;
  }

  if (balance < total) {
    alert("Saldo insuficiente para pagar a fatura.");
    return;
  }

  // desconta do saldo
  balance -= total;

  // marca todas como pagas
  creditPurchases = creditPurchases.map(p => ({ ...p, paid: true }));

  saveAll();
  updateUI();

  alert("Fatura paga com sucesso!");
}
window.payInvoice = payInvoice; // permite usar no HTML

// =====================================
//      FUNÇÃO: AUMENTAR LIMITE
// =====================================

function increaseLimit() {
  const novo = Number(prompt("Digite o novo limite do cartão:"));

  if (!novo || novo <= cardLimit) {
    alert("O novo limite deve ser MAIOR que o limite atual.");
    return;
  }

  cardLimit = novo;

  saveAll();
  updateUI();

  alert("Limite aumentado com sucesso!");
}
window.increaseLimit = increaseLimit;


