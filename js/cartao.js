// ================================
// CARTÃO DE CRÉDITO - VERSÃO FINAL
// TOTALMENTE INTEGRADO COM app.js
// ================================

// -------------------------------
// Carregar dados do sistema real
// -------------------------------
let cardLimit = parseFloat(localStorage.getItem("cardLimit")) || 2000;
let creditPurchases = JSON.parse(localStorage.getItem("creditPurchases") || "[]");

// Funções utilitárias
function formatMoney(v) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function getUsed() {
  return creditPurchases.filter(c => !c.paid).reduce((s, c) => s + c.value, 0);
}

function getInvoiceTotal() {
  return getUsed();
}

function getAvailable() {
  return cardLimit - getUsed();
}

function save() {
  localStorage.setItem("cardLimit", cardLimit);
  localStorage.setItem("creditPurchases", JSON.stringify(creditPurchases));
}

// ----------------------------------------
// Atualizar UI do cartão
// ----------------------------------------
function updateCardUI() {
  document.getElementById("limite-total").textContent = formatMoney(cardLimit);
  document.getElementById("limite-disponivel").textContent = formatMoney(getAvailable());
  document.getElementById("fatura-atual").textContent = formatMoney(getInvoiceTotal());

  // Informações visuais do cartão
  const last4 = String(cardLimit).slice(-4);
  document.getElementById("card-number").textContent = "•••• •••• •••• " + last4;

  const user = JSON.parse(localStorage.getItem("neobank_user")) || {};
  document.getElementById("card-holder").textContent = user.name || "CLIENTE NEOBANK";
}

updateCardUI();


// ===============================
// AÇÃO: FAZER COMPRA
// ===============================
document.getElementById("btn-comprar").addEventListener("click", () => {
  const valor = Number(prompt("Digite o valor da compra (R$):"));
  if (!valor || valor <= 0) return alert("❌ Valor inválido!");

  if (valor > getAvailable()) {
    return alert("❌ Limite insuficiente!");
  }

  const desc = prompt("Descrição da compra:");
  if (!desc) return;

  const dateStr = new Date().toLocaleDateString("pt-BR");

  creditPurchases.unshift({
    value: valor,
    desc,
    date: dateStr,
    paid: false
  });

  save();
  updateCardUI();

  alert("✅ Compra adicionada à fatura!");
});


// ===============================
// AÇÃO: VER FATURA
// ===============================
document.getElementById("btn-ver-fatura").addEventListener("click", () => {
  window.location.href = "fatura.html";
});


// ===============================
// AÇÃO: BLOQUEAR CARTÃO
// ===============================
let cardBlocked = false;

document.getElementById("btn-bloquear").addEventListener("click", () => {
  cardBlocked = !cardBlocked;

  if (cardBlocked) {
    alert("🔒 Cartão bloqueado!");
    document.getElementById("btn-bloquear").textContent = "🔓 Desbloquear cartão";
  } else {
    alert("🟢 Cartão desbloqueado!");
    document.getElementById("btn-bloquear").textContent = "🔒 Bloquear cartão";
  }
});


// ===============================
// AUMENTAR LIMITE (OPCIONAL)
// ===============================
// Você pode adicionar botão no HTML depois.
// Aqui já deixei pronto para ativar.
function aumentarLimite() {
  const extra = Number(prompt("Aumentar limite em quanto (R$)?"));

  if (!extra || extra <= 0) return alert("Valor inválido.");

  cardLimit += extra;
  save();
  updateCardUI();

  alert("✅ Limite aumentado com sucesso!");
}
