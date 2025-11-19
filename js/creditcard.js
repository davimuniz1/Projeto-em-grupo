// creditcard.js - controla tela de fatura do cartão

function formatMoney(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

let balance = parseFloat(localStorage.getItem("balance")) || 0;
let cardLimit = parseFloat(localStorage.getItem("cardLimit"));
if (isNaN(cardLimit)) cardLimit = 2000;

let creditPurchases = JSON.parse(localStorage.getItem("creditPurchases") || "[]");
let transactions    = JSON.parse(localStorage.getItem("transactions") || "[]");

const totalEl = document.getElementById("fatura-total");
const listEl  = document.getElementById("fatura-list");
const payBtn  = document.getElementById("pay-fatura");

function getOpenInvoiceTotal() {
  return creditPurchases
    .filter(p => !p.paid)
    .reduce((sum, p) => sum + p.value, 0);
}

function renderFatura() {
  const total = getOpenInvoiceTotal();
  totalEl.textContent = formatMoney(total);

  listEl.innerHTML = "";

  const abertas = creditPurchases.filter(p => !p.paid);

  if (abertas.length === 0) {
    const li = document.createElement("li");
    li.className = "simple-empty";
    li.textContent = "Nenhuma compra pendente na fatura.";
    listEl.appendChild(li);
    return;
  }

  abertas.forEach(p => {
    const li = document.createElement("li");
    li.className = "simple-item";
    li.innerHTML = `
      <span>${p.desc}</span>
      <small>${p.date}</small>
      <strong>${formatMoney(p.value)}</strong>
    `;
    listEl.appendChild(li);
  });
}

payBtn.addEventListener("click", () => {
  const total = getOpenInvoiceTotal();
  if (total <= 0) {
    alert("Não há fatura em aberto.");
    return;
  }

  if (balance < total) {
    alert("Saldo insuficiente na conta para pagar a fatura.");
    return;
  }

  if (!confirm(`Confirmar pagamento da fatura de ${formatMoney(total)}?`)) {
    return;
  }

  // debita da conta
  balance -= total;

  // marca compras como pagas
  creditPurchases = creditPurchases.map(p => ({
    ...p,
    paid: true
  }));

  // adiciona linha no extrato principal
  const now = new Date();
  const dateStr = `${now.toLocaleDateString("pt-BR")} • ${now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;

  transactions.unshift({
    desc: "Pagamento fatura do cartão",
    value: total,
    date: dateStr,
    type: "out",
    kind: "Cartão de crédito"
  });

  // salva tudo
  localStorage.setItem("balance", balance);
  localStorage.setItem("creditPurchases", JSON.stringify(creditPurchases));
  localStorage.setItem("transactions", JSON.stringify(transactions));

  renderFatura();
  alert("Fatura paga com sucesso!");
});

renderFatura();
