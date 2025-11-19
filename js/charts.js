window.NeoBankCharts = {

  initChart(id, transactions) {
    const ctx = document.getElementById(id);

    if (!ctx) return;

    return new Chart(ctx, {
      type: "line",
      data: {
        labels: transactions.map(t => new Date(t.date).toLocaleDateString("pt-BR")),
        datasets: [{
          label: "Saldo",
          data: transactions.map(t => t.amount),
          borderColor: "#e50914",
          tension: 0.4,
          borderWidth: 2
        }]
      }
    });
  },

  updateChart(chart, transactions) {
    if (!chart) return;

    chart.data.labels = transactions.map(t => new Date(t.date).toLocaleDateString("pt-BR"));
    chart.data.datasets[0].data = transactions.map(t => t.amount);
    chart.update();
  }

};
