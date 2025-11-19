document.addEventListener("DOMContentLoaded", () => {
  const { getCurrentUser, updateUser, formatBRL } = window.NeoBankUtils;

  let user = getCurrentUser();
  if (!user) return (window.location.href = "login.html");

  /** TOTAL */
  const total = user.investments.rendaFixa +
                user.investments.fundos +
                user.investments.cripto;

  document.querySelector("#inv-total").textContent = formatBRL(total);

  /** RENTABILIDADE FAKE (MELHORAR DEPOIS) */
  const rent = (Math.random() * 8 - 2).toFixed(2); // entre -2% e +6%
  const rentEl = document.querySelector("#inv-rentabilidade");
  rentEl.textContent = rent + "%";

  rentEl.className = rent >= 0 ? "rentabilidade-pos" : "rentabilidade-neg";

  /** LISTA */
  const list = document.querySelector("#invest-list");
  list.innerHTML = `
    <li><span>Renda fixa</span><strong>${formatBRL(user.investments.rendaFixa)}</strong></li>
    <li><span>Fundos</span><strong>${formatBRL(user.investments.fundos)}</strong></li>
    <li><span>Cripto</span><strong>${formatBRL(user.investments.cripto)}</strong></li>
  `;

  /** GRÁFICO PIZZA */
  new Chart(document.getElementById("pie-invest"), {
    type: "pie",
    data: {
      labels: ["Renda fixa", "Fundos", "Cripto"],
      datasets: [{
        data: [
          user.investments.rendaFixa,
          user.investments.fundos,
          user.investments.cripto
        ],
        backgroundColor: ["#ff4d4d", "#4da6ff", "#ffd24d"]
      }]
    }
  });

  /** GRÁFICO LINHA */
  const ctx = document.getElementById("line-evolucao");
  const gradient = ctx.getContext("2d").createLinearGradient(0, 0, 0, 200);
  gradient.addColorStop(0, "rgba(229, 9, 20, 0.5)");
  gradient.addColorStop(1, "rgba(229, 9, 20, 0)");

  new Chart(ctx, {
    type: "line",
    data: {
      labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"],
      datasets: [{
        label: "Evolução",
        data: [
          total * 0.55,
          total * 0.62,
          total * 0.71,
          total * 0.79,
          total * 0.88,
          total
        ],
        borderColor: "#e50914",
        backgroundColor: gradient,
        fill: true,
        tension: 0.4,
        borderWidth: 2
      }]
    }
  });

});
