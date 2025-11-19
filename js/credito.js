// js/credito.js – versão corrigida e compatível com o dashboard

document.addEventListener("DOMContentLoaded", function () {
  console.log("credito.js carregado");

  // ========================================================
  //  SISTEMA UNIFICADO — SEM LOGIN, COMPATÍVEL COM DASHBOARD
  // ========================================================

  let storage = JSON.parse(localStorage.getItem("neobank_loans")) || {
    loans: [],
    balance: parseFloat(localStorage.getItem("balance")) || 0
  };

  function saveLoans() {
    localStorage.setItem("neobank_loans", JSON.stringify(storage));
    localStorage.setItem("balance", storage.balance);
  }

  function formatBRL(v) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  // ========================================
  // ELEMENTOS DA PÁGINA
  // ========================================

  const loanValueEl = document.getElementById("loan-value");
  const installmentsEl = document.getElementById("loan-installments");
  const simulateBtn = document.getElementById("simulate-btn");

  const simBox = document.getElementById("sim-result");
  const simValue = document.getElementById("sim-value");
  const simParc = document.getElementById("sim-parc");
  const simParcValue = document.getElementById("sim-parc-value");
  const simTotal = document.getElementById("sim-total");

  const hireBtn = document.getElementById("hire-btn");

  const loanTotalDueEl = document.getElementById("loan-total-due");
  const loanActiveEl = document.getElementById("loan-active");
  const loanLastEl = document.getElementById("loan-last");

  const loanHistory = document.getElementById("loan-history");

  // ========================================
  // FUNÇÕES DE RENDERIZAÇÃO
  // ========================================

  function renderLoanInfo() {
    const ativos = storage.loans.filter(l => !l.pago);

    let totalDevido = ativos.reduce((soma, l) => soma + l.parcela * l.restantes, 0);

    loanTotalDueEl.textContent = formatBRL(totalDevido);
    loanActiveEl.textContent = ativos.length;

    if (storage.loans.length > 0) {
      loanLastEl.textContent = formatBRL(storage.loans[storage.loans.length - 1].valor);
    } else {
      loanLastEl.textContent = "Nenhum";
    }
  }

  function renderHistory() {
    loanHistory.innerHTML = "";

    if (storage.loans.length === 0) {
      const li = document.createElement("li");
      li.className = "loan-item";
      li.textContent = "Nenhum empréstimo contratado.";
      loanHistory.appendChild(li);
      return;
    }

    storage.loans.slice().reverse().forEach(loan => {
      const li = document.createElement("li");
      li.className = "loan-item";

      li.innerHTML = `
        <p><strong>Valor:</strong> ${formatBRL(loan.valor)}</p>
        <p><strong>Parcelas:</strong> ${loan.parcelas}</p>
        <p><strong>Restantes:</strong> ${loan.restantes}</p>
        <p><strong>Status:</strong> ${loan.pago ? "<span class='paid'>Pago</span>" : "Ativo"}</p>
        ${!loan.pago ? `<button class="pay-btn" data-id="${loan.id}">
          Pagar parcela (${formatBRL(loan.parcela)})
        </button>` : ""}
      `;

      loanHistory.appendChild(li);
    });

    document.querySelectorAll(".pay-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        pagarParcela(btn.dataset.id);
      });
    });
  }

  // ========================================
  // SIMULAÇÃO
  // ========================================

  simulateBtn.addEventListener("click", () => {
    const valor = parseFloat(loanValueEl.value);
    const parcelas = parseInt(installmentsEl.value);

    if (!valor || valor < 100) {
      alert("Informe um valor acima de R$ 100.");
      return;
    }

    const juros = 0.045; // 4,5% a.m
    const parcela = valor * (juros / (1 - Math.pow(1 + juros, -parcelas)));
    const total = parcela * parcelas;

    simValue.textContent = formatBRL(valor);
    simParc.textContent = parcelas + "x";
    simParcValue.textContent = formatBRL(parcela);
    simTotal.textContent = formatBRL(total);

    simBox.classList.remove("hidden");

    storage.tempLoan = {
      valor,
      parcelas,
      parcela,
      total
    };
    saveLoans();
  });

  // ========================================
  // CONTRATAR EMPRÉSTIMO
  // ========================================

  hireBtn.addEventListener("click", () => {
    if (!storage.tempLoan) {
      alert("Simule o empréstimo antes de contratar.");
      return;
    }

    const loan = {
      id: crypto.randomUUID(),
      valor: storage.tempLoan.valor,
      parcelas: storage.tempLoan.parcelas,
      parcela: storage.tempLoan.parcela,
      total: storage.tempLoan.total,
      restantes: storage.tempLoan.parcelas,
      pago: false,
      createdAt: new Date().toISOString()
    };

    // adiciona saldo ao dashboard
    storage.balance += loan.valor;
    localStorage.setItem("balance", storage.balance);

    // salva o empréstimo
    storage.loans.push(loan);
    delete storage.tempLoan;
    saveLoans();

    alert("Empréstimo contratado com sucesso!");

    simBox.classList.add("hidden");
    loanValueEl.value = "";

    renderLoanInfo();
    renderHistory();
  });

  // ========================================
  // PAGAR PARCELA
  // ========================================

  function pagarParcela(id) {
    const loan = storage.loans.find(l => l.id === id);
    if (!loan) return;

    if (loan.restantes <= 0) {
      alert("Empréstimo já quitado.");
      return;
    }

    if (storage.balance < loan.parcela) {
      alert("Saldo insuficiente.");
      return;
    }

    storage.balance -= loan.parcela;
    localStorage.setItem("balance", storage.balance);

    loan.restantes--;

    if (loan.restantes === 0) {
      loan.pago = true;
    }

    saveLoans();
    alert("Parcela paga!");

    renderLoanInfo();
    renderHistory();
  }

  // ========================================
  // INICIALIZAÇÃO
  // ========================================

  renderLoanInfo();
  renderHistory();
});
